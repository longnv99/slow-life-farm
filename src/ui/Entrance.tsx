import { LanguageButton } from './Language'
import { Component, type ReactNode } from 'react'
import { Picture } from './cozy/Cozy'
import type { PlayRequest } from './play'
import './entrance.css'

export function Entrance({language,play,settings,about,confirm,start,busy,hidden}:{
  language:()=>void; play:PlayRequest; settings:()=>void; about:()=>void; confirm:()=>void
  start:(fresh:boolean)=>void; busy:boolean; hidden:boolean
}) {
  const saved = play.session.hasSave
  return <div className="entrance" inert={hidden || busy}>
    {!hidden && !busy && <>
      <h1><span>Slow Life<Picture name="leaves"/></span><strong>Lakeside Farm Retreat</strong></h1>
      <dialog className="cozy landing" open aria-label="Menu chính">
        <button aria-label="Tiếp tục" className={saved?'primary':''} disabled={!saved} onClick={()=>start(false)}>
          <Picture name="home"/>Tiếp tục</button>
        <button aria-label="Chơi mới" className={saved?'':'primary'} onClick={saved ? confirm : ()=>start(true)}>
          <Picture name="sprout"/>Chơi mới</button>
        <button data-return="settings" onClick={settings}><Picture name="gear"/>Cài đặt</button>
        <button data-return="about" onClick={about}><Picture name="book"/>Giới thiệu</button>
        <Picture name="flowers"/>
        {!saved && <span>Chưa có bản lưu</span>}
      </dialog>
      <LanguageButton open={language}/>
    </>}
  </div>
}

export function Loading({checking=false}:{checking?:boolean}) {
  return <div className="entrance">
    <div className="opening-status" role="status">
      {checking?'Đang đọc bản lưu…':'Đang mở nông trại…'}
      <progress aria-label="Đang tải"/>
    </div>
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
      Không thể mở cảnh 3D. Kiểm tra kết nối và tải lại để về menu.
      <button onClick={()=>location.reload()}>Tải lại</button>
    </section></div>
  }
}
