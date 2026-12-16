import { offers, type Purchase } from '../farm/expansion'
import { species } from '../animals/config'
import { useState, type ReactNode } from 'react'
import { balance, crops, seed, type CropId } from '../farm/config'
import type { FarmSession } from '../farm/session'
import { ids, type FishId } from '../fishing/config'
import { catalog, slots, type Item } from '../inventory/items'
import { needsSeeds, relief, trade, type Order } from '../inventory/trade'
import type { Supply } from '../input/input'
import { Produce } from './Garden'
import { FishArt } from './Fishing'
import { Dish } from './Kitchen'
import type { RecipeId } from '../farm/homestead'
import './inventory.css'

function Art({ item }: { item: Item }) {
  if (item.category === 'meal') return <Dish id={item.id as RecipeId} />
  const icon = item.icon
  if (ids.includes(icon as FishId)) return <FishArt id={icon as FishId} />
  if (icon === 'milk' || icon === 'goatMilk' || icon === 'wool' || icon === 'duckEgg')
    return (
      <svg viewBox="0 0 32 32" stroke="#755031" strokeWidth="1.3" fill="#fff9df" aria-hidden="true">
        {icon === 'wool' ? (
          <path
            fill="#fff9df"
            d="M5 14Q1 6 10 7Q14 0 20 6Q30 5 27 15Q34 22 24 24Q20 31 14 26Q5 29 5 22Q0 18 5 14 M10 16q6-10 11 0t-8 3"
          />
        ) : icon === 'duckEgg' ? (
          <ellipse fill="#c8e6d3" cx="16" cy="16" rx="10" ry="13" />
        ) : (
          <>
            <path fill="#fffaf1" d="M12 4h8v6l4 6v12H8V16l4-6Z" />
            <path fill={icon === 'milk' ? '#78adc2' : '#af7953'} d="M11 3h10v4H11ZM8 17h16v7H8Z" />
          </>
        )}
      </svg>
    )
  if (icon === 'egg' || icon === 'fertilizer')
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true" stroke="#805939" strokeWidth="1.3">
        {icon === 'egg' ? (
          <path d="M16 2C7 2 0 29 16 29S25 2 16 2Z" fill="#edb882" />
        ) : (
          <>
            <path fill="#cfa46f" d="M11 8 8 3h16l-3 5c12 18 8 21-5 21S-1 26 11 8Z" />
            <path d="M10 8h12M9 10h14M12 23q-1-9 9-9 0 9-9 9Z" fill="#98ba6a" />
          </>
        )}
      </svg>
    )
  return <Produce id={icon as CropId} />
}

type Props = {
  session: FarmSession
  mode: 'shop' | 'storage' | 'pending'
  close: () => void
  equip?: (supply: Supply) => void
  children?: ReactNode
}

