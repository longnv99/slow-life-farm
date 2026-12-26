import { useCompact } from './viewport'
import { offers, type Purchase } from '../farm/expansion'
import { species } from '../animals/config'
import { useMemo, useRef, useState, useLayoutEffect } from 'react'
import { balance, crops, type CropId } from '../farm/config'
import type { FarmSession } from '../farm/session'
import { ids, type FishId } from '../fishing/config'
import { catalog, slots, type Item } from '../inventory/items'
import { needsSeeds, relief, trade, type Order } from '../inventory/trade'
import type { Supply } from '../input/input'
import { Choice, Picture, Toast } from './cozy/Cozy'
import type { Farm } from '../farm/farm'
import { canKeepCatch, makeRoom, transferable } from './stock'
import { Bag } from './Garden'
import { FishArt } from './Fishing'
import { Dish } from './Kitchen'
import type { RecipeId } from '../farm/homestead'
import './inventory.css'

function Art({ item, detail = false }: { item: Item; detail?: boolean }) {
  if (item.category === 'meal') return <Dish id={item.id as RecipeId} />
  const icon = item.icon
  if (ids.includes(icon as FishId)) return <FishArt id={icon as FishId} />
  if (icon === 'wool' || icon === 'duckEgg' || icon === 'goatMilk')
    return (
      <svg viewBox="0 0 32 32" stroke="#755031" strokeWidth="1.3" fill="#fff9df" aria-hidden="true">
        {icon === 'wool' ? (
          <path fill="#fff9df" d="M5 14Q1 6 10 7Q14 0 20 6Q30 5 27 15Q34 22 24 24Q20 31 14 26Q5 29 5 22Q0 18 5 14 M10 16q6-10 11 0t-8 3" />
        ) : icon === 'duckEgg' ? (
          <ellipse fill="#c8e6d3" cx="16" cy="16" rx="10" ry="13" />
        ) : (
          <>
            <path fill="#fffaf1" d="M12 4h8v6l4 6v12H8V16l4-6Z" />
            <path fill="#af7953" d="M11 3h10v4H11ZM8 17h16v7H8Z" />
          </>
        )}
      </svg>
    )
  return <>
    <Picture name={detail && item.id === 'strawberry' ? 'berries' : icon as CropId | 'egg' | 'milk' | 'fertilizer'} />
    {item.category === 'seed' && <Picture name="seed" />}
  </>
}

function Quantity({ number, change, maximum, busy }: {
  number: string; change: (value: string) => void; maximum: number; busy: boolean
}) {
  const value = /^\d+$/.test(number) ? Number(number) : 0
  return <div className="quantity" role="group" aria-label="Điều chỉnh lượng" tabIndex={-1}>

    <button aria-label="Giảm" aria-disabled={busy || value <= 1} title="Tối thiểu 1"
      onClick={() => { if (!busy && value > 1) change(String(value - 1)) }}>−</button>
    <input aria-label="Số lượng" inputMode="numeric" enterKeyHint="done" maxLength={6} value={number} disabled={busy}
      onKeyDown={e=>{
        if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
        e.preventDefault()
        // Dismiss the mobile keyboard without submitting or losing dialog focus.
        e.currentTarget.parentElement?.focus({preventScroll:true})
      }}
      onChange={e => change(e.target.value)} />
    <button aria-label="Tăng" aria-disabled={busy || value >= maximum} title={'Tối đa ' + maximum}
      onClick={() => { if (!busy && value < maximum) change(String(value + 1)) }}>+</button>
    <button disabled={busy || !maximum} onClick={() => change(String(maximum))}>Tất cả</button>
  </div>
}

type Props = {
  session: FarmSession
  mode: 'shop' | 'storage' | 'pending'
  close: () => void
  ingredient?: string
  equip?: (supply: Supply) => void
}

