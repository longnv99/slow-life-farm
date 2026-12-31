import { expect, it, vi } from 'vitest'
import { EnvironmentClock, mockEnvironment, views } from '../../src/core/environment'
import { FixedLoop } from '../../src/core/loop'
import { homePose } from '../../src/core/preview'
import { FarmSession } from '../../src/farm/session'
import { Fishing } from '../../src/fishing/fishing'
import { Interaction } from '../../src/world/interaction'
import { purchase } from '../../src/farm/expansion'

const dt = 1 / 60
const dock = { ...homePose(), z: -18.5 }

it('08A replays V1–V6 at fixed local times and keeps seeded wind independent of reads', () => {
  let time = 0
  const clock = new EnvironmentClock(mockEnvironment(null), () => time)
  const samples = Object.keys(views).map(id => {
    clock.select(mockEnvironment(id))
    const s = clock.read()
    time += 86400000
    expect(clock.read()).toBe(s)
    expect(new EnvironmentClock(mockEnvironment(id)).read()).toEqual(s)
    expect(s).toMatchObject({ version: 1, source: 'simulation', mode: 'da-lat' })
    return [s.localMinute, s.light, s.water.weather, s.windMps]
  })
  expect(samples).toEqual([
    [345,'dawn','fog',expect.any(Number)], [600,'day','clear',expect.any(Number)],
    [480,'day','clear',expect.any(Number)], [1085,'dusk','clear',2],
    [840,'day','rain',3], [1260,'night','clear',expect.any(Number)],
  ])
  clock.select(mockEnvironment('__proto__'))
  const first = clock.read()
  time += 900000
  expect(clock.read().windMps).not.toBe(first.windMps)
  expect(clock.read()).toEqual(new EnvironmentClock({ minute: 615, seed: first.seed }).read())
  expect(() => clock.select({ minute: -1, seed: 0 })).toThrow()
  expect(() => clock.select({ minute: 1440, seed: 0 })).toThrow()
  expect(() => clock.select({ minute: 0, seed: 0, windMps: NaN })).toThrow()
})

it('08A ENV-02 crosses mock phase boundaries and midnight without granting a farm tick', () => {
  let now = 0
  const clock = new EnvironmentClock({ minute: 0, seed: 7 }, () => now)
  const session = new FarmSession(() => {})
  session.status = 'ready'
  const before = structuredClone(session.farm)
  for (const [at, prior, next] of [[300,'night','dawn'],[420,'dawn','day'],
    [1020,'day','dusk'],[1140,'dusk','night'],[1440,'night','night']] as const) {
    now = at * 60000 - 1
    expect(clock.read().light).toBe(prior)
    now++
    expect(clock.read()).toMatchObject({ localMinute: at % 1440, light: next })
    session.step(dt, false, clock.read())
  }
  clock.select({ minute: 780, seed: 32, mode: 'creative', hot: true })
  const hot = clock.read()
  expect(hot).toMatchObject({ mode: 'creative', weather: 'hot', water: { weather: 'hot' } })
  session.step(dt, false, hot)
  expect(session.farm).toEqual(before)
  session.step(dt, true, hot)
  expect(session.farm.farmClock).toBe(1)
})

it.each([1,2,4] as const)('08A ENV-01/03 shares night rain at %ix without watering glass or counting stopped frames', speed => {
  const clock = new EnvironmentClock({ minute: 1275, seed: 1, rain: true, hot: true, fog: true })
  const session = new FarmSession(() => {})
  session.status = 'ready'
  const glass = purchase({ ...session.farm, money: 200 }, 'greenhouse')
  if (!glass.ok) throw Error(glass.message)
  session.farm = glass.farm
  session.farm.speed = speed
  for (const id of ['plot-1','glass-1'])
    Object.assign(session.farm.plots[id]!, { tilled: true, moisture: 40, cropId: 'lettuce' })
  const agent = vi.spyOn(session.agents[0]!, 'step')
  const line = vi.spyOn(session.fishing, 'step')
  const loop = new FixedLoop()
  const tick = (seconds: number, _: boolean, pulse: boolean) => {
    const sample = clock.read()
    session.step(seconds, pulse, sample, dock)
    session.angle(dock, seconds, false, false)
  }
  for (let i = 0; i < 59; i++) loop.advance(dt, tick)
  loop.advance(0, tick)
  expect(session.farm.farmClock).toBe(0)
  loop.advance(dt, tick)
  expect(agent.mock.lastCall![3]).toMatchObject({ night: true, rain: true })
  expect(line.mock.lastCall![5]).toBe(clock.read().water)
  expect(clock.read().water).toEqual({ weather: 'rain', light: 'night' })
  expect(session.farm.activeSeconds).toBe(1)
  expect(session.farm.farmClock).toBe(speed)
  expect(session.farm.plots['plot-1']!.moisture).toBeCloseTo(40 + 8*speed/60)
  expect(session.farm.plots['glass-1']!.moisture).toBeCloseTo(40 - .7*speed/60)
  expect(session.farm.plots['plot-1']!.growthMinutes).toBeCloseTo(speed/60, 8)
})

it('08A ENV-02/03 defers a change between step and angle until the next tick', () => {
  const clock = new EnvironmentClock(mockEnvironment('V1'))
  const session = new FarmSession(() => {})
  session.status = 'ready'
  const line = vi.spyOn(session.fishing, 'step')
  const fog = clock.read()
  session.step(dt, false, fog, dock)
  clock.select(mockEnvironment('V6'))
  session.angle(dock, dt, false, false)
  expect(line.mock.lastCall![5]).toBe(fog.water)
  session.step(dt, false, clock.read(), dock)
  session.angle(dock, dt, false, false)
  expect(line.mock.lastCall![5]).toEqual({ weather: 'clear', light: 'night' })
})

it('08A ENV-03 Fishing Overhaul freezes context at settlement, measures at Bite and keeps force through Reeling', () => {
  const session = new FarmSession(() => {})
  session.status = 'ready'
  const line = session.fishing = new Fishing(() => .4)
  const input = new Interaction(session)
  const clock = new EnvironmentClock(mockEnvironment('V1'))
  const tick = (press = false, held = false) => {
    session.step(dt, false, clock.read())
    input.update(dock, press ? 'act' : undefined, dt, held)
  }
  input.update(dock, 5, dt)
  tick(true, true)
  tick()
  for (let i = 0; i < 120 && line.phase !== 'Waiting'; i++) tick()
  expect(line.phase).toBe('Waiting')
  const { wait, species } = line
  // SL-FISH-03 scene 4, then independent form and wait rolls.
  expect(species).toBe('tilapia')
  expect(line).toMatchObject({ formId: '08.1', cm: 0, grams: 0, force: 0 })
  expect(wait).toBeCloseTo(5 + 10 * .4)
  clock.select(mockEnvironment('V5'))
  for (let i = 0; i < 2500 && line.phase === 'Waiting'; i++) tick()
  expect(line).toMatchObject({ phase: 'Bite', wait, species, cm: 23, water: { weather: 'fog', light: 'dawn', localMinute: 345 } })
  const force = line.force
  clock.select(mockEnvironment('V6'))
  tick(true, true)
  clock.select(mockEnvironment('V5'))
  tick()
  clock.select(mockEnvironment('V1'))
  tick()
  expect(line).toMatchObject({ phase: 'Reeling', force, wait, species, cm: 23, water: { weather: 'fog', light: 'dawn', localMinute: 345 } })
})
