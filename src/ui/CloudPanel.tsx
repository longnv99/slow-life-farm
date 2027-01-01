import { useRef, useState } from 'react'
import { PanelTitle } from './cozy/Cozy'
import { Summary } from './Saves'
import { t } from './i18n/messages'
import type { PlayRequest } from './play'
import type { CloudSync } from '../persistence/cloud'
import './cloud.css'

export function cloudStatus(cloud:CloudSync) {
  const labels = {
    synced:'Đã đồng bộ', pending:'Đã lưu trên máy, chờ đồng bộ',
    offline:'Đã lưu trên máy. Sẽ thử lại khi có mạng.',
    retry:'Không thể đồng bộ bản lưu này. Bản trên máy vẫn được giữ nguyên.',
    invalid:'Mã không đúng, đã dùng hoặc đã hết hạn.',
    revoked:'Liên kết không còn hiệu lực. Hãy ngắt liên kết rồi thử lại.',
    unavailable:'Chưa thể kết nối. Bản trên máy vẫn an toàn.',
    limited:'Thử lại sau ít phút.', changed:'Bản đám mây đã thay đổi. Hãy kiểm tra lại.',
  } as const
  if (cloud.busy) return t('Đang đồng bộ…')
  if (cloud.notice!=='synced') return t(labels[cloud.notice])
  if (cloud.conflict) return t('Cần chọn bản lưu')
  if (cloud.deferred) return t('Có bản mới. Về menu chính để cập nhật.')
  return cloud.linked ? t(labels[cloud.pending ? 'pending':'synced']) : ''
}

type Step = 'main'|'join'|'local'|'remote'|'unlink'
export function CloudPanel({play,back}:{play:PlayRequest;back:()=>void}) {
  const {cloud,session} = play
  const {busy,linked,conflict,code} = cloud
  const [step,setStep] = useState<Step>('main')
  const [entry,setEntry] = useState('')
  const [copied,setCopied] = useState(false)
  const output = useRef<HTMLElement>(null)
  const clean = entry.toUpperCase().replace(/[-\s]/g,'')
  const joining = step==='join' && !linked
  const deciding = conflict && (step==='local' || step==='remote')
  const nested = deciding || joining || step==='unlink' || !!code
  function close() {
    if (busy) return
    if (code) { cloud.code=''; play.refresh() }
    else if (nested) setStep('main')
    else back()
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
    } catch {
      if (output.current) window.getSelection()?.selectAllChildren(output.current)
    }
  }
  async function invite() {
    setCopied(false)
    await cloud.invite()
  }
  const status = cloudStatus(cloud)
  return <div className="cloud-panel" aria-busy={busy}>
    <PanelTitle name="chest" title={conflict ? 'Chọn tiến trình muốn giữ' : 'Đồng bộ nông trại'}
      back={close} nested={!!nested}/>
    <div className="pages cloud-body">
      {step==='unlink' ? <>
        <strong>{t('Ngắt liên kết trên máy này?')}</strong>
        <p>{t('Giữ nông trại trên máy và dừng đồng bộ.')}</p>
        <p>{t('Nếu đây là thiết bị cuối cùng, bản đám mây sẽ bị xóa.')}</p>
      </> : conflict ? <>
        <div className="save-diff">
          <Summary data={session.journalFarm} label="Bản trên máy" date={session.savedAt}/>
          <Summary data={conflict.save.data} label="Bản đám mây" date={conflict.save.savedAt}/>
        </div>
        {deciding && <strong>{step==='local' ? t('Dùng bản trên máy') : t('Dùng bản đám mây')}</strong>}
        <p>{play.entered ? t('Mở lại bảng này từ menu chính để chọn bản lưu.') :
          deciding ? t('Bản còn lại sẽ được sao lưu trên máy này.') : t('Cả hai bản đều đã thay đổi. Chưa ghi đè bản nào.')}</p>
      </> : joining ? <>
        <label htmlFor="pair-code">{t('Dán mã từ thiết bị đã có nông trại.')}</label>
        <input autoFocus id="pair-code" autoComplete="off" autoCapitalize="characters" spellCheck={false}
          value={entry} maxLength={40} placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX"
          onChange={event=>setEntry(event.target.value)} readOnly={busy}/>
        <span>{t('Mã gồm 24 ký tự.')}</span>
      </> : code ? <>
        <code ref={output} className="cloud-code">{code.match(/.{4}/g)?.join('-')}</code>
        <p>{t('Mã dùng một lần trong 10 phút. Chỉ chia sẻ với thiết bị của bạn.')}</p>
      </> : <>
        <strong>{linked ? t('Lưu trên máy trước, tự đồng bộ khi có mạng.') :
          t('Liên kết bằng mã để tự đồng bộ giữa Safari và ứng dụng.')}</strong>
        <p>{t('Chỉ gửi tiến trình lên đám mây. Ảnh và cài đặt ở lại trên máy.')}</p>
        {!session.hasSave && !linked && <span>{t('Hãy lưu nông trại trước khi tạo mã.')}</span>}
      </>}
      {status && (!conflict || busy || cloud.notice!=='synced') &&
        <span role="status" className="cloud-status">{status}</span>}
    </div>
    <div className="mode-buttons" inert={busy}>
      {step==='unlink' ? <>
        <button onClick={close}>{t('Hủy')}</button>
        <button className="danger" onClick={async()=>{await cloud.unlink();setStep('main')}}>{t('Ngắt liên kết')}</button>
      </> : deciding ? <>
        <button onClick={close}>{t('Hủy')}</button>
        <button className="danger" onClick={async()=>{await cloud.resolve(step==='local');setStep('main')}}>{t('Xác nhận thay thế')}</button>
      </> : conflict ? <>
        <button onClick={()=>setStep('unlink')}>{t('Ngắt liên kết')}</button>
        {!play.entered && <>
          <button onClick={()=>setStep('local')}>{t('Dùng bản trên máy')}</button>
          <button onClick={()=>setStep('remote')}>{t('Dùng bản đám mây')}</button>
        </>}
      </> : joining ? <button className="primary" disabled={!/^[0-9A-F]{24}$/.test(clean)}
          onClick={async()=>{await cloud.join(clean);if (cloud.linked) setStep('main')}}>{t('Liên kết')}</button> :
      code ? <>
        <button onClick={invite}>{t('Tạo mã mới')}</button>
        <button className="primary" onClick={copy}>{copied ? t('Đã sao chép') : t('Sao chép mã')}</button>
      </> : linked ? <>
        <button onClick={()=>setStep('unlink')}>{t('Ngắt liên kết')}</button>
        <button onClick={invite}>{t('Liên kết thiết bị khác')}</button>
        <button className="primary" onClick={()=>cloud.sync()}>{t('Đồng bộ ngay')}</button>
      </> : <>
        {session.hasSave && <button className="primary" onClick={invite}>{t('Tạo mã liên kết')}</button>}
        {!play.entered && <button className={session.hasSave ? '' : 'primary'} onClick={()=>setStep('join')}>
          {t('Nhập mã liên kết')}</button>}
      </>}
    </div>
  </div>
}
