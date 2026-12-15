import { expect, it } from 'vitest'
import { act, advance, createFarm, stage, validFarm, type Action, type Farm } from '../../src/farm/farm'
import { crops, type CropId } from '../../src/farm/config'
import { FixedLoop } from '../../src/core/loop'

const id = 'plot-1'
function apply(f: Farm, action: Action, crop: CropId = 'lettuce', time = 0) {
  const result = act(f, id, action, crop, time)
  if (!result.ok) throw new Error(result.message)
  expect(validFarm(result.farm)).toBe(true)
  return result.farm
}
const planted = (crop: CropId = 'lettuce') => {
  const f = createFarm()
  if (!f.inventory['seed-' + crop]) f.inventory['seed-' + crop] = 1
  return apply(apply(f, 'till'), 'sow', crop)
}
const plot = (f: Farm) => f.plots[id]!
const tick = (f: Farm, n: number, weather: Parameters<typeof advance>[2] = 'normal') => {
  for (let i = 0; i < n; i++) f = advance(f, 1, weather)
  return f
}

it('guards order, ownership, stocks and repeat actions without mutation', () => {
  const initial = createFarm()
  expect(Object.keys(initial.plots)).toHaveLength(24)
  for (const a of ['sow', 'water', 'feed', 'pick', 'remove'] as const)
    expect(act(initial, id, a, 'tomato', 0).ok).toBe(false)
  expect(act(initial, 'plot-25', 'till', 'lettuce', 0).ok).toBe(false)
  const f = apply(planted(), 'feed')
  const before = structuredClone(f)
  for (const a of ['sow', 'till', 'feed', 'pick'] as const) expect(act(f, id, a, 'carrot', 0).ok).toBe(false)
  expect(f).toEqual(before)
  expect(f.inventory['seed-lettuce']).toBe(5)
  expect(f.inventory.fertilizer).toBe(5)
  const removed = apply(f, 'remove')
  removed.inventory['seed-carrot'] = 0
  expect(act(removed, id, 'sow', 'carrot', 0).ok).toBe(false)
})

it('clamps moisture, enforces per-plot active cooldown and stays alive in drought', () => {
  let f = apply(planted(), 'water')
  expect(plot(f).moisture).toBe(40)
  expect(act(f, id, 'water', 'lettuce', 0.999).ok).toBe(false)
  f = apply(tick(apply(tick(f, 1), 'water', 'lettuce', 1), 1), 'water', 'lettuce', 2)
  expect(plot(f).moisture).toBe(100)
  expect(plot(tick(planted(), 480)).growthMinutes).toBeCloseTo(2)
  expect(stage(plot(tick(planted(), 2400)))).toBe('mature')
})

it('uses the current outdoor weather snapshot and the 20% fertilizer bonus', () => {
  let f = tick(apply(planted(), 'feed'), 60, 'rain')
  expect(plot(f).moisture).toBeCloseTo(8)
  expect(plot(f).growthMinutes).toBeCloseTo(0.3)
  f = tick(apply(f, 'water'), 60, 'hot')
  expect(plot(f).moisture).toBeCloseTo(46.5)
  expect(plot(f).growthMinutes).toBeCloseTo(1.5)
  expect(plot(tick(f, 60)).moisture).toBeCloseTo(45.5)
})

it('keeps 4x equivalent to 1x at the dry boundary and clamps prolonged rain', () => {
  const f = planted()
  plot(f).moisture = 20
  const fast = advance(f, 4, 'normal')
  expect(plot(fast)).toEqual({ ...plot(tick(f, 4)), revision: plot(f).revision + 1 })
  expect(plot(fast).growthMinutes).toBeCloseTo((1 + 3 * 0.25) / 60)
  expect(plot(tick(f, 900, 'rain')).moisture).toBe(100)
})

it('grants a single free seed pack only when all seeds and plants are gone', () => {
  const f = planted()
  f.money = 0
  for (const id of Object.keys(crops)) f.inventory['seed-' + id] = 0
  const watered = apply(f, 'water')
  expect(watered.inventory['seed-lettuce']).toBe(0)
  const cleared = apply(watered, 'remove')
  expect(cleared.inventory['seed-lettuce']).toBe(3)
  expect(apply(cleared, 'sow').inventory['seed-lettuce']).toBe(2)
})

it.each(Object.keys(crops) as CropId[])('matches %s stages, yield and harvest limit', (crop) => {
  const c = crops[crop]
  let f = apply(planted(crop), 'water')
  if (c.minutes > 20) f = apply(tick(f, 1), 'water', crop, 1)
  const seconds = c.minutes * 60
  let elapsed = f.activeSeconds
  for (const [fraction, name] of [
    [0, 'seeded'],
    [0.25, 'sprout'],
    [0.55, 'growing'],
    [1, 'mature'],
  ] as const) {
    f = tick(f, Math.round(seconds * fraction) - elapsed)
    expect(stage(plot(f))).toBe(name)
    elapsed = Math.round(seconds * fraction)
  }
  for (let i = 1; i <= c.harvests; i++) {
    f = apply(f, 'pick')
    expect(act(f, id, 'pick', crop, 0).ok).toBe(false)
    expect(f.inventory[crop]).toBe(i * c.yield)
    if (i < c.harvests) {
      expect(stage(plot(f))).toBe('growing')
      expect(plot(f).harvestCount).toBe(i)
      f = tick(apply(f, 'water', crop, i), c.regrow * 60 - 1)
      expect(stage(plot(f))).toBe('growing')
      f = tick(f, 1)
    }
  }
  expect(stage(plot(f))).toBe('tilled')
})

it('refuses partial harvest across stack boundaries and validates saved data', () => {
  const f = tick(apply(planted(), 'water'), 480)
  f.inventory.lettuce = 20 * 99 - 1
  expect(validFarm(f)).toBe(true)
  const before = structuredClone(f)
  expect(act(f, id, 'pick', 'lettuce', 0).ok).toBe(false)
  expect(f).toEqual(before)
  f.inventory.lettuce--
  expect(apply(f, 'pick').inventory.lettuce).toBe(1980)
  plot(f).growthMinutes = Infinity
  expect(validFarm(f)).toBe(false)
  expect(validFarm({ ...before, inventory: { ...before.inventory, fertilizer: -1 } })).toBe(false)
  expect(validFarm({ ...before, plots: {} })).toBe(false)
})

it.each([30, 60, 144])('advances only active seconds at %i fps and changes speed prospectively', (fps) => {
  const loop = new FixedLoop()
  let f = planted()
  for (const speed of [1, 2, 4] as const) {
    for (let i = 0; i < fps * 10; i++)
      loop.advance(1 / fps, (_, __, farmTick) => {
        if (farmTick) f = advance(f, speed, 'normal')
      })
    loop.advance(0, () => {
      throw Error('paused')
    })
    f = structuredClone(f)
  }
  expect(f.farmClock).toBe(70)
  expect(plot(f).growthMinutes).toBeCloseTo(70 / 240)
})
