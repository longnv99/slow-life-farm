import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import type { FarmAudio } from '../audio/farm'
import type { FarmSession } from '../farm/session'
import { getSpecies, specimenId, type FishSpecimen } from '../fishing/catalog'
import { tankCapacity, tankCost, tankIssue, tankLimit } from '../fishing/aquarium'
import { adjust } from '../inventory/items'
import { Favorite, Portrait, context, formName, measures, quality, speciesName, useStockTap } from './FishDetails'
import { Choice, Picture, Toast } from './cozy/Cozy'
import { CozySelect, NavIcon } from './cozy/Controls'
import { decimal, display, money, number, t } from './i18n/messages'
import './aquarium.css'

const layouts=['Vịnh xanh','Bờ sỏi','Vườn đá','Lau đỏ'] as const
const lights = {auto:'Đèn tự động',day:'Đèn ban ngày',night:'Đèn ban đêm'} as const
const points = (fish: FishSpecimen[]) => fish.reduce((n,s)=>n+tankCost(s),0)
const capacity = (fish: FishSpecimen[]) => decimal(points(fish)/10) + '/' + number(tankCapacity/10) + ' ' + t('điểm') + ' · ' + number(fish.length) + '/' + number(tankLimit) + ' ' + t('con')

export function Aquarium({session,close,sound}: {session: FarmSession; close: ()=>void; sound: FarmAudio}) {
  const [manage, setManage] = useState(false)
  const [light, setLight] = useState(session.tankLight)
  const [layout,setLayout]=useState(session.fixtures.style.tank)
  const [failed,warn]=useState(false)
  const [follow,setFollow]=useState(false)
  const [notice,setNotice]=useState('')
  const view=useRef<HTMLDivElement>(null)
  const feedback=useRef(0)
  const waking=useRef(false)
  const [real, setReal] = useState(session.trueSize)
  const [uid, select] = useState('')
  const tank = session.inspection.specimens.filter(s=>s.location==='tank')
  const fish = tank.find(s=>s.uid===uid)
  const launcher = useRef<HTMLButtonElement>(null)
  useLayoutEffect(()=>{
    session.selectedFish = fish?.uid ?? ''
    session.followFish = follow && !!fish && !manage
    return ()=>{session.selectedFish='';session.followFish=false}
  },[fish,follow,manage,session])
  useLayoutEffect(()=>{
    const panel=view.current
    if (!panel) return
    let timeout=0
    const fade=()=>{
      if (!(CSS.supports('selector(:open)') && panel.querySelector('select:open'))) panel.dataset.quiet=''
    }
    const wake=(event?:Event)=>{
      if (event?.type==='pointerdown') waking.current=panel.dataset.quiet!==undefined
      if (event instanceof KeyboardEvent && panel.dataset.quiet!==undefined &&
          (event.key==='Enter' || event.key===' ')) event.preventDefault()
      delete panel.dataset.quiet
      clearTimeout(timeout)
      timeout=window.setTimeout(fade,4200)
    }
    const activity=['pointerdown','pointermove','focusin','focusout','change']
    window.addEventListener('keydown',wake,true)
    for (const name of activity) panel.addEventListener(name,wake)
    wake()
    return ()=>{
      window.removeEventListener('keydown',wake,true)
      for (const name of activity) panel.removeEventListener(name,wake)
      clearTimeout(timeout)
    }
  },[manage])
  useLayoutEffect(()=>()=>{clearTimeout(feedback.current);delete session.tankGesture},[session])

  function gesture(action:'feed'|'tap') {
    // This panel pauses the farm. Unlock the gesture without resuming radio.
    sound.unlock(true)
    sound.play(action==='feed'?'feed':'china')
    session.tankGesture=action
    setFollow(false)
    setNotice(t(action==='feed'?'Đã rắc thức ăn':'Đã gõ nhẹ'))
    clearTimeout(feedback.current)
    feedback.current=window.setTimeout(()=>setNotice(''),1600)
  }

  function cycle(direction: number) {
    if (!tank.length) return
    const index = fish ? tank.indexOf(fish) : direction > 0 ? -1 : 0
    select(tank[(index+direction+tank.length)%tank.length]!.uid)
  }
  function pick(e: MouseEvent<HTMLDivElement>) {
    if (waking.current || e.target !== e.currentTarget) return
    const bounds = document.querySelector('.scene canvas')?.getBoundingClientRect()
    if (bounds?.width && bounds.height) {
      const id=session.pickFish?.(2*(e.clientX-bounds.left)/bounds.width-1,1-2*(e.clientY-bounds.top)/bounds.height)
      if (!id) setFollow(false)
      select(id ?? '')
    }
  }

  if (manage) return <TankManager session={session} tank={tank} selected={uid} done={id=>{
    select(id)
    setManage(false)
    requestAnimationFrame(()=>launcher.current?.focus({preventScroll:true}))
  }}/>
  return <div ref={view} className="tank-view" onClick={pick}>
    <div className="tank-controls">
      <div className="tank-stats"><h2 id="pause-heading">{t('Bể thủy sinh')}</h2>
        {failed ? <span role="status">{t('Không thể lưu.')}</span> : capacity(tank)}
      </div>
      <CozySelect aria-label={t('Bố cục bể')} value={layout} onChange={e=>{
        const value=Number(e.target.value)
        warn(!session.fixtures.customize('tank',value))
        setLayout(value)
      }}>{layouts.map((name,i)=><option key={name} value={i}>{t(name)}</option>)}</CozySelect>
      <CozySelect aria-label={t('Đèn bể cá')} value={light} onChange={e=>{
        const key = e.target.value as keyof typeof lights
        session.tankLight = key
        setLight(key)
      }}>{(Object.keys(lights) as Array<keyof typeof lights>).map(key=>
        <option key={key} value={key}>{t(lights[key])}</option>)}</CozySelect>
      <CozySelect aria-label={t('Cỡ')} value={real?'real':'view'} onChange={e=>{
        session.trueSize = e.target.value==='real'
        setReal(session.trueSize)
      }}>
        <option value="view">{t('Cỡ dễ ngắm')}</option>
        <option value="real">{t('Đúng tỉ lệ')}</option>
      </CozySelect>
      <button aria-label={t('Đóng')} className="close-stock" onClick={close}><NavIcon name="close"/></button>
    </div>
    <div className="tank-controls">
      {tank.length>0 && <>
        <button className="close-stock" aria-label={t('Cá trước')} onClick={()=>cycle(-1)}><NavIcon name="back"/></button>
        <div className="tank-readout" aria-live="polite">
          {notice || (fish ? <><b>{speciesName(fish)} · {formName(fish)}</b>
            <div>{measures(fish)} · #{specimenId(fish)}</div></> : t('Chọn cá để ngắm'))}
        </div>
        <button className="close-stock" aria-label={t('Cá tiếp theo')} onClick={()=>cycle(1)}><NavIcon name="next"/></button>
        <div className="tank-tools">
          <button title={t('Cho ăn')} aria-label={t('Cho ăn')} onClick={()=>gesture('feed')}>
            <Picture name="seed"/><span>{t('Cho ăn')}</span>
          </button>
          <button title={t('Gõ kính')} aria-label={t('Gõ kính')} onClick={()=>gesture('tap')}>
            <Picture name="hand"/><span>{t('Gõ kính')}</span>
          </button>
          <button title={t('Theo cá')} aria-label={t('Theo cá')} aria-pressed={follow} onClick={()=>{
            if (!fish) cycle(1)
            setFollow(!follow)
          }}>
            <Picture name="inspect"/><span>{t('Theo cá')}</span>
          </button>
        </div>
      </>}
      <button className="primary" ref={launcher} onClick={()=>{setFollow(false);setManage(true)}}>
        <Picture name="fish"/>{t('Quản lý cá')}
      </button>
    </div>
  </div>
}

function TankManager({session,tank,selected,done}: {
  session: FarmSession; tank: FishSpecimen[]; selected: string; done: (uid:string)=>void
}) {
  const farm = session.inspection
  const [fromBag, setBag] = useState(!tank.length)
  const bag = farm.specimens.filter(s=>s.location==='bag')
  const list = fromBag ? bag : tank
  const [uid, select] = useState(selected)
  const [rows,showRows] = useState(tankLimit)
  const chosen = list.find(s=>s.uid===uid) ?? list[0]
  const [notice, report] = useState('')
  const [busy,setBusy] = useState(false)
  const disabled = busy || !session.writable || session.inventoryPending
  const proposed = chosen && fromBag ? tank.concat(chosen) : tank
  const issue = !chosen ? '' : fromBag ? tankIssue(proposed) :
    adjust(farm.inventory,{[getSpecies(chosen.speciesId).key]:1}) ? '' : 'Túi đầy'
  const back = useRef<HTMLButtonElement>(null)
  const accept = useStockTap()
  useLayoutEffect(()=>{
    session.setManagingTank(true)
    back.current?.focus({preventScroll:true})
    return ()=>session.setManagingTank(false)
  },[session])
  useLayoutEffect(()=>{
    back.current?.closest('.tank-manager')?.querySelector('.tank-list [aria-pressed=true]')?.scrollIntoView({block:'nearest'})
  },[fromBag,chosen])
  async function act(fish: FishSpecimen, action: 'protect'|'unprotect'|'stock'|'retrieve') {
    if (disabled || session.exchanging) return
    if ((action==='stock' || action==='retrieve') && !accept(action)) return
    setBusy(true)
    const error = await session.fishAction(fish.uid, fromBag?'bag':'tank', action)
    report(error || ({stock:'Đã thả vào bể',retrieve:'Đã lấy ra túi',protect:'Yêu thích',unprotect:'Bỏ yêu thích'} as const)[action])
    if (!error && (action==='stock' || action==='retrieve')) {
      // Stay on the same side for stocking a shoal, and select a nearby row.
      const at = list.indexOf(fish)
      select((list[at+1] ?? list[at-1])?.uid ?? '')
    }
    setBusy(false)
  }
  return <div className="tank-manager fish-actions" aria-busy={busy}>
    <div className="panel-title">
      <h2 id="pause-heading"><Picture name="fish"/>{t('Bể thủy sinh')}</h2>
      <div className="tank-capacity">
        <b>{capacity(tank)}</b>
        <progress aria-label={t('điểm')} value={points(tank)} max={tankCapacity}/>
      </div>
      <button ref={back} data-dismiss="" disabled={busy} className="back" aria-label={t('Ngắm bể cá')}
        onClick={()=>done(fromBag ? selected : chosen?.uid ?? '')}>
        <NavIcon name="back"/><span>{t('Ngắm bể cá')}</span>
      </button>
    </div>
    <div className="tank-body">
      <div className="tank-pick">
        <div className="stock-tabs">
          {[false,true].map(b=><Choice key={Number(b)} selected={b===fromBag} disabled={busy}
            onClick={()=>{setBag(b);select('');showRows(tankLimit);report('')}}>
            <Picture name={b?'bag':'fish'}/><span>{b?t('Túi'):t('Trong bể')} · {number(b?bag.length:tank.length)}</span>
          </Choice>)}
        </div>
        <div className="tank-list">
          {!list.length && <p>{t(fromBag ? 'Túi chưa có cá rõ dạng.' : 'Chọn cá từ túi để thả vào bể.')}</p>}
          {list.slice(0,rows).map(s=><Choice key={s.uid} selected={s.uid===chosen?.uid} disabled={busy} onClick={()=>{select(s.uid);report('')}}>
            <Portrait form={s.formId}/>
            <span><b>{s.favorite && '♥ '}{formName(s)}</b> · #{specimenId(s)}<br/>{measures(s)}</span>
            <b>{decimal(tankCost(s)/10)}<br/>{t('điểm')}</b>
          </Choice>)}
          {list.length>rows && <button className="more-fish" onClick={()=>showRows(rows+tankLimit)}>
            {t('Xem')} +{number(Math.min(tankLimit,list.length-rows))}
          </button>}
        </div>
      </div>
      <section className="tank-detail" aria-live="polite">
        {chosen ? <>
          <div className="fish-identity">
            <Portrait form={chosen.formId}/>
            <div><strong>{speciesName(chosen)}</strong><br/>{formName(chosen)} · {quality(chosen)}</div>
            <Favorite fish={chosen} busy={disabled} toggle={()=>void act(chosen,chosen.favorite?'unprotect':'protect')}/>
          </div>
          <b>{measures(chosen)} · {money(chosen.coins)}</b>
          <div>{context(chosen)} · #{specimenId(chosen)}</div>
          <p>{display(getSpecies(chosen.speciesId).tank.displayHint)}</p>
          <b>{decimal(tankCost(chosen)/10)} {t('điểm')} {fromBag && ' → '+capacity(proposed)}</b>
          {issue && <div className="tank-issue">{display(issue)}</div>}
        </> : <><Picture name="fish"/><b>120 × 45 × 45 cm</b><p>{t('Chỉ cá rõ dạng mới có thể vào bể.')}</p></>}
      </section>
    </div>
    <div className="bar">
      <Toast>{display(busy?'Đang lưu…':notice)}</Toast>
      <button className="primary" disabled={disabled || !chosen || !!issue}
        onClick={e=>{if(chosen && e.detail<2)void act(chosen,fromBag?'stock':'retrieve')}}>
        <Picture name={fromBag?'fish':'bag'}/>{t(fromBag?'Thả vào bể':'Lấy ra túi')}
      </button>
    </div>
  </div>
}
