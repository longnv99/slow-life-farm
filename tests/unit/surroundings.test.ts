import { disposeScene } from '../../src/render/graphics'
import { resolve } from '../../src/core/environment'
import { Atmosphere } from '../../src/world/atmosphere'
import { expanded } from '../fullFarm'
import { describe, expect, it, vi } from 'vitest'
import { homePose, move } from '../../src/core/preview'
import { createFarm } from '../../src/farm/farm'
import { bank, generator, lakeside, land } from '../../src/world/layout'
import { groundAt, pond, rainImpactHeight } from '../../src/world/ground'
import { walkable } from '../../src/world/navigation'
import { limits, Surroundings } from '../../src/world/surroundings'
import { traces } from '../../src/render/traces'
import { breeze } from '../../src/render/breeze'
import { Group, InstancedMesh, LineSegments, Matrix4, MeshStandardMaterial, PlaneGeometry } from 'three'

const dt = 1/60
const idle = { command: undefined, right: 0, forward: 0, lookX: 0, lookY: 0, run: false, jump: false }
const foot = (x: number,z: number) => ({ ...homePose(), x, z, step: 'left' as const })

// A zero roof sample means open sky. Exposed terrain descends at the lake.
function rainLimit(air: Surroundings, x: number, z: number) {
  const roof = air.shelter.height(x,z)
  if (roof || groundAt(x,z).support==='dock') return roof
  return Math.max(-land.level,Math.min(0,bank(x,z)))
}

