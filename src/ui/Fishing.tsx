import { decimal, duration, t, display, number } from './i18n/messages'
import { useCompact } from './viewport'
import { useLayoutEffect, useId, useRef, useState } from 'react'
import { canKeepCatch } from './stock'
import { dismissLayer, ActionButton, Picture } from './cozy/Cozy'
import type { Input } from '../input/input'
import { Inventory } from './Inventory'
import { Saves } from './Saves'
import type { Farm } from '../farm/farm'
import type { FarmSession } from '../farm/session'
import { fish, ids, rarity, rod, type FishId } from '../fishing/config'
import type { Interaction } from '../world/interaction'

const colors = {
  tilapia: ['#3b5453', '#82a6a1', '#b66c55'],
  carp: ['#87542c', '#dfa34e', '#bc5329'],
  grass: ['#2e5244', '#9baf76', '#71573b'],
  trout: ['#254c49', '#81a8a0', '#c86f6d'],
}

export function FishArt({ id }: { id: FishId }) {
  const key = useId()
  const [back, flank, fin] = colors[id]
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

type Status = NonNullable<ReturnType<Interaction['hud']>['fishing']>
export function LineHud({ line, assist, input }: { input:Input; line: Status; assist: boolean }) {
  const compact = useCompact()
  const { phase, tension, distance, danger } = line
  const high = tension > rod.high,
    low = tension < rod.low
  const amount = phase === 'Charging' ? ((distance - rod.min) / (rod.max - rod.min)) * 100 : tension
  const instructions = {
    Idle: line.valid ? 'Giữ để lấy lực · Thả để ném' : 'Đổi hướng hoặc ném gần hơn',
    Charging: line.valid ? 'Thả để ném' : 'Vướng bờ · Đổi hướng',
    Casting: 'Đang thả câu',
    Waiting: 'Chờ cá cắn',
    Bite: 'Cá cắn! Kéo ngay',
    Reeling: high
      ? 'Thả ngay · Dây sắp đứt'
      : low
        ? 'Kéo ngay · Dây chùng'
        : line.surge > 0.23
          ? 'Cá vùng vẫy · Nới dây'
          : line.winding
            ? 'Đang thu · Thả để nới'
            : 'Giữ để thu dây',
    Failed: line.failure,
    Caught: 'Đã bắt được cá',
  }
  return (
    <aside className="line-hud card" data-phase={phase}>
      <Picture name="rod"/>
      <strong aria-live="polite">{display(compact && phase === 'Bite' ? 'Cá cắn!' : instructions[phase])}</strong>
      <div>
        {display(assist && 'Hỗ trợ · ')}
        {display(phase === 'Idle' && 'Tối đa ')}
        {display((!compact || phase !== 'Bite') && decimal(distance) + ' m')}
        {display(phase === 'Bite' && (compact ? t('Còn') : ' '+t('· Còn'))+' '+duration(+Math.max(0,line.remaining).toFixed(1),'second'))}{display(phase === 'Reeling' && ' '+t('· Độ căng')+' '+number(Math.round(tension)) + '%')}
        {display(phase === 'Charging' && ' '+t('· Lực')+' '+number(Math.round(amount)) + '%')}
      </div>
      {(phase === 'Reeling' || phase === 'Charging') && (
        <div
          role="meter"
          aria-label={display(phase === 'Charging' ? 'Lực' : 'Độ căng')}
          aria-valuenow={amount}
          aria-valuemin={0}
          aria-valuemax={100}
          className="line-meter"
        >
          <i style={{ left: amount + '%' }} />
        </div>
      )}
      {phase === 'Waiting' && <ActionButton label="Hủy câu" icon="cancelGold" onClick={()=>input.send('cancel')}/>}
      {(phase === 'Bite' || phase === 'Reeling') && <ActionButton
        label={phase === 'Bite' ? 'Giật cần' : 'Thu dây'} icon="reelIn"
        onPointerDown={({button, currentTarget, pointerId})=>{
          if (button !== 0) return
          currentTarget.setPointerCapture(pointerId)
          input.hold(pointerId, true, () => currentTarget.hasPointerCapture(pointerId))
        }}
        onPointerCancel={e=>input.abortHold(e.pointerId)}
        onPointerUp={e=>input.hold(e.pointerId,false)}
        onLostPointerCapture={e=>input.abortHold(e.pointerId)}
        onClick={e=>{if(!e.detail)input.send('act')}}/>}
      {phase === 'Reeling' && danger > 0 && <div className="risk" style={{ width: danger * 100 + '%' }} />}
    </aside>
  )
}

export function FishPages({ farm }: { farm: Farm }) {
  const compact = useCompact()
  return (
    <>
      <section className="journal">
        {!Object.keys(farm.journal).length && <p>{t("Trang này dành cho cá bạn từng bắt, kể cả những con đã thả về hồ.")}</p>}
        {ids.map((id) => {
          const e = farm.journal[id]
          if (!e) return null
          return (
            <article key={id}>
              <FishArt id={id} />
              <strong>
                {display(fish[id].name)}{compact ? <span>{display(rarity(id))}</span> : " · " + display(rarity(id))}
              </strong>
              <div>{display(fish[id].habitat)}</div>
              <div>
                {t("Bắt")} {number(e.count)} {t("· Giữ")} {number(e.kept)} {t("· Thả")}{' '}
                {number(e.count - e.kept - Number(farm.pendingCatch?.species === id))}
              </div>
              <div className="fish-ledger">{t("Bán")} {number(e.sold ?? 0)} {t("· Nấu")} {number(e.consumed)}</div>
              <b>{t("Kỷ lục ·")} {number(e.cm)} {"cm ·"} {number(e.kg)} {"kg"}</b>
            </article>
          )
        })}
      </section>
    </>
  )
}

export function Result({ session }: { session: FarmSession }) {
  const [panel, setPanel] = useState<'storage' | 'save' | null>(null)
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    ref.current?.showModal()
  }, [])
  const { inventory, journal, pendingCatch } = session.farm
  const c = pendingCatch!
  const id = c.species
  const best = journal[id]!
  const full = !canKeepCatch(session.farm)
  const blocked = session.status !== 'ready' || session.savingCatch
  // The catch can arrive before its journal write completes. Focus the
  // safe choice when it becomes enabled and again after returning from storage.
  useLayoutEffect(() => {
    const target = panel === 'storage' ? '.close-stock' : panel === 'save' ?
      'button:enabled' : '.pair button:last-child:enabled'
    ref.current?.querySelector<HTMLButtonElement>(target)?.focus({preventScroll:true})
  }, [panel, blocked])
  if (panel)
    return (
      <dialog
        ref={ref}
        className={panel === 'storage' ? 'cozy market' : 'cozy records'}
        aria-labelledby="pause-heading"
        onCancel={(event) => {
          event.preventDefault()
          if (!session.exchanging && !event.currentTarget.querySelector('[aria-busy=true]') &&
            !dismissLayer(event.currentTarget)) setPanel(null)
        }}
      >
        {panel === 'storage' ? (
          <Inventory session={session} mode="pending" close={() => setPanel(null)} />
        ) : (
          <Saves session={session} back={() => setPanel(null)} />
        )}
      </dialog>
    )
  return (
    <dialog ref={ref} className={session.fishing.origin ? "cozy landed live" : "cozy landed"}
      aria-labelledby="species" onCancel={(e) => e.preventDefault()}>
      <div className="catch-info">
        {id==="trout" ? <Picture name="fish"/> : <FishArt id={id}/>}
        <h2 id="species">{display(full?'Túi đầy · Cá vẫn chờ':fish[id].name)}</h2>
        {display(full && display(fish[id].name)+' · ')}{number(c.cm)} {"cm ·"} {number(c.kg)} {"kg"}
        <div>{display(rarity(id))} {t("· Lần bắt thứ")} {number(best.count)}</div>
        <div>{t("Kỷ lục ·")} {number(best.cm)} {"cm ·"} {number(best.kg)} {"kg"}</div>
        <span className="catch-tip">{display(full ? 'Cất đồ để giữ cá · Thả vẫn giữ kỷ lục' :
          'Thả về hồ hoặc giữ trong túi · Đã có ' + inventory[id])}</span>
      </div>
      {session.status === 'error' ? (
        <p role="alert">{t("Không lưu được. Kiểm tra dung lượng hoặc thẻ khác.")}</p>
      ) : (
        session.savingCatch && <p>{t("Đang ghi vào sổ…")}</p>
      )}
      <div className="pair">
        <ActionButton label="Thả cá" icon="fish" badge="backGold" disabled={blocked} onClick={e => { if (e.detail < 2) session.decide(c.id, false) }}/>
        {session.status === 'error' ? <button onClick={() => setPanel('save')}>{t("Lưu & khôi phục")}</button> :
          full ? <ActionButton label="Cất đồ vào kho" icon="chest" className="primary" disabled={blocked} onClick={() => setPanel('storage')}/> :
          <ActionButton label="Giữ cá" icon="bag" className="primary" disabled={blocked} onClick={e => { if (e.detail < 2) session.decide(c.id, true) }}/>}
      </div>
    </dialog>
  )
}
