import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Paw } from './Companion'
import type { Radio } from '../audio/radio'
import type { Input } from '../input/input'
import { keyName } from '../input/controls'
import { Slider } from './cozy/Cozy'
import { CozySelect, NavIcon } from './cozy/Controls'
import { duration, t } from './i18n/messages'
import './radio.css'

const icons = {
  play:'M6 4v16l13-8Z',pause:'M6 4h4v16H6ZM14 4h4v16h-4Z',
  next:'M4 5v14l11-7ZM17 5h2v14h-2Z',previous:'M20 5v14L9 12ZM5 5h2v14H5Z',
  speaker:'M2 9h4l5-5v16l-5-5H2Z M15 9q3 3 0 6M18 5q7 7 0 14',
  shuffle:'M2 6h3c6 0 7 12 13 12h4m-3-3 3 3-3 3M2 18h3q2 0 4-3m5-6q2-3 4-3h4m-3-3 3 3-3 3',
  repeat:'M2 12a6 6 0 0 1 6-6h12l-3-3m0 6 3-3M22 12a6 6 0 0 1-6 6H4l3 3m0-6-3 3',
  bars:'M3 18v-6m5 6V5m5 13V9m5 9V7m4 11v-5',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  tea:'M3 9h14v3q0 7-7 7t-7-7ZM17 10q8-1 2 5h-3M3 21h15M7 6q-2-2 0-4m5 4q-2-2 0-4',
  camera:'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  glass:'M3 3h18v17H3z M12 3v17M3 10h18M1 21h22',
  down:'m5 9 7 7 7-7',
  stand:'M6 10l6-6 6 6M12 4v13M5 20h14',
}
function Glyph({name}:{name:keyof typeof icons}) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" strokeWidth={name==='bars'?2.8:2.2}>
    <path d={icons[name]} fill={['play','pause','next','previous','speaker'].includes(name)?'currentColor':'none'}/>
  </svg>
}
function stamp(seconds:number) {
  const pad=(n:number)=>String(Math.floor(n)).padStart(2,'0')
  return pad(seconds/60)+':'+pad(seconds%60)
}
function Cover({src}:{src:string|undefined}) {
  const [failed,setFailed]=useState('')
  return <span className="album">{src && failed!==src &&
    <img loading="lazy" alt="" src={src} onError={()=>setFailed(src)}/>}</span>
}
type Props = {radio:Radio}
function Toggle({radio,active}:{radio:Radio;active:boolean}) {
  return <button className="transport" aria-label={active?t('Tạm dừng'):t('Phát')}
    onClick={()=>radio.toggle()}><Glyph name={active?'pause':'play'}/></button>
}

