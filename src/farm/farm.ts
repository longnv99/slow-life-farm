import {
  balance as b,
  crops,
  seed,
  sheltered,
  starter,
  speeds,
  varieties,
  type CropId,
  type Speed,
  type Weather,
} from './config'
import { advanceHerd, createHerd, validHerd, type Herd } from '../animals/herd'
import { strayCat, validCat, type CatBond } from '../companion/bond'
import type { FishSpecimen } from '../fishing/catalog'
import { validFishStock } from '../fishing/specimens'
import { validJournal, type Catch, type Journal } from '../fishing/journal'

import { adjust, emptyStock, validStock, type Inventory } from '../inventory/items'
import { relief } from '../inventory/trade'
import { emptyHomestead, validHomestead, type Homestead } from './homestead'

export type Action = 'till' | 'sow' | 'water' | 'feed' | 'pick' | 'remove'
export type Plot = {
  id: string
  tilled: boolean
  cropId: CropId | null
  growthMinutes: number
  moisture: number
  fertilized: boolean
  harvestCount: number
  revision: number
  wateredAt: number
}
export type { Inventory } from '../inventory/items'
export { slots } from '../inventory/items'
export type Farm = {
  cat: CatBond
  homestead: Homestead
  unlocks: { outside: number; greenhouse: boolean; goat: boolean; sheep: boolean; cow: boolean }
  journal: Journal
  pendingCatch: Catch | null
  specimens: FishSpecimen[]
  fishHistory: FishSpecimen[]
  herd: Herd
  plots: Record<string, Plot>
  inventory: Inventory
  storage: Inventory
  money: number
  farmClock: number
  activeSeconds: number
  speed: Speed
}

export function empty(id: string): Plot {
  return {
    id,
    tilled: false,
    cropId: null,
    growthMinutes: 0,
    moisture: 0,
    fertilized: false,
    harvestCount: 0,
    revision: 0,
    wateredAt: -b.cooldown,
  }
}

export function createFarm(): Farm {
  const plots: Farm['plots'] = {}
  const inventory = emptyStock()
  inventory.fertilizer = b.fertilizer
  for (let n = 1; n <= b.plots; n++) plots['plot-' + n] = empty('plot-' + n)
  for (const id of starter) inventory[seed(id)] = b.seeds
  return {
    cat: strayCat(),
    homestead: emptyHomestead(),
    unlocks: { outside: b.plots, greenhouse: false, goat: false, sheep: false, cow: false },
    plots,
    inventory,
    storage: emptyStock(),
    money: b.money,
    herd: createHerd(),
    journal: {},
    specimens: [],
    fishHistory: [],
    pendingCatch: null,
    farmClock: 0,
    activeSeconds: 0,
    speed: 1,
  }
}

export function stage(p: Plot) {
  if (!p.cropId) return p.tilled ? 'tilled' : 'empty'
  const ratio = round(p.growthMinutes / crops[p.cropId].minutes)
  if (ratio >= 1) return 'mature'
  if (p.harvestCount || ratio >= b.growing) return 'growing'
  return ratio >= b.sprout ? 'sprout' : 'seeded'
}

export function rate(p: Plot, weather: Weather = 'normal') {
  const base = p.moisture < b.dry ? b.dryRate : 1
  const factor = p.cropId ? crops[p.cropId].climate[sheltered(p.id) ? 'normal' : weather] : 1
  return Math.max(b.dryRate, Math.min(b.boost, base * factor * (p.fertilized ? b.boost : 1)))
}

const round = (n: number) => Math.round(n * 1e9) / 1e9
const clamp = (n: number) => Math.max(0, Math.min(100, round(n)))