describe('PB-06', () => {
  it('W01 rustles only when moving close to a plant, with a cooldown', () => {
    const bush = new InstancedMesh(new PlaneGeometry(),new MeshStandardMaterial(),1)
    bush.setMatrixAt(0,new Matrix4().makeTranslation(2,.3,-3))
    bush.name = 'bush'
    const wind = breeze(new Group().add(bush))
    const air = new Surroundings(false,'calm')
    const p = foot(2,-3)
    expect(wind.tick(p,dt,air,false)).toBe(false)
    p.vx = 1
    expect(wind.tick({ ...p, x: 5 },dt,air,false)).toBe(false)
    expect(wind.tick(p,dt,air,false)).toBe(true)
    expect(wind.tick(p,dt,air,false)).toBe(false)
    air.time += .7
    expect(wind.tick(p,dt,air,true)).toBe(true)
  })

  it.each([true,false])('W02–03 bounded reuse and expiry, low=%s', low => {
    const air = new Surroundings(low), view = traces(air), { unlocks } = createFarm()
    const [marks,drops] = view.group.children as InstancedMesh[]
    const storage = marks!.instanceMatrix
    for (let i=0; i<40; i++) {
      expect(air.tick(foot(0,-8),dt,unlocks)).toBe('mud')
      expect(air.tick(foot(36,5),dt,unlocks)).toBe('splash')
    }
    view.update(homePose(),false)
    expect(marks!.count).toBe(air.budget.prints + air.budget.rings)
    expect(marks!.instanceMatrix).toBe(storage)
    expect(drops!.count).toBeGreaterThan(0)
    expect(drops!.count).toBeLessThanOrEqual(air.budget.drops*air.budget.rings)
    for (let i=0; i<limits.printLife/dt+2; i++) air.tick(homePose(),dt,unlocks)
    view.update(homePose(),false)
    expect(marks!.count+drops!.count).toBe(0)
    expect(air.tick({ ...foot(0,-8), grounded:false },dt,unlocks)).toBeUndefined()
  })

  it('W03 uses the foot at the rim, landings only in water and keeps the lake closed', () => {
    const air = new Surroundings(false), { unlocks } = createFarm()
    const p = foot(pond.x+1.96,pond.z)
    expect(air.tick(p,dt,unlocks)).toBe('splash')
    expect(air.rings[0]!.x).toBeCloseTo(p.x-.105)
    expect(air.tick({ ...p, step:'right' },dt,unlocks)).not.toBe('splash')
    expect(air.tick({ ...p,x:36,step:null,landing:2 },dt,unlocks)).toBe('splash')
    expect(air.tick({ ...p,x:0,z:-18,step:null,landing:2 },dt,unlocks)).toBeUndefined()
    expect(walkable(0,-19.1)).toBe(false)
    expect(walkable(36,5)).toBe(true)
  })

  it('W04 handles every PA-01 step even across five ticks, wall, jump and rest', () => {
    const replay = (ticks: number) => {
      const air = new Surroundings(false), { unlocks } = createFarm()
      let p = homePose()
      const sounds = []
      for (let frame=0; frame<600/ticks; frame++) for (let i=0; i<ticks; i++) {
        p = move(p,{ ...idle,forward:1,jump:frame*ticks+i === 85 },dt,1)
        const sound = air.tick(p,dt,unlocks)
        if (sound) sounds.push(sound)
        expect(!!sound).toBe(!!p.step)
        if (frame*ticks+i > 480) expect(sound).toBeUndefined()
      }
      return sounds
    }
    const single = replay(1)
    expect(single).toEqual(replay(5))
    expect(single).toEqual(expect.arrayContaining(['wood','soil','mud']))
    expect(single.at(-1)).toBe('wood')
    expect(groundAt(14,8).material).toBe('stone')
    expect(groundAt(14,11).material).toBe('wood')
    expect(groundAt(14.8,11).material).toBe('soil')
  })

  it('W05–07 follows roof geometry and ownership, leaving the beds and farm clock alone', () => {
    const air = new Surroundings(false,'shower'), farm = createFarm()
    const before = structuredClone(farm), { shelter } = air
    expect(shelter.height(0,-2.2)).toBeGreaterThan(2)
    expect(shelter.height(0,-2.3)).toBe(0)
    expect(shelter.height(14,9.26)).toBe(0)
    expect(shelter.height(14,9.28)).toBeGreaterThan(4)
    expect(shelter.height(14,10)).toBeGreaterThan(shelter.height(17,10))
    expect(shelter.height(36,12)).toBeGreaterThan(2)
    expect(shelter.height(-37,33)).toBe(0)
    shelter.sync({ ...farm.unlocks, goat:true })
    expect(shelter.height(-37,33)).toBeGreaterThan(3)
    const view = traces(air)
    const rain = view.group.children.find(o => o instanceof LineSegments) as LineSegments
    const p = { ...homePose(), x:14,z:10 }
    for (let i=0; i<600; i++) air.tick(p,dt,farm.unlocks)
    expect(air.wind).toBeGreaterThan(0)
    expect(air.cover).toBeCloseTo(1)
    expect(air.wetness).toBeGreaterThan(.9)
    view.update(p,false)
    const points = rain.geometry.getAttribute('position')
    expect(rain.geometry.drawRange.count).toBeGreaterThan(0)
    for (let i=0; i<rain.geometry.drawRange.count; i++)
      expect(points.getY(i)+.00001).toBeGreaterThanOrEqual(shelter.height(points.getX(i),points.getZ(i)))
    expect(air.tick(foot(14,9.51),dt,farm.unlocks)).toBe('soil')
    expect(air.tick(foot(14,6.5),dt,farm.unlocks)).toBe('mud')
    for (let i=0; i<1800; i++) air.tick({ ...p,z:6 },dt,farm.unlocks)
    view.update(p,false)
    expect(air.cover).toBeCloseTo(0)
    expect(air.wetness).toBeLessThan(.02)
    expect(rain.visible).toBe(false)
    expect(farm).toEqual(before)
    air.reset()
    expect(air.time).toBe(0)
    expect(air.prints.every(m => m.age === Infinity)).toBe(true)
  })
})