const verbs = { deposit: 'Cất vào kho', withdraw: 'Lấy ra túi', buy: 'Mua', sell: 'Bán' }
export function Inventory({ session, mode, close, equip, ingredient }: Props) {
  const [sending, setSending] = useState<Farm>()
  const busy = !!sending
  const farm = sending ?? session.inspection
  const pending = mode === 'pending'
  const [initial] = useState(() => {
    if (pending) return makeRoom(farm)
    if (ingredient) return {id:ingredient, quantity:1}
    const effect = session.effect
    if (mode === 'storage' && effect?.action === 'pick' && effect.intent?.state === 'saved' &&
        farm.inventory[effect.crop] && !session.inventoryPending)
      return { id: effect.crop, quantity: 1 }
  })
  const compact = useCompact()
  const shop = mode === 'shop'
  const [summary, showSummary] = useState(false)
  const [support, showSupport] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const supportTrigger = useRef<HTMLButtonElement>(null)
  const dismiss = useRef<HTMLButtonElement>(null)
  const inside = summary || support
  const returning = useRef<'support' | 'summary' | null>(null)
  useLayoutEffect(() => {
    if (inside) dismiss.current?.focus()
    else if (returning.current) {
      // Restore during the commit. The next key can arrive before a frame.
      const origin = returning.current === 'support' ? supportTrigger : trigger
      returning.current = null
      origin.current?.focus()
    }
  }, [inside])
  function returnToItems() {
    returning.current = support ? 'support' : 'summary'
    showSummary(false)
    showSupport(false)
  }
  const [expanding, expand] = useState(false)
  const [second, setSecond] = useState(!!ingredient)
  const [selected, select] = useState(initial?.id)
  const [number, setNumber] = useState(String(initial?.quantity ?? 1))
  const receipt = useRef<HTMLDivElement>(null)
  const [last, setLast] = useState<{ order: Order | undefined; saved: Farm; message: string }>()
  const lastClick = useRef({key:'', at:-Infinity})
  const result = last?.saved === farm ? last : undefined
  const confirmed = result?.order
  const message = result?.message
  const previous = confirmed && catalog.find(i => i.id === confirmed.id)
  const grid = useRef<HTMLDivElement>(null)
  const focusBatch = useRef(false)
  const kind = shop ? (second ? 'sell' : 'buy') : second ? 'withdraw' : 'deposit'
  const stock = kind === 'withdraw' ? farm.storage : farm.inventory
  const list = catalog.filter((item) =>
    kind === 'buy' ? item.buy !== null : stock[item.id]! > 0 && (kind !== 'sell' || item.sell !== null),
  )
  const options = expanding ? offers(farm) : []
  const option = selected === undefined ? options[0] : options.find((o) => o.id === selected)
  const item = expanding ? undefined : selected === undefined ? list[0] : list.find((i) => i.id === selected)
  const quantity = /^\d+$/.test(number) ? Number(number) : 0
  const order = item && ({ kind, id: item.id, quantity } satisfies Order)
  const room = pending && canKeepCatch(farm)
  const returnLabel = room ? 'Trở lại với cá' :
    ingredient && confirmed?.kind === 'withdraw' ? 'Trở lại bếp' : undefined
  const preview = order && !returnLabel ? trade(farm, order) : undefined
  const price = item && (kind === 'buy' ? item.buy : kind === 'sell' ? item.sell : null)
  const maximum = !item ? 0 : kind === 'buy' ? Math.floor(farm.money / item.buy!) : stock[item.id]!
  const limit = useMemo(() => item ? transferable(farm, {kind, id:item.id, quantity:1},
    Math.min(maximum, balance.slots * item.stackLimit)) : 0, [farm, kind, item, maximum])
  const ready = !busy && !session.inventoryPending && session.status === 'ready' && (!session.fishing.locked || mode === 'pending')
  function choose(id?: string, amount = 1) {
    select(id)
    setNumber(String(amount))
    setLast(undefined)
  }
  useLayoutEffect(() => {
    if (message && !busy) receipt.current?.focus({preventScroll:true})
  }, [message, busy])
  useLayoutEffect(() => {
    if (grid.current && !inside) {
      const current = grid.current.querySelector<HTMLButtonElement>('[aria-pressed=true]')
      if (focusBatch.current) {
        focusBatch.current = false
        current?.focus({preventScroll:true})
      }
      if (current && current !== grid.current.firstElementChild) current.scrollIntoView({block:'nearest'})
      else grid.current.scrollTop = 0
    }
  }, [kind, expanding, inside])

  async function submit(next: Order | Purchase | 'relief', detail: number) {
    if (!ready || session.exchanging || detail > 1) return
    // Some touchscreens dispatch two single clicks even after a fast write.
    const now = performance.now()
    const key = next === 'relief' ? next : next.kind + ':' + next.id
    if (detail && key === lastClick.current.key && now - lastClick.current.at < 400) return
    lastClick.current = {key, at:now}
    setLast(undefined)
    setSending(farm)
    const outcome = await session.exchange(farm, next)
    let savedOrder: Order | undefined
    if (session.status === 'ready' && session.farm !== farm) {
      if (next === 'relief') showSupport(false)
      else if (next.kind === 'expand') choose('')
      else {
        choose(next.id)
        savedOrder = next
      }
    }
    setLast({order:savedOrder, saved:session.farm, message:outcome})
    setSending(undefined)
  }
  const gift = needsSeeds(farm) && mode !== 'pending' && relief(farm)
  const bag = 'Túi · ' + slots(farm.inventory) + '/' + balance.slots + ' ô'
  const home = 'Kho · ' + slots(farm.storage) + '/' + balance.storageSlots + ' ô'

  const denied = preview && !preview.ok ? preview.message : ''
  const status = busy || session.inventoryPending ? 'Đang lưu…' :
    session.status === 'error' ? 'Đã dừng ghi. Đóng bảng để kiểm tra bản lưu.' :
    session.status === 'locked' ? 'Chỉ xem · Thẻ khác đang quản lý nông trại.' :
    session.fishing.locked && !pending ? 'Thu cần để chuyển đồ.' :
    denied && message && !confirmed ? denied + ' · ' + message : denied || message
  if (inside) return <div className="inventory nested" aria-busy={busy} onKeyDown={event=>{
    if (event.key !== 'Escape') return
    event.stopPropagation()
    event.preventDefault()
    if (!busy) returnToItems()
  }}>
    {summary && <div className="panel-title"><h2 id="pause-heading">Tổng hợp nông trại</h2>
      <button data-dismiss="" ref={dismiss} className="back" disabled={busy} onClick={returnToItems}>Quay lại</button></div>}
    {summary ? <div className="stock-summary">

      <h3>Đàn vật nuôi · {farm.herd.animals.length}/16</h3>
      <div className="herd-cards">
      {farm.herd.animals.map(a=><article key={a.id}>
        <strong>{species[a.species].name} {a.name}</strong> · Gắn bó {a.bond}
        <div>{species[a.species].goods} ×{a.collected * species[a.species].yield} đã thu</div>
      </article>)}
      </div>
      <Bag farm={farm}/>
    </div> : <div className="relief"><Picture name="lettuce"/><h2 id="pause-heading">Hạt giống hỗ trợ</h2><p>Bạn có thể nhận {balance.relief} hạt xà lách miễn phí.</p>
      <div className="pair"><button data-dismiss="" ref={dismiss} disabled={busy} onClick={returnToItems}>Quay lại</button><button className="primary" disabled={!ready || !gift || !gift.ok} onClick={e=>void submit('relief', e.detail)}>
        Nhận {balance.relief} hạt xà lách</button></div><Toast>{busy?"Đang lưu…":message}</Toast></div>}
  </div>
  const tabs = (
    <div className="stock-tabs" role="group" aria-label={shop ? 'Giao dịch' : 'Nơi cất đồ'}>
      {(shop ? ['Mua vật tư', 'Bán từ túi', 'Mở rộng'] : [bag, home]).map((label, index) => (
        <Choice
          key={index} aria-label={label}
          selected={index === (expanding ? 2 : +second)}
          disabled={busy || (mode === 'pending' && !!index)}
          onClick={() => {
            expand(index === 2)
            setSecond(index === 1)
            choose()
          }}
        >
          {shop ? label : <><Picture name={index ? 'chest' : 'bag'} />{index ? 'Kho nhà' : 'Túi của tôi'}</>}
        </Choice>
      ))}
    </div>
  )
  return (
    <div className="inventory" data-shop={shop} aria-busy={busy}
      onKeyDown={e => { if (e.repeat && e.key === 'Enter') e.preventDefault() }}>
      <div className="stock-title">
        <h2 id="pause-heading"><Picture name={shop ? 'coin' : 'bag'} />{shop ? 'Quầy nông sản' : 'Túi đồ'}</h2>
        {compact && tabs}
        <button className="wallet" ref={trigger} title="Tổng hợp túi và đàn vật nuôi"
          aria-label="Tổng hợp túi và đàn vật nuôi" disabled={busy} onClick={()=>showSummary(true)}>
          <Picture name="coin" />{farm.money} xu<span className="herd-link">Đàn ›</span></button>
        <button className="close-stock" onClick={close} disabled={busy}
          aria-label={ingredient ? 'Về bếp' : pending ? 'Quay lại' : 'Tiếp tục'}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18 18 6" /></svg>
        </button>
      </div>
      <div className="stock-body">
        <div className="stock-list">
          {!compact && tabs}

          <div ref={grid} className={expanding ? 'stock-grid offers' : 'stock-grid'}>
            {options.map((o) => (
              <Choice key={o.id} disabled={busy} selected={option === o} onClick={() => choose(o.id)}>
                <strong>{o.name}</strong>
                <span>{o.blocked || o.price + ' xu'}</span>
              </Choice>
            ))}
            {!expanding &&
              list.map((i) => (
                <Choice
                  key={i.id}
                  disabled={busy}
                  selected={item === i}
                  aria-label={i.name}
                  aria-description={kind === 'buy' ? i.buy + ' xu' : 'Số lượng ' + stock[i.id]}
                  title={i.name}
                  onClick={() => choose(i.id)}
                >
                  <Art item={i} />
                  <span>
                    {kind === 'buy'
                      ? i.buy + ' xu'
                      : '×' + stock[i.id] + (kind === 'sell' ? ' · ' + i.sell + ' xu' : '')}
                  </span>
                </Choice>
              ))}
            {!expanding && !shop && !!list.length && Array.from({
              length: Math.min((second ? balance.storageSlots : balance.slots) - slots(stock),
                Math.max(0, (compact ? 24 : 15) - list.length)),
            }, (_, i) => <i aria-hidden="true" key={i} />)}
            {!expanding && !list.length && <p>{shop ? 'Túi chưa có món nào để bán.' : 'Chưa có vật phẩm.'}</p>}
          </div>
          <div className="totals">{bag} · {home}</div>
          {pending && <section className="capacity">
            <span><b>{bag}</b> · {list.length} loại</span>
            <progress max={balance.slots} value={slots(farm.inventory)} aria-label="Số ô túi đã dùng"/>
            <span>{home}</span>
          </section>}
        </div>
        <div className="stock-detail" aria-live="polite" key={kind + (selected ?? '') + expanding}>
          {expanding ? (
            option ? (
              <>
                <Picture name="sprout"/><strong>{option.name}</strong>
                <div>{option.detail}</div>
                <div>{option.blocked || (option.price > farm.money ? 'Thiếu ' + (option.price - farm.money) + ' xu' : 'Còn lại ' + (farm.money - option.price) + ' xu')}</div>
              </>
            ) : (
              <p>
                Chọn đất, nhà kính, chuồng hoặc vật nuôi. Đàn hiện có {farm.herd.animals.length}/16 con. Thức
                ăn và nước luôn miễn phí.
              </p>
            )
          ) : item && order ? (
            <>
              <div className="portrait"><Art item={item} detail /></div>
              <strong>{item.name}</strong>
              {!pending && !confirmed && item.category === 'meal' && kind === 'deposit' && <div>Thưởng thức ở bàn bếp hoặc bán tại quầy.</div>}
              {!pending && !confirmed && item.category === 'seed' && <div>{seedNotes(item.icon as CropId)}</div>}
              {denied && confirmed && <div>{message}</div>}
              <div className="projection">
                <span>Trong túi <b>{farm.inventory[item.id]}{preview?.ok && ' → ' + preview.farm.inventory[item.id]}</b></span>
                <span>Trong kho <b>{farm.storage[item.id]}{preview?.ok && !shop && ' → ' + preview.farm.storage[item.id]}</b></span>
              </div>
              {price ? <div>Đơn giá {price} xu{preview?.ok && ' · Còn ' + preview.farm.money + ' xu'}</div> :
                pending ? <div>{room ? 'Đã có chỗ cho cá.' : preview?.ok && (canKeepCatch(preview.farm)
                  ? 'Sau khi cất sẽ còn chỗ cho cá.' : 'Cần cất thêm đồ để giữ cá.')}</div> :
                <div>{Math.ceil(stock[item.id]! / item.stackLimit)} chồng · {item.sell ? 'Bán ' + item.sell + ' xu/món' : 'Không bán'}</div>}
              {equip && kind === 'deposit' && (item.category === 'seed' || item.icon === 'fertilizer') && (
                <button className="quiet" disabled={!ready} onClick={() => equip(item.icon as Supply)}>
                  <Picture name="seed"/>Trang bị · Ô 3
                </button>
              )}
            </>
          ) : previous ? (
            <>
              <div className="portrait"><Art item={previous} detail /></div>
              <strong>{previous.name}</strong>
              <div>Trong túi {farm.inventory[previous.id]} · Trong kho {farm.storage[previous.id]}</div>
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
          {!pending && confirmed?.kind === 'deposit' && confirmed.quantity > 1 &&
            <button className="reverse" onClick={() => {
              focusBatch.current = true
              setSecond(true)
              choose(confirmed.id, confirmed.quantity)
            }}>Xem lô vừa cất · ×{confirmed.quantity}</button>}
        </div>
      </div>
      <div className="stock-foot">
        <div className="balance" data-message={!!(status || gift || pending)} ref={receipt} tabIndex={-1}>
          <Toast>{status || (gift && !gift.ok ? gift.message : '')}</Toast>
          {gift && gift.ok && <button ref={supportTrigger} disabled={busy} onClick={()=>showSupport(true)}>Hạt giống hỗ trợ</button>}
          {!status && !gift && (shop ? <><b>{expanding?'Mở rộng nông trại':second?'Bán từ túi':'Mua vật tư'}</b><br/>{bag}</> :
            <>{pending ? room ? 'Đã có chỗ cho cá' : 'Túi đầy · Cá đang chờ' : bag}<br/>{pending ? 'Chỉ cất vào kho' : home}</>)}
        </div>
        {returnLabel && <button className="primary" disabled={busy} onClick={close}>{returnLabel}</button>}
        {item && order && !returnLabel && <>
          {compact && <b className="quantity-title">Số lượng</b>}
          <Quantity number={number} busy={busy} change={value => { setNumber(value); setLast(undefined) }}
            maximum={limit} />
          <button className="primary" disabled={!ready || !preview?.ok} onClick={event => void submit(order, event.detail)}>
            <Picture name={kind === 'deposit' ? 'chest' : kind === 'withdraw' ? 'bag' : 'coin'} />
            {verbs[kind]}{price && preview?.ok ? ' · ' + quantity * price + ' xu' : ''}
          </button>
        </>}
        {option && <button className="primary" disabled={!ready || !!option.blocked || option.price > farm.money}
          onClick={e=>void submit({kind:'expand',id:option.id},e.detail)}>
          {option.price > farm.money ? 'Chưa đủ tiền' : 'Xác nhận'} · {option.price} xu</button>}
      </div>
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
