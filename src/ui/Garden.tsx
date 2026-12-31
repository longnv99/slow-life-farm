import { NavIcon } from './cozy/Controls'
import { bagEggCount, duration, coinUnit, t, display, number } from './i18n/messages'
import { plotActions, type PlotAction } from '../farm/plotActions'
import { balance, crops, seed, varieties, type CropId } from '../farm/config'
import { rate, slots, stage, type Farm, type Plot } from '../farm/farm'
import { supplies, type Input, type Supply } from '../input/input'
import { useCompact } from './viewport'
import { useLayoutEffect, useRef, useState } from 'react'
import { ActionButton, Picture } from './cozy/Cozy'
import type { PointerEvent, MouseEvent } from 'react'
import { ids, fish } from '../fishing/config'
import { FishArt } from './Fishing'

// Browsers may suppress click after a swipe or when a second finger stays down.
export function activate(run: () => void) {
  return {
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      if (e.button === 0) run()
    },
    onClick: (e: MouseEvent<HTMLButtonElement>) => {
      if (e.detail === 0) run()
    },
  }
}

const names = {
  empty: 'Đất trống',
  tilled: 'Đã xới',
  seeded: 'Đã gieo',
  sprout: 'Nảy mầm',
  growing: 'Đang lớn',
  mature: 'Có thể hái',
}

export function Inspector({
  plot,
  farm,
  hand,
  remove,
}: {
  plot: Plot
  farm: Farm
  hand: boolean
  remove: () => void
}) {
  return (
    <aside className="inspector">
      <PlotFacts plot={plot} farm={farm}/>
      {plot.cropId && hand && <button onClick={remove}>{t("Nhổ cây")}</button>}
    </aside>
  )
}

export function PlotFacts({plot, farm, expanded = false, moistureInHeader = false}: {
  plot: Plot; farm: Farm; expanded?: boolean; moistureInHeader?: boolean
}) {
  const crop = plot.cropId && crops[plot.cropId]
  const soil = plot.moisture < balance.dry ? 'Đất khô' : 'Đủ ẩm'
  const speed = rate(plot)
  const minutes = crop && (crop.minutes - plot.growthMinutes) / speed / farm.speed
  const phase = stage(plot)
  const eta = minutes && minutes >= 1 ? '≈ ' + duration(Math.ceil(minutes),'minute') : t('< 1 phút')
  return (
    <>
      <strong>
        {display(crop ? display(crop.name) + ' · ' : '')}
        {display(names[phase])}
      </strong>
      {plot.tilled ? (
        <>
          {!moistureInHeader && <div>
            {t("Ẩm")} {number(Math.round(plot.moisture))}% · {display(soil)}
            {display(!expanded && plot.fertilized && ' · Đã bón')}
          </div>}
          {crop && (
            <>
              <progress aria-label={t("Sinh trưởng")} value={plot.growthMinutes} max={crop.minutes} />
              <div>
                {display(phase === 'mature'
                  ? t('Sản lượng ·')+' '+number(crop.yield)
                  : number(+(speed * farm.speed).toFixed(2)) + '× · ' + eta)}
                {display(crop.harvests > 1 && ' '+t('· Lứa')+' '+number(plot.harvestCount+1)+'/'+number(crop.harvests))}
              </div>
              {expanded && phase !== 'mature' && <div>{t("Sản lượng ·")} {number(crop.yield)}</div>}
            </>
          )}
        </>
      ) : (
        <div>{t("Dùng cuốc để xới đất")}</div>
      )}
      {expanded && <div>{display(!plot.tilled && t('Ẩm')+' '+number(Math.round(plot.moisture)) + '% · ')}
        {display(moistureInHeader && t(soil) + ' · ')}
        {display(plot.fertilized ? 'Đã bón phân' : 'Chưa bón phân')}</div>}
    </>
  )
}