it('08C ENV-03/06 W05–08 W11 blends from the displayed state without changing farm data', () => {
  const sky = new Atmosphere()
  const day = resolve({ minute:0, seed:808, windMps:0 },600)
  const rain = resolve({ minute:0, seed:808, rain:true, fog:true, direction:90, windMps:20 },1260)
  sky.advance(day,0)
  expect(sky.value).toMatchObject({ day:1, rain:0, mist:0, lamps:0 })
  sky.advance(rain,7)
  expect(sky.value).toMatchObject({ day:.5, rain:.5, mist:.5, lamps:.5 })
  expect(sky.value.windX).toBeCloseTo(-.7)
  expect(sky.value.windZ).toBeCloseTo(0)
  expect(sky.wetness).toBeLessThan(.5)
  const mid = { ...sky.value }
  sky.advance(day,0)
  expect(sky.value).toEqual(mid)
  sky.advance(rain,7)
  // A new timestamp with the same rain must not restart the transition.
  sky.advance({ ...rain, localMinute:1261 },7)
  expect(sky.value).toMatchObject({ day:0, rain:1, mist:1, lamps:1 })
  sky.advance(rain,4)
  expect(sky.wetness).toBe(1)
  sky.advance(day,14)
  expect(sky.value.rain).toBe(0)
  expect(sky.wetness).toBeGreaterThan(0)
  sky.advance(day,12)
  expect(sky.wetness).toBe(0)
  expect(sky.value.windX).toBeCloseTo(0)
  const local = { minute:0, seed:808, rise:1320, set:600 }
  sky.advance(resolve(local,0),14)
  expect(sky.value.day).toBe(1)
  sky.advance(resolve(local,820),14)
  expect(sky.value.lamps).toBe(1)
})

it('08C W06 clips wind-blown segments across every enabled eave on both budgets', () => {
  const farm = expanded()
  const before = structuredClone(farm)
  const storm = resolve({ minute:0, seed:808, rain:true, direction:305, windMps:20 },840)
  for (const low of [true,false]) {
    const air = new Surroundings(low)
    const view = traces(air)
    const rain = view.group.children.find(o => o instanceof LineSegments) as LineSegments
    const points = rain.geometry.getAttribute('position')
    for (const roof of air.shelter.zones) {
      const p = { ...homePose(), x:roof.x+roof.halfX, z:roof.z }
      for (let frame=0; frame<8; frame++) {
        air.tick(p,.13,farm.unlocks,storm)
        view.update(p,low)
        const n = rain.geometry.drawRange.count
        expect(n).toBeGreaterThan(0)
        expect(n).toBeLessThanOrEqual(2*air.budget.rain)
        for (let i=0; i<n; i+=2) {
          for (const t of [0,.5,1]) {
            const x = points.getX(i)*(1-t)+points.getX(i+1)*t
            const z = points.getZ(i)*(1-t)+points.getZ(i+1)*t
            const y = points.getY(i)*(1-t)+points.getY(i+1)*t
            if (y+.00001 < rainLimit(air,x,z)) throw Error(roof.id+' streak under roof')
          }
        }
      }
    }
  }
  expect(farm).toEqual(before)
})