// One 1 Hz pulse. Split accelerated ticks at simulated seconds, including the dry threshold.
export function advance(f: Farm, speed: Speed, weather: Weather): Farm {
  const plots = { ...f.plots }
  for (const p of Object.values(plots)) {
    if (!p.tilled) continue
    const next = { ...p }
    for (let i = 0; i < speed; i++) {
      if (p.cropId) {
        const limit = crops[p.cropId].minutes
        next.growthMinutes = Math.min(limit, next.growthMinutes + rate(next, weather) / 60)
        if (limit - next.growthMinutes < 1e-8) next.growthMinutes = limit
      }
      next.moisture = clamp(next.moisture + (sheltered(p.id) ? b.glassDry : b.moisture[weather]) / 60)
    }
    if (next.moisture !== p.moisture || next.growthMinutes !== p.growthMinutes)
      plots[p.id] = { ...next, revision: p.revision + 1 }
  }
  return {
    ...f,
    herd: advanceHerd(f.herd, speed),
    farmClock: f.farmClock + speed,
    activeSeconds: f.activeSeconds + 1,
    plots,
  }
}

export type Result = { ok: true; farm: Farm; message: string } | { ok: false; message: string }
const deny = (message: string): Result => ({ ok: false, message })

export function act(f: Farm, id: string, action: Action, variety: CropId, now: number): Result {
  const old = f.plots[id]
  if (!old || !Object.hasOwn(f.plots, id)) return deny('Mở thêm đất tại quầy ven đường')
  const p = { ...old, revision: old.revision + 1 }
  let inventory = f.inventory
  let message: string
  if (action === 'till') {
    if (p.tilled) return deny(p.cropId ? 'Ô này đã có cây' : 'Đất đã xới, hãy chọn hạt')
    p.tilled = true
    message = 'Đất đã tơi · Chọn túi hạt'
  } else if (!p.tilled) return deny('Dùng cuốc xới đất trước')
  else if (action === 'water') {
    if (now - p.wateredAt < b.cooldown) return deny('Nước đang thấm')
    if (p.moisture === 100) return deny('Đất đã đủ ẩm')
    p.wateredAt = now
    p.moisture = clamp(p.moisture + b.water)
    message = 'Độ ẩm ' + Math.round(p.moisture) + '%'
  } else if (action === 'sow') {
    if (p.cropId) return deny('Ô này đã có cây')
    const item = seed(variety)
    const next = adjust(inventory, { [item]: -1 })
    if (!next) return deny('Đã hết hạt giống này')
    inventory = next
    p.cropId = variety
    message = 'Đã gieo ' + crops[variety].name.toLowerCase()
  } else if (!p.cropId) return deny('Chưa có cây trên ô này')
  else if (action === 'feed') {
    if (p.fertilized) return deny('Đã bón phân cho vụ này')
    if (stage(p) === 'mature') return deny('Cây đã sẵn sàng thu hoạch')
    const next = adjust(inventory, { fertilizer: -1 })
    if (!next) return deny('Đã hết phân bón')
    inventory = next
    p.fertilized = true
    message = 'Đã bón phân · Nhanh hơn 20%'
  } else {
    const crop = crops[p.cropId]
    if (action === 'pick') {
      if (stage(p) !== 'mature') return deny('Cây còn đang lớn')
      const next = adjust(inventory, { [p.cropId]: crop.yield })
      if (!next) return deny('Túi đầy · Rau vẫn ở trên luống')
      inventory = next
      message = '+' + crop.yield + ' ' + crop.name.toLowerCase() + ' vào túi'
      p.harvestCount++
    } else message = 'Đã nhổ cây'
    if (action === 'pick' && p.harvestCount < crop.harvests) {
      p.growthMinutes = crop.minutes - crop.regrow
      message += ' · Cây ra lứa mới'
    } else {
      p.cropId = null
      p.harvestCount = p.growthMinutes = 0
      p.fertilized = false
    }
  }
  const plots = { ...f.plots, [id]: p }
  const homestead = action === 'pick' && old.cropId && !f.homestead.crops.includes(old.cropId)
    ? { ...f.homestead, crops: [...f.homestead.crops, old.cropId] } : f.homestead
  const farm = { ...f, plots, inventory, homestead }
  const gift = relief(farm)
  if (gift.ok) return { ...gift, message: message + ' · ' + gift.message }
  return { ok: true, message, farm }
}