export function Player({radio,close,low}:Props & {close:()=>void;low:boolean}) {
  const ref=useRef<HTMLDialogElement>(null)
  const list=useRef<HTMLDivElement>(null)
  const state=useSyncExternalStore(radio.subscribe,radio.snapshot)
  const {tracks,index,elapsed,volume,status,repeat,shuffle,failed,playing,pending}=state
  const track=tracks[index]
  const length=state.duration
  useLayoutEffect(()=>{
    const panel=ref.current!
    panel.showModal()
    void radio.load()
    return ()=>panel.close()
  },[radio])
  useLayoutEffect(()=>{
    list.current?.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'})
  },[track])
  const loop=repeat==='one'?t('Lặp một bài'):repeat==='all'?t('Lặp tất cả'):t('Lặp')
  return <dialog className="cozy radio" ref={ref} data-low={low} aria-labelledby="radio-heading"
    onCancel={e=>{e.preventDefault(); close()}}>
    <div className="radio-head">
      <span className="receiver" aria-hidden="true"><i/><i/></span>
      <h2 id="radio-heading">{t('Radio ven hồ')}</h2>
      <button className="radio-close" aria-label={t('Đóng')} onClick={close}><NavIcon name="close"/></button>
    </div>
    {track ? <div className="radio-body">
      <div className="radio-track">
        <Cover src={track.cover}/>
        <strong title={track.title} aria-live="polite">{failed?t('Không phát được bài này.'):track.title}</strong>
        <div className="seek">
          <span>{stamp(elapsed)}</span>
          <Slider aria-label={t('Tua')} min={0} max={length || 1} step={.1} disabled={!length}
            value={elapsed} aria-valuetext={stamp(elapsed)} onChange={e=>radio.seek(e.target.valueAsNumber)}/>
          <span>{stamp(length || track.duration || 0)}</span>
        </div>
        <div className="transport-row">
          <button aria-label={t('Ngẫu nhiên')} aria-pressed={shuffle} onClick={()=>radio.shuffle()}><Glyph name="shuffle"/></button>
          <button aria-label={t('Bài trước')} onClick={()=>radio.skip(-1)}><Glyph name="previous"/></button>
          <Toggle radio={radio} active={playing || pending}/>
          <button aria-label={t('Bài sau')} onClick={()=>radio.skip(1)}><Glyph name="next"/></button>
          <button aria-label={loop} title={loop} aria-pressed={repeat!=='off'} onClick={()=>radio.repeat()}>
            <Glyph name="repeat"/>{repeat==='one' && <small>1</small>}
          </button>
        </div>
      </div>
      <div className="radio-list">
        <h3>{t('Danh sách phát')}</h3>
        <div ref={list} className="tracks">
          {tracks.map((item,i)=><button key={item.id} aria-current={index===i} title={item.title}
            onClick={()=>radio.play(i)}>
            <span>{index===i && <Glyph name={playing?'bars':'play'}/>}</span>
            <Cover src={item.cover}/><b>{item.title}</b>
            <span>{(index===i && length) ? stamp(length) : item.duration ? stamp(item.duration) : '–'}</span>
          </button>)}
        </div>
        <label className="radio-volume"><Glyph name="speaker"/><b>{t('Âm lượng')}</b>
          <Slider aria-label={t('Âm lượng')} value={volume} onChange={e=>radio.volume(e.target.valueAsNumber)}/>
          <span>{volume}%</span>
        </label>
        <label className="radio-sleep"><Glyph name="clock"/>{t('Hẹn tắt')}
          <CozySelect aria-label={t('Hẹn tắt')} value={state.timer}
            onChange={e=>radio.sleep(Number(e.target.value) as 0|15|30|60)}>
            {[0,15,30,60].map(m=><option key={m} value={m}>{m ? duration(m,'minute') : t('Tắt')}</option>)}
          </CozySelect>
        </label>
      </div>
    </div> : <div className="radio-empty" role="status">
      <span className="lake-mark"/>
      {status==='error' ? <>{t('Không đọc được danh sách phát.')}
        <button onClick={()=>void radio.load()}>{t('Thử lại')}</button></> :
        status==='ready' ? <><b>{t('Âm thanh thiên nhiên')}</b>
          {t('Chưa có bài hát. Đóng bảng để nghe thiên nhiên hoặc thêm bài vào playlist.json.')}
        </> : t('Đang tải')}
    </div>}
  </dialog>
}

type SeatMenu='window'|'drinks'