describe('VA-08', () => {
  it.each(['low','medium','high'] as const)('W06/W07 fixed pools through ten showers and disposal on %s', level => {
    const air = new Surroundings(level==='low')
    const view = traces(air,level)
    const line = view.group.getObjectByName('shower') as LineSegments
    const motes = view.group.getObjectByName('litter and insects') as InstancedMesh
    const storage = line.geometry.getAttribute('strength')
    const matrix = motes.instanceMatrix
    const farm = expanded(), before = structuredClone(farm)
    const wet = resolve({minute:840,seed:808,rain:true,direction:270,windMps:7},840)
    const dry = resolve({minute:600,seed:808,rain:false},600)
    const p = {...homePose(),x:-4,z:-6}
    const advance = (sample:typeof wet,dt:number) => {
      air.tick(p,dt,farm.unlocks,sample)
      view.update(p,false)
      expect(motes.count).toBeLessThanOrEqual(matrix.count)
      expect(line.geometry.drawRange.count).toBeLessThanOrEqual(2*air.budget.rain)
    }
    advance(dry,1)
    for (let cycle=0;cycle<10;cycle++) {
      advance(wet,7)
      const drizzle = line.geometry.drawRange.count
      expect(drizzle).toBeGreaterThan(0)
      expect(air.wetness).toBeGreaterThan(0)
      advance(wet,11)
      expect(air.wetness).toBe(1)
      expect(line.geometry.drawRange.count).toBeGreaterThan(drizzle)
      view.update(p,true)
      expect(motes.visible).toBe(false)
      for (let i=0;i<line.geometry.drawRange.count;i++) expect(storage.getX(i)).toBeLessThan(.24)
      advance(dry,14)
      expect(air.wetness).toBeGreaterThan(0)
      expect(line.geometry.drawRange.count).toBe(0)
      advance(dry,12)
      expect(air.wetness).toBe(0)
      expect(motes.count).toBeGreaterThan(0)
      expect(motes.instanceMatrix).toBe(matrix)
      expect(line.geometry.getAttribute('strength')).toBe(storage)
    }
    expect(farm).toEqual(before)
    const retired = [line.geometry,line.material,motes,motes.geometry,motes.material].map(resource => {
      if (Array.isArray(resource)) throw Error('unexpected multi material')
      return vi.spyOn(resource,'dispose')
    })
    disposeScene(view.group)
    for (const spy of retired) expect(spy).toHaveBeenCalledTimes(1)
  })

  it('W06 follows a moving observer across each eave, including oblique spray', () => {
    const air = new Surroundings(false)
    const view = traces(air)
    const line = view.group.getObjectByName('shower') as LineSegments
    const pos = line.geometry.getAttribute('position')
    const alpha = line.geometry.getAttribute('strength')
    const {unlocks} = expanded()
    const p = homePose()
    let impacts = 0
    for (const direction of [45,135,225,315]) {
      const sample = resolve({minute:1260,seed:808,direction,rain:true,windMps:20},1260)
      air.tick(p,14,unlocks,sample)
      for (const roof of air.shelter.zones) {
        for (let j=-12;j<=12;j++) {
          p.x = roof.x + (direction<180 ? 1 : -1)*(roof.halfX+j*.09)
          p.z = roof.z + (direction%180<90 ? 1 : -1)*roof.halfZ
          air.tick(p,.033,unlocks,sample)
          view.update(p,false)
          for (let i=0;i<line.geometry.drawRange.count;i+=2) {
            if (alpha.getX(i)>alpha.getX(i+1)) impacts++
            for (let k=0;k<=8;k++) {
              const x = pos.getX(i)+(pos.getX(i+1)-pos.getX(i))*k/8
              const y = pos.getY(i)+(pos.getY(i+1)-pos.getY(i))*k/8
              const z = pos.getZ(i)+(pos.getZ(i+1)-pos.getZ(i))*k/8
              if (y+.00001<rainLimit(air,x,z)) throw Error(roof.id)
            }
          }
        }
      }
    }
    expect(impacts).toBeGreaterThan(0)
  })
})

it.each(['low','medium','high'] as const)('VA-08B H08 borrows bounded wind-driven smoke slots through ten showers on %s',level=>{
  const air=new Surroundings(level==='low')
  const view=traces(air,level)
  const motes=view.group.getObjectByName('litter and insects') as InstancedMesh
  const matrix=motes.instanceMatrix
  const p=foot(0,-17)
  const smoke=()=>Array.from({length:motes.count},(_,i)=>new Matrix4().fromArray(matrix.array,i*16).elements)
    .filter(m=>m[13]!>=6.74)
  const n=level==='low' ? 5 : 9
  for(let cycle=0;cycle<10;cycle++){
    air.time+=.75
    air.rain=cycle%2
    air.sky.value.windX=1
    view.update(p,false,1)
    const east=smoke()
    expect(east).toHaveLength(n)
    expect(motes.count).toBeLessThanOrEqual(matrix.count)
    air.sky.value.windX=-1
    view.update(p,false,1)
    const west=smoke()
    expect(west.some((m,i)=>east[i]![12]!-m[12]!>.6)).toBe(true)
    view.update(p,false,0)
    expect(smoke()).toHaveLength(0)
    expect(motes.instanceMatrix).toBe(matrix)
  }
  view.update(p,true,1)
  expect(motes.count).toBe(0)
  // Nature and hearth can be limited separately. Legacy steady limits both.
  view.update(p,true,1,false)
  expect(smoke()).toHaveLength(n)
  expect(motes.count).toBe(n)
  view.update(p,false,1,true)
  expect(smoke()).toHaveLength(0)
  view.update({x:0,z:-40},false,1)
  expect(smoke()).toHaveLength(0)
  disposeScene(view.group)
})

