import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import type { Fixtures } from '../world/fixtures'
import type { FarmAudio } from '../audio/farm'
import { duration, number, t } from './i18n/messages'
import './cabin.css'

type Props = { f:Fixtures; sound:FarmAudio }

function Bedtime({sound}:Pick<Props,'sound'>) {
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
    <button ref={opener} onKeyDown={e=>{if(e.repeat) e.preventDefault()}} onClick={()=>{ring(false);sleep(true)}}>{t('Nhắm mắt')}</button>
    {rang && <strong role="status">{t('Đã đến giờ')}</strong>}
    {asleep && <button ref={wake} className="closed-eyes" onClick={openEyes}>{t('Thức dậy')}</button>}
  </>
}

export function Cabin({f,sound,aim,hidden}:Props & {aim:string;hidden:boolean}) {
  const [,render]=useReducer(n=>n+1,0)
  const seat=f.rest?.body.id
  const hearth=aim==='hearth' || seat==='fireside'
  if (seat!=='bed' && seat!=='sofa' && !hearth) return null
  return <div className="cabin-tools" hidden={hidden}>
    {seat==='bed' ? <Bedtime sound={sound}/> :
      seat==='sofa' ? <>
        <button aria-pressed={f.reclined} onClick={()=>{f.reclined=!f.reclined;sound.play('cloth');render()}}>{t('Ngả lưng')}</button>
        <button aria-pressed={f.blanket} onClick={()=>{f.blanket=!f.blanket;sound.play('cloth');render()}}>{t('Đắp chăn')}</button>
      </> :
      <>
        <button disabled={f.logs>=3 && f.fire} onClick={()=>{f.stoke();sound.play('wood');render()}}>
          {t('Thêm củi')} · {number(f.logs)}/3</button>
        <button aria-pressed={f.fire} onClick={()=>{
          f.flame=f.fire ? f.flame%3+1 : 1
          f.fire=true
          sound.play('click')
          render()
        }}>{t('Lò sưởi')} · {f.fire ? t((['Thấp','Vừa','Cao'] as const)[f.flame-1]!) : t('Tắt')}</button>
      </>}
  </div>
}
