import { decimal, duration, t, display, number } from './i18n/messages'
import { context, formName, legacyName, measures, Portrait, quality } from './FishDetails'
import { money } from './i18n/messages'
import { useLayoutEffect, useId, useRef, useState } from 'react'
import { canKeepCatch } from './stock'
import { dismissLayer, ActionButton, Picture } from './cozy/Cozy'
import type { Input } from '../input/input'
import { Inventory } from './Inventory'
import { Saves } from './Saves'
import { items } from '../inventory/items'
import type { FarmSession } from '../farm/session'
import { getForm } from '../fishing/catalog'
import { fish, rod, type FishId } from '../fishing/config'
import { lakePosition, lineCue, type LineStatus } from './lineHud'

const colors: Record<string,string[]> = {
  tilapia: ['#3b5453', '#82a6a1', '#b66c55'],
  carp: ['#87542c', '#dfa34e', '#bc5329'],
  grass: ['#2e5244', '#9baf76', '#71573b'],
  trout: ['#254c49', '#81a8a0', '#c86f6d'],
}

export function FishArt({ id, form }: { id: FishId; form?: string | undefined }) {
  const key = useId()
  if (form) return <Portrait form={form}/>
  const palette = colors[id]
  if (!palette) return <Picture name="fish"/>
  const [back, flank, fin] = palette
  const deep = id === 'tilapia' || id === 'carp'
  return (
    <svg viewBox="0 0 240 110" aria-hidden="true" className="fish-art">
      <defs>
        <linearGradient id={key} x2="0" y2="1">
          <stop stopColor={back} />
          <stop offset=".49" stopColor={flank} />
          <stop offset="1" stopColor="#fff2c6" />
        </linearGradient>
      </defs>
      <g
        transform={deep ? 'translate(0 -9) scale(1 1.18)' : 'translate(0 9) scale(1 .84)'}
        stroke={back}
        strokeWidth="1.3"
      >
        <path
          fill={fin}
          d="M174 52 Q202 33 231 23 Q207 57 231 88 Q206 83 174 64 M88 73l19 22 12-22 M134 72l27 11-7-22"
        />
        <path
          fill={back}
          d={
            deep
              ? 'M54 36L77 13 80 18 85 13 89 18 97 14 102 18 Q132 17 157 45Z'
              : 'M87 33L121 9 132 37 M159 44L172 34 179 49'
          }
        />
        <path
          fill={'url(#' + key + ')'}
          d="M9 56 Q39 22 98 26 C147 28 169 53 192 48 L192 66 C154 60 133 89 68 82 Q20 78 9 61 L16 60Z"
        />
        <path stroke={fin} strokeWidth={id === 'trout' ? 10 : 2} opacity=".68" d="M54 57 Q104 50 185 57" />
        {Array.from({ length: 52 }, (_, i) => {
          const x = 64 + (i % 13) * 8,
            y = 36 + Math.floor(i / 13) * 9 + (i % 2) * 3
          if (y < 34 + Math.max(0, x - 103) * 0.28) return null
          return id === 'trout' ? (
            <circle key={i} cx={x} cy={y} r={(i % 3) + 0.5} fill={back} stroke="none" />
          ) : (
            <path key={i} opacity=".43" d={'M' + x + ' ' + y + 'q8 4 0 8'} />
          )
        })}
        {id === 'tilapia' &&
          [75, 95, 115, 135].map((x) => (
            <path key={x} strokeWidth="8" opacity=".32" d={'M' + x + ' 35l5 34'} />
          ))}
        <path fill={fin} d="M57 62Q67 79 94 75 Q79 59 57 62Z" />
        <path d="M45 41Q65 56 44 74 M12 61L29 58M195 54l22-18m-22 26 22 15" />
        {id === 'carp' && <path d="M15 62q-9 7-2 15m6-14q-4 12 3 16" />}
        <circle cx="34" cy="50" r="6" fill="#f6d58c" />
        <circle cx="34" cy="50" r="3.8" fill="#162e2e" />
        <circle cx="33" cy="48" r="1.4" stroke="none" fill="white" />
      </g>
    </svg>
  )
}