export function Relax({radio,windowActions,read,input,open,camera,sipping,dialog,seatCat,stroking}:Props & {
  windowActions:React.ReactNode; read:()=>void; seatCat:boolean; stroking:boolean; camera:()=>void
  input:Input; open:()=>void; sipping:boolean; dialog:boolean
}) {
  const root=useRef<HTMLDivElement>(null)
  const [menu,show]=useState<SeatMenu>()
  const busy=sipping || stroking
  const toggle=(next:SeatMenu)=>show(previous=>previous===next ? undefined : next)
  function drink(kind:'tea'|'coffee'|'cocoa') {
    if (!busy) input.send(kind)
    show(undefined)
  }
  const {tracks,index,playing,pending,failed}=useSyncExternalStore(radio.subscribe,radio.snapshot)
  const track=tracks[index]
  const keys=input.controls.bindings
  useLayoutEffect(()=>{
    if (dialog) return
    const node=root.current!
    // The two choices share a single open group. Close it before the
    // global pause shortcut, without stealing mapped seat controls.
    function dismiss(e:KeyboardEvent) {
      const trigger=node.querySelector<HTMLButtonElement>('[aria-expanded=true]')
      if (trigger && e.key==='Escape' && !e.defaultPrevented) {
        e.preventDefault()
        show(undefined)
        trigger.focus()
      }
    }
    let timeout:number
    let keyboard=!!node.querySelector(':focus-visible')
    function wake() {
      clearTimeout(timeout)
      node.inert=false
      if (!keyboard) timeout=window.setTimeout(()=>{node.inert=true;show(undefined)},4300)
    }
    function pointer(e:PointerEvent) {
      if (e.type==='pointerdown' && (!(e.target instanceof Node) || !node.contains(e.target))) show(undefined)
      if (e.type==='pointerdown' || e.movementX || e.movementY) keyboard=false
      wake()
    }
    function key(e:KeyboardEvent) {
      if (e.altKey || e.metaKey || e.ctrlKey || e.isComposing || e.defaultPrevented) return
      const hidden=node.inert
      keyboard=true
      wake()
      const action=input.action(e.code)
      const backward=e.key==='Tab' && e.shiftKey
      if (action==='slot7' && !backward) return
      if (hidden) {
        e.preventDefault()
        node.querySelector('button')?.focus()
        return
      }
      // Explicit seat bindings take precedence, including Space and Tab.
      // Shift+Tab still gives keyboard users a way to cycle backward.
      if (!backward &&
          (action==='slot1' || action==='slot2' || (action==='slot3' && node.querySelector('[data-pet]')) || action==='act' || action==='cancel')) {
        e.preventDefault()
        if (e.repeat) return
        show(undefined)
        if (action==='slot1') {
          const opener=node.querySelector('button')
          opener?.focus()
          opener?.click()
        }
        else if (action==='slot3') node.querySelector<HTMLButtonElement>('[data-pet]')?.click()
        else input.send(action==='slot2'?'tea':'stand')
      } else if (e.key==='Tab') {
        const buttons=Array.from(node.querySelectorAll<HTMLButtonElement>('button:enabled')).filter(b=>b.getClientRects().length)
        const i=buttons.indexOf(document.activeElement as HTMLButtonElement)
        e.preventDefault()
        const next=e.shiftKey ? (i<=0?buttons.length-1:i-1) : (i+1)%buttons.length
        buttons[next]?.focus()
      } else if (e.key==='Enter' || e.key===' ') {
        if (e.repeat) e.preventDefault()
      }
    }
    wake()
    window.addEventListener('keydown',dismiss,true)
    window.addEventListener('keydown',key)
    window.addEventListener('pointermove',pointer,true)
    window.addEventListener('pointerdown',pointer,true)
    return ()=>{
      clearTimeout(timeout)
      window.removeEventListener('keydown',dismiss,true)
      window.removeEventListener('keydown',key)
      window.removeEventListener('pointermove',pointer,true)
      window.removeEventListener('pointerdown',pointer,true)
    }
  },[input,dialog])
  return <div className="relax" ref={root} data-player={dialog}>
    <div className="mini">
      <button aria-label={t('Radio ven hồ')} onClick={()=>{show(undefined);open()}}>
        <Glyph name="bars"/><b>{failed?t('Không phát được bài này.'):track?.title ?? t('Radio ven hồ')}</b>
        <kbd className="keyboard">{keyName(keys.slot1)}</kbd>
      </button>
      {!dialog && track && <Toggle radio={radio} active={playing || pending}/>}
    </div>
    {seatCat && <button className="seat-pet" aria-label={t('Vuốt ve')} data-pet disabled={busy} onClick={()=>{show(undefined);input.send('petCat')}}>
      <Paw/><span>{t('Vuốt ve')}</span><kbd className="keyboard">{keyName(keys.slot3)}</kbd>
    </button>}
    <div className="relax-actions" role="group" aria-label={t('Ghế cửa sổ')}>
      <div className="seat-group">
        <button aria-expanded={menu==='window'} aria-controls="seat-window" onClick={()=>toggle('window')}>
          <Glyph name="glass"/><span>{t('Cửa sổ')}</span><Glyph name="down"/>
        </button>
        <div id="seat-window" className="seat-menu" hidden={menu!=='window'}>{windowActions}</div>
      </div>
      <div className="seat-group">
        <button disabled={busy} aria-expanded={menu==='drinks'} aria-controls="seat-drinks" onClick={()=>toggle('drinks')}>
          <Glyph name="tea"/><span>{t('Đồ uống')}</span><Glyph name="down"/>
        </button>
        <div id="seat-drinks" className="seat-menu" hidden={menu!=='drinks'}>
          <button disabled={busy} onClick={()=>drink('tea')} aria-label={t('Uống trà')}>
            {t('Trà nóng')}<kbd className="keyboard">{keyName(keys.slot2)}</kbd>
          </button>
          <button disabled={busy} onClick={()=>drink('coffee')}>{t('Cà phê')}</button>
          <button disabled={busy} onClick={()=>drink('cocoa')}>{t('Cacao')}</button>
        </div>
      </div>
      <button disabled={busy} onClick={()=>{show(undefined);read()}}><Glyph name="book"/><span>{t('Đọc sách')}</span></button>
      <button data-testid="seat-camera" disabled={busy} onClick={()=>{show(undefined);camera()}} aria-label={t('Máy ảnh')}>
        <Glyph name="camera"/><span>{t('Chụp ảnh')}</span><kbd className="keyboard">{keyName(keys.slot7)}</kbd>
      </button>
      <button className="seat-stand" aria-label={t('Đứng lên')} onClick={()=>input.send('stand')}>
        <Glyph name="stand"/><span>{t('Đứng lên')}</span><kbd className="keyboard">{keyName(keys.act)}</kbd>
      </button>
    </div>
  </div>
}
