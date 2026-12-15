import { expanded } from '../fullFarm'
import { Interaction } from '../../src/world/interaction'
import { species } from '../../src/animals/config'
import { expect, it, vi } from 'vitest'
import { createFarm, type Farm } from '../../src/farm/farm'
import { FarmSession } from '../../src/farm/session'
import { homePose } from '../../src/core/preview'
import { FixedLoop } from '../../src/core/loop'
import { worldVersion } from '../../src/persistence/world'
import type { SaveRepository, Snapshot } from '../../src/persistence/save'

function memory(data: Farm) {
  let current: Snapshot<Farm> = { schemaVersion: worldVersion, savedAt: 1, revision: 1, data }
  const history: Snapshot<Farm>[] = []
  const repo: SaveRepository<Farm> = {
    load: async () => current,
    backup: async () => history.at(-1) ?? null,
    async commit(data, expected) {
      await Promise.resolve()
      if (current.revision !== expected) throw Error('Conflict')
      history.push(current)
      current = { ...current, revision: current.revision + 1, data }
      return current
    },
  }
  return repo
}

it('serializes rapid commands and resumes a very old snapshot without simulating offline time', async () => {
  const saved = createFarm()
  saved.farmClock = saved.activeSeconds = 55
  const repo = memory(saved)
  const session = new FarmSession(() => {})
  await session.load(async () => repo)
  expect(session.farm).toEqual(saved)
  session.perform('plot-1', 'till', 'tomato')
  session.perform('plot-1', 'sow', 'tomato')
  session.perform('plot-1', 'water', 'tomato')
  await vi.waitFor(async () => expect((await repo.load())?.data).toEqual(session.farm))
  expect((await repo.backup())?.data.plots['plot-1']?.tilled).toBe(true)
  expect(session.farm.inventory['seed-tomato']).toBe(5)
  expect(session.farm.farmClock).toBe(55)
  const next = new FarmSession(() => {})
  await next.load(async () => repo)
  expect(next.farm).toEqual(session.farm)
  expect(next.effect).toBeUndefined()
  next.step(1, true, 'normal')
  expect(next.farm.plots['plot-1']?.growthMinutes).toBeCloseTo(1 / 60)
})

it('stops farming on a stale revision without replacing the other writer', async () => {
  const repo = memory(createFarm())
  const session = new FarmSession(() => {})
  await session.load(async () => repo)
  await repo.commit({ ...createFarm(), speed: 4 }, 1)
  session.perform('plot-1', 'till', 'lettuce')
  await vi.waitFor(() => expect(session.status).toBe('error'))
  const before = structuredClone(session.farm)
  session.step(1, true, 'rain')
  session.perform('plot-1', 'sow', 'lettuce')
  expect(session.farm).toEqual(before)
  expect((await repo.load())?.data.speed).toBe(4)
  expect((await repo.load())?.data.plots['plot-1']?.tilled).toBe(false)
})

it('switches from rain to night without jumping the farm clock or replaying a pet after reload', async () => {
  const f = createFarm()
  f.speed = 4
  f.herd.animals[0]!.name = 'Bắp'
  const repo = memory(f)
  const session = new FarmSession(() => {})
  await session.load(async () => repo)
  const eye = homePose()
  const loop = new FixedLoop()
  function simulate(seconds: number, weather: 'normal' | 'rain', night: boolean) {
    for (let i = 0; i < seconds * 60; i++)
      loop.advance(1 / 60, (dt, _, pulse) => session.step(dt, pulse, weather, eye, night))
    console.log(
      weather,
      night ? 'night' : 'day',
      session.farm.farmClock,
      session.agents.map((a) => [a.mode, +a.x.toFixed(2), +a.z.toFixed(2)]),
    )
  }
  session.care('hen-1', eye)
  simulate(22, 'rain', false)
  expect(session.agents.every((a) => a.mode === 'rest' && a.z > 9.5)).toBe(true)
  simulate(3, 'normal', true)
  expect(session.agents.every((a) => a.mode === 'sleep')).toBe(true)
  expect(session.care('hen-1', eye)).toContain('ngủ')
  simulate(12, 'normal', false)
  expect(session.agents.every((a) => a.mode !== 'sleep')).toBe(true)
  expect(session.farm.farmClock).toBe(148)
  await vi.waitFor(async () => expect((await repo.load())!.data.activeSeconds).toBe(37))
  const next = new FarmSession(() => {})
  await next.load(async () => repo)
  expect(next.farm.herd.animals[0]).toMatchObject({ name: 'Bắp', bond: 5, progress: 148 })
  expect(next.farm.herd.animals[0]!.hunger).toBeCloseTo(80 - 148 / 60)
  expect(next.care('hen-1', eye)).toContain('23 giây')
  expect(next.agents.map((a) => [a.x, a.z])).toEqual(session.agents.map((a) => [a.x, a.z]))
})

