import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import type { Input } from '../../input/input'
import { filmFilter, films } from '../../memories/lens'
import { m } from './messages'
import { usePhotoKeys } from './photo'
import { locale } from '../i18n/locale'

type Props = {
  input:Input; touch:boolean; raising:boolean
  film:number; setFilm:(value:number)=>void
  zoom:number; setZoom:(value:number)=>void
  close:()=>void; capture:()=>void
}
type Point = { x:number; y:number }
const distance = (a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y)

export function Finder({input,touch,raising,film,setFilm,zoom,setZoom,close,capture}:Props) {
  const [hints,setHints] = useState(true)
  const [touchHint,setTouchHint] = useState<'pinch' | typeof films[number]['label']>('pinch')
  const [visible,setVisible] = useState(true)
  const root = useRef<HTMLDivElement>(null)
  const points = useRef(new Map<number,Point>())
  const dragged = useRef(false)
  const pinch = useRef({ span:1, zoom:1 })
  const selected = films[film]!
  const factor = zoom.toLocaleString(locale,{maximumFractionDigits:2})+'×'
  function magnify(next:number) {
    setZoom(Math.min(3,Math.max(1,Math.round(next*100)/100)))
  }
  function chooseFilm(index:number) {
    setFilm(index)
    if (touch) {
      setTouchHint(films[index]!.label)
      setHints(true)
    }
  }
  function changeFilm(delta:number) {
    chooseFilm((film+delta+films.length)%films.length)
  }
  useLayoutEffect(()=>{
    if (raising) return
    const scene = root.current!.closest('main')!.querySelector('.scene canvas') as HTMLCanvasElement
    scene.style.filter = filmFilter(selected)
    return ()=>{scene.style.filter=''}
  },[raising,selected])
  useLayoutEffect(()=>{
    if (raising || !visible || !hints) return
    const timer = window.setTimeout(()=>setHints(false),touchHint==='pinch' ? 4000 : 1500)
    return ()=>window.clearTimeout(timer)
  },[raising,visible,hints,touchHint])
  usePhotoKeys(e=>{
    if (raising) return
    switch (e.code) {
      case 'KeyE': capture(); break
      case 'KeyH': setTouchHint('pinch'); setVisible(!visible); setHints(true); break
      case 'ArrowRight': changeFilm(1); break
      case 'ArrowLeft': changeFilm(-1); break
      case 'Equal': case 'NumpadAdd': magnify(zoom+.25); break
      case 'Minus': case 'NumpadSubtract': magnify(zoom-.25); break
      default: return
    }
    e.preventDefault()
  })

  function move(e:PointerEvent) {
    const map = points.current
    const point = map.get(e.pointerId)
    if (!point) return
    const next = {x:e.clientX,y:e.clientY}
    const other = Array.from(map.values()).find(p=>p!==point)
    if (other) {
      dragged.current=true
      // Derive each sample from the start of the gesture. Rounding each
      // incremental ratio would swallow small moves and stale state updates.
      magnify(pinch.current.zoom*distance(other,next)/pinch.current.span)
    } else {
      if (!dragged.current && distance(point,next)<4) return
      dragged.current=true
      input.look((next.x-point.x)/zoom,(next.y-point.y)/zoom,e.pointerType!=='mouse')
    }
    map.set(e.pointerId,next)
  }

  return <div ref={root} className="finder" data-hints={hints} data-touch={touch}
    onContextMenu={e=>e.preventDefault()}
    onPointerUp={e=>{
      // A second thumb can press the shutter while the first is still aiming.
      if (e.pointerType!=='touch' || e.isPrimary) return
      const button=(e.target as Element).closest('button')
      if (button?.contains(document.elementFromPoint(e.clientX,e.clientY))) button.click()
    }}
    onWheel={e=>{if (!raising && e.deltaY && !e.ctrlKey && !e.metaKey) magnify(zoom-Math.sign(e.deltaY)*.25)}}>
    {!raising && <div className="finder-surface" style={{backgroundColor:selected.tint}}
      onPointerDown={e=>{
        if (e.button!==0 || points.current.size>=2) return
        e.currentTarget.setPointerCapture(e.pointerId)
        const next = {x:e.clientX,y:e.clientY}
        const first = points.current.values().next().value
        dragged.current=!!first
        if (first) pinch.current={span:Math.max(1,distance(first,next)),zoom}
        points.current.set(e.pointerId,next)
      }}
      onPointerMove={move}
      onPointerCancel={e=>points.current.delete(e.pointerId)}
      onLostPointerCapture={e=>points.current.delete(e.pointerId)}
      onPointerUp={e=>{
        if (!points.current.delete(e.pointerId) || dragged.current || e.button!==0) return
        if (e.pointerType==='mouse') capture()
        else if (!visible) setVisible(true)
      }}>
      <div className="finder-frame" data-testid="camera-frame">
        <i/><i/><i/><i/>
        <div className="finder-center"><i/><i/><i/><i/></div>
      </div>
    </div>}
    {visible && <button data-testid="camera-close" className="memory-glass finder-close" onClick={close}
        aria-label={touch ? m('exit') : undefined}>
        {touch ? <span aria-hidden="true"><svg viewBox="0 0 24 24" strokeWidth="2.2">
          <path d="M20 12H4m7-7-7 7 7 7"/>
        </svg></span> : <><span aria-hidden="true">←</span><kbd>X</kbd>{m('exit')}</>}
    </button>}
    {!raising && visible && <>
      <div className="finder-hint memory-glass">{touch ? m(touchHint) :
        <>{m('aim')} <span>·</span> {m('wheel')} <kbd>H</kbd>{m('guide')}</>}</div>
      <div className="finder-shutter">
        <button aria-label={m('shutter')} data-testid="shutter" onClick={capture}>
          <svg viewBox="0 0 32 32" aria-hidden="true" strokeWidth="2.1">
            <path d="M4 10h4l3-4h10l3 4h4q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V12q0-2 2-2Z"/>
            <circle cx="16" cy="17" r="6"/><path d="M25 13h1"/>
          </svg>
        </button>
        {!touch && <div className="memory-glass"><kbd>E</kbd>{m('shutter')}</div>}
      </div>
      <div className="memory-glass finder-zoom" role="group" aria-label={m('zoom')}>
        <span>{m('zoom')}</span>
        <button data-testid="zoom-out" onClick={()=>magnify(zoom-.25)} disabled={zoom<=1}>−</button>
        <output data-testid="zoom">{factor}</output>
        <button data-testid="zoom-in" onClick={()=>magnify(zoom+.25)} disabled={zoom>=3}>+</button>
      </div>
      <div className="memory-glass finder-films">
        {!touch && <button onClick={()=>changeFilm(-1)}><kbd>←</kbd></button>}
        {films.map(({label},i)=><button key={label} data-testid={'film-'+i} aria-pressed={film===i}
          aria-label={m(label)} onClick={()=>chooseFilm(i)}>{touch ? <i/> : m(label)}</button>)}
        {!touch && <button onClick={()=>changeFilm(1)}><kbd>→</kbd></button>}
      </div>
    </>}
  </div>
}
