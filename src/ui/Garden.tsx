import { balance, crops, seed, varieties, type CropId } from '../farm/config'
import { rate, slots, stage, type Farm, type Plot } from '../farm/farm'
import type { Input, Supply } from '../input/input'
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
  const crop = plot.cropId && crops[plot.cropId]
  const speed = rate(plot)
  const minutes = crop && (crop.minutes - plot.growthMinutes) / speed / farm.speed
  const phase = stage(plot)
  const eta = minutes && minutes >= 1 ? '≈ ' + Math.ceil(minutes) + ' phút' : '< 1 phút'
  return (
    <aside className="inspector">
      <strong>
        {crop ? crop.name + ' · ' : ''}
        {names[phase]}
      </strong>
      {plot.tilled ? (
        <>
          <div>
            Ẩm {Math.round(plot.moisture)}% · {plot.moisture < balance.dry ? 'Đất khô' : 'Đủ ẩm'}
            {plot.fertilized && ' · Đã bón'}
          </div>
          {crop && (
            <>
              <progress aria-label="Sinh trưởng" value={plot.growthMinutes} max={crop.minutes} />
              <div>
                {phase === 'mature'
                  ? '+' + crop.yield + ' vào túi'
                  : +(speed * farm.speed).toFixed(2) + '× · ' + eta}
                {crop.harvests > 1 && ' · Lứa ' + (plot.harvestCount + 1) + '/' + crop.harvests}
              </div>
              {hand && <button onClick={remove}>Nhổ cây</button>}
            </>
          )}
        </>
      ) : (
        <div>Dùng cuốc để xới đất</div>
      )}
    </aside>
  )
}

export function Produce({ id }: { id: CropId }) {
  const crop = crops[id]
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" style={{ stroke: '#23402f', strokeWidth: 1.2 }}>
      {crop.model === 'root' ? (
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

export function Supplies({ input, supply, farm }: { input: Input; supply: Supply; farm: Farm }) {
  return (
    <div className="supplies" aria-label="Hạt giống và phân bón">
      {varieties.map((id) => (
        <button key={id} aria-pressed={supply === id} {...activate(() => input.send({ supply: id }))}>
          <Produce id={id} />
          {crops[id].name} · {farm.inventory[seed(id)]}
        </button>
      ))}
      <button
        aria-pressed={supply === 'fertilizer'}
        {...activate(() => input.send({ supply: 'fertilizer' }))}
      >
        Phân · {farm.inventory.fertilizer}
      </button>
    </div>
  )
}

export function Bag({ farm }: { farm: Farm }) {
  return (
    <section className="bag">
      <strong>
        Túi · {slots(farm.inventory)}/{balance.slots} ô · {farm.money} xu
      </strong>
      <div>Phân bón · {farm.inventory.fertilizer}</div>
      {ids
        .filter((id) => farm.inventory[id])
        .map((id) => (
          <div key={id}>
            <FishArt id={id} />
            {fish[id].name}
            <span>{farm.inventory[id]} con</span>
          </div>
        ))}
      <div>
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M16 2C7 2 0 29 16 29S25 2 16 2Z" stroke="#865126" fill="#eab37b" />
        </svg>
        Trứng gà <span>{farm.inventory.egg} quả</span>
      </div>
      {varieties.map((id) => (
        <div key={id}>
          <Produce id={id} />
          {crops[id].name}
          <span>
            {farm.inventory[seed(id)]} hạt · {farm.inventory[id]} rau
          </span>
        </div>
      ))}
    </section>
  )
}
