import { expect, it, vi } from 'vitest'
import { FixedLoop } from '../../src/core/loop'

it.each([30, 60, 90, 144])('schedules independent ticks at %i fps', fps => {
  const loop = new FixedLoop()
  const step = vi.fn()
  for (let frame = 0; frame < fps * 2; frame++) loop.advance(1 / fps, step)
  expect(step).toHaveBeenCalledTimes(120)
  expect(step.mock.calls.filter(([, animal]) => animal)).toHaveLength(8)
  expect(step.mock.calls.filter(([, , farm]) => farm)).toHaveLength(2)
  expect(step).toHaveBeenLastCalledWith(1 / 60, true, true)
})

it('retains interpolation remainder but discards backlog without farming offline', () => {
  const loop = new FixedLoop()
  const step = vi.fn()
  expect(loop.advance(1 / 120, step).alpha).toBeCloseTo(0.5)
  expect(loop.advance(60, step).dropped).toBe(3595)
  expect(loop.advance(0, step).alpha).toBeCloseTo(0.5)
  expect(step).toHaveBeenCalledTimes(5)
  expect(step).toHaveBeenLastCalledWith(1 / 60, false, false)
  expect(() => loop.advance(NaN, step)).toThrow()
})
