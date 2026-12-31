import { NavIcon, CozySelect } from './cozy/Controls'
import { money, coinUnit, t, display, number } from './i18n/messages'
import { Inventory } from './Inventory'
import type { Input } from '../input/input'
import type { ProgressValue } from './Progress'
import { keyName } from '../input/controls'
import { useSyncExternalStore, useRef, useLayoutEffect, useState } from 'react'
import { meals, recipes, type RecipeId } from '../farm/homestead'
import { ingredients, prepare, type MealOrder, type Serving } from '../farm/cooking'
import type { FarmSession } from '../farm/session'
import { fish, ids, type FishId } from '../fishing/config'
import { getForm } from '../fishing/catalog'
import { legacyCount } from '../fishing/specimens'
import { ConfirmFish, legacyName, speciesName, specimenLabel } from './FishDetails'
import { items } from '../inventory/items'
import { activate } from './Garden'
import { Picture } from './cozy/Cozy'
import './kitchen.css'

export function Dish({ id }: { id: RecipeId }) {
  const soup = id === 'vegetableSoup'
  return <svg viewBox="0 0 112 84" aria-hidden="true" className="dish">
    <ellipse cx="56" cy="70" rx="42" ry="8" fill="#734327" opacity=".15"/>
    <path d="M7 39Q14 76 56 76T105 39" fill="#588778" stroke="#345c56" strokeWidth="2"/>
    <ellipse cx="56" cy="39" rx="50" ry="30" fill="#fffae6" stroke="#417269" strokeWidth="2"/>
    <ellipse cx="56" cy="39" rx="42" ry="24" fill={soup ? '#dc802b' : '#efe1c1'} stroke="#d49b51" strokeWidth="1.6"/>
    {id === 'salad' && <>
      {[0,1,2,3,4,5,6].map(i => <path key={i} transform={'rotate('+i*52+' 56 35)'}
        d="M55 42Q25 34 36 22Q39 12 53 18Q70 14 63 27Z" fill={i%2 ? '#579040' : '#94b94a'} stroke="#487238" />)}
      {[[29,36],[60,24],[75,46],[49,47]].map(([x,y]) => <g key={x}>
        <circle cx={x} cy={y} r="9" fill="#cd462c"/><circle cx={x!-2} cy={y!-3} r="3" fill="#ff9560"/>
      </g>)}
    </>}
    {id === 'friedEgg' && <>
      <path d="M22 37Q23 20 42 21Q54 11 71 21Q95 22 91 40T67 57Q52 67 37 54Q17 55 22 37Z"
        fill="#fffef4" stroke="#cb8c40" strokeWidth="2"/>
      <ellipse cx="54" cy="36" rx="17" ry="14" fill="#f7a125" stroke="#d37218"/>
      <ellipse cx="49" cy="31" rx="6" ry="4" fill="#ffdc70"/>
    </>}
    {id === 'grilledFish' && <g transform="rotate(-12 56 39)">
      <path d="M19 37Q43 12 78 35L95 25L91 40L95 53L78 44Q44 64 19 37Z" fill="#c57938" stroke="#763e24" strokeWidth="2"/>
      <path d="M36 28Q44 39 35 46 M51 28L45 43 M62 29L56 45 M73 34L68 44" stroke="#823b20" strokeWidth="3" fill="none"/>
      <circle cx="29" cy="36" r="2.5" fill="#47352c"/>
      <path d="M48 53a13 13 0 0 0 26 0Z" fill="#ffd24a" stroke="#cb9839"/>
    </g>}
    {soup && <>
      <ellipse cx="56" cy="42" rx="39" ry="19" fill="#f7b941"/>
      {[[33,39],[53,27],[69,46],[47,49],[79,32]].map(([x,y],i) =>
        <rect key={i} x={x!-6} y={y!-6} width="12" height="11" rx="3" transform={'rotate('+i*34+' '+x+' '+y+')'}
          fill={i%2 ? '#fff0ac' : '#eb6227'} stroke="#cf762b"/>)}
    </>}
    <path d="M59 40Q56 26 44 31Q44 42 59 40Q69 43 73 32Q62 29 59 40" fill="#477d36" transform={soup ? '' : 'translate(13 -12)'}/>
  </svg>
}

