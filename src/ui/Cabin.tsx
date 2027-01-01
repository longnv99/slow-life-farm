import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import type { Fixtures } from '../world/fixtures'
import type { FarmAudio } from '../audio/farm'
import { Picture } from './cozy/Cozy'
import { duration, number, t } from './i18n/messages'
import './cabin.css'

type Props = { f:Fixtures; sound:FarmAudio }
const sections = [
  ['wood','Màu gỗ'],['fabric','Vải bọc'],['curtain','Rèm cửa'],['sofa','Sofa'],['quilt','Chăn ga'],
  ['rug','Thảm'],['shade','Chụp đèn'],['print','Tranh treo'],['leaf','Cây cảnh'],['glaze','Đồ gốm'],
] as const
const textiles=['Vải lanh','Nhung','Lụa','Len'] as const
const lamps = [['room-light','Đèn phòng'],['nightstand','Đèn đầu giường']] as const
const modes = [['auto','Tự động'],['on','Bật'],['off','Tắt']] as const

function Finishes({f,sound}:Props) {
  const [failed,warn]=useState(false)
  const [,render]=useReducer(n=>n+1,0)
  return <div className="finish-list">
    {failed && <div role="status">{t('Không thể lưu.')}</div>}
    {lamps.map(([id,label])=><div key={id}>
      <b>{t(label)}</b>
      {modes.map(([mode,title])=><button key={mode} aria-pressed={(f.lights.get(id) ?? 'auto')===mode}
        onClick={()=>{f.lights.set(id,mode);sound.play('click');render()}}>{t(title)}</button>)}
    </div>)}
    {sections.map(([id,label])=><div key={id} role="group" aria-label={t(label)}>
      <b>{t(label)}</b>
      {textiles.map((name,i)=><button key={i} aria-pressed={f.style[id]===i}
        aria-label={id==='fabric' ? t(name) : t(label)+' '+number(i+1)}
        onClick={()=>{warn(!f.customize(id,i));sound.play('cloth');render()}}>
        {id==='fabric' ? t(name) : <i style={{background:['#f3ce91','#70ab93','#d57e60','#899ebf'][i]}}/>}
      </button>)}
    </div>)}
  </div>
}

function Bedtime({sound,fold}:Props & {fold:()=>void}) {
  const [minutes,choose]=useState(0)
  const [asleep,sleep]=useState(false)
  const [rang,ring]=useState(false)
  const opener=useRef<HTMLButtonElement>(null)
  const wake=useRef<HTMLButtonElement>(null)
  useLayoutEffect(()=>{
    if (!asleep) return
    const button=wake.current!
    button.focus()
    // Keep the pause shortcut and real dialogs available, but don't send
    // keys through the closed eyes to the toolbar or to a hidden alarm.
    function key(e:KeyboardEvent) {
      if (e.key==='Escape' || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return
      e.stopPropagation()
      if (!e.repeat && (e.key==='Enter' || e.key===' ') && e.target===button) return
      e.preventDefault()
      if (e.key==='Tab') button.focus()
    }
    window.addEventListener('keydown',key,true)
    return ()=>{
      window.removeEventListener('keydown',key,true)
    }
  },[asleep])
  function openEyes() {
    sleep(false)
    opener.current?.focus()
  }
  useEffect(()=>{
    if (!asleep || !minutes) return
    const timer=window.setTimeout(()=>{
      openEyes()
      choose(0)
      ring(true)
      sound.alarm()
    },minutes*60000)
    return ()=>clearTimeout(timer)
  },[asleep,minutes,sound])
  return <>
    <button aria-label={t('Báo thức')} aria-pressed={minutes>0}
      onClick={()=>{ring(false);choose(minutes===0 ? 1 : minutes===1 ? 5 : minutes===5 ? 15 : 0)}}>
      {t('Báo thức')} · {minutes ? duration(minutes,'minute') : t('Tắt')}
    </button>
    <button ref={opener} onKeyDown={e=>{if(e.repeat) e.preventDefault()}} onClick={()=>{fold();ring(false);sleep(true)}}>{t('Nhắm mắt')}</button>
    {rang && <strong role="status">{t('Đã đến giờ')}</strong>}
    {asleep && <button ref={wake} className="closed-eyes" onClick={openEyes}>{t('Thức dậy')}</button>}
  </>
}

export function WindowActions({f,sound}:Props) {
  const [,render]=useReducer(n=>n+1,0)
  return <>
    <button data-curtain onClick={()=>{f.curtains=!f.curtains;sound.play('cloth');render()}}>
      {f.curtains ? t('Mở rèm') : t('Khép rèm')}
    </button>
    <button data-pane onClick={()=>{f.glassOpen=!f.glassOpen;sound.play('slide');render()}}>
      {f.glassOpen ? t('Khép kính') : t('Mở kính')}
    </button>
  </>
}

export function Cabin({f,sound,aim,hidden}:Props & {aim:string;hidden:boolean}) {
  const [open,toggle]=useState(false)
  const [,render]=useReducer(n=>n+1,0)
  const seat=f.rest?.body.id
  return <div className="cabin-tools" hidden={hidden}>
    <button aria-expanded={open} aria-label={t('Nội thất')} title={t('Nội thất')} onClick={()=>toggle(!open)}>
      <Picture name="home"/>{open ? t('Đóng') : ''}
    </button>
    {seat==='bed' && <Bedtime f={f} sound={sound} fold={()=>toggle(false)}/>}
    {open ? <Finishes f={f} sound={sound}/> :
      seat==='sofa' ? <>
        <button aria-pressed={f.reclined} onClick={()=>{f.reclined=!f.reclined;sound.play('cloth');render()}}>{t('Ngả lưng')}</button>
        <button aria-pressed={f.blanket} onClick={()=>{f.blanket=!f.blanket;sound.play('cloth');render()}}>{t('Đắp chăn')}</button>
      </> :
      aim==='hearth' || seat==='fireside' ? <>
        <button disabled={f.logs>=3 && f.fire} onClick={()=>{f.stoke();sound.play('wood');render()}}>
          {t('Thêm củi')} · {number(f.logs)}/3</button>
        <button aria-pressed={f.fire} onClick={()=>{
          f.flame=f.fire ? f.flame%3+1 : 1
          f.fire=true
          sound.play('click')
          render()
        }}>{t('Lò sưởi')} · {f.fire ? t((['Thấp','Vừa','Cao'] as const)[f.flame-1]!) : t('Tắt')}</button>
      </> : (aim==='window-seat' || aim==='picture-latch') && <WindowActions f={f} sound={sound}/>}
  </div>
}