it.each([true,false])('13.3 rain reaches open water and stops at the bank and pier, reduced=%s', reduced => {
  const air = new Surroundings(reduced), view = traces(air)
  const line = view.group.getObjectByName('shower') as LineSegments
  const points = line.geometry.getAttribute('position')
  const r=generator(682), x=r(), z=r(), phase=r()*8, speed=5.6+r()*4
  r() // size
  const lean=(.86+r()*.65)*(reduced ? .48 : 1)
  air.rain=1
  air.sky.value.windX=.85
  air.sky.value.windZ=-.48
  // Aim slot zero at a known point, three milliseconds before contact.
  function check(u:number,v:number,h:number) {
    air.time=(6.4+8-phase-h)/speed-.003
    air.sky.driftX=(u-x*22)/lean-.003*air.sky.value.windX
    air.sky.driftZ=(v-z*22)/lean-.003*air.sky.value.windZ
    view.update({x:u,z:v},reduced)
    expect(points.getY(0)).toBeCloseTo(h+.003*speed,5)
    expect(points.getY(1)).toBeCloseTo(h,5)
    expect(points.getX(1)).toBeCloseTo(u,5)
    expect(points.getZ(1)).toBeCloseTo(v,5)
  }
  check(.6,-17,0)
  check(...lakeside(-.6,-.21),-.21)
  check(3,-21,-land.level)
  const rings = view.group.getObjectByName('Lake rain rings') as InstancedMesh
  air.time += .04
  air.sky.driftX += .04*air.sky.value.windX
  air.sky.driftZ += .04*air.sky.value.windZ
  // A second render of the same instant must not spawn another front.
  for (let draw=0;draw<2;draw++) {
    view.update({x:3,z:-21},reduced)
    let hits=0
    for (let i=0;i<rings.count;i++) {
      const m=rings.instanceMatrix.array
      if (Math.abs(m[i*16+12]!-3)<.0001 && Math.abs(m[i*16+14]!+21)<.0001) hits++
    }
    expect(hits).toBe(reduced ? 0 : 1)
  }
  disposeScene(view.group)
})

it.each([true,false])('13.3 rain reaches the moving lake once even after a delayed draw, low=%s', low => {
  const air = new Surroundings(low)
  const view = traces(air)
  const p = {x:2,z:-21}
  const line = view.group.getObjectByName('shower') as LineSegments
  const points = line.geometry.getAttribute('position')
  const rings = view.group.getObjectByName('Lake rain rings') as InstancedMesh
  const sky = air.sky
  sky.advance(resolve({minute:600,seed:808,direction:275,windMps:20,rain:true},600),0)
  air.rain=1
  const r=generator(682), x=r(), z=r(), phase=r()*8, speed=5.6+r()*4
  r()
  const lean=.86+r()*.65
  // Place a specific streak just above the displaced surface. Hold the
  // wave phase constant here to isolate the slanted ray intersection.
  view.waves.update(sky,3,false)
  const lift=view.waves.height(p.x,p.z)
  expect(Math.abs(lift)).toBeGreaterThan(.001)
  air.time=(6.4+8-phase+land.level-lift)/speed-.003
  sky.driftX=(p.x-x*22)/lean-.003*sky.value.windX
  sky.driftZ=(p.z-z*22)/lean-.003*sky.value.windZ
  view.update(p,false,0,false,3)
  expect(points.getY(1)+land.level).toBeCloseTo(lift,3)
  expect(points.getX(1)).toBeCloseTo(p.x,3)
  expect(points.getZ(1)).toBeCloseTo(p.z,3)
  air.time+=.16
  sky.driftX+=.16*sky.value.windX
  sky.driftZ+=.16*sky.value.windZ
  for(let repeat=0;repeat<2;repeat++) {
    view.update(p,false,0,false,3)
    let hits=0
    for(let i=0;i<rings.count;i++) {
      const matrix=rings.instanceMatrix.array
      if(Math.hypot(matrix[i*16+12]!-p.x,matrix[i*16+14]!-p.z)<.001) hits++
    }
    expect(hits).toBe(1)
  }
  view.update(p,true)
  expect(rings.count).toBe(0)
  expect(view.waves.geometry).toBeUndefined()
  view.waves.dispose()
  disposeScene(view.group)
})

