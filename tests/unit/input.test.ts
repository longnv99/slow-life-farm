import { expect, it } from 'vitest'
import { Input } from '../../src/input/input'
import { homePose, move } from '../../src/core/preview'
import { player } from '../../src/world/layout'

it('normalizes diagonals equally for keys and stick', () => {
  const keys = new Input()
  const touch = new Input()
  keys.key('KeyW', true)
  keys.key('KeyD', true)
  touch.stick(1, 1)
  expect(keys.sample()).toEqual(touch.sample())
  let pose = homePose()
  for (let tick = 1; tick <= 13; tick++) {
    const next = move(pose, keys.sample(), 1 / 60, 1)
    expect(next).toEqual(move(pose, touch.sample(), 1 / 60, 1))
    const distance = Math.hypot(next.x - pose.x, next.z - pose.z)
    expect(distance).toBeCloseTo(Math.min(tick * player.acceleration / 60, player.speed) / 60, 9)
    if (tick >= 12) expect(distance).toBeCloseTo(player.speed / 60, 9)
    pose = next
  }
  keys.key('KeyD', false)
  expect(keys.sample().right).toBe(0)
})

it('consumes drag once while holding movement and releases all input on reset', () => {
  const input = new Input()
  input.stick(0, 0.4)
  input.key('KeyA', true)
  input.look(60, 12)
  input.look(-2, 8)
  expect(input.sample()).toMatchObject({ lookX: 58, lookY: 20 })
  expect(input.sample().lookX).toBe(0)
  expect(input.sample().forward).toBeGreaterThan(0)
  input.clear()
  expect(input.sample()).toEqual(new Input().sample())
})

it('P08 classifies pending rod holds only at a fishing spot and respects a later switch or cancel', () => {
  const input = new Input()
  input.send(5)
  expect(input.rod).toBe(false)
  input.canFish = true
  expect(input.rod).toBe(true)
  input.send(2)
  expect(input.rod).toBe(false)
  expect(input.sample().command).toBe(5)
  expect(input.sample().command).toBe(2)
  input.rodSelected = true
  expect(input.rod).toBe(true)
  input.send('cancel')
  expect(input.rod).toBe(false)
  expect(input.sample().command).toBe('cancel')
  expect(input.sample().command).toBeUndefined()
})

it('limits pitch and stops at the end of the new fishing dock', () => {
  const input = new Input()
  input.key('KeyW', true)
  input.look(0, 2000)
  const pose = move(homePose(), input.sample(), 10, 1)
  expect(pose.z).toBeGreaterThanOrEqual(-19 + player.radius)
  expect(pose.z).toBeLessThan(-18.6)
  expect(pose.pitch).toBe(-player.pitchLimit)
})

it('UI-02 resolves queued tool changes before cycling seeds and never inserts an act', () => {
  const input = new Input()
  input.cycle(-1)
  input.cycle(1)
  expect(input.sample().command).toBe(5)
  expect(input.sample().command).toBe(0)
  input.send(2)
  input.cycle(-1)
  input.cycle(1)
  input.send(2)
  input.cycle(1)
  expect(Array.from({length:6},()=>input.sample().command)).toEqual([
    2, {supply:'fertilizer'}, {supply:'lettuce'}, 2, {supply:'tomato'}, undefined,
  ])
  input.slot = 2
  input.supply = 'tomato'
  input.cycle(-1)
  input.key('KeyE',true)
  input.cycle(-1)
  expect(input.sample().command).toEqual({supply:'carrot'})
  expect(input.sample().command).toBe('act')
  expect(input.sample().command).toBeUndefined()
})

it('UI-02 gives a visible action priority, discards stale aim and never queues the old action on a slot change', () => {
  const input = new Input()
  const turns:number[] = []
  input.choice = {aimId:'plot-2',id:'plot:water',turn:d=>turns.push(d),confirm:()=>input.send('plot:water')}
  input.aimId='plot-2'
  input.cycle(1)
  input.key('KeyE',true)
  expect(input.sample()).toMatchObject({command:'plot:water',aimId:'plot-2'})
  input.aimId='plot-1'
  input.cycle(-1)
  input.key('KeyE',true)
  expect(turns).toEqual([1])
  expect(input.sample().command).toBeUndefined()
  input.send(2)
  input.cycle(1)
  expect(input.sample().command).toBe(2)
  expect(input.sample().command).toEqual({supply:'carrot'})
  expect(input.sample().command).toBeUndefined()
})

it('Cabin direct ignores farm bindings and wheel without swallowing drink choices or hand actions', () => {
  const input = new Input()
  input.inside = true
  for (const code of ['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6']) {
    input.key(code,true)
    input.key(code,false)
  }
  input.cycle(1)
  input.cycle(-1)
  input.send({supply:'carrot'})
  input.send('plot:till')
  input.aimId = 'choose-drink'
  input.key('Digit2',true)
  input.key('Digit2',false)
  expect(input.sample().command).toBe('coffee')
  input.aimId = 'room-light'
  input.send('act')
  expect(input.sample()).toMatchObject({command:'act',aimId:'room-light'})
  input.inside = false
  expect(input.sample().command).toBeUndefined()
  input.cycle(1)
  expect(input.sample().command).toBe(1)
})
