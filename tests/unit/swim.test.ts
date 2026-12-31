import { describe, expect, it } from 'vitest'
import { tankIssue } from '../../src/fishing/aquarium'
import { makeSpecimen } from '../../src/fishing/catalog'
import { lanes, swim } from '../../src/render/aquatics/swim'

function resident(i: number, form: string, cm: number, grams: number) {
  const fish = makeSpecimen(i + 1, form, cm, grams, 12, 'morning', 'clear', 0)
  fish.location = 'tank'
  return fish
}

function neons() {
  return Array.from({length: 20}, (_, i) => resident(i, i % 8 === 1 ? '07.2' : '07.1', 3.5, .5))
}

// Same 89.1-point school as the Blender before/after captures.
function community() {
  const fish: [string, number, number][] = [
    ['01.1',2.6,.14], ['01.2',3,.22], ['01.3',3,.22], ['02.1',3,.25], ['02.2',3,.25],
    ['03.1',3,.45], ['03.2',3.2,.56], ['03.3',3,.45], ['04.2',4,.5], ['06.1',3,.6],
    ['06.2',3,.6], ['12.1',3,.7], ['12.2',3,.7], ['12.3',3,.7], ['14.1',3,.2],
    ['14.2',3.2,.25], ['14.3',3.2,.25], ['15.1',3,.65], ['19.1',3,.7], ['23.1',4,.25],
  ]
  return fish.map(([form, cm, grams], i) => resident(i, form, cm, grams))
}

describe('aquarium swimming', () => {
  for (const school of [neons, community]) {
    it(`separates the rendered bodies during turns in a full tank of ${school.name}`, () => {
      const fish = school()
      expect(tankIssue(fish)).toBe('')
      const group = lanes(fish, false, [])
      let nearest = Infinity
      // Reproduce the crossings at 17.7 s (#13/#17) and 22.9 s (#16/#17).
      // Check all pairs at the displayed poses, without the steering margin.
      for (let frame = 0; frame < 905; frame++) {
        swim(group, 1/30, 0)
        for (let i = 0; i < group.length; i++) {
          const a = group[i]!, p = a.body.position
          for (let j = i + 1; j < group.length; j++) {
            const b = group[j]!, q = b.body.position
            const gap = Math.hypot((p.x-q.x)/(a.reach+b.reach),
              (p.y-q.y)/(a.half+b.half), (p.z-q.z)/(a.radius+b.radius))
            nearest = Math.min(nearest, gap)
          }
        }
      }
      expect(nearest).toBeGreaterThanOrEqual(1)
    })
  }

  it('keeps each UID still through a paused retrieval and resumes without snapping', () => {
    const fish = neons()
    const group = lanes(fish, false, [])
    for (let i = 0; i < 30; i++) swim(group, 1/30, 0)
    const poses = group.map(s => s.body.matrix.clone())
    const next = lanes(fish.slice(1), false, group)
    swim(next, 0, 0)
    next.forEach((s, i) => {
      expect(s.body.matrix.equals(poses[i+1]!)).toBe(true)
      expect(s.phase).toBe(group[i+1]!.phase)
    })
    const previous = next.map(s => s.body.position.clone())
    swim(next, 1/30, 0)
    next.forEach((s, i) => expect(s.body.position.distanceTo(previous[i]!)).toBeLessThan(.012))
  })

  it('seats a new fish without displacing a still neighbour occupying its starting spot', () => {
    const fish = neons()
    const group = lanes(fish, false, [])
    swim(group, 0, 0)
    const remaining = lanes(fish.slice(1), false, group)
    swim(remaining, 0, 0)
    const poses = remaining.map(s => s.body.matrix.clone())
    const refilled = lanes([...fish.slice(1), fish[0]!], false, remaining)
    swim(refilled, 0, 0)
    const newcomer = refilled.at(-1)!
    remaining.forEach((s, i) => {
      expect(s.body.matrix.equals(poses[i]!)).toBe(true)
      expect(s.body.position.distanceTo(newcomer.body.position)).toBeGreaterThan(.02)
    })
  })
})
