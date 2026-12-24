import { PlayRequest } from '../../src/ui/play'
import { Wake } from '../../src/world/wake'
import { record } from '../../src/fishing/journal'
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

it('VA-08C identical pre-tick farm and pose for full, skip, off and steady',async()=>{
  const farm = expanded()
  farm.activeSeconds = 600
  farm.farmClock = 1200
  const results = []
  for (const mode of ['full','off','steady',0,2.31,4.99999]) {
    const repo = memory(structuredClone(farm))
    const s = new FarmSession(()=>{}), wake = new Wake()
    await s.load(async()=>repo)
    const run = (dt:number)=>wake.advance(s,dt,mode!=='off',mode==='steady')
    run(1)
    if(typeof mode === 'number'){
      run(mode)
      wake.skip = true
      expect(run(.001)).toBe(true)
      expect(wake.contact).toBe(false)
    } else if (mode==='steady'){
      const still={...wake.view(80)}
      run(.5)
      expect(wake.view(80)).toEqual(still)
      expect(run(.35)).toBe(true)
    } else if (mode==='full') expect(run(5)).toBe(true)
    expect(wake.done).toBe(true)
    expect(run(10)).toBe(false)
    await s.flush()
    expect((await repo.load())?.revision).toBe(1)
    expect(s.farm).toEqual(farm)
    expect(s.time).toBe(600)
    results.push(wake.pose.current)
  }
  for(const pose of results) expect(pose).toEqual(results[0])
})

it.each([true,false])('VA-08C full bag waits through pending decision, commit succeeds %s', async success=>{
  const data=createFarm()
  data.inventory.lettuce=1980
  data.pendingCatch={id:1,species:'trout',cm:44,kg:1.27}
  data.journal=record({},data.pendingCatch)
  const repo=memory(data),s=new FarmSession(()=>{}), wake=new Wake()
  if(!success) repo.commit=async()=>{throw Error('write')}
  await s.load(async()=>repo)
  s.decide(1,true)
  expect(s.farm.pendingCatch).toBeTruthy()
  expect(wake.phase(s,true)).toBe('recovery')
  s.decide(1,false)
  expect(s.farm.pendingCatch).toBeNull()
  expect(s.savingCatch).toBe(true)
  expect(wake.advance(s,0,false,false)).toBe(false)
  await s.flush()
  expect(wake.advance(s,0,false,false)).toBe(success)
  expect(s.farm.pendingCatch).toEqual(success?null:data.pendingCatch)
  expect((await repo.load())?.revision).toBe(success?2:1)
})

it('VA-08C persisted writer restore retains progress, rejects stale revision and failed reads',async()=>{
  const repo=memory(createFarm()),s=new FarmSession(()=>{}), wake=new Wake()
  for(const status of ['loading','locked','error','replacing'] as const) {
    s.status=status
    expect(wake.advance(s,10,false,false)).toBe(false)
  }
  await s.load(async()=>repo)
  wake.advance(s,0,true,false)
  wake.advance(s,2,true,false)
  wake.suspended=true
  expect(wake.advance(s,100,true,false)).toBe(false)
  await s.reacquire(async()=>repo)
  wake.suspended=false
  wake.advance(s,100,true,false)
  expect(wake.elapsed).toBe(2)
  await s.reacquire(async()=>({...repo,readOnly:true}))
  expect(s.status).toBe('locked')
  await repo.commit({...createFarm(),money:42},1)
  await s.reacquire(async()=>repo)
  expect(s.status).toBe('error')
  expect(wake.advance(s,1,false,false)).toBe(false)
  expect((await repo.load())?.data.money).toBe(42)
  const other=new FarmSession(()=>{})
  await other.load(async()=>repo)
  await other.reacquire(async()=>{throw Error('read')})
  expect(other.status).toBe('error')
})

it('VA-08C PlayRequest survives duplicate effects, a new view and a restored page',async()=>{
  const request=new PlayRequest()
  const repo=memory(createFarm())
  const s=request.session
  const load=s.load.bind(s)
  const loader=vi.spyOn(s,'load').mockImplementation(()=>load(async()=>repo))
  const restore=s.reacquire.bind(s)
  const resume=vi.spyOn(s,'reacquire').mockImplementation(()=>restore(async()=>repo))
  await Promise.all([request.load(),request.load()])
  expect(request.entered).toBe(false)
  expect(request.wake.started).toBe(false)
  expect(await Promise.all([request.start(false),request.start(false)])).toEqual([true,false])
  const wake=request.wake
  wake.advance(s,0,true,false)
  wake.advance(s,2.5,true,false)
  wake.freeze()
  await request.load()
  request.wake.advance(s,80,true,false)
  expect(wake.elapsed).toBe(2.5)
  wake.suspended=true
  await Promise.all([request.resumePage(),request.resumePage()])
  expect(loader).toHaveBeenCalledTimes(1)
  expect(resume).toHaveBeenCalledTimes(1)
  expect(wake.suspended).toBe(false)
  expect(wake.advance(s,2.5,true,false)).toBe(true)
  await request.load()
  expect(wake.advance(s,0,true,false)).toBe(false)
  expect(new PlayRequest().wake.started).toBe(false)
})

it('UI-02 S06 holds the writer through replacement, prevents re-entry and preserves the original on failure', async () => {
  const request = new PlayRequest()
  const farm = createFarm()
  farm.money = 42
  const repo = memory(farm)
  const before = await repo.load()
  await request.session.load(async()=>repo)
  repo.replace = async () => { throw Error('Quota') }
  expect(await request.start(true)).toBe(false)
  expect(request.entered).toBe(false)
  expect(await repo.load()).toEqual(before)
  repo.replace = repo.commit
  expect(await Promise.all([request.start(true),request.start(false),request.start(true)])).toEqual([true,false,false])
  expect(await repo.backup()).toEqual(before)
  expect(await repo.load()).toMatchObject({revision:2,data:{money:100,farmClock:0}})
  expect(request.wake.started).toBe(false)
})

it('UI-02 rejects both entry paths while a catch or its write is outstanding', async () => {
  const request = new PlayRequest()
  const farm = createFarm()
  farm.pendingCatch = {id:1,species:'trout',cm:44,kg:1.27}
  farm.journal = record({},farm.pendingCatch)
  const repo = memory(farm)
  await request.session.load(async()=>repo)
  const start = () => Promise.all([request.start(false),request.start(true)])
  expect(await start()).toEqual([false,false])
  request.session.decide(1,true)
  expect(await start()).toEqual([false,false])
  await request.session.flush()
  expect((await repo.load())!.data.inventory.trout).toBe(1)
  expect(await request.start(false)).toBe(true)
})