export function irrigate(f: Farm, now: number): Result {
  if (!f.unlocks.greenhouse) return deny('Chưa mở nhà kính')
  const plots = { ...f.plots }
  let n = 0
  for (const p of Object.values(plots)) {
    if (!sheltered(p.id) || !p.tilled || p.moisture >= 100 || now - p.wateredAt < b.cooldown) continue
    plots[p.id] = { ...p, moisture: clamp(p.moisture + b.water), wateredAt: now, revision: p.revision + 1 }
    n++
  }
  return n
    ? { ok: true, farm: { ...f, plots }, message: 'Đã tưới ' + n + ' ô nhà kính' }
    : deny('Chỉ tưới luống đã xới và cần nước')
}

const count = (n: number) => Number.isSafeInteger(n) && n >= 0
export function validFarm(value: unknown): value is Farm {
  if (!value || typeof value !== 'object') return false
  const f = value as Farm
  if (
    !count(f.farmClock) ||
    !count(f.activeSeconds) ||
    f.farmClock < f.activeSeconds ||
    f.farmClock > f.activeSeconds * Math.max(...speeds) ||
    f.farmClock > Number.MAX_SAFE_INTEGER - Math.max(...speeds) ||
    !speeds.includes(f.speed) ||
    !count(f.money) ||
    !f.plots ||
    !validHerd(f.herd, f.activeSeconds) ||
    !validCat(f.cat) ||
    !f.unlocks ||
    !count(f.unlocks.outside) ||
    f.unlocks.outside < b.plots ||
    f.unlocks.outside > b.outside ||
    (f.unlocks.outside - b.plots) % b.extension !== 0 ||
    [f.unlocks.greenhouse, f.unlocks.goat, f.unlocks.sheep, f.unlocks.cow].some(
      (v) => typeof v !== 'boolean',
    ) ||
    f.herd.animals.some(({ species: k }) => k !== 'duck' && k !== 'chicken' && !f.unlocks[k]) ||
    Object.keys(f.plots).length !== f.unlocks.outside + (f.unlocks.greenhouse ? b.greenhouse : 0) ||
    !validHomestead(f.homestead) ||
    !validJournal(f.journal, f.pendingCatch) ||
    !validStock(f.inventory, b.slots) ||
    !validStock(f.storage, b.storageSlots) ||
    !validFishStock(f)
  )
    return false
  const total = Object.keys(f.plots).length
  for (let i = 1; i <= total; i++) {
    const id = i <= f.unlocks.outside ? 'plot-' + i : 'glass-' + (i - f.unlocks.outside)
    const p = f.plots[id]
    if (
      !p ||
      p.id !== id ||
      !count(p.revision) ||
      !count(p.harvestCount) ||
      typeof p.tilled !== 'boolean' ||
      typeof p.fertilized !== 'boolean' ||
      !Number.isFinite(p.moisture) ||
      p.moisture < 0 ||
      p.moisture > 100 ||
      !Number.isFinite(p.wateredAt) ||
      p.wateredAt > f.activeSeconds + 1 ||
      !Number.isFinite(p.growthMinutes) ||
      p.growthMinutes < 0
    )
      return false
    if (p.cropId === null) {
      if (p.growthMinutes || p.fertilized || p.harvestCount) return false
    } else if (
      !p.tilled ||
      !varieties.includes(p.cropId) ||
      p.growthMinutes > crops[p.cropId].minutes ||
      p.harvestCount >= crops[p.cropId].harvests ||
      (p.harvestCount > 0 && p.growthMinutes < crops[p.cropId].minutes - crops[p.cropId].regrow)
    )
      return false
  }
  return true
}