const grillSpecies = ids.filter(key=>fish[key].forms.some(form=>form.grill))

export function Kitchen({ session, close, start, ingredient, inspect }: {
  ingredient: string; inspect: (id:string) => void
  session: FarmSession; close: () => void; start: (order: MealOrder) => void
}) {
  const farm = session.inspection
  const bag = farm.inventory
  const [id, select] = useState<RecipeId>('salad')
  const options = grillSpecies.map(key=>{
    const suitable = farm.specimens.filter(s=>s.speciesId===fish[key].speciesId && getForm(s.formId).grill)
    const known = suitable.filter(s=>s.location==='bag')
    const legacy = legacyCount(farm,key,'bag')
    const available = legacy + known.filter(s=>!s.favorite).length
    const inStorage = legacyCount(farm,key,'storage') + suitable.filter(s=>s.location==='storage' && !s.favorite).length
    return {key,known,legacy,available,inStorage}
  })
  const [species, choose] = useState<FishId>(() =>
    (options.find(o=>o.available) ?? options.find(o=>o.inStorage) ?? options[0]!).key)
  const [uid,selectFish] = useState<string>()
  const current = options.find(o=>o.key===species)!
  const {known,legacy,available,inStorage} = current
  const specimen = uid==='' && legacy ? undefined :
    known.find(s=>s.uid===uid) ?? known.find(s=>!s.favorite) ?? (legacy ? undefined : known[0])
  const grill = id==='grilledFish'
  const order: MealOrder = { kind:'cook',id,fish:species,...(grill && {confirmed:true}),...(grill && specimen && {uid:specimen.uid}) }
  const result = prepare(farm, order)
  const dish = meals[id]
  const ready = session.writable && !session.inventoryPending
  const stored = grill ? !available && inStorage ? species : undefined :
    ingredients(id, species).find(k => !bag[k] && farm.storage[k])
  const warning = grill && specimen && specimen.coins>dish.sell ? t('Cá sống bán được giá cao hơn.') : ''
  const selectedRecipe = useRef<HTMLButtonElement>(null)
  const recipeAction = useRef<HTMLButtonElement>(null)
  const returning = useRef(false)
  useLayoutEffect(() => {
    if (ingredient) {
      returning.current = true
      document.querySelector<HTMLButtonElement>('dialog[open] .close-stock')?.focus()
    } else if (returning.current) {
      returning.current = false
      const action = recipeAction.current
      if (action && !action.disabled) action.focus()
      else selectedRecipe.current?.focus()
    }
  }, [ingredient])
  if (ingredient) return <Inventory session={session} mode="storage" ingredient={ingredient} close={()=>inspect('')}/>
  return <>
    <div className="stock-title">
      <h2 id="pause-heading"><Picture name="basket"/>{t("Bếp nhà")}</h2>
      <button className="close close-stock" aria-label={t("Đóng")} onClick={close}><NavIcon name="close"/></button>
    </div>
    <div className="menu pages">
      <div className="dishes">
        {recipes.map(key => <button key={key} ref={id === key ? selectedRecipe : null} aria-pressed={id === key} aria-label={display(meals[key].name)}
          onClick={() => select(key)}>
          <Dish id={key}/><strong>{display(meals[key].name)}</strong>
          <span>{display((key==='grilledFish' ? options.some(o=>o.available) : ingredients(key,species).every(k => bag[k])) ? 'Đủ nguyên liệu' : 'Thiếu nguyên liệu')}</span>
        </button>)}
      </div>
      <section className={grill ? "fish-actions" : undefined} aria-live="polite">
        <strong>{display(dish.name)} {t("×1")}</strong>
        <small>{dish.seconds} {t("giây · Bán tại quầy")} {number(dish.sell)} {coinUnit(dish.sell)}</small>
        {grill && <>
          <CozySelect aria-label={t("Loài cá")} value={species}
            onChange={e => {choose(grillSpecies[e.target.selectedIndex]!);selectFish(undefined)}}>
            {options.map(o => <option key={o.key} value={o.key}>
              {display(fish[o.key].name)} · {number(o.available)} {t("trong túi")} · {t('Kho')} {number(o.inStorage)}
            </option>)}
          </CozySelect>
          {!!known.length && <CozySelect aria-label={t('Cá thể')} value={specimen?.uid ?? ''}
            onChange={e=>selectFish(e.target.value)}>
            {known.map(s=><option key={s.uid} value={s.uid} disabled={s.favorite}>{specimenLabel(s)}</option>)}
            {!!legacy && <option value="">{t('Chưa rõ dạng')} · ×{number(legacy)}</option>}
          </CozySelect>}
          {!known.length && !!legacy && <small>{t('Chưa rõ dạng')} · ×{number(legacy)}</small>}
          {warning && <b className="value-warning">{warning}</b>}
        </>}
        {!grill && ingredients(id, species).map(k => <div key={k} className="ingredient">
          {display(items.get(k)!.name)}<b>{t("Kho")} {farm.storage[k]} {t("· Túi")} {display(bag[k] ? bag[k] + ' / 1' : 'Thiếu 1')}</b>
        </div>)}
        <small>{display(!ready ? 'Chờ lưu túi đồ…' : result.ok ? 'Dùng nguyên liệu trong túi' :
          grill && !specimen && !legacy ? 'Chỉ chọn cá phù hợp để nướng' : result.message)}</small>
        {stored && <button ref={recipeAction} disabled={!ready} onClick={()=>inspect(stored)}>{t("Xem")} {display(items.get(stored)!.name.toLowerCase())} {t("trong kho")}</button>}
        {grill ? <ConfirmFish action={t('Cá nướng')} label={<><Picture name="basket"/>{t("Nấu món này")}</>}
          disabled={!ready || !result.ok} confirm={()=>start(order)}>
          {specimen ? speciesName(specimen)+' · '+specimenLabel(specimen) : legacyName(species,fish[species].name)+' · '+t('Chưa rõ dạng')+' ×1'}
          <br/>{t('Cá nướng')} · {money(dish.sell)}
          {warning && <><br/><b className="value-warning">{warning}</b></>}
        </ConfirmFish> :
        <button ref={stored ? null : recipeAction} className="primary" disabled={!ready || !result.ok} onClick={() => start(order)}><Picture name="basket"/>{t("Nấu món này")}</button>}
        {!!bag[id] && <button className="quiet" disabled={!ready} onClick={() => start({ kind:'enjoy', id })}>
          {t("Thưởng thức · Còn")} {number(bag[id])}</button>}
      </section>
    </div>
  </>
}

