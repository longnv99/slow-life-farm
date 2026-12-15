import { balance as b, crops, seed, speeds, varieties, type CropId, type Speed, type Weather } from './config'
import { advanceHerd, createHerd, validHerd, type Herd } from '../animals/herd'
import { ids } from '../fishing/config'
import { validJournal, type Catch, type Journal } from '../fishing/journal'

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
export type Inventory = Record<string, number>
export type Farm = {
  journal: Journal
  pendingCatch: Catch | null
  herd: Herd
  plots: Record<string, Plot>
  inventory: Inventory
  farmClock: number
  activeSeconds: number
  speed: Speed
}

function empty(id: string): Plot {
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
  const inventory: Inventory = { fertilizer: b.fertilizer, egg: 0 }
  for (let n = 1; n <= b.plots; n++) plots['plot-' + n] = empty('plot-' + n)
  for (const id of varieties) {
    inventory[seed(id)] = b.seeds
    inventory[id] = 0
  }
  for (const id of ids) inventory[id] = 0
  return {
    plots,
    inventory,
    herd: createHerd(),
    journal: {},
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
  const factor = p.cropId ? crops[p.cropId].climate[weather] : 1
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
      next.moisture = clamp(next.moisture + b.moisture[weather] / 60)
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

export const slots = (items: Inventory) =>
  Object.values(items).reduce((n, count) => n + Math.ceil(count / b.stack), 0)

export type Result = { ok: true; farm: Farm; message: string } | { ok: false; message: string }
const deny = (message: string): Result => ({ ok: false, message })

export function act(f: Farm, id: string, action: Action, variety: CropId, now: number): Result {
  const old = f.plots[id]
  if (!old || !Object.hasOwn(f.plots, id)) return deny('Chọn ô 01–12 gần lối vào')
  const p = { ...old, revision: old.revision + 1 }
  const inventory = { ...f.inventory }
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
    if (!inventory[item]) return deny('Đã hết hạt giống này')
    inventory[item]--
    p.cropId = variety
    message = 'Đã gieo ' + crops[variety].name.toLowerCase()
  } else if (!p.cropId) return deny('Chưa có cây trên ô này')
  else if (action === 'feed') {
    if (p.fertilized) return deny('Đã bón phân cho vụ này')
    if (stage(p) === 'mature') return deny('Cây đã sẵn sàng thu hoạch')
    if (!inventory.fertilizer) return deny('Đã hết phân bón')
    inventory.fertilizer--
    p.fertilized = true
    message = 'Đã bón phân · Nhanh hơn 20%'
  } else {
    const crop = crops[p.cropId]
    if (action === 'pick') {
      if (stage(p) !== 'mature') return deny('Cây còn đang lớn')
      inventory[p.cropId] = inventory[p.cropId]! + crop.yield
      if (slots(inventory) > b.slots) return deny('Túi đầy · Rau vẫn ở trên luống')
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
  if (
    !varieties.some((v) => inventory[seed(v)]) &&
    !Object.values(plots).some((plot) => plot.cropId) &&
    slots(inventory) < b.slots
  ) {
    inventory[seed('lettuce')] = b.relief
    message += ' · Tặng ' + b.relief + ' hạt xà lách'
  }
  return { ok: true, message, farm: { ...f, plots, inventory } }
}

const count = (n: number) => Number.isSafeInteger(n) && n >= 0
export function validFarm(value: unknown): value is Farm {
  if (!value || typeof value !== 'object') return false
  const f = value as Farm
  if (
    !count(f.farmClock) ||
    !count(f.activeSeconds) ||
    !speeds.includes(f.speed) ||
    !f.inventory ||
    !f.plots ||
    !Object.hasOwn(f.inventory, 'fertilizer') ||
    !Object.hasOwn(f.inventory, 'egg') ||
    !validHerd(f.herd, f.activeSeconds) ||
    Object.keys(f.plots).length !== b.plots ||
    !validJournal(f.journal, f.pendingCatch) ||
    Object.keys(f.inventory).length !== 2 + 2 * varieties.length + ids.length ||
    !ids.every((id) => Object.hasOwn(f.inventory, id) && f.inventory[id] === (f.journal[id]?.kept ?? 0)) ||
    !Object.values(f.inventory).every(count) ||
    slots(f.inventory) > b.slots ||
    !varieties.every((v) => Object.hasOwn(f.inventory, v) && Object.hasOwn(f.inventory, seed(v)))
  )
    return false
  for (let i = 1; i <= b.plots; i++) {
    const id = 'plot-' + i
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
      p.harvestCount >= crops[p.cropId].harvests
    )
      return false
  }
  return true
}
