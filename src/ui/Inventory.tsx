import { CozySelect, NavIcon } from './cozy/Controls'
import { stacks, message as formatMessage, money, duration, coinUnit, t, display, number as formatNumber } from './i18n/messages'
import { useCompact } from './viewport'
import { offers, type Purchase } from '../farm/expansion'
import { species } from '../animals/config'
import { useMemo, useRef, useState, useLayoutEffect } from 'react'
import { balance, crops, type CropId } from '../farm/config'
import type { FarmSession } from '../farm/session'
import { actOnFish, legacyCount, type FishAction } from '../fishing/specimens'
import { getForm, getSpecies, type FishSpecimen } from '../fishing/catalog'
import { tankCost } from '../fishing/aquarium'
import { ConfirmFish, Favorite, context, legacyName, quality, specimenLabel } from './FishDetails'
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

function Art({ item, detail = false, fish }: { item: Item; detail?: boolean; fish?: FishSpecimen | undefined }) {
  if (item.category === 'meal') return <Dish id={item.id as RecipeId} />
  const icon = item.icon
  if (ids.includes(icon as FishId)) return <FishArt id={icon as FishId} form={fish?.formId} />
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
  return <div className="quantity" role="group" aria-label={t("Điều chỉnh lượng")} tabIndex={-1}>

    <button aria-label={t("Giảm")} aria-disabled={busy || value <= 1} title={t("Tối thiểu 1")}
      onClick={() => { if (!busy && value > 1) change(String(value - 1)) }}>−</button>
    <input aria-label={t("Số lượng")} inputMode="numeric" enterKeyHint="done" maxLength={6} value={number} disabled={busy}
      onKeyDown={e=>{
        if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
        e.preventDefault()
        // Dismiss the mobile keyboard without submitting or losing dialog focus.
        e.currentTarget.parentElement?.focus({preventScroll:true})
      }}
      onChange={e => change(e.target.value)} />
    <button aria-label={t("Tăng")} aria-disabled={busy || value >= maximum} title={display(t('Tối đa') + ' ' + formatNumber(maximum))}
      onClick={() => { if (!busy && value < maximum) change(String(value + 1)) }}>+</button>
    <button disabled={busy || !maximum} onClick={() => change(String(maximum))}>{t("Tất cả")}</button>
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
  const [uid, setUid] = useState<string>()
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
    kind === 'buy' ? item.buy !== null : stock[item.id]! > 0 && (kind !== 'sell' || item.sell !== null || item.category === 'fish'),
  )
  const options = expanding ? offers(farm) : []
  const option = selected === undefined ? options[0] : options.find((o) => o.id === selected)
  const item = expanding ? undefined : selected === undefined ? list[0] : list.find((i) => i.id === selected)
  const place = kind==='withdraw' ? 'storage' : 'bag'
  const individuals = useMemo(()=>{
    const bySpecies = new Map<string,FishSpecimen[]>()
    for (const s of farm.specimens) {
      if (s.location!==place) continue
      const key = getSpecies(s.speciesId).key
      const known = bySpecies.get(key)
      if (known) known.push(s)
      else bySpecies.set(key,[s])
    }
    return bySpecies
  },[farm.specimens,place])
  const title = (i: Item) => i.category==='fish' && !individuals.has(i.id) ? legacyName(i.id,i.name) : display(i.name)
  const isFish = item?.category==='fish'
  const known = isFish ? individuals.get(item.id) ?? [] : []
  const legacy = isFish ? legacyCount(farm,item.id,place) : 0
  const forKitchen = ingredient && ingredient===item?.id && kind==='withdraw' && uid===undefined
  const specimen = uid==='' && legacy ? undefined : forKitchen ?
    known.find(s=>!s.favorite && getForm(s.formId).grill) ?? (legacy ? undefined : known[0]) :
    known.find(s=>s.uid===uid) ?? known[0]
  const quantity = specimen ? 1 : /^\d+$/.test(number) ? Number(number) : 0
  const order = item && ({ kind, id: item.id, quantity, ...(isFish && kind==='sell' && {confirmed:true}) } satisfies Order)
  const room = pending && canKeepCatch(farm)
  const returnLabel = room ? 'Trở lại với cá' :
    ingredient && confirmed?.kind === 'withdraw' ? 'Trở lại bếp' : undefined
  const preview = order && !returnLabel ? specimen && kind!=='buy' ?
    actOnFish(farm,specimen.uid,place,kind,true) : trade(farm, order) : undefined
  const price = item && (kind === 'buy' ? item.buy : kind === 'sell' ? specimen?.coins ?? item.sell : null)
  const maximum = !item ? 0 : kind === 'buy' ? Math.floor(farm.money / item.buy!) : isFish ? legacy : stock[item.id]!
  const limit = useMemo(() => item ? transferable(farm, {kind, id:item.id, quantity:1},
    Math.min(maximum, balance.slots * item.stackLimit)) : 0, [farm, kind, item, maximum])
  const ready = !busy && !session.inventoryPending && session.status === 'ready' && (!session.fishing.locked || mode === 'pending')
  function choose(id?: string, amount = 1) {
    select(id)
    setUid(undefined)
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
  async function handleFish(action: FishAction) {
    if (!ready || session.exchanging || !item || farm!==session.farm) return
    const now = performance.now()
    if (action===lastClick.current.key && now-lastClick.current.at<400) return
    lastClick.current = {key:action,at:now}
    setSending(farm)
    const error = specimen ? await session.fishAction(specimen.uid,place,action,true) :
      await session.releaseLegacy(item.id as FishId,true)
    const text = action==='release' ? t('Đã thả') : action==='protect' ? t('Yêu thích') :
      action==='unprotect' ? t('Bỏ yêu thích') : action==='sell' ? t('Đã bán')+' · +'+money(specimen!.coins) :
      action==='deposit' ? t('Đã cất') : t('Đã lấy')
    const completed = !error && (action==='withdraw' || action==='deposit' || action==='sell') ? order : undefined
    setLast({order:completed, saved:session.farm, message:error || text})
    setSending(undefined)
  }
  const gift = needsSeeds(farm) && mode !== 'pending' && relief(farm)
  const bag = t('Túi')+' · '+formatNumber(slots(farm.inventory))+'/'+formatNumber(balance.slots)+' '+t('ô')
  const home = t('Kho')+' · '+formatNumber(slots(farm.storage))+'/'+formatNumber(balance.storageSlots)+' '+t('ô')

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
    {summary && <div className="panel-title"><h2 id="pause-heading">{t("Tổng hợp nông trại")}</h2>
      <button data-dismiss="" ref={dismiss} className="back" disabled={busy} onClick={returnToItems}><NavIcon name="back"/>{t("Quay lại")}</button></div>}
    {summary ? <div className="stock-summary">

      <h3>{t("Đàn vật nuôi ·")} {formatNumber(farm.herd.animals.length)}/16</h3>
      <div className="herd-cards">
      {farm.herd.animals.map(a=><article key={a.id}>
        <strong>{display(species[a.species].name)} {display(a.name)}</strong> {t("· Gắn bó")} {formatNumber(a.bond)}
        <div>{display(species[a.species].goods)} {t("×")}{formatNumber(a.collected * species[a.species].yield)} {t("đã thu")}</div>
      </article>)}
      </div>
      <Bag farm={farm}/>
    </div> : <div className="relief"><Picture name="lettuce"/><h2 id="pause-heading">{t("Hạt giống hỗ trợ")}</h2><p>{t("Bạn có thể nhận")} {formatNumber(balance.relief)} {t("hạt xà lách miễn phí.")}</p>
      <div className="pair"><button data-dismiss="" ref={dismiss} disabled={busy} onClick={returnToItems}><NavIcon name="back"/>{t("Quay lại")}</button><button className="primary" disabled={!ready || !gift || !gift.ok} onClick={e=>void submit('relief', e.detail)}>
        {t("Nhận")} {formatNumber(balance.relief)} {t("hạt xà lách")}</button></div><Toast>{display(busy?"Đang lưu…":message)}</Toast></div>}
  </div>
  const tabs = (
    <div className="stock-tabs" role="group" aria-label={display(shop ? 'Giao dịch' : 'Nơi cất đồ')}>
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
          {shop ? display(label) : <><Picture name={index ? 'chest' : 'bag'} />{display(index ? 'Kho nhà' : 'Túi của tôi')}</>}
        </Choice>
      ))}
    </div>
  )
  return (
    <div className="inventory" data-shop={shop} aria-busy={busy}
      onKeyDown={e => { if (e.repeat && e.key === 'Enter') e.preventDefault() }}>
      <div className="stock-title">
        <h2 id="pause-heading"><Picture name={shop ? 'coin' : 'bag'} />{display(shop ? 'Quầy nông sản' : 'Túi đồ')}</h2>
        {compact && tabs}
        <button className="wallet" ref={trigger} title={t("Tổng hợp túi và đàn vật nuôi")}
          aria-label={t("Tổng hợp túi và đàn vật nuôi")} disabled={busy} onClick={()=>showSummary(true)}>
          <Picture name="coin" />{formatNumber(farm.money)} {coinUnit(farm.money)}<span className="herd-link">{t("Đàn")}<NavIcon name="next"/></span></button>
        <button className="close-stock" onClick={close} disabled={busy}
          aria-label={display(ingredient ? 'Về bếp' : pending ? 'Quay lại' : 'Tiếp tục')}>
          <NavIcon name={ingredient || pending ? "back" : "close"}/>
        </button>
      </div>
      <div className="stock-body">
        <div className="stock-list">
          {!compact && tabs}

          <div ref={grid} className={expanding ? 'stock-grid offers' : 'stock-grid'}>
            {options.map((o) => (
              <Choice key={o.id} disabled={busy} selected={option === o} onClick={() => choose(o.id)}>
                <strong>{display(o.name)}</strong>
                <span>{display(o.blocked || money(o.price))}</span>
              </Choice>
            ))}
            {!expanding &&
              list.map((i) => (
                <Choice
                  key={i.id}
                  disabled={busy}
                  selected={item === i}
                  aria-label={title(i)}
                  aria-description={kind === 'buy' ? money(i.buy!) : t('Số lượng') + ' ' + formatNumber(stock[i.id]!)}
                  title={title(i)}
                  onClick={() => choose(i.id)}
                >
                  <Art item={i} fish={individuals.get(i.id)?.[0]} />
                  <span>
                    {display(kind === 'buy'
                      ? money(i.buy!)
                      : '×' + formatNumber(stock[i.id]!) + (kind === 'sell' && !individuals.has(i.id) ? ' · ' + money(i.sell!) : ''))}
                  </span>
                </Choice>
              ))}
            {!expanding && !shop && !!list.length && Array.from({
              length: Math.min((second ? balance.storageSlots : balance.slots) - slots(stock),
                Math.max(0, (compact ? 24 : 15) - list.length)),
            }, (_, i) => <i aria-hidden="true" key={i} />)}
            {!expanding && !list.length && <p>{display(shop ? 'Túi chưa có món nào để bán.' : 'Chưa có vật phẩm.')}</p>}
          </div>
          <div className="totals">{display(bag)} · {display(home)}</div>
          {pending && <section className="capacity">
            <span><b>{display(bag)}</b> · {formatNumber(list.length)} {t("loại")}</span>
            <progress max={balance.slots} value={slots(farm.inventory)} aria-label={t("Số ô túi đã dùng")}/>
            <span>{display(home)}</span>
          </section>}
        </div>
        <div className="stock-detail" aria-live="polite" key={kind + (selected ?? '') + expanding}>
          {expanding ? (
            option ? (
              <>
                <Picture name="sprout"/><strong>{display(option.name)}</strong>
                <div>{display(option.detail)}</div>
                <div>{display(option.blocked || (option.price > farm.money ? t('Thiếu')+' '+money(option.price-farm.money) : t('Còn lại')+' '+money(farm.money-option.price)))}</div>
              </>
            ) : (
              <p>
                {t("Chọn đất, nhà kính, chuồng hoặc vật nuôi. Đàn hiện có")} {formatNumber(farm.herd.animals.length)}{t("/16 con. Thức ăn và nước luôn miễn phí.")}
              </p>
            )
          ) : item && order ? (
            <>
              <div className="portrait"><Art item={item} fish={specimen} detail /></div>
              <strong>{title(item)}</strong>
              {!!known.length && <div className="fish-picker">
                <CozySelect aria-label={t('Cá thể')} disabled={busy} value={specimen?.uid ?? ''}
                  onChange={e=>{setUid(e.target.value);setNumber('1');setLast(undefined)}}>
                  {known.map(s=><option key={s.uid} value={s.uid}>{specimenLabel(s)}</option>)}
                  {!!legacy && <option value="">{t('Chưa rõ dạng')} · ×{formatNumber(legacy)} · {money(item.sell!)}</option>}
                </CozySelect>
                {specimen && <Favorite fish={specimen} busy={!ready}
                  toggle={()=>void handleFish(specimen.favorite?'unprotect':'protect')}/>}
              </div>}
              {isFish && !specimen && <div>{t('Chưa rõ dạng')} · ×{formatNumber(legacy)}</div>}
              {specimen && <div>{quality(specimen)} · {context(specimen)}
                <br/>{getSpecies(specimen.speciesId).tank.maxCm>=specimen.cm ?
                  t('Bể thủy sinh')+' · '+formatNumber(tankCost(specimen)/10)+' '+t('điểm') : t('Ngoài hồ')}
              </div>}
              {!pending && !confirmed && item.category === 'meal' && kind === 'deposit' && <div>{t("Thưởng thức ở bàn bếp hoặc bán tại quầy.")}</div>}
              {!pending && !confirmed && item.category === 'seed' && <div>{display(seedNotes(item.icon as CropId))}</div>}
              {denied && confirmed && <div>{display(message)}</div>}
              <div className="projection">
                <span>{t("Trong túi")} <b>{formatNumber(farm.inventory[item.id]!)}{display(preview?.ok && ' → ' + formatNumber(preview.farm.inventory[item.id]!))}</b></span>
                <span>{t("Trong kho")} <b>{formatNumber(farm.storage[item.id]!)}{display(preview?.ok && !shop && ' → ' + formatNumber(preview.farm.storage[item.id]!))}</b></span>
              </div>
              {specimen ? pending && room ? <div>{t('Đã có chỗ cho cá.')}</div> : null : price ? <div>{t("Đơn giá")} {formatNumber(price)} {coinUnit(price)}{preview?.ok && ' · ' + t('Còn') + ' ' + formatNumber(preview.farm.money) + ' ' + coinUnit(preview.farm.money)}</div> :
                pending ? <div>{display(room ? 'Đã có chỗ cho cá.' : preview?.ok && (canKeepCatch(preview.farm)
                  ? 'Sau khi cất sẽ còn chỗ cho cá.' : 'Cần cất thêm đồ để giữ cá.'))}</div> :
                <div>{stacks(Math.ceil(stock[item.id]! / item.stackLimit))} {display(item.sell ? t('Bán')+' '+formatNumber(item.sell)+' '+t('xu/món') : 'Không bán')}</div>}
              {equip && kind === 'deposit' && (item.category === 'seed' || item.icon === 'fertilizer') && (
                <button className="quiet" disabled={!ready} onClick={() => equip(item.icon as Supply)}>
                  <Picture name="seed"/>{t("Trang bị · Ô 3")}
                </button>
              )}
            </>
          ) : previous ? (
            <>
              <div className="portrait"><Art item={previous} detail /></div>
              <strong>{display(previous.name)}</strong>
              <div>{t("Trong túi")} {formatNumber(farm.inventory[previous.id]!)} {t("· Trong kho")} {formatNumber(farm.storage[previous.id]!)}</div>
            </>
          ) : (
            <p>
              {display(list.length
                ? 'Chọn vật phẩm để tiếp tục.'
                : shop
                  ? 'Quầy nhận nông sản, len, cá và phân bón.'
                  : 'Chọn ngăn bên cạnh để chuyển đồ.')}
            </p>
          )}
          {!pending && confirmed?.kind === 'deposit' && confirmed.quantity > 1 &&
            <button className="reverse" onClick={() => {
              focusBatch.current = true
              setSecond(true)
              choose(confirmed.id, confirmed.quantity)
            }}>{t("Xem lô vừa cất · ×")}{formatNumber(confirmed.quantity)}</button>}
        </div>
      </div>
      <div className={isFish ? "stock-foot fish-actions" : "stock-foot"}>
        <div className="balance" data-message={!!(status || gift || pending)} ref={receipt} tabIndex={-1}>
          <Toast>{display(status || (gift && !gift.ok ? gift.message : ''))}</Toast>
          {gift && gift.ok && <button ref={supportTrigger} disabled={busy} onClick={()=>showSupport(true)}>{t("Hạt giống hỗ trợ")}</button>}
          {!status && !gift && (shop ? <><b>{display(expanding?'Mở rộng nông trại':second?'Bán từ túi':'Mua vật tư')}</b><br/>{display(bag)}</> :
            <>{display(pending ? room ? 'Đã có chỗ cho cá' : 'Túi đầy · Cá đang chờ' : bag)}<br/>{display(pending ? 'Chỉ cất vào kho' : home)}</>)}
        </div>
        {returnLabel && <button className="primary" disabled={busy} onClick={close}>{display(returnLabel)}</button>}
        {item && order && !returnLabel && <>
          {isFish && kind==='deposit' && <ConfirmFish release action={t('Thả cá')} label={<><Picture name="fish"/>{t('Thả cá')} ×1</>}
            disabled={!ready || !!specimen?.favorite} confirm={()=>void handleFish('release')}>
            {title(item)} · {specimen ? specimenLabel(specimen) : t('Chưa rõ dạng')+' ×1'}
          </ConfirmFish>}
          {!specimen && <>
            {compact && !isFish && <b className="quantity-title">{t("Số lượng")}</b>}
            <Quantity number={number} busy={busy} change={value => { setNumber(value); setLast(undefined) }}
              maximum={limit} />
          </>}
          {isFish && kind==='sell' ? <ConfirmFish action={t('Bán')} disabled={!ready || !preview?.ok}
            label={<><Picture name="coin"/>{t('Bán')}{price && preview?.ok ? ' · '+money(quantity*price) : ''}</>}
            confirm={()=>specimen ? void handleFish('sell') : void submit(order,1)}>
            {title(item)} · {specimen ? specimenLabel(specimen) : t('Chưa rõ dạng')+' ×'+formatNumber(quantity)+' · '+money(quantity*item.sell!)}
          </ConfirmFish> :
          <button className="primary" disabled={!ready || !preview?.ok} onClick={event=>{
            if(specimen && kind!=='buy') {
              if(event.detail<2) void handleFish(kind)
            } else void submit(order,event.detail)
          }}>
            <Picture name={kind === 'deposit' ? 'chest' : kind === 'withdraw' ? 'bag' : 'coin'} />
            {display(verbs[kind])}{display(price && preview?.ok ? ' · ' + money(quantity * price) : '')}
          </button>}
        </>}
        {option && <button className="primary" disabled={!ready || !!option.blocked || option.price > farm.money}
          onClick={e=>void submit({kind:'expand',id:option.id},e.detail)}>
          {display(option.price > farm.money ? 'Chưa đủ tiền' : 'Xác nhận')} · {formatNumber(option.price)} {coinUnit(option.price)}</button>}
      </div>
    </div>
  )
}

function seedNotes(id: CropId) {
  const c = crops[id]
  const trait =
    c.climate.hot > 1 ? 'Ưa nắng nóng' : c.climate.hot < 1 ? 'Ưa mát' : c.climate.rain > 1 ? 'Ưa mưa' : ''
  return (
    duration(c.minutes,'minute') + ' · ' + formatNumber(c.yield) + ' ' + t('mỗi lứa ·') +
    ' ' + formatNumber(c.sell) + ' ' + t('xu/món') +
    (c.regrow ? ' · ' + formatMessage('{count} lứa, cách {time}',{count:c.harvests,time:duration(c.regrow,'minute')}) : '') +
    (trait ? ' · ' + t(trait) : '')
  )
}