export function Produce({ id }: { id: CropId }) {
  const crop = crops[id]
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" style={{ stroke: '#23402f', strokeWidth: 1.2 }}>
      {crop.model === 'berry' ? (
        <>
          <path fill={crop.color} d="M3 11Q4 4 16 7Q28 3 29 11Q26 26 16 30Q7 27 3 11Z" />
          <path stroke="#ffd97b" d="M9 14v2m7-1v2m7-3v2m-10 4v2m6-2v2" />
          <path fill="#709432" d="M16 6L13 1h5v4l10-2-7 5 3 4-8-3-7 3 2-5-7-4Z" />
        </>
      ) : crop.model === 'sun' ? (
        <>
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse
              key={i}
              transform={'rotate(' + i * 30 + ' 16 16)'}
              cx="16"
              cy="7"
              rx="3"
              ry="6.5"
              fill={crop.color}
            />
          ))}
          <circle cx="16" cy="16" r="7" fill="#855126" />
        </>
      ) : crop.model === 'tuber' ? (
        <>
          <path fill={crop.color} d="M5 14Q15 0 25 6Q34 13 22 24Q10 35 3 24Q1 20 5 14Z" />
          <path d="M11 16h2m5-6h2m-3 11h2M9 23h1" />
        </>
      ) : crop.model === 'squash' ? (
        <>
          <path strokeWidth="3" d="M16 10q-2-5 4-7" />
          {[9, 16, 23].map((x) => (
            <ellipse key={x} cx={x} cy="18" rx="7" ry="10" fill={crop.color} />
          ))}
        </>
      ) : crop.model === 'head' ? (
        <>
          <circle cx="16" cy="16" r="13" fill={crop.color} />
          <path fill="#679d5a" d="M17 29Q1 29 2 11Q13 12 17 29M13 29Q16 12 30 11Q32 28 13 29" />
          <path d="M7 16l8 10m10-10-9 10M10 9q8-7 13 0" />
        </>
      ) : crop.model === 'root' ? (
        <>
          <path fill="#82ad56" d="M20 13Q10 0 20 3L22 9Q27 -2 29 6L25 10Q35 11 28 15L20 13" />
          <path fill={crop.color} d="M3 29Q13 2 22 11T3 29M12 15l4 3m-7 3 3 2" />
        </>
      ) : crop.model === 'rosette' ? (
        <>
          <path
            fill={crop.color}
            d="M16 29Q5 29 5 23Q-2 16 6 12Q5 5 12 6Q16 -1 21 6Q30 5 27 13Q35 19 26 23Q24 30 16 29"
          />
          <path fill="#64a046" d="M16 29Q6 24 6 15Q24 19 16 29M16 29Q12 13 24 12Q27 26 16 29" />
        </>
      ) : (
        <>
          <circle cx="16" cy="18" r="12" fill={crop.color} />
          <path fill="#73a345" d="M16 9L13 2L18 3L18 8L26 7L20 11L22 15L16 12L10 15L12 11L6 8Z" />
        </>
      )}
    </svg>
  )
}

export function Supplies({ input, supply, farm, touch }: { touch: boolean; input: Input; supply: Supply; farm: Farm }) {
  const compact = useCompact()
  // A horizontal pan cancels the touch pointer. Commit on release so dragging
  // the strip leaves the selection alone, even while another finger moves.
  const strip = useRef<HTMLDivElement>(null)
  const tap = useRef<{pointer:number; id:Supply; x:number; y:number} | null>(null)
  // Keep all nine buttons in tab order. Focus, hover and tool changes
  // reveal the whole strip without stealing the mouse from the scene.
  useLayoutEffect(() => {
    const row = strip.current
    if (touch || !row) return
    let timer: number
    const reveal = () => {
      clearTimeout(timer)
      row.removeAttribute('data-idle')
      timer = window.setTimeout(() => row.setAttribute('data-idle',''), 3200)
    }
    reveal()
    row.addEventListener('pointerenter', reveal)
    row.addEventListener('focusin', reveal)
    return () => {
      clearTimeout(timer)
      row.removeAttribute('data-idle')
      row.removeEventListener('pointerenter', reveal)
      row.removeEventListener('focusin', reveal)
    }
  }, [touch, supply])
  useLayoutEffect(() => {
    const row = strip.current
    if (!compact || !row) return
    const reveal = () => row.querySelector('[aria-pressed=true]')?.scrollIntoView({ block:'nearest', inline:'nearest' })
    reveal()
    const observer = new ResizeObserver(reveal)
    observer.observe(row)
    return () => observer.disconnect()
  }, [compact, supply])
  function count(id: Supply) {
    return farm.inventory[id === 'fertilizer' ? id : seed(id)]
  }
  function label(id: Supply) {
    return display(id === 'fertilizer' ? 'Phân' : crops[id].name) + ' · ' + number(count(id) ?? 0)
  }
  return <>
    <div className="supplies" data-input={touch ? 'touch' : 'mouse'} ref={strip} aria-label={t("Hạt giống và phân bón")}>
      {supplies.map(id => {
        const select = () => input.send({ supply: id })
        return <button key={id} data-empty={!count(id)} aria-pressed={supply === id}
          title={display(id === 'fertilizer' ? 'Phân bón' : display(crops[id].name) + ' · ' + duration(crops[id].minutes,'minute'))}
          onPointerDown={e => {
            if (e.button !== 0) return
            if (e.pointerType === 'mouse') select()
            else tap.current = {pointer:e.pointerId,id,x:e.clientX,y:e.clientY}
          }}
          onPointerCancel={e => { if (tap.current?.pointer === e.pointerId) tap.current = null }}
          onPointerUp={e => {
            const start=tap.current
            if (start?.pointer !== e.pointerId) return
            tap.current=null
            if (start.id === id && Math.hypot(start.x-e.clientX,start.y-e.clientY) < 12 &&
                e.currentTarget.contains(document.elementFromPoint(e.clientX,e.clientY))) select()
          }}
          onClick={e => { if (!e.detail) select() }}>
          <Picture name={id}/>
          <span className="supply-name">{display(label(id))}</span>
          <b aria-hidden="true">{count(id)}</b>
        </button>
      })}
    </div>
    <output className="supply-label">{display(label(supply))}</output>
  </>
}

