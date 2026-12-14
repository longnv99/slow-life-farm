import { expect, it, vi } from 'vitest'
import { createFarm, type Farm } from '../../src/farm/farm'
import { FarmSession } from '../../src/farm/session'
import type { SaveRepository, Snapshot } from '../../src/persistence/save'

function memory(data: Farm) {
  let current: Snapshot<Farm> = { schemaVersion: 1, savedAt: 1, revision: 1, data }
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
  expect(next.farm.plots['plot-1']?.growthMinutes).toBeCloseTo(1/60)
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