function MiniLake({line, caught}: {line: LineStatus; caught: FishId | undefined}) {
  const swimming = line.phase === 'Reeling' || line.phase === 'Caught'
  return (
    <div className="mini-lake" aria-hidden="true">
      {line.phase !== 'Idle' && line.phase !== 'Failed' &&
        <span className="lake-marker" style={{ transform: 'translateX(' + lakePosition(line) * 100 + '%)' }}>
          {caught && caught !== 'trout' ? <FishArt id={caught}/> :
            swimming ? <Picture name="fish"/> : <i className="bobber"/>}
        </span>}
    </div>
  )
}

const tensionScale = `linear-gradient(90deg,#68acdf ${rod.low}%,#99cc56 ${rod.low}%,#70ae41 ${rod.high}%,#ffa547 ${rod.high}%,#e54a26)`

function LineMeter({line}: {line: LineStatus}) {
  const charging = line.phase === 'Charging'
  const amount = charging ? (line.distance - rod.min) / (rod.max - rod.min) * 100 : line.tension
  const label = charging ? t('Lực ném') : t('Độ căng')
  return (
    <div className="line-scale">
      {label}
      <div role="meter" aria-label={label} aria-valuenow={amount} aria-valuemin={0} aria-valuemax={100}
        className="line-meter" style={{background: charging ? undefined : tensionScale}}>
        {charging ? <span style={{width: amount + '%'}}/> :
          <><b style={{left: rod.low + '%'}}/><b style={{left: rod.high + '%'}}/></>}
        <i className="bobber" style={{left: amount + '%'}}/>
      </div>
      <span>{number(Math.round(amount))}%</span>
    </div>
  )
}

export function LineHud({ line, assist, input, caught }: {
  input: Input; line: LineStatus; assist: boolean; caught: FishId | undefined
}) {
  const { phase, tension, distance, danger } = line
  const risk = phase === 'Reeling' && (tension > rod.high ? 'high' : tension < rod.low ? 'low' : undefined)
  const seconds = Math.ceil(Math.max(0, line.remaining) * 10) / 10
  const cue = display(lineCue(line))
  const [instruction, warning] = risk ? cue.split(' · ') : [cue]
  const label = t(phase === 'Bite' ? 'Giật cần' : 'Thu dây')
  return (
    <aside className="line-hud card" data-phase={phase} data-risk={risk || undefined}>
      <div className="line-caption">
        <strong aria-live="polite">{instruction}{warning && <small> · {warning}</small>}</strong>
        {phase === 'Bite' ?
          <b role="timer" aria-label={duration(seconds, 'second')}>{decimal(seconds)} s</b> :
          <b>{phase === 'Idle' && <span>{t('Tối đa')} </span>}{phase === 'Caught' && caught ? display(fish[caught].name) : decimal(distance) + ' m'}</b>}
      </div>
      <MiniLake line={line} caught={caught}/>
      {phase === 'Waiting' ? (
        <button key="cancel" className="line-action" aria-label={t('Hủy câu')} title={t('Hủy câu')}
          onClick={()=>input.send('cancel')}><Picture name="cancelGold"/></button>
      ) : phase === 'Bite' || phase === 'Reeling' ? (
        <button className="line-action" aria-label={label} title={label}
          onPointerDown={({button, currentTarget, pointerId})=>{
            if (button !== 0) return
            currentTarget.setPointerCapture(pointerId)
            input.hold(pointerId, true, () => currentTarget.hasPointerCapture(pointerId))
          }}
          onPointerCancel={e=>input.abortHold(e.pointerId)}
          onPointerUp={e=>input.hold(e.pointerId,false)}
          onLostPointerCapture={e=>input.abortHold(e.pointerId)}
          onClick={e=>{if(!e.detail)input.send('act')}}><Picture name="reelIn"/></button>
      ) : (
        <span className="line-action" aria-hidden="true">
          {phase === 'Caught' ? '✓' : <Picture name={phase === 'Failed' ? 'cancelGold' : 'rod'}/>}
        </span>
      )}
      {(phase === 'Charging' || phase === 'Reeling') && <LineMeter line={line}/>}
      {assist && <span className="line-assist">{t('Hỗ trợ câu')}</span>}
      {risk && <span className="line-risk" style={{transform:'scaleX(' + danger + ')'}}/>}
    </aside>
  )
}

