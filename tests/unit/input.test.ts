import { expect, it } from 'vitest'
import { Input } from '../../src/input/input'
import { homePose, move } from '../../src/core/preview'
import { preview } from '../../src/config'

it('normalizes diagonals equally for keys and stick', () => {
  const keys = new Input()
  const touch = new Input()
  keys.key('KeyW', true)
  keys.key('KeyD', true)
  touch.stick(1, 1)
  expect(keys.sample()).toEqual(touch.sample())
  const next = move(homePose(), keys.sample(), 1 / 60, 1)
  expect(Math.hypot(next.x, next.z)).toBeCloseTo(preview.speed / 60)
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

it('limits the preview camera to the test deck', () => {
  const input = new Input()
  input.key('KeyW', true)
  input.look(0, 2000)
  const pose = move(homePose(), input.sample(), 10, 1)
  expect(pose.z).toBe(-preview.forwardLimit)
  expect(pose.pitch).toBe(-preview.pitchLimit)
})