const verbs = { deposit: 'Cất vào kho', withdraw: 'Lấy ra túi', buy: 'Mua', sell: 'Bán' }
export function Inventory({ session, mode, close, equip, children }: Props) {
  const farm = session.inspection
  const shop = mode === 'shop'
  const [expanding, expand] = useState(false)
  const [second, setSecond] = useState(false)
  const [selected, select] = useState<string | undefined>()
  const [number, setNumber] = useState('1')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const kind = shop ? (second ? 'sell' : 'buy') : second ? 'withdraw' : 'deposit'
  const stock = kind === 'withdraw' ? farm.storage : farm.inventory
  const list = catalog.filter((item) =>
    kind === 'buy' ? item.buy !== null : stock[item.id]! > 0 && (kind !== 'sell' || item.sell !== null),
  )
  const options = expanding ? offers(farm) : []
  const option = options.find((o) => o.id === selected)
  const item = expanding ? undefined : selected === undefined ? list[0] : list.find((i) => i.id === selected)
  const quantity = /^\d+$/.test(number) ? Number(number) : 0
  const order = item && ({ kind, id: item.id, quantity } satisfies Order)
  const preview = order && trade(farm, order)
  const price = item && (kind === 'buy' ? item.buy : kind === 'sell' ? item.sell : null)
  const maximum = !item ? 0 : kind === 'buy' ? Math.floor(farm.money / item.buy!) : stock[item.id]!
  const ready = !busy && !session.inventoryPending && session.status === 'ready' && (!session.fishing.locked || mode === 'pending')
  function choose(id?: string) {
    select(id)
    setNumber('1')
    setMessage('')
  }
  async function submit(next: Order | Purchase | 'relief') {
    setBusy(true)
    const result = await session.exchange(farm, next)
    choose('')
    setMessage(result)
    setBusy(false)
  }
  const gift = needsSeeds(farm) && mode !== 'pending' && relief(farm)
  const bag = 'Túi · ' + slots(farm.inventory) + '/' + balance.slots + ' ô'
  const home = 'Kho · ' + slots(farm.storage) + '/' + balance.storageSlots + ' ô'

  return (
    <div className="inventory">
      <div className="stock-title">
        <h2 id="pause-heading">{shop ? 'Quầy nông sản' : 'Túi & kho nhà'}</h2>
        <b>{farm.money} xu</b>
        <button className="quiet" onClick={close} disabled={busy}>
          {mode === 'pending' ? 'Quay lại' : 'Tiếp tục'}
        </button>
      </div>
      <div className="stock-body">
        <div className="stock-list">
          <div className="stock-tabs">
            {(shop ? ['Mua vật tư', 'Bán từ túi', 'Mở rộng'] : [bag, home]).map((label, index) => (
              <button
                key={index}
                aria-pressed={index === (expanding ? 2 : +second)}
                disabled={busy || (mode === 'pending' && !!index)}
                onClick={() => {
                  expand(index === 2)
                  setSecond(index === 1)
                  choose()
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="stock-grid">
            {options.map((o) => (
              <button key={o.id} disabled={busy} aria-pressed={option === o} onClick={() => choose(o.id)}>
                <strong>{o.name}</strong>
                <span>{o.blocked || o.price + ' xu'}</span>
              </button>
            ))}
            {!expanding &&
              list.map((i) => (
                <button
                  key={i.id}
                  disabled={busy}
                  aria-pressed={item === i}
                  aria-label={i.name}
                  onClick={() => choose(i.id)}
                >
                  <Art item={i} />
                  <strong>{i.name}</strong>
                  <span>
                    {kind === 'buy'
                      ? i.buy + ' xu'
                      : '×' + stock[i.id] + (kind === 'sell' ? ' · ' + i.sell + ' xu' : '')}
                  </span>
                </button>
              ))}
            {!list.length && <p>{shop ? 'Túi chưa có món nào để bán.' : 'Chưa có vật phẩm.'}</p>}
          </div>
        </div>
        <div className="stock-detail">
          {expanding ? (
            option ? (
              <>
                <strong>{option.name}</strong>
                <div>{option.detail}</div>
                {option.blocked ? (
                  <div>{option.blocked}</div>
                ) : (
                  <button
                    disabled={!ready || option.price > farm.money}
                    onClick={() => void submit({ kind: 'expand', id: option.id })}
                  >
                    {option.price > farm.money ? 'Chưa đủ tiền' : 'Xác nhận'} · {option.price} xu
                  </button>
                )}
              </>
            ) : (
              <p>
                Chọn đất, nhà kính, chuồng hoặc vật nuôi. Đàn hiện có {farm.herd.animals.length}/16 con. Thức
                ăn và nước luôn miễn phí.
              </p>
            )
          ) : item && order ? (
            <>
              <strong>{item.name}</strong>
              {item.category === 'meal' && kind === 'deposit' && <div>Thưởng thức ở bàn bếp hoặc bán tại quầy.</div>}
              {item.category === 'seed' && <div>{seedNotes(item.icon as CropId)}</div>}
              <div>
                Trong túi {farm.inventory[item.id]} · Trong kho {farm.storage[item.id]}
              </div>
              {price ? (
                <div>
                  Đơn giá {price} xu · {bag}
                </div>
              ) : (
                <div>
                  {Math.ceil(stock[item.id]! / item.stackLimit)} chồng · Tối đa {item.stackLimit} mỗi ô
                </div>
              )}
              <div className="quantity">
                <button
                  disabled={busy || quantity <= 1}
                  aria-label="Giảm"
                  onClick={() => setNumber(String(quantity - 1))}
                >
                  −
                </button>
                <input
                  aria-label="Số lượng"
                  inputMode="numeric"
                  maxLength={6}
                  value={number}
                  disabled={busy}
                  onChange={(e) => setNumber(e.target.value)}
                />
                <button
                  disabled={busy || quantity >= maximum}
                  aria-label="Tăng"
                  onClick={() => setNumber(String(quantity + 1))}
                >
                  +
                </button>
                <button
                  disabled={busy || !maximum}
                  onClick={() => setNumber(String(Math.min(maximum, balance.slots * item.stackLimit)))}
                >
                  Tất cả
                </button>
              </div>
              <button disabled={!ready || !preview?.ok} onClick={() => void submit(order)}>
                {verbs[kind]}
                {price && preview?.ok ? ' · ' + quantity * price + ' xu' : ''}
              </button>
              {preview && !preview.ok && <div role="status">{preview.message}</div>}
              {equip && kind === 'deposit' && (item.category === 'seed' || item.icon === 'fertilizer') && (
                <button className="quiet" disabled={!ready} onClick={() => equip(item.icon as Supply)}>
                  Trang bị · Ô 3
                </button>
              )}
            </>
          ) : (
            <p>
              {list.length
                ? 'Chọn vật phẩm để tiếp tục.'
                : shop
                  ? 'Quầy nhận nông sản, len, cá và phân bón.'
                  : 'Chọn ngăn bên cạnh để chuyển đồ.'}
            </p>
          )}
          {gift &&
            (gift.ok ? (
              <button disabled={!ready} onClick={() => void submit('relief')}>
                Nhận {balance.relief} hạt xà lách miễn phí
              </button>
            ) : (
              <div>{gift.message}</div>
            ))}
          <div role="status" className="receipt">
            {busy ? 'Đang lưu…' : message}
          </div>
          {session.status === 'error' && <div>Đã dừng ghi. Mở Tạm dừng để kiểm tra bản lưu.</div>}
          {session.status === 'locked' && <div>Chỉ xem · Thẻ khác đang quản lý nông trại.</div>}
          {session.fishing.locked && mode !== 'pending' && <div>Thu cần để chuyển đồ.</div>}
        </div>
      </div>
      {children && (
        <div className="stock-extra">
          {children}
          <details className="herd-book">
            <summary>Đàn vật nuôi · {farm.herd.animals.length}/16</summary>
            {farm.herd.animals.map((a) => (
              <div key={a.id}>
                {species[a.species].name} {a.name} · Gắn bó {a.bond} · {species[a.species].goods} ×
                {a.collected * species[a.species].yield} đã thu
              </div>
            ))}
          </details>
          <div className="bag stock-summary">
            {catalog
              .filter((i) => i.category === 'crop')
              .map((i) => (
                <div key={i.id}>
                  {i.name} · {farm.inventory[seed(i.id as CropId)]} hạt · {farm.inventory[i.id]} rau
                </div>
              ))}
            <div>Trứng gà · {farm.inventory.egg} quả</div>
          </div>
        </div>
      )}
    </div>
  )
}

function seedNotes(id: CropId) {
  const c = crops[id]
  const trait =
    c.climate.hot > 1 ? 'Ưa nắng nóng' : c.climate.hot < 1 ? 'Ưa mát' : c.climate.rain > 1 ? 'Ưa mưa' : ''
  return (
    c.minutes +
    ' phút · ' +
    c.yield +
    ' mỗi lứa · ' +
    c.sell +
    ' xu/món' +
    (c.regrow ? ' · ' + c.harvests + ' lứa, cách ' + c.regrow + ' phút' : '') +
    (trait ? ' · ' + trait : '')
  )
}