it('VA-08B wind-driven rain stops on both treads before the spray', () => {
  const air = new Surroundings(false,'shower'), view = traces(air)
  const line = view.group.getObjectByName('shower') as LineSegments
  const points = line.geometry.getAttribute('position')
  const p = { ...homePose(), x:0, z:-2.6 }
  const hits = new Set<number>()
  air.rain = 1
  for (const wind of [-.8,.8]) for (let frame=0; frame<160; frame++) {
    air.time = frame/60
    air.sky.value.windX = 1.1
    air.sky.value.windZ = wind
    air.sky.driftX = air.time*1.1
    air.sky.driftZ = air.time*wind
    view.update(p,false)
    for (let i=0; i<line.geometry.drawRange.count; i++) {
      const x=points.getX(i), y=points.getY(i), z=points.getZ(i)
      if (Math.abs(x+.26)>1.27 || z< -2.92 || z> -2 || y>.25) continue
      const h=groundAt(x,z).height
      if (y<h-.00001) throw Error(`Rain at (${x}, ${y}, ${z}) below ${h}`)
      if (Math.abs(y-h)<.00001) hits.add(h)
    }
  }
  expect(hits).toEqual(new Set([.075,.15]))
  disposeScene(view.group)
})

it('VA-08B intersects the first support, even across a riser or incline in wind', () => {
  for (const z of [-2.91,-2.47,-2.45,-2.01,-1.97,-1.66,-1.09]) {
    const h=groundAt(0,z).height
    for (const sz of [-.24,0,.24]) {
      const hit=rainImpactHeight(.13*h,z+sz*h,.13,sz)
      // On approach from the higher tread the upper edge can occlude a lower one.
      if (z===-2.47 && sz<0) expect(hit).toBeCloseTo(.15,6)
      else expect(hit).toBeCloseTo(h,6)
    }
  }
  expect(rainImpactHeight(1.04,-2.3,.2,0)).toBeCloseTo(.15)
  expect(rainImpactHeight(1,-2.3,-.2,0)).toBeCloseTo(.1)
  expect(rainImpactHeight(1.04,-2.3,-.2,0)).toBe(0)
})

it('VA-08B resets spray age and drift at contact, including under the eave', () => {
  const air = new Surroundings(false), view = traces(air)
  const line = view.group.getObjectByName('shower') as LineSegments
  const points = line.geometry.getAttribute('position')
  // Place the first seeded drop over the exposed lip at time T, then
  // inspect both sides of T without integrating a frame-sized overshoot.
  const r=generator(682), x=r(), z=r(), phase=r()*8, speed=5.6+r()*4
  r() // size
  const lean=.86+r()*.65
  const time=(6.4+8-phase-.15)/speed
  air.rain=1
  air.sky.value.windX=1.1
  function frame(dt:number,wind:number) {
    air.time=time+dt
    air.sky.value.windZ=wind
    air.sky.driftX=(-.54-x*22)/lean+dt*1.1
    air.sky.driftZ=(-2.4-z*22)/lean+dt*wind
    view.update({ ...homePose(), x:0, z:-2.6 },false)
  }
  frame(-.01,.6)
  expect(points.getX(0)).toBeCloseTo(-.54-.011*lean,6)
  expect(points.getY(0)).toBeCloseTo(.15+.01*speed,6)
  expect(points.getZ(0)).toBeCloseTo(-2.4-.006*lean,6)
  expect(points.getX(1)).toBeCloseTo(-.54,6)
  expect(points.getY(1)).toBeCloseTo(.15,6)
  expect(points.getZ(1)).toBeCloseTo(-2.4,6)
  frame(.01,.6)
  expect(points.getX(0)).toBeCloseTo(-.54+.01*(x-.5),6)
  expect(points.getY(0)).toBeCloseTo(.154+.01*(.81-.04905),6)
  expect(points.getZ(0)).toBeCloseTo(-2.4,6)
  frame(.01,-.6)
  expect(points.getZ(0)).not.toBeCloseTo(-2.4,6)
  disposeScene(view.group)
})