it.each(['cow', 'goat', 'sheep'] as const)(
  'holds the targeted %s through one timed reward, cancels on release, aim loss or pause',
  async (k) => {
    const f = expanded()
    const a = f.herd.animals.find((a) => a.species === k)!
    a.produced = 2
    const s = species[k]
    const repo = memory(f)
    const session = new FarmSession(() => {})
    await session.load(async () => repo)
    const action = new Interaction(session)
    const eye = { ...homePose(), x: a.x, z: a.z + 1.65, pitch: Math.atan2(s.height / 2 - 1.65, 1.65) }
    const dt = 1 / 60
    const hold = (n: number) => {
      action.update(eye, 'act', dt, true)
      for (let i = 0; i < n; i++) action.update(eye, undefined, dt, true)
    }
    action.update(eye, 4, dt)
    hold(59)
    expect(action.hud(eye).gathering).toBeGreaterThan(0)
    action.update(eye, undefined, dt, false)
    hold(60)
    action.update({ ...eye, yaw: Math.PI }, undefined, dt, true)
    hold(60)
    action.interrupt()
    expect(action.hud(eye).gathering).toBe(0)
    expect(session.farm.inventory[s.product]).toBe(0)
    hold(s.hold * 60 - 1)
    expect(session.farm.inventory[s.product]).toBe(0)
    action.update(eye, undefined, dt, true)
    hold(s.hold * 60)
    await session.flush()
    const reload = new FarmSession(() => {})
    await reload.load(async () => repo)
    expect(reload.farm.inventory[s.product]).toBe(s.yield * 2)
    expect(reload.farm.herd.animals.find((b) => b.id === a.id)).toMatchObject({ collected: 2, name: a.name })
  },
)

it('serializes purchases and rolls back the new agent and price when a write fails', async () => {
  const repo = memory(createFarm())
  const s = new FarmSession(() => {})
  await s.load(async () => repo)
  const before = s.farm
  const order = { kind: 'expand', id: 'duck' } as const
  await Promise.all([s.exchange(before, order), s.exchange(before, order)])
  expect(s.agents).toHaveLength(4)
  expect(s.farm.money).toBe(68)
  const saved = s.farm
  repo.commit = async () => {
    throw Error('quota')
  }
  await s.exchange(saved, order)
  expect(s.farm).toEqual(saved)
  expect(s.agents).toHaveLength(4)
  expect(s.status).toBe('error')
})

it('only confirms a greenhouse harvest after the queued inventory write commits', async () => {
  const f = expanded()
  Object.assign(f.plots['glass-11']!, { tilled: true, cropId: 'tomato', growthMinutes: 18 })
  const repo = memory(f)
  const session = new FarmSession(() => {})
  await session.load(async () => repo)
  const action = new Interaction(session)
  const eye = { ...homePose(), x: 15.36, z: 17.48, pitch: -0.84 }
  session.changeSpeed(2)
  action.update(eye, 4, 1 / 60)
  action.update(eye, 'act', 1 / 60)
  expect(session.farm.inventory.tomato).toBe(3)
  expect(action.hud(eye).message).toContain('Đang lưu')
  expect(session.inspection.plots['glass-11']?.harvestCount).toBe(0)
  await session.flush()
  expect(action.hud(eye).message).toContain('vào túi')
  expect(session.inspection.plots['glass-11']?.harvestCount).toBe(1)
  const saved = (await repo.load())!.data
  expect(saved.plots['glass-11']?.harvestCount).toBe(1)
  expect(saved.inventory.tomato).toBe(3)
})
