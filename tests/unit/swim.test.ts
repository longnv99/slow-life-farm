import { describe, expect, it } from 'vitest'
import { Vector3 } from 'three'
import { tankIssue } from '../../src/fishing/aquarium'
import { expectedWeight, makeSpecimen } from '../../src/fishing/catalog'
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

function mixed() {
  return [
    resident(0,'10.6',16.8,135.48), resident(1,'28.1',15,350), resident(2,'29.3',30,250),
    resident(3,'17.8',6,expectedWeight(17,6)), resident(4,'05.1',5,expectedWeight(5,5)),
    ...community().slice(0,15).map((s,i)=>({...s,uid:'catch-'+(i+6)})),
  ]
}

function fullGoldfish() {
  return Array.from({length:20},(_,i)=>resident(i,'10.'+(i%7+1),7.5,9.1))
}

function large() {
  return [
    resident(0,'10.6',16.8,135.48), resident(1,'28.1',15,350), resident(2,'09.4',32,expectedWeight(9,32)),
    resident(3,'17.8',6,expectedWeight(17,6)), resident(4,'05.1',5,expectedWeight(5,5)),
    resident(5,'18.2',12,expectedWeight(18,12)), resident(6,'24.4',14,expectedWeight(24,14)),
  ]
}

describe('aquarium swimming', () => {
  it('lets a cory dip to forage and a betta hover while the arowana patrols above', () => {
    const group = lanes([
      resident(0,'06.1',3,.6), resident(1,'17.8',6,expectedWeight(17,6)), resident(2,'29.3',30,250),
    ], false, [])
    const cory = group.find(s=>s.fish.speciesId===6)!
    const betta = group.find(s=>s.fish.speciesId===17)!
    const patrol = group.find(s=>s.fish.speciesId===29)!
    let dips = 0, hover = 0, slow = Infinity, fast = 0
    for (let frame=0; frame<360; frame++) {
      const stroke = betta.stroke
      swim(group, 1/30, 0)
      if (cory.body.position.y<.96 && cory.pitch>.025 && patrol.body.position.y>1.08) dips++
      if (betta.speed<.015 && patrol.speed>.03) hover++
      slow = Math.min(slow, betta.stroke-stroke)
      fast = Math.max(fast, betta.stroke-stroke)
    }
    expect(dips).toBeGreaterThan(10)
    expect(hover).toBeGreaterThan(10)
    expect(slow).toBeGreaterThan(0)
    expect(fast).toBeGreaterThan(1.4*slow)
  })

  it('sends a small neon school in a common direction with individual tail beats', () => {
    const group = lanes(neons().slice(0,6), false, [])
    swim(group, 0, 0)
    const start = group.map(s=>({x:s.body.position.x, stroke:s.stroke}))
    for (let frame=0; frame<45; frame++) swim(group, 1/30, 0)
    const shifts = group.map((s,i)=>s.body.position.x-start[i]!.x)
    expect(shifts.every(x=>x>.01) || shifts.every(x=>x<-.01)).toBe(true)
    const strokes = group.map((s,i)=>s.stroke-start[i]!.stroke)
    expect(Math.max(...strokes)-Math.min(...strokes)).toBeGreaterThan(.1)
  })

  // The Ryukin, Oranda and discus slid tail-first for 10–18 cm in the original clips.
  for (const [school, uid] of [[mixed,'catch-1'], [fullGoldfish,'catch-14'], [large,'catch-7']] as const) {
    it(`swims nose-first through turns without snapping in ${school.name} (${uid})`, () => {
      const fish = school()
      expect(tankIssue(fish)).toBe('')
      const group = lanes(fish, false, [])
      swim(group, 0, 0)
      const {body, size} = group.find(s=>s.fish.uid===uid)!
      const last = body.position.clone(), rotation = body.quaternion.clone()
      const nose = new Vector3(), step = new Vector3()
      let ahead = 0, retreat = 0, worst = 0, jump = 0, turn = 0
      for (let frame=0; frame<900; frame++) {
        swim(group, 1/30, 0)
        step.subVectors(body.position, last)
        // The model faces local -X. Project the final motion after collision corrections.
        nose.set(-1,0,0).applyQuaternion(body.quaternion)
        const forward = step.dot(nose)
        ahead += forward
        retreat = Math.max(0, retreat-forward)
        worst = Math.max(worst, retreat)
        jump = Math.max(jump, step.length())
        turn = Math.max(turn, rotation.angleTo(body.quaternion))
        last.copy(body.position)
        rotation.copy(body.quaternion)
      }
      expect(ahead).toBeGreaterThan(size)
      expect(worst).toBeLessThan(.01) // 1 cm, equivalent to half a second at 2 cm/s
      expect(jump).toBeLessThan(.012)
      expect(turn).toBeLessThan(Math.PI/12)
    })
  }

  for (const school of [neons, community, mixed, fullGoldfish]) {
    it(`separates the rendered bodies during turns in a full tank of ${school.name}`, () => {
      const fish = school()
      expect(tankIssue(fish)).toBe('')
      const group = lanes(fish, false, [])
      let nearest = Infinity, clearance = Infinity
      // Reproduce the crossings at 17.7 s (#13/#17) and 22.9 s (#16/#17).
      // Check all pairs at the displayed poses, without the steering margin.
      for (let frame = 0; frame < 905; frame++) {
        swim(group, 1/30, 0)
        for (let i = 0; i < group.length; i++) {
          const a = group[i]!, p = a.body.position
          clearance = Math.min(clearance, .6-Math.abs(p.x)-a.reach, .225-Math.abs(p.z)-a.radius,
            p.y-a.half-.8, 1.25-p.y-a.half)
          for (let j = i + 1; j < group.length; j++) {
            const b = group[j]!, q = b.body.position
            const gap = Math.hypot((p.x-q.x)/(a.reach+b.reach),
              (p.y-q.y)/(a.half+b.half), (p.z-q.z)/(a.radius+b.radius))
            nearest = Math.min(nearest, gap)
          }
        }
      }
      expect(nearest).toBeGreaterThanOrEqual(1)
      expect(clearance).toBeGreaterThan(0)
    })
  }

  it('fits an arapaima with 19 neighbours without changing their measurements', () => {
    const fish = [...community().slice(0,19), resident(19,'30.1',78,expectedWeight(30,78))]
    expect(tankIssue(fish)).toBe('')
    const before = structuredClone(fish)
    const group = lanes(fish,false,[])
    const giant = group.find(s=>s.fish.speciesId===30)!
    expect(giant.size).toBeGreaterThan(.2)
    expect(giant.size).toBeLessThanOrEqual(.22)
    const scaled = lanes(fish,true,group)
    for (const s of scaled) expect(s.size/s.fish.cm).toBeCloseTo(.22/78,8)
    const ray = lanes([resident(0,'28.1',15,350),resident(1,'10.6',16.8,135.48)],true,[])
    const disc = ray.find(s=>s.fish.speciesId===28)!
    const goldfish = ray.find(s=>s.fish.speciesId===10)!
    expect(disc.body.scale.z*.54/goldfish.size).toBeCloseTo(15/16.8)
    expect(disc.layer).toBe(-1)
    expect(fish).toEqual(before)
  })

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