export function MealHud({ serving, source, cancel, enjoy, locked, input }: {
  locked:boolean; input:Input; serving: Serving; source: ProgressValue; cancel: () => void; enjoy: () => void
}) {
  const progress = useSyncExternalStore(source.subscribe, source.read)
  const { order, phase } = serving
  const cooking = order.kind === 'cook'
  const dish = meals[order.id]
  useLayoutEffect(() => {
    if (!locked || !cooking || phase !== 'served') return
    const choice = { id:'enjoy', aimId:input.aimId, turn() {}, confirm:enjoy }
    input.choice = choice
    return () => { if (input.choice === choice) delete input.choice }
  }, [locked, cooking, phase, input, enjoy])
  return <div className="meal-hud card">
    <Picture name="basket"/>
    <div>
      <strong role="status">{display(phase === 'saving' ? 'Đang lưu…' : phase === 'served'
        ? cooking ? dish.name + ' · +1 vào túi' : t('Đã thưởng thức ·')+' '+display(dish.name)
        : cooking ? dish.verb : t('Thưởng thức ·')+' '+display(dish.name))}</strong>
      {phase === 'active' && <>{cooking && <>{t("Đang chế biến ·")} {number(Math.min(dish.seconds,Math.floor(progress*dish.seconds)))} / {dish.seconds} {t("giây")}</>}<progress aria-label={t("Tiến độ")} value={progress} max="1"/></>}
    </div>
    {phase === 'active' && (locked ? <span>{keyName(input.controls.bindings.cancel)} {t("· Hủy")}</span> :
      <button {...activate(cancel)}>{t("Hủy")}</button>)}
    {phase === 'served' && cooking && (locked ? <span>{keyName(input.controls.bindings.act)} {t("· Thưởng thức")}</span> :
      <button onClick={enjoy}>{t("Thưởng thức")}</button>)}
  </div>
}
