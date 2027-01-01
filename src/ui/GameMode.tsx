import { useEffect, useState } from 'react'
import { isPhoneScreen } from '../input/browser'
import { PanelTitle, Picture } from './cozy/Cozy'
import { t } from './i18n/messages'
import './gameMode.css'

type InstallPrompt = Event & {prompt:()=>Promise<unknown>}

// Presentation follows the launch context. Entering the Fullscreen API in
// a regular tab does not turn it into an installed copy of the farm.
export function useGameMode() {
  const [device] = useState(()=>{
    const apple = /iPhone|iPod|iPad/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    const mobile = isPhoneScreen() || apple || /Android/.test(navigator.userAgent)
    const standalone = mobile && (matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & {standalone?:boolean}).standalone === true)
    return {mobile,apple,standalone}
  })
  const [prompt,setPrompt] = useState<InstallPrompt>()
  const [installed,setInstalled] = useState(false)
  const [failed,setFailed] = useState(false)
  useEffect(()=>{
    if (!device.mobile || device.standalone || device.apple) return
    function available(event:Event) {
      if (!('prompt' in event) || typeof event.prompt !== 'function') return
      event.preventDefault()
      setFailed(false)
      setPrompt(event as InstallPrompt)
    }
    function done() {
      setInstalled(true)
      setFailed(false)
      setPrompt(undefined)
    }
    window.addEventListener('beforeinstallprompt',available)
    window.addEventListener('appinstalled',done)
    return ()=>{
      window.removeEventListener('beforeinstallprompt',available)
      window.removeEventListener('appinstalled',done)
    }
  },[device])
  async function install() {
    if (!prompt) return
    // Browser prompts are single-use and require the original tap.
    setPrompt(undefined)
    try { await prompt.prompt() }
    catch { setFailed(true) }
  }
  return {...device, installed, failed, install:prompt ? install : undefined}
}

export function Gamepad() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" strokeWidth="1.9">
    <path d="M8 6h8q4 0 5 5l1 5q.35 5-4 2l-3-3H9l-3 3q-4.35 3-4-2l1-5q1-5 5-5Z"/>
    <path d="M6 10.5h4M8 8.5v4M15 11.5h.1M18 9h.1"/>
  </svg>
}

type Props = {
  mode:ReturnType<typeof useGameMode>; back:()=>void; transfer:(()=>void)|undefined
  home:boolean; saved:boolean; fullscreen:boolean; toggle:()=>void; screenError:boolean
}

export function GameMode({mode,back,transfer,home,saved,fullscreen,toggle,screenError}:Props) {
  const {apple,standalone,installed,install,failed} = mode
  return <>
    <PanelTitle name="controls" title="Chế độ chơi game" back={back}/>
    <div className="pages mode-guide">
      <section className={standalone ? 'app-launched' : undefined}>
        {standalone && <img className="app-icon" alt="" src="/apple-touch-icon.png"/>}
        <h3>{!standalone && <Picture name="home"/>}{t('Chơi từ Màn hình chính')}</h3>
        {standalone ? <p>{t('Bạn đang chơi trong ứng dụng web.')}</p> :
          installed ? <p role="status">{t('Đã cài đặt. Mở Slow Life từ Màn hình chính.')}</p> :
          apple ? <>
            <ol>
              <li>{t('Trong Safari, chạm Chia sẻ → Thêm vào Màn hình chính.')}</li>
              <li>{t('Bật “Mở dưới dạng ứng dụng web” nếu có, rồi chạm Thêm.')}</li>
            </ol>
            <p>{t('Để thu gọn Safari, mở menu trang → Ẩn thanh công cụ nếu có.')}</p>
          </> : <p role="status">{failed ? t('Không thể mở trình cài đặt. Hãy dùng menu trình duyệt.') :
              t('Mở menu trình duyệt, chọn Cài đặt ứng dụng hoặc Thêm vào Màn hình chính.')}</p>}
        {screenError && <p role="alert">{t('Trình duyệt chặn toàn màn hình. Bạn có thể thử lại.')}</p>}
      </section>
      <section>
        <h3><Picture name="chest"/>{t('Chuyển nông trại')}</h3>
        <p>{t('Ứng dụng và trình duyệt có thể lưu riêng.')}</p>
        {!saved && <p>{t('Đã chơi trên trình duyệt? Nhập bản lưu trước khi chơi mới.')}</p>}
        {saved && standalone && home && <p>{t('Đã có nông trại. Chọn Tiếp tục để chơi.')}</p>}
        {saved && !standalone && !installed &&
          <p>{t('Xuất bản lưu trước khi cài. Nếu ứng dụng chưa có nông trại, hãy nhập tệp JSON.')}</p>}
        <p>{t('Tệp JSON chỉ mang theo tiến trình, không gồm ảnh và cài đặt.')}</p>
      </section>
    </div>
    <div className="mode-buttons">
      {transfer && <button data-return="transfer" onClick={transfer} className={apple || standalone ? 'primary' : ''}>
        {saved ? t('Chuyển nông trại') : t('Nhập bản lưu')}
      </button>}
      {install && <button onClick={install}>{t('Cài Slow Life')}</button>}
      {document.fullscreenEnabled && <button className="primary" onClick={toggle}>
        {fullscreen ? t('Thoát toàn màn hình') : t('Toàn màn hình')}
      </button>}
    </div>
  </>
}