export function Bag({ farm }: { farm: Farm }) {
  return (
    <section className="bag">
      <strong>
        {t("Túi ·")} {number(slots(farm.inventory))}/{number(balance.slots)} {t("ô ·")} {number(farm.money)} {coinUnit(farm.money)}
      </strong>
      <div>{t("Phân bón ·")} {farm.inventory.fertilizer}</div>
      {ids
        .filter((id) => farm.inventory[id])
        .map((id) => (
          <div key={id}>
            <FishArt id={id} form={farm.specimens.find(s=>s.location==='bag' && s.speciesId===fish[id].speciesId)?.formId}/>
            {display(fish[id].name)}
            <span>{farm.inventory[id]} {t("con")}</span>
          </div>
        ))}
      <div>
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M16 2C7 2 0 29 16 29S25 2 16 2Z" stroke="#865126" fill="#eab37b" />
        </svg>
        {t("Trứng gà")} <span>{bagEggCount(farm.inventory.egg ?? 0)}</span>
      </div>
      {varieties.map((id) => (
        <div key={id}>
          <Produce id={id} />
          {display(crops[id].name)}
          <span>
            {farm.inventory[seed(id)]} {t("hạt ·")} {farm.inventory[id]} {t("rau")}
          </span>
        </div>
      ))}
    </section>
  )
}

// Inspection stays local to the keyed plot. It never queues a tool or an act.
export function PlotActions({plot, farm, input, time, remove}: {remove: (() => void) | undefined; plot: Plot; farm: Farm; input: Input; time: number}) {
  const [view, setView] = useState<'actions' | 'inspect' | 'closed'>('actions')
  const crop = plot.cropId && crops[plot.cropId]
  const moistureInHeader = !!remove && plot.tilled
  const options = plotActions(farm, plot, time)
  function run(action: PlotAction) {
    if (input.aimId !== plot.id || !options[action]) return
    input.send(action)
  }
  if (view === 'closed') return <button className="show-actions" onClick={() => setView('actions')}>{t("Thao tác")}</button>
  return <aside data-wide={crop && display(crop.name).length > 9} data-view={view} className="plot-actions card" aria-label={t("Thao tác trên luống")}>
    <div><Picture name={plot.cropId || 'sprout'}/><b>{display(crop ? crop.name : names[stage(plot)])}</b>
      {moistureInHeader && <span>{display(crop && display(names[stage(plot)]) + ' · ')}{t("Ẩm")} {number(Math.round(plot.moisture))}%</span>}
      <button aria-label={t("Đóng thao tác")} onClick={() => setView('closed')}>
        {remove ? <Picture name="cancelGold"/> : <NavIcon name="close"/>}
      </button>
    </div>
    {view === 'inspect' ? <>
      <section className="plot-facts" aria-live="polite">
        <PlotFacts plot={plot} farm={farm} expanded moistureInHeader={moistureInHeader}/>
      </section>
      {remove && crop && <ActionButton label="Nhổ cây" icon="sprout" badge="cancelGold" onClick={remove}/>}
      <ActionButton label="Quay lại thao tác" icon="backGold" onClick={() => setView('actions')}/>
    </> : <>
      {options['plot:till'] && <button onClick={() => run('plot:till')}><Picture name="hoe"/>{t("Xới đất")}</button>}
      {options['plot:seeds'] && <button onClick={() => run('plot:seeds')}><Picture name="seed"/>{t("Chọn hạt")}</button>}
      {options['plot:pick'] && <button onClick={() => run('plot:pick')}><Picture name="basket"/>{t("Thu hoạch")}</button>}
      {options['plot:water'] && <button onClick={() => run('plot:water')}><Picture name="water"/>{t("Tưới nước")}</button>}
      {options['plot:feed'] && <button onClick={() => run('plot:feed')}><Picture name="fertilizer"/>{t("Bón phân")}</button>}
      <button onClick={() => { if (input.aimId === plot.id) setView('inspect') }}>
        <Picture name="inspect"/>{display(crop ? 'Xem cây' : 'Xem đất')}
      </button>
    </>}
  </aside>
}
