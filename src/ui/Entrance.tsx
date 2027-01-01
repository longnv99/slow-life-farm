import { cloudStatus } from './CloudPanel'
import { Gamepad } from './GameMode'
import { NavIcon } from './cozy/Controls'
import { Dedication } from './Dedication'
import { t, display } from './i18n/messages'
import { LanguageButton } from './Language'
import type { MenuMusic } from '../audio/menuMusic'
import { Component, useSyncExternalStore, type ReactNode, type RefObject } from 'react'
import { Picture } from './cozy/Cozy'
import type { PlayRequest } from './play'
import './entrance.css'

function MusicButton({music,muted}:{music:MenuMusic; muted:boolean}) {
  const state = useSyncExternalStore(music.subscribe, music.snapshot)
  const playing = state === 'playing'
  const action = muted ? t('Tắt') : playing ? t('Tạm dừng') : t('Phát')
  return <>
    <button className="menu-music" aria-label={t('Âm thanh')+' · The Last Tram'} aria-pressed={playing} aria-busy={state === 'loading'}
      title={action+' · The Last Tram'} disabled={muted} onClick={() => music.toggle()}>
      <svg viewBox="0 0 24 24" aria-hidden="true" strokeWidth="2">
        {playing ? <path d="M3 10v4M7.5 5v14M12 8v8M16.5 3v18M21 9v6"/> :
          <><path d="M8 17V6l12-3v11M8 9l12-3"/>
            <g fill="currentColor"><ellipse cx="5.5" cy="18" rx="2.5" ry="2"/><ellipse cx="17.5" cy="15" rx="2.5" ry="2"/></g></>}
      </svg>
    </button>
    {state === 'error' && <span role="status">{t('Không phát được bài này.')}</span>}
  </>
}

export function Entrance({openCloud,gameMode,transfer,language,play,settings,about,confirm,start,busy,hidden,music,muted}:{
  openCloud:()=>void; gameMode:(()=>void)|undefined; transfer:(()=>void)|undefined
  music:MenuMusic; muted:boolean
  language:()=>void; play:PlayRequest; settings:()=>void; about:()=>void; confirm:()=>void
  start:(fresh:boolean)=>void; busy:boolean; hidden:boolean
}) {
  const saved = play.session.hasSave
  return <div className="entrance" inert={hidden || busy}>
    <LandingSigns/>
    {!hidden && !busy && <>
      <h1><span>Slow Life<Picture name="leaves"/></span><strong>Lakeside Farm Retreat</strong></h1>
      <dialog className="cozy landing" open aria-label={t("Menu chính")}>
        {transfer ? <button data-return="transfer" onClick={transfer}>
          <Picture name="chest"/>{t('Nhập bản lưu')}</button> :
        <button aria-label={t("Tiếp tục")} className={saved?'primary':''} disabled={!saved} onClick={()=>start(false)}>
          <Picture name="home"/>{t("Tiếp tục")}{saved && <NavIcon name="next"/>}</button>}
        <button aria-label={t("Chơi mới")} className={saved?'':'primary'} onClick={saved ? confirm : ()=>start(true)}>
          <Picture name="sprout"/>{t("Chơi mới")}{!saved && <NavIcon name="next"/>}</button>
        <button data-return="settings" onClick={settings}><Picture name="gear"/>{t("Cài đặt")}</button>
        <button data-return="about" onClick={about}><Picture name="book"/>{t("Giới thiệu")}</button>
        <Picture name="flowers"/>
        {!saved && <span>{t("Chưa có bản lưu")}</span>}
      </dialog>
      <div className="entrance-tools">
        {gameMode && <button className="mode-launch" data-return="gameMode" aria-label={t('Chế độ chơi game')} onClick={gameMode}>
          <Gamepad/><span>{t('Chế độ chơi game')}</span>
        </button>}
        {play.cloud.linked && play.cloud.available &&
          <button className="cloud-launch" data-return="cloud" onClick={openCloud}>
            <span aria-live="polite">{cloudStatus(play.cloud)}</span>
          </button>}
        <MusicButton music={music} muted={muted}/>
        <LanguageButton iconOnly open={language}/>
      </div>
      <Dedication/>
    </>}
  </div>
}

export function Loading({checking=false, ready=false, veil}:{
  checking?:boolean; ready?:boolean; veil?:RefObject<HTMLDivElement | null>
}) {
  return <div ref={veil} className={veil ? 'entrance wake-veil' : 'entrance'} aria-hidden={ready}>
    {!ready && <div className="opening-status" role="status">
      {display(checking?'Đang đọc bản lưu…':'Đang mở nông trại…')}
      <progress aria-label={t("Đang tải")}/>
    </div>}
  </div>
}

// A failed lazy chunk (e.g. an interrupted download) must not leave an
// endless loading veil or create another play request on its own.
export class SceneBoundary extends Component<{children: ReactNode}> {
  state = { failed: false }
  static getDerivedStateFromError() { return {failed:true} }
  render() {
    if (!this.state.failed) return this.props.children
    return <div className="entrance scene-error"><section className="opening-status" role="alert">
      {t("Không thể mở cảnh 3D. Kiểm tra kết nối và tải lại để về menu.")}
      <button onClick={()=>location.reload()}>{t("Tải lại")}</button>
    </section></div>
  }
}

// Coordinates follow the two existing cover images. Paint over their baked
// captions without modifying the original approved background assets.
function LandingSigns() {
  function sign(x:number,y:number,w:number,h:number,angle:number,text:string) {
    return <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <rect x={-w/2} y={-h/2} width={w} height={h} fill="#21392f"/>
      <text textAnchor="middle" y={h*.22} fill="#ffe1a8" fontSize={h*.66}
        textLength={Math.min(w*.94,text.length*h*.52)} lengthAdjust="spacingAndGlyphs">{text}</text>
    </g>
  }
  return <>
    <svg aria-hidden="true" className="landing-signs wide" viewBox="0 0 960 720" preserveAspectRatio="xMidYMid slice">
      {sign(734,368,71,13,2,t('Bến câu'))}
      {sign(441,330,36,8,2,t('Vườn rau'))}
      {sign(465,281,32,7,0,t('Nhà kính'))}
      {sign(466,310,24,5,0,t('Mở tại quầy'))}
      {sign(290,284,26,6,0,t('Nhà gà'))}
      {sign(162,287,22,5,2,t('Chuồng bò'))}
    </svg>
    <svg aria-hidden="true" className="landing-signs tall" viewBox="0 0 405 720" preserveAspectRatio="xMidYMid slice">
      {sign(249,293,38,7,2,t('Bến câu'))}
      {sign(75,277,21,5,2,t('Vườn rau'))}
      {sign(83,246,19,4,0,t('Nhà kính'))}
      {sign(84,263,14,3,0,t('Mở tại quầy'))}
    </svg>
  </>
}