export function Result({ session }: { session: FarmSession }) {
  // A restored catch has no cast origin. Returning from storage or save
  // recovery also shows the settled portrait instead of replaying the reveal.
  const [panel, setPanel] = useState<'reveal' | 'result' | 'storage' | 'save'>(
    session.fishing.origin && session.status === 'ready' ? 'reveal' : 'result')
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    ref.current?.showModal()
  }, [])
  const { inventory, journal, pendingCatch } = session.farm
  const c = pendingCatch!
  const id = c.species
  const best = journal[id]!
  const specimen = c.specimen
  const name = specimen ? display(fish[id].name) : legacyName(id,fish[id].name)
  const coins = specimen?.coins ?? items.get(id)!.sell
  const full = !canKeepCatch(session.farm)
  const blocked = session.status !== 'ready' || session.savingCatch
  // The catch can arrive before its journal write completes. Focus the
  // safe choice when it becomes enabled and again after returning from storage.
  useLayoutEffect(() => {
    const target = panel === 'storage' ? '.close-stock' : panel === 'save' ?
      'button:enabled' : '.pair button:last-child:enabled'
    ref.current?.querySelector<HTMLButtonElement>(target)?.focus({preventScroll:true})
  }, [panel, blocked])
  if (panel === 'storage' || panel === 'save')
    return (
      <dialog
        ref={ref}
        className={panel === 'storage' ? 'cozy market' : 'cozy records'}
        aria-labelledby="pause-heading"
        onCancel={(event) => {
          event.preventDefault()
          if (!session.exchanging && !event.currentTarget.querySelector('[aria-busy=true]') &&
            !dismissLayer(event.currentTarget)) setPanel('result')
        }}
      >
        {panel === 'storage' ? (
          <Inventory session={session} mode="pending" close={() => setPanel('result')} />
        ) : (
          <Saves session={session} back={() => setPanel('result')} />
        )}
      </dialog>
    )
  const grade = specimen ? getForm(specimen.formId).gradeIndex : 0
  const portrait = <FishArt id={id} form={specimen?.formId}/>
  return (
    <dialog ref={ref} className={session.fishing.origin ? "cozy landed live" : "cozy landed"}
      aria-labelledby="species" onCancel={(e) => e.preventDefault()}>
      <div className="catch-info" data-grade={grade >= 2 ? grade : undefined}>
        {grade >= 2 ? <div className="catch-aura" aria-hidden="true" data-reveal={panel === 'reveal'}>
          {portrait}
          <i/>{grade >= 3 && <i/>}{grade >= 4 && <i/>}
        </div> : portrait}
        <h2 id="species">{full ? t('Túi đầy · Cá vẫn chờ') : name}</h2>
        {full && <b>{name} · </b>}
        {specimen ? <><b>{formName(specimen)}</b> · {grade >= 2 ?
          <span className="catch-grade">{quality(specimen)}</span> : quality(specimen)}
          <div>{measures(specimen)} · {money(specimen.coins)}</div>
          <div>{context(specimen)}</div></> :
          <>{number(c.cm)} cm · {number(c.kg)} kg
            <div>{t('Chưa rõ dạng')} {coins && ' · '+money(coins)}</div></>}
        <div>{t("Kỷ lục ·")} {number(best.cm)} cm · {number(best.kg*1000)} g
          {' '}{t("· Lần bắt thứ")} {number(best.count)}</div>
        <span className="catch-tip">{full ? t('Cất đồ để giữ cá · Thả vẫn giữ kỷ lục') :
          t('Thả về hồ hoặc giữ trong túi · Đã có')+' '+number(inventory[id]!)}</span>
      </div>
      {session.status === 'error' ? (
        <p role="alert">{t("Không lưu được. Kiểm tra dung lượng hoặc thẻ khác.")}</p>
      ) : (
        session.savingCatch && <p>{t("Đang ghi vào sổ…")}</p>
      )}
      <div className="pair">
        <ActionButton desktopIcon label="Thả cá" icon="fish" badge="backGold" disabled={blocked} onClick={e => { if (e.detail < 2) session.decide(c.id, false) }}/>
        {session.status === 'error' ? <button onClick={() => setPanel('save')}>{t("Lưu & khôi phục")}</button> :
          full ? <ActionButton desktopIcon label="Cất đồ vào kho" icon="chest" className="primary" disabled={blocked} onClick={() => setPanel('storage')}/> :
          <ActionButton desktopIcon label="Giữ cá" icon="bag" className="primary" disabled={blocked} onClick={e => { if (e.detail < 2) session.decide(c.id, true) }}/>}
      </div>
    </dialog>
  )
}
