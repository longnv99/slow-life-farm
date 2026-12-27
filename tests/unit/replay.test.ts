import { expect, it } from 'vitest'
import { FixedLoop } from '../../src/core/loop'
import { homePose, move } from '../../src/core/preview'
import { validFarm, stage } from '../../src/farm/farm'
import { FarmSession } from '../../src/farm/session'
import { fishingSpot } from '../../src/fishing/cast'
import { Input } from '../../src/input/input'
import { Interaction } from '../../src/world/interaction'
import { worldVersion } from '../../src/persistence/world'
import { ripeFarm } from '../fullFarm'

async function replay(hz: number, seed: ReturnType<typeof ripeFarm>) {
  let current = { schemaVersion:worldVersion, revision:1, savedAt:1, data:structuredClone(seed) }
  const session = new FarmSession(() => {})
  await session.load(async () => ({
    load: async () => current,
    backup: async () => null,
    async commit(data, revision) {
      if (revision !== current.revision) throw Error('stale revision')
      return current = {...current, data, revision:revision+1}
    },
  }))
  const loop = new FixedLoop(), input = new Input(), interaction = new Interaction(session)
  let pose = homePose(), ticks = 0, dropped = 0
  const phases = new Set<string>()
  input.key('KeyW', true)
  for (let i=0; i<hz*10; i++) {
    dropped += loop.advance(1/hz, (dt,_,pulse) => {
      if (ticks === 420) input.key('KeyW', false)
      if (ticks === 440) {
        input.key('Digit6',true)
        input.key('Digit6',false)
        input.hold(7,true)
      }
      if (ticks === 540) input.hold(7,false)
      if (ticks === 550) input.key('KeyX',true)
      input.setLocked(session.fishing.locked)
      const frame = input.sample()
      pose = move(pose,frame,dt,1,session.obstacles)
      session.step(dt,pulse,'rain',pose)
      interaction.update(pose,frame.command,dt,input.holding)
      input.canFish = fishingSpot(pose)
      input.rodSelected = interaction.slot === 5
      phases.add(session.fishing.phase)
      ticks++
    }).dropped
  }
  await session.flush()
  expect({ticks,dropped,status:session.status}).toEqual({ticks:600,dropped:0,status:'ready'})
  expect(pose.z).toBeLessThan(-18.2)
  expect([...phases]).toEqual(['Idle','Charging','Casting'])
  expect(session.fishing.phase).toBe('Idle')
  expect(current.data.activeSeconds).toBe(seed.activeSeconds+10)
  expect(validFarm(current.data)).toBe(true)
  return {pose, current, world:session.farm, agents:session.agents.map(({x,z,mode})=>({x,z,mode}))}
}

it('PF-01 PA-01 P08 full farm in rain repeats by tick across frame schedules', async () => {
  const seed = ripeFarm()
  expect(seed).toEqual(ripeFarm())
  expect(Object.values(seed.plots).filter(p => stage(p)==='mature')).toHaveLength(60)
  expect(seed.herd.animals).toHaveLength(16)
  const base = await replay(60,seed)
  for (const hz of [30,90,144]) expect(await replay(hz,seed)).toEqual(base)
})
