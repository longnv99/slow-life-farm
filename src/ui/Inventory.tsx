import { useState, type ReactNode } from 'react'
import { balance, seed, type CropId } from '../farm/config'
import type { FarmSession } from '../farm/session'
import type { FishId } from '../fishing/config'
import { catalog, slots, type Item } from '../inventory/items'
import { needsSeeds, relief, trade, type Order } from '../inventory/trade'
import type { Supply } from '../input/input'
import { Produce } from './Garden'
import { FishArt } from './Fishing'
import './inventory.css'

function Art({ item }: { item: Item }) {
  const icon = item.icon
  if (item.category === 'fish') return <FishArt id={icon as FishId} />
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
  const farm = session.farm
  const shop = mode === 'shop'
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
  const item = selected === undefined ? list[0] : list.find((i) => i.id === selected)
  const quantity = /^\d+$/.test(number) ? Number(number) : 0
  const order = item && ({ kind, id: item.id, quantity } satisfies Order)
  const preview = order && trade(farm, order)
  const price = item && (kind === 'buy' ? item.buy : kind === 'sell' ? item.sell : null)
  const maximum = !item ? 0 : kind === 'buy' ? Math.floor(farm.money / item.buy!) : stock[item.id]!
  const ready = !busy && session.status === 'ready' && (!session.fishing.locked || mode === 'pending')
  function choose(id?: string) {
    select(id)
    setNumber('1')
    setMessage('')
  }
  async function submit(next: Order | 'relief') {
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
            {(shop ? ['Mua vật tư', 'Bán từ túi'] : [bag, home]).map((label, index) => (
              <button
                key={index}
                aria-pressed={second === !!index}
                disabled={busy || (mode === 'pending' && !!index)}
                onClick={() => {
                  setSecond(!!index)
                  choose()
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="stock-grid">
            {list.map((i) => (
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
          {item && order ? (
            <>
              <strong>{item.name}</strong>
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
                  ? 'Quầy nhận rau, trứng, cá và phân bón.'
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
