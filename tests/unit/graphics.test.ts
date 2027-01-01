import { readFileSync } from 'node:fs'
import { aquariumView } from '../../src/render/aquatics/aquarium'
import { cove } from '../../src/render/aquatics/cove'
import { forms, makeSpecimen } from '../../src/fishing/catalog'
import { sculpt } from '../../src/render/aquatics/sculpt'
import { tileFor } from '../../src/render/aquatics/tiles'
import { shoal } from '../../src/render/aquatics/shoal'
import { lanes, swim } from '../../src/render/aquatics/swim'
import { createShore } from '../../src/render/shore'
import { lighting } from '../../src/render/lighting'
import { furniture } from '../../src/render/fixtures'
import { dyeId } from '../../src/render/workshop'
import { resolve } from '../../src/core/environment'
import { FarmSession } from '../../src/farm/session'
import { crops, varieties } from '../../src/farm/config'
import { expanded } from '../fullFarm'
import { describe, expect, it, vi } from 'vitest'
import {
  BoxGeometry, CanvasTexture, Float16BufferAttribute, Frustum, Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, SkinnedMesh,
  Matrix4, ShaderMaterial, Texture, Vector2, Vector3, Vector4, WebGLRenderTarget, type WebGLRenderer,
} from 'three'
import { createFarm } from '../../src/farm/farm'
import { distantCrop, garden } from '../../src/render/garden'
import { lakeWaves } from '../../src/render/waves'
import { lakeRain, lakeSurface } from '../../src/render/water'
import { Adaptive, type Level } from '../../src/render/adaptive'
import { continuousView, disposeScene, graphics, primeSkin, Reflection } from '../../src/render/graphics'
import { deck, dockHemp, dockRopes } from '../../src/render/Deck'
import { lanterns } from '../../src/render/lanterns'
import { lanternModels } from '../../src/render/lanternModels'
import { windowIvy } from '../../src/render/windowIvy'
import { foliageUniforms } from '../../src/render/foliage'
import { aquariumAnchor, picture, windowEye } from '../../src/world/cabin'
import { hands } from '../../src/render/hands'
import { batchAnimal } from '../../src/render/animalBatch'
import { joint, Parts } from '../../src/render/parts'
import { Batch } from '../../src/render/batch'
import { breeze } from '../../src/render/breeze'
import { groundCover, wildflowers } from '../../src/render/nature'
import { gap, nearby } from '../../src/world/navigation'
import { arrangement, shrub } from '../../src/render/flowers'
import { Surroundings } from '../../src/world/surroundings'
import { homePose } from '../../src/core/preview'
import { pineGeometry, PineForest } from '../../src/render/pine'
import { flowering } from '../../src/render/bloom/seasons'
import { plantBeds } from '../../src/render/bloom/beds'
import { nectar } from '../../src/render/bloom/patch'
import { groundAt } from '../../src/world/ground'
import { borders, addStones, fieldSpan, stones } from '../../src/render/terrainDetail'
import { bank, bodies, land, paths, player, trail } from '../../src/world/layout'

// Only exclude the sign canvases and buildings. Use real crop buffers.
vi.mock('../../src/render/structures', () => ({
  extensions: () => ({ parts: [], barns: [], entry: new Group(), valve: new Group() }),
}))

describe('VA-02 wind and placement', () => {
  it('tracks wind direction, reduced motion, jump height and recovery without moving the player', () => {
    const forest = new PineForest([],false,new CanvasTexture())
    const field = breeze(new Group().add(forest))
    const air = new Surroundings(false)
    air.wind = 1
    Object.assign(air.sky.value,{windX:-.6,windZ:.8})
    const p = {...homePose(),x:.5,z:0,lift:.4,grounded:false}
    const { breeze: wind, front, brush, tail, feet } = forest.motion
    field.tick(p,1/60,air,false)
    expect(wind.value.toArray()).toEqual([0,-.6,.8])
    expect(feet.value.x).toBe(.4)
    expect(feet.value.y).toBeLessThan(.4)
    expect(brush.value.x).toBeGreaterThan(tail.value.x)
    const direction = front.value.clone()
    for (let i=0; i<60; i++) field.tick(p,1/60,air,true)
    expect(front.value).toEqual(direction)
    expect(wind.value.z).toBeCloseTo(.8*.28)
    expect(brush.value.distanceTo(tail.value)).toBeLessThan(.002)
    expect(p.lift).toBe(.4)
    air.wind = 0
    field.tick({...p,x:10,lift:0},1/60,air,false)
    expect(wind.value.length()).toBe(0)
    expect(tail.value.x).toBe(10)
    expect(feet.value.y).toBe(0)
    field.reset()
    expect(brush.value.length()+tail.value.length()).toBe(0)
  })

  it.each([true,false])('keeps final daisy positions clear of paths, bodies and the pier, low=%s',low => {
    const map = new CanvasTexture()
    const b = new Batch({ pine:map, soil:map, wood:map })
    wildflowers(b,low)
    const mesh = b.finish().getObjectByName('bloom') as InstancedMesh
    const m = mesh.instanceMatrix.array
    let blocked = 0
    for (let i=0; i<m.length; i+=16) {
      const x=m[i+12]!, z=m[i+14]!
      if (bank(x,z)<.079 || Math.abs(bank(x,z)-land.trail)<.999 ||
          Math.abs(x)<1.45 && z>=land.dockEnd && z< -10.3 ||
          nearby(x,z).some(s=>gap(x,z,s)<.059**2)) blocked++
    }
    expect(blocked).toBe(0)
    expect(mesh.count).toBeGreaterThan(low ? 270 : 680)
    expect(mesh.count).toBeLessThanOrEqual(low ? 291 : 718)
  })
})

describe('VA-02 BLOOM-15',()=>{
  it('uses the Đà Lạt calendar across leap days and the year seam',()=>{
    const peaks=[0,0,1,1,2,2,2,2,2,3,3,3]
    peaks.forEach((index,month)=>{
      const weight=flowering(Date.UTC(2028,month,16)).toArray()
      expect(weight[index]).toBeCloseTo(1,3)
      expect(weight.reduce((a,b)=>a+b)).toBeCloseTo(1)
    })
    for(const edge of [0,2,4,9]) {
      const at=Date.UTC(2028,edge,1)-7*3600000
      const current=peaks[edge]!
      expect(flowering(at).getComponent(current)).toBeCloseTo(.5)
      expect(flowering(at-1000).getComponent(current)).toBeLessThan(.5)
      expect(flowering(at+1000).getComponent(current)).toBeGreaterThan(.5)
    }
  })

  it.each([true,false])('keeps stems, perches, path clearance and culling stable, low=%s',low=>{
    expect(borders.flat()).toHaveLength(7)
    for(const [x,z,size] of borders.flat()) {
      expect(Math.abs(x)-size*.84).toBeGreaterThan(.85)
      expect(Math.abs(z+5)-size*.84).toBeGreaterThan(.8)
    }
    // Stub canvas drawing only. Exercise the actual species builders and buffers.
    const pen=new Proxy({}, {get:()=>()=>undefined})
    vi.stubGlobal('document',{createElement:()=>({getContext:()=>pen})})
    const world=new Group()
    try {
      const pending:Array<()=>void>=[]
      const field=breeze(world,low,plantBeds,pending)
      expect(pending).toHaveLength(2)
      for(const paint of pending) paint()
      const air=new Surroundings(low)
      const meshes=world.children as Mesh[]
      expect(meshes).toHaveLength(8)
      expect(meshes.flatMap(m=>m.name.split('+')).sort()).toEqual([
        'cherry','jacaranda','porch','straw','tithonia','tithonia','cosmos','gerbera',
        'dry-basket','ferns','lilies','plumes',
      ].sort())
      const tips=nectar.get(world)!
      expect(new Set(tips.map(t=>t.season))).toEqual(new Set([0,2,4]))
      expect(tips.every(t=>t.at.y>0 && t.flex>0 && Math.abs(t.at.x)>9)).toBe(true)
      for(const {geometry:g,name} of meshes) {
        const pos=g.getAttribute('position'), traits=g.getAttribute('traits')
        expect(g.index!.array.every(i=>i<pos.count)).toBe(true)
        for(const attr of Object.values(g.attributes)) {
          expect(attr.count).toBe(pos.count)
          if(attr instanceof Float16BufferAttribute) {
            // The backing array contains unsigned bits, including for NaN/Inf.
            expect(attr.array.every(bits=>(bits & 0x7c00)!==0x7c00)).toBe(true)
          } else expect(attr.array.every(Number.isFinite)).toBe(true)
        }
        const sites=name.split('+')
        let boundary=pos.count
        if(sites.length===2) {
          // Put both beds in range. Exercise different mirror and main
          // frusta in succession, without touching the index buffer.
          const x=name.startsWith('cosmos') ? 14 : name.startsWith('straw') ? -21 : 0
          field.tick({...homePose(),x},1/60,air,false)
          const mesh=world.getObjectByName(name) as Mesh
          const frustum=new Frustum()
          const sphere=vi.spyOn(frustum,'intersectsSphere')
          const range=(a:boolean,b:boolean)=>{
            sphere.mockReturnValueOnce(a).mockReturnValueOnce(b)
            expect(mesh.intersectsFrustum(frustum)).toBe(a || b)
            return {...g.drawRange}
          }
          const version=g.index!.version
          const first=range(true,false)
          expect(first.start).toBe(0)
          expect(first.count).toBeGreaterThan(0)
          expect(first.count).toBeLessThan(g.index!.count)
          expect(range(false,true)).toEqual({start:first.count,count:g.index!.count-first.count})
          expect(range(false,false).count).toBe(0)
          expect(range(true,true)).toEqual({start:0,count:g.index!.count})
          expect(g.index!.version).toBe(version)
          boundary=0
          for(let i=0;i<first.count;i++) boundary=Math.max(boundary,g.index!.getX(i)+1)
          expect(g.index!.array.subarray(first.count).every(k=>k>=boundary)).toBe(true)
        }
        for(const [part,site] of sites.entries()) {
          let foliage=0, blooms=0, blocked=0
          for(let i=part ? boundary : 0;i<(part ? pos.count : boundary);i++) {
            if(traits.getY(i)<0) foliage++
            else blooms++
            if(['cosmos','straw','tithonia'].includes(site) &&
              groundAt(pos.getX(i),pos.getZ(i)).support==='path') blocked++
          }
          expect(foliage).toBeGreaterThan(0)
          if(site!=='ferns') expect(blooms).toBeGreaterThan(0)
          expect(blocked).toBe(0)
        }
      }
      const lilies=world.getObjectByName('lilies')!
      expect(lilies.visible).toBe(false)
      air.time=4
      field.tick({...homePose(),x:36,z:6},1/60,air,false)
      expect(lilies.visible).toBe(true)
      expect(field.uniforms.falling.value).toBe(4)
      field.tick(homePose(),1/60,air,true)
      expect(field.uniforms.falling.value).toBe(-1)
      expect(lilies.visible).toBe(false)
    } finally {
      vi.unstubAllGlobals()
      disposeScene(world)
    }
  })
})

describe('VA-02 flowers', () => {
  it.each([true,false])('returns the correct petals, tint and roots after walking both ways, low=%s', low => {
    const map = new CanvasTexture()
    const b = new Batch({ pine: map, soil: map, wood: map })
    for (const x of [0,8,16]) {
      shrub(b,x,0,1,x===8 ? 1 : 0,x!==0)
      b.put('bloom','#ffeaa6',x,0,0,1,1,1)
    }
    const scene = b.finish()
    const air = new Surroundings(low,'calm')
    const wind = breeze(scene,low)
    const get = (name: string) => scene.getObjectByName(name) as InstancedMesh
    const bush = get('bush'), petals = get('petals'), flowers = get('bloom')
    for(const mesh of [bush,flowers])
      expect(mesh.geometry.getAttribute('floret')).toBe(mesh.geometry.getAttribute('position'))
    expect(petals.geometry.getAttribute('floret')).not.toBe(petals.geometry.getAttribute('position'))
    const original = bush.instanceMatrix.array.slice()
    const active = (mesh: InstancedMesh) => mesh.instanceMatrix.array.slice(0,mesh.count*16)
    const first = active(petals)
    expect(first.length).toBeGreaterThan(0)
    expect(first.length).toBeLessThan(original.length)
    for (const x of [4,8,16,40,16,8,4,0]) {
      wind.tick({ ...homePose(),x,z:0 },1/60,air,false)
      for (const mesh of [petals,flowers]) expect(mesh.visible).toBe(x!==40)
      expect(petals.instanceMatrix.updateRanges.length).toBeLessThanOrEqual(1)
      expect(flowers.instanceColor!.updateRanges.length).toBeLessThanOrEqual(1)
      for (let i=0; i<petals.count; i++) {
        const pose = petals.instanceMatrix.array.subarray(i*16,i*16+16)
        const index = original.findIndex((v,k) => k%16===12 && v===pose[12] && original[k+2]===pose[14])
        expect(index).toBeGreaterThanOrEqual(12)
        expect(pose).toEqual(original.slice(index-12,index+4))
        const c = (index-12)/16*3
        expect(petals.instanceColor!.array.slice(i*3,i*3+3)).toEqual(bush.instanceColor!.array.slice(c,c+3))
      }
    }
    expect(active(petals)).toEqual(first)
    expect(bush.instanceMatrix.array).toEqual(original)
    expect(petals.castShadow || flowers.castShadow).toBe(false)
    expect(bush.castShadow).toBe(true)
    wind.calendar(Date.UTC(2027,0,20))
    expect(petals.visible).toBe(false)
    expect(bush.geometry.drawRange.count).toBeGreaterThan(0)
    expect(bush.geometry.drawRange.count).toBeLessThan(bush.geometry.index!.count)
    wind.calendar(Date.UTC(2027,6,1))
    expect(petals.visible).toBe(true)
    expect(bush.geometry.drawRange.count).toBe(Infinity)
  })

  it('keeps the existing display, pot and tray footprints', () => {
    for (const kind of ['tray','vase','wreath','planter'] as const) {
      const g = arrangement(kind)
      // Static arrangements still merge with the cabin and workshop parts.
      expect(Object.keys(g.attributes).sort()).toEqual(['color','normal','position','uv'])
      g.computeBoundingBox()
      const {min,max} = g.boundingBox!
      expect(Math.max(-min.x,max.x)).toBeLessThan(kind === 'tray' ? .39 : .2)
      expect(Math.max(-min.z,max.z)).toBeLessThan(kind === 'tray' ? .19 : .2)
      expect(min.y).toBeGreaterThan(0)
      expect(max.y).toBeLessThan({ tray:.56, vase:.46, planter:.34, wreath:.39 }[kind])
    }
  })
})

describe('VA-02 grass', () => {
  it.each([true, false])('keeps roots clear and buffers static across two-way culling, low=%s', low => {
    const map = new CanvasTexture()
    const batch = new Batch({ pine: map, soil: map, wood: map })
    const roots = groundCover(batch, low)
    const world = batch.finish()
    const wind = breeze(world, low)
    const tiles = world.children as InstancedMesh[]
    const visible = () => tiles.filter(tile => tile.visible)
    const initial = visible()
    const versions = tiles.map(tile => tile.instanceMatrix.version)
    const air = new Surroundings(low, 'calm')
    const pose = homePose()
    const g = tiles[0]!.geometry
    expect(g.index!.count / 3).toBe(40)
    expect(tiles.every(t => t.geometry === g && t.material === tiles[0]!.material && !t.castShadow)).toBe(true)
    expect(initial.length).toBeGreaterThan(0)
    expect(initial.length).toBeLessThan(tiles.length)
    let living = 0, straw = 0, wet = 0, forest = 0, blocked = 0, north = 0
    const plots = bodies.filter(s => s.kind === 'plot')
    for (const tile of tiles) {
      const m = tile.instanceMatrix.array
      for (let i = 0; i < m.length; i += 16) {
        const x = m[i+12]!, z = m[i+14]!, h = m[i+5]!
        const shore = bank(x,z)
        if (Math.abs(x)<1.45 && z< -60) north++
        if (shore < .079 || Math.abs(shore-land.trail) < .619 ||
          nearby(x,z).some(s=>s.kind==='fence' && gap(x,z,s)===0) ||
          Math.abs(x) < .61 && z > -13 && z < 2 ||
          plots.some(p => Math.abs(x-p.x) < p.w/2 && Math.abs(z-p.z) < p.d/2)) blocked++
        if (h > .03) living++
        else if (z > 23 && x < -17 && x > -41 && z < 31) straw++
        else if (Math.abs(x) > 45) forest++
        if (shore < 1 && h > .3) wet++
      }
    }
    expect(blocked).toBe(0)
    expect(Math.min(straw, wet, forest,north)).toBeGreaterThan(0)
    expect(roots.length).toBe(living * 3)
    for (const direction of [1, -1]) for (let i = 0; i <= 60; i++) {
      const x = direction > 0 ? i * .5 : 30-i*.5
      wind.tick({ ...pose, x }, 1/60, air, false)
      expect(visible().length).toBeLessThanOrEqual(9)
      expect(tiles.every(t => t.visible || t.boundingBox!.distanceToPoint(new Vector3(x,0,0)) >= (low ? 8 : 10.5))).toBe(true)
    }
    expect(visible()).toEqual(initial)
    expect(tiles.map(t => t.instanceMatrix.version)).toEqual(versions)
  })
})

describe('VA-02 pines', () => {
  const trees = bodies.filter(b => b.kind === 'pine')

  it.each([false, true])('preserves every proxy through LOD changes and returns at low=%s', low => {
    const before = structuredClone(trees)
    const forest = new PineForest(trees, low, new CanvasTexture())
    const meshes = forest.children as InstancedMesh[]
    const point = (x: number, z: number) => Math.fround(x) + ',' + Math.fround(z)
    const proxies = trees.map(b => point(b.x, b.z)).sort()
    const snapshot = () => {
      const locations: string[] = []
      const m = new Matrix4()
      for (const mesh of meshes) {
        expect(mesh.visible).toBe(mesh.count > 0)
        for (let i = 0; i < mesh.count; i++) {
          const id = mesh.geometry.getAttribute('pineId').getX(i)
          if (id >= 0 && forest.isDetailed(id)) continue
          mesh.getMatrixAt(i, m)
          locations.push(point(m.elements[12], m.elements[14]))
          expect(m.elements[13]).toBe(0)
        }
      }
      return locations.sort()
    }
    expect(meshes).toHaveLength(6)
    expect(new Set(meshes.map(mesh => mesh.material)).size).toBe(1)
    const ids = meshes.filter(m => m.castShadow).flatMap(m => Array.from(m.geometry.getAttribute('pineId').array))
    expect(ids).toEqual(trees.map((_, i) => i))
    for (const [x,z] of [[0,0], [-10,-5], [-30,-30], [-50,-35], [-30,-30], [-10,-5], [0,0]] as const) {
      forest.updateRange(x, z)
      expect(snapshot()).toEqual(proxies)
    }
    expect(trees).toEqual(before)
    disposeScene(forest)
  })

  it('keeps primary shoots aligned between levels and leaves lower stems clear', () => {
    for (let variant = 0; variant < 3; variant++) {
      const primary = (detail: boolean) => {
        const g = pineGeometry(variant, detail)
        const p = g.getAttribute('position'), shoots = g.getAttribute('shoot')
        expect(g.index!.array.every(i => i < p.count)).toBe(true)
        for (const attr of Object.values(g.attributes)) {
          expect(attr.count).toBe(p.count)
          expect(attr.array.every(Number.isFinite)).toBe(true)
        }
        const tips: number[] = []
        for (let i = 0; i < p.count; i++) {
          if (shoots.getW(i) === 1) tips.push(p.getY(i) - shoots.getY(i))
        }
        expect(Math.min(...tips) * 6 / 13.38).toBeGreaterThan(1.8)
        return tips
      }
      const detailed = primary(true), distant = primary(false)
      expect(distant).toEqual(detailed)
      expect(pineGeometry(variant, false).index!.count).toBeLessThan(pineGeometry(variant, true).index!.count)
    }
  })
})

describe('VA-01 terrain', () => {
  it('preserves the shoreline proxies and keeps decorative gravel out of the dock', () => {
    const rocks = stones()
    expect(stones()).toEqual(rocks)
    const proxies = bodies.filter(b => b.kind === 'stone')
    expect(proxies.length).toBeGreaterThan(0)
    for (const {x,z,w,d,h} of proxies) {
      expect(rocks.filter(r => r.x === x && r.z === z)).toEqual([{x,z,w,d,h,y:0}])
    }
    expect(rocks.every(r => r.z + r.w < -19 || r.z - r.w > -10.5 || Math.abs(r.x) - r.w*.65 > 1.32)).toBe(true)
  })

  it('covers all paths and keeps the decorative stones below the trail and away from the casting corridor', () => {
    for (const [x,z] of [...paths.flat(), ...trail]) {
      expect(Math.max(Math.abs(x),Math.abs(z))+2).toBeLessThan(fieldSpan/2)
    }
    const rocks = stones()
    const coast = rocks.filter(r => bank(r.x,r.z)<3)
    for (const {x,z,w,y} of coast) {
      expect(y).toBe(Math.min(0,bank(x,z)))
      expect(bank(x,z)+w*.65).toBeLessThan(land.trail-1)
      expect(Math.abs(x)>w*.65 || z>-21 || z<-43).toBe(true)
    }
    for (const side of [-1,1]) {
      expect(coast.some(r => side*r.x>20 && r.w<.25)).toBe(true)
      expect(coast.some(r => side*(r.z-land.lakeZ)>20 && r.w<.25)).toBe(true)
    }
  })

  it('appends finite aligned attributes and indexes only the new stone vertices', () => {
    const xyz = [0,0,0], uv = [0,0], surface = [0,0,0], indices: number[] = []
    addStones(stones(), xyz, uv, surface, indices)
    const count = xyz.length / 3
    expect(uv.length).toBe(count * 2)
    expect(surface.length).toBe(count * 3)
    expect([xyz, uv, surface].every(values => values.every(Number.isFinite))).toBe(true)
    expect(indices.length).toBeGreaterThan(0)
    expect(indices.length % 3).toBe(0)
    expect(indices.every(i => i >= 1 && i < count)).toBe(true)
  })
})

describe('VA-00A', () => {
  it('does not upload soil again on a herd change immediately after a farm tick', () => {
    const map = new CanvasTexture()
    const beds = garden({ pine: map, soil: map, wood: map }, 10)
    const eye = { x: 17, z: -4 }
    const farm = createFarm()
    const plot = farm.plots['plot-5']!
    plot.tilled = true
    beds.sync(farm, eye)
    const bed = beds.group.children.find(o => o instanceof InstancedMesh && o.instanceColor) as InstancedMesh
    const colors = bed.instanceColor!
    const version = colors.version
    const next = { ...farm, plots: { ...farm.plots, 'plot-5': { ...plot, moisture: 60 } } }
    expect(beds.sync(next, eye)).toBe(false)
    expect(colors.version).toBe(version + 1)
    expect(beds.sync({ ...next, herd: { ...next.herd, food: 2 } }, eye)).toBe(false)
    expect(colors.version).toBe(version + 1)
    disposeScene(beds.group)
  })

  it('locks explicit levels even on a low memory device', () => {
    expect(graphics('?quality=Low')).toMatchObject({ shadow: 512, dpr: 1, width: 384 })
    expect(graphics('?quality=medium', 2)).toMatchObject({ shadow: 1024, dpr: 1.5, width: 768 })
    expect(graphics('?quality=high', 2)).toMatchObject({ shadow: 2048, dpr: 2, width: 960 })
    expect(graphics('?quality=unknown').level).toBe('medium')
    expect(graphics('', 4).level).toBe('low')
  })

  it.each([8, 10, 12])('retains crop detail through both sides of the %im boundary', range => {
    let far = distantCrop(2.5, range)
    expect(far).toBe(false)
    for (const dx of [0, .5, -.5, 1]) {
      far = distantCrop(range + dx, range, far)
      expect(far).toBe(false)
    }
    far = distantCrop(range + 1.1, range, far)
    expect(far).toBe(true)
    expect(distantCrop(range - .5, range, far)).toBe(true)
    expect(distantCrop(range - 1, range, far)).toBe(false)
  })

  it('culls distant grass separately without losing wind displacement or shared buffers', () => {
    const map = new CanvasTexture()
    const batch = new Batch({ pine: map, soil: map, wood: map })
    for (const x of [-36, -35, 15]) batch.put('blade', '#ffffff', x, 0, 0, .1, .25, .1)
    const world = batch.finish()
    breeze(world)
    const grass = world.children as InstancedMesh[]
    expect(grass.map(m => m.count)).toEqual([2, 1])
    expect(grass[0]!.geometry).toBe(grass[1]!.geometry)
    expect(grass[0]!.material).toBe(grass[1]!.material)
    expect(grass[1]!.boundingSphere!.radius).toBeGreaterThan(1)
  })

  it('skips only outside the lake, refreshes on return and changes to optics', () => {
    const eye = new PerspectiveCamera(70, 16/9, .05, 420)
    eye.position.set(0, 2, 0)
    const pass = new Reflection(graphics(''))
    const scene = new Scene()
    const gl = { getRenderTarget: () => null, setRenderTarget: vi.fn(), render: vi.fn() } as unknown as WebGLRenderer
    expect(pass.needsPass(eye, false)).toBe(true)
    pass.draw(gl, scene, eye, [])
    expect(pass.needsPass(eye, false)).toBe(false)
    eye.rotation.y = Math.PI
    expect(pass.needsPass(eye, false)).toBe(false)
    expect(pass.needsPass(eye, true)).toBe(false)
    eye.rotation.y = 0
    expect(pass.needsPass(eye, false)).toBe(true)
    pass.draw(gl, scene, eye, [])
    eye.fov = 90
    eye.updateProjectionMatrix()
    expect(pass.needsPass(eye, true)).toBe(true)
    pass.draw(gl, scene, eye, [])
    eye.aspect = .5
    eye.updateProjectionMatrix()
    expect(pass.needsPass(eye, true)).toBe(true)
    eye.rotation.y = Math.PI / 2
    expect(pass.needsPass(eye, false)).toBe(true)
  })

  it('keeps a distant landscape layer only on Low reflections with a transition band', () => {
    const eye = new PerspectiveCamera()
    const gl = { getRenderTarget: () => null, setRenderTarget: vi.fn(), render: vi.fn() } as unknown as WebGLRenderer
    for (const level of ['low', 'medium', 'high']) {
      const pass = new Reflection(graphics('?quality=' + level))
      const masks = [12, 15, 12, 9, 12].map(z => {
        eye.position.z = z
        pass.draw(gl, new Scene(), eye, [])
        expect(eye.layers.mask).toBe(1)
        return pass.camera.layers.mask
      })
      expect(masks).toEqual(level === 'low' ? [1, 2, 2, 1, 1] : [1, 1, 1, 1, 1])
    }
  })

  it.each(['low','medium','high'])('VA-08C bed occlusion is local and leaves the %s distance band intact',level=>{
    const pass = new Reflection(graphics('?quality='+level))
    const gl = { getRenderTarget: () => null, setRenderTarget: vi.fn(), render: vi.fn() } as unknown as WebGLRenderer
    const eye = new PerspectiveCamera()
    const masks = [[2.23,9.3],[3.89,8.51],[1.35,8.51],[0,9],[0,12]].map(([x,z])=>{
      eye.position.set(x!,2,z!)
      pass.draw(gl,new Scene(),eye,[])
      expect(eye.layers.mask).toBe(1)
      return pass.camera.layers.mask
    })
    expect(masks).toEqual(level==='low' ? [2,2,2,1,1] : [1,1,1,1,1])
  })

  it.each(['low', 'medium', 'high'])('retains dock and shore with %s mirror clipping', level => {
    const eye = new PerspectiveCamera(70, 16/9, .05, 420)
    const pass = new Reflection(graphics('?quality=' + level))
    const gl = { getRenderTarget: () => null, setRenderTarget: vi.fn(), render: vi.fn() } as unknown as WebGLRenderer
    eye.position.set(23.8, 2.13, 5.3)
    eye.rotation.set(-.13, .5125, 0, 'YXZ')
    pass.draw(gl, new Scene(), eye, [])
    if (level === 'high') expect(pass.camera.near).toBe(.05)
    else expect(pass.camera.near).toBeGreaterThan(20)
    expect(pass.camera.near).toBeLessThan(21)
    expect(eye.near).toBe(.05)
    expect(pass.needsPass(eye, false)).toBe(false)
    eye.position.set(0, 2.13, -18)
    pass.draw(gl, new Scene(), eye, [])
    expect(pass.camera.near).toBe(.05)
  })

  it('restores the previous target and visibility after a failed mirror pass', () => {
    const pass = new Reflection(graphics(''))
    const previous = new WebGLRenderTarget()
    const hidden = new Group(), water = new Mesh()
    hidden.visible = false
    const restore = vi.fn()
    const gl = { getRenderTarget: () => previous, setRenderTarget: restore, render() {
      expect(water.visible).toBe(false)
      throw Error('lost')
    } } as unknown as WebGLRenderer
    expect(() => pass.draw(gl, new Scene(), new PerspectiveCamera(), [hidden, water])).toThrow('lost')
    expect(restore).toHaveBeenLastCalledWith(previous)
    expect(hidden.visible).toBe(false)
    expect(water.visible).toBe(true)
    expect(pass.dirty).toBe(true)
  })

  it('batches the painted joints without moving the head or losing the bone texture cleanup', () => {
    const root = new Group()
    root.scale.setScalar(1.49)
    root.position.set(-29, .48, 14)
    const torso = joint(root, 0, .6, 0)
    const p = new Parts()
    p.oval('#895344', 0, 0, 0, .3, .2, .4)
    const count = p.finish(torso).geometry.getAttribute('position').count
    const head = joint(torso, 0, .3, .25)
    p.oval('#fcfcfa', 0, .04, 0, .1, .2, .1)
    const local = new Vector3().fromBufferAttribute(p.finish(head).geometry.getAttribute('position'), 0)
    const skin = batchAnimal(root)
    const dispose = vi.spyOn(skin.skeleton, 'dispose')
    for (const angle of [0, .3, 1.5]) {
      torso.rotation.x = angle
      head.rotation.y = -angle
      root.updateMatrixWorld(true)
      const actual = skin.localToWorld(skin.getVertexPosition(count, new Vector3()))
      expect(actual.distanceTo(head.localToWorld(local.clone()))).toBeLessThan(1e-5)
      expect(skin.boundingSphere!.containsPoint(root.worldToLocal(actual))).toBe(true)
    }
    disposeScene(root)
    expect(dispose).toHaveBeenCalledOnce()
  })

  it('primes only one unlocked skin and skips disabled culling', () => {
    const hidden = new Group().add(new SkinnedMesh())
    hidden.visible = false
    const first = new SkinnedMesh(), other = new SkinnedMesh()
    const group = new Group().add(hidden, first, other)
    expect(primeSkin(group)).toBe(first)
    expect(first.frustumCulled).toBe(false)
    expect(hidden.children[0]!.frustumCulled).toBe(true)
    expect(other.frustumCulled).toBe(true)
    group.remove(other)
    expect(primeSkin(group)).toBeUndefined()
  })

  it('prepares a single hidden specimen per species without starting a catch', () => {
    const models = Uint8Array.from(readFileSync('src/render/aquatics/sculpt.bin')).buffer
    const rig = hands(null, models)
    const specimen = rig.catchRig.prepare('fish17', '17.8')
    expect(specimen?.visible).toBe(false)
    expect(specimen?.geometry.index?.count).toBe(2244 * 3)
    expect(rig.catchRig.prepare('trout')?.visible).toBe(false)
    expect(rig.catchRig.prepare('trout')).toBeUndefined()
    expect(rig.catchRig.prepare('trout', '27.2')?.visible).toBe(false)
    expect(rig.catchRig.prepare('trout', '27.2')).toBeUndefined()
    expect(rig.catchRig.prepare('tilapia')?.visible).toBe(false)
    expect(rig.catchRig.fish).toBeUndefined()
    expect(rig.catchRig.active).toBe(false)
    disposeScene(rig.group)
  })

  it.each([true,false])('13.4 keeps both lanterns grounded and only swings the oil lamp, low=%s', low => {
    const { vintage, rustic } = lanternModels(low)
    for (const model of [vintage,rustic]) {
      const { solid, glass, glow, pivot } = model
      const hanging = model === rustic
      solid.computeBoundingBox()
      glass.computeBoundingBox()
      expect(solid.boundingBox!.min.y).toBeCloseTo(0,4)
      expect(solid.boundingBox!.max.y).toBeCloseTo(1.72,2)
      expect(glass.boundingBox!.containsPoint(glow)).toBe(true)
      const detail = solid.getAttribute('detail'), pos = solid.getAttribute('position')
      let light = 0, misplaced = 0, handle = -Infinity
      for (let i=0; i<detail.count; i++) {
        const kind = detail.getX(i), moving = detail.getY(i)
        if (moving && (!hanging || kind===1 || pos.getX(i)>-.25)) misplaced++
        if (moving) handle = Math.max(handle,pos.getY(i))
        if (kind===(hanging ? 4 : 3) && moving===Number(hanging)) light++
      }
      expect(light).toBeGreaterThan(0)
      if (hanging) expect(Math.abs(handle-pivot.y)).toBeLessThan(.015)
      const panes = glass.getAttribute('detail')
      for (let i=0; i<panes.count; i++)
        if (panes.getX(i)!==5 || panes.getY(i)!==Number(hanging)) misplaced++
      expect(misplaced).toBe(0)
      expect((solid.index!.count+glass.index!.count)/3).toBeLessThan(low ? 2300 : 3900)
      solid.dispose()
      glass.dispose()
    }
  })

  it('13.4 preserves manual overrides, smoothly fades a single shared light, and respects reduced motion', () => {
    const {fixtures} = new FarmSession(() => {})
    const {lanternLevels} = lighting(), wind = foliageUniforms()
    const {group,fill,update} = lanterns('medium',new Texture(),wind,lanternLevels)
    expect(group.getObjectByProperty('type','PointLight')).toBeUndefined()
    expect(fill.castShadow).toBe(false)
    expect(group.children.every(child => !child.castShadow)).toBe(true)
    const eye = new Vector3(1,2,-9.5)
    fixtures.automatic = 0
    fixtures.lights.set('dock-light','on')
    update(eye,fixtures,false,0)
    expect(lanternLevels.value.toArray()).toEqual([0,1,0,0])
    expect(fill.intensity).toBe(0)
    fixtures.automatic = 1
    fixtures.lights.set('porch-light','off')
    update(eye,fixtures,false,.05)
    expect(lanternLevels.value.x).toBe(0)
    expect(lanternLevels.value.z).toBeCloseTo(1-Math.exp(-.45))
    const intensity = fill.intensity
    wind.breeze.value.x = .2
    update(eye,fixtures,false,.05)
    expect(fill.intensity).toBeGreaterThan(intensity)
    update(eye,fixtures,true,.05)
    expect(fill.intensity).toBe(intensity)
    update(eye.set(-1,2,-18),fixtures,true,.05)
    expect(fill.position.x).toBe(-1.35)
    expect(fill.intensity).toBeGreaterThan(intensity)
    update(eye.set(-70,2,74),fixtures,true,.05)
    expect(fill.intensity).toBe(0)
    expect(group.children.filter(o=>o instanceof InstancedMesh && o.visible)).toHaveLength(0)
    disposeScene(group)
  })

  it('13.4 follows the sky in Creative with reduced motion and holds the fade on paused redraws', () => {
    const session = new FarmSession(() => {})
    session.status = 'ready'
    session.tryLayout()
    expect(session.creative).toBe(true)
    const {fixtures} = session, air = new Surroundings(true)
    fixtures.lights.set('porch-light','off')
    fixtures.lights.set('dock-light','on')
    const {lanternLevels} = lighting()
    const lamps = lanterns('low',new Texture(),foliageUniforms(),lanternLevels)
    const eye = new Vector3(1,2,-9.5), pose = homePose()
    const draw = () => lamps.update(eye,fixtures,true,air.time)
    function advance(minute:number, seconds:number) {
      const sky = resolve({minute,seed:808},minute)
      air.tick(pose,seconds,session.farm.unlocks,sky)
      fixtures.automatic = air.sky.value.lamps
      session.step(seconds,false,sky,pose)
      draw()
    }
    advance(600,.05)
    expect(lanternLevels.value.toArray()).toEqual([0,1,0,0])
    advance(1260,.05)
    const pending = lanternLevels.value.z
    expect(pending).toBeGreaterThan(0)
    expect(pending).toBeLessThan(fixtures.automatic)
    draw()
    expect(lanternLevels.value.z).toBe(pending)
    advance(1260,15)
    expect(lanternLevels.value.toArray()).toEqual([0,1,1,1])
    expect(lamps.fill.intensity).toBeGreaterThan(0)
    advance(600,15)
    expect(lanternLevels.value.toArray()).toEqual([0,1,0,0])
    expect(fixtures.clock).toBe(0)
    expect(session.time).toBe(0)
    disposeScene(lamps.group)
  })

  it.each([['low',844,390],['high',1366,768]] as const)(
    '13.4 shows a few ivy leaves in the default upper-left seat view on %s', (level,w,h) => {
      const ivy = windowIvy(level,new Texture(),foliageUniforms(),lighting())
      const leaves = ivy.getObjectByName('ivy leaves') as InstancedMesh
      const camera = new PerspectiveCamera(player.fov,w/h,.01,300)
      // Plant vertices and the seated eye are both relative to the cabin floor.
      camera.position.set(windowEye.x,windowEye.y,windowEye.z)
      camera.rotation.set(windowEye.pitch,windowEye.yaw,0,'YXZ')
      camera.updateMatrixWorld()
      const world = new Matrix4(), blade = new Vector3()
      let visible = 0
      for (let i=0;i<leaves.count;i++) {
        leaves.getMatrixAt(i,world)
        blade.set(0,-.21,0).applyMatrix4(world).project(camera)
        if (Math.max(Math.abs(blade.x),Math.abs(blade.y),Math.abs(blade.z))>1) continue
        expect(blade.x).toBeLessThan(-.4)
        expect(blade.y).toBeGreaterThan(.42)
        visible++
      }
      expect(visible).toBeGreaterThanOrEqual(3)
      expect(visible).toBeLessThanOrEqual(5)
      disposeScene(ivy)
    })

  it.each(['low','medium','high'] as const)('13.4 pins ivy to the exterior left jamb and clears the pane on %s', level => {
    const ivy = windowIvy(level,new Texture(),foliageUniforms(),lighting())
    const support = ivy.getObjectByName('ivy pot and vines') as Mesh
    const leaves = ivy.getObjectByName('ivy leaves') as InstancedMesh
    expect(ivy.children).toHaveLength(2)
    expect(leaves.castShadow || support.castShadow).toBe(false)
    expect(leaves.material).toMatchObject({transparent:false,depthWrite:true})
    expect(!Array.isArray(leaves.material) && leaves.material.alphaTest>0).toBe(true)
    const g = support.geometry, p = g.getAttribute('position'), flex = g.getAttribute('flex')
    g.computeBoundingBox()
    expect(g.boundingBox!.min.y).toBeCloseTo(.004,4)
    expect(g.boundingBox!.max.y).toBeCloseTo(picture.head,1)
    expect(g.boundingBox!.min.x).toBeCloseTo(picture.left-.207,2)
    expect(g.boundingBox!.max.z).toBeLessThan(picture.z-.1)
    let movingBase = 0
    const tips: Vector2[] = []
    for (let i=0; i<p.count; i++) {
      if (flex.getX(i) && (p.getY(i)<1.5 || p.getX(i)<picture.left+.2)) movingBase++
      if (flex.getX(i)===1 && flex.getX(i-1)!==1)
        tips.push(new Vector2(p.getX(i)-picture.left,picture.head-p.getY(i)))
    }
    expect(movingBase).toBe(0)
    expect(tips).toHaveLength(5) // one closed vertex ring per free end
    // Measure the envelope down to the five ends, including the gaps
    // between vines. Actual opaque leaf coverage is much smaller.
    let area = 0, previous = new Vector2(0,tips[0]!.y)
    for (const tip of tips) {
      area += (tip.x-previous.x)*(previous.y+tip.y)/2
      previous = tip
    }
    const fraction = area/((picture.right-picture.left)*(picture.head-picture.sill))
    expect(fraction).toBeGreaterThanOrEqual(.1)
    expect(fraction).toBeLessThanOrEqual(.15)
    expect(leaves.count).toBeGreaterThanOrEqual(45)
    // Each leaf is anchored to a stalk tip, even when the wind is moving it.
    const anchors=new Set<string>()
    for(let i=0;i<p.count;i++)
      anchors.add([p.getX(i),p.getY(i),p.getZ(i),flex.getX(i)].join(','))
    const sprout=leaves.geometry.getAttribute('sprout')
    const matrix=new Matrix4()
    for(let i=0;i<leaves.count;i++) {
      leaves.getMatrixAt(i,matrix)
      const [x,y,z]=new Vector3().setFromMatrixPosition(matrix).toArray()
      expect(anchors.has([x,y,z,sprout.getZ(i)].join(','))).toBe(true)
    }
    // The painted notch at (.5,.78) falls between the first two rows of
    // the folded plane. Its local offset should vanish at every resolution.
    const {widthSegments,heightSegments}=(leaves.geometry as PlaneGeometry).parameters
    const blade=leaves.geometry.getAttribute('position')
    const notch=new Vector3().fromBufferAttribute(blade,widthSegments/2)
    const below=new Vector3().fromBufferAttribute(blade,widthSegments/2+widthSegments+1)
    expect(notch.lerp(below,.22*heightSegments).length()).toBeLessThan(1e-6)
    leaves.computeBoundingBox()
    // Include clearance for the maximum gust and both surfaces of the pane.
    expect(leaves.boundingBox!.max.z+.05).toBeLessThan(picture.z-.006)
    expect(leaves.boundingBox!.max.x).toBeLessThan((picture.left+picture.right)/2)
    const triangles = (g.index!.count+leaves.count*leaves.geometry.index!.count)/3
    // Stay within the previous ivy budget, including all instanced leaves.
    expect(triangles).toBeLessThanOrEqual({low:3052,medium:6260,high:6620}[level])
    disposeScene(ivy)
  })

  it('retires each shared resource once with the owning scene', () => {
    const map = new Texture()
    const material = new MeshBasicMaterial({ map })
    const geo = new BoxGeometry()
    const mesh = new InstancedMesh(geo, material, 2)
    const spies = [geo, material, map, mesh].map(obj => vi.spyOn(obj, 'dispose'))
    disposeScene(new Group().add(mesh), new Group().add(new Mesh(geo, material)))
    for (const spy of spies) expect(spy).toHaveBeenCalledTimes(1)
  })
})

it('VA-04 fits every water strip to the terrain slope and faces the player above water', () => {
  const lake = lakeSurface()
  const p = lake.getAttribute('position'), s = lake.getAttribute('shore')
  for (let i=1;i<p.count;i++) {
    expect(p.getY(i)).toBe(0)
    expect(s.getX(i)).toBeCloseTo(-bank(p.getX(i),p.getZ(i))-land.level,4)
  }
  lake.computeVertexNormals()
  const n = lake.getAttribute('normal')
  for (let i=0;i<p.count;i++) expect(n.getY(i)).toBeCloseTo(1)
  lake.dispose()
})

it.each(['low','medium','high'] as const)('VA-04 %s waves follow the blended wind, settle and reuse their grid', level => {
  const air = new Surroundings(level==='low')
  const calm = resolve({minute:600,seed:808,windMps:1.4,direction:275,rain:true},600)
  const gust = { ...calm, windMps:20 }
  const waves = lakeWaves(level)
  air.sky.advance(calm,0)
  waves.update(air.sky,1,false)
  expect(waves.geometry).toBeUndefined()
  expect(waves.height(0,-23)).toBe(0)
  air.sky.advance(gust,7)
  waves.update(air.sky,8,false)
  expect(waves.strength).toBeGreaterThan(0)
  expect(waves.strength).toBeLessThan(.5)
  const coarse = waves.geometry!
  air.sky.advance(gust,7)
  waves.update(air.sky,15,false)
  const grid = waves.geometry!
  expect(grid).not.toBe(coarse)
  expect(grid.index!.count/3).toBeLessThan({low:10000,medium:25000,high:48000}[level])
  expect(coarse.index!.count).toBeLessThan(.32*grid.index!.count)
  expect(waves.subdivision.y).toBe(0)
  expect(waves.direction.x).toBeCloseTo(Math.cos(5*Math.PI/180))
  expect(waves.strength).toBe(1)
  let high = 0, low = 0
  for(let i=0;i<160;i++) {
    waves.update(air.sky,15+i/20,false)
    const y = waves.height(.32,-21.6)
    high = Math.max(high,y)
    low = Math.min(low,y)
    expect(Math.abs(y)).toBeLessThan(.2)
    expect(waves.height(0,-12)).toBe(0)
  }
  expect(high-low).toBeGreaterThan(.105)
  // Inside a triangle the contact surface follows the interpolated
  // vertices, even where the sine curve is steeper than the Low grid.
  const pts = grid.getAttribute('position'), ids = grid.index!
  const j = 3*Math.floor(ids.count/6)
  const a = new Vector3().fromBufferAttribute(pts,ids.getX(j))
  const b = new Vector3().fromBufferAttribute(pts,ids.getX(j+1))
  const c = new Vector3().fromBufferAttribute(pts,ids.getX(j+2))
  const centre = a.clone().add(b).add(c).divideScalar(3)
  const lift = (p:Vector3)=>waves.height(p.x,p.z)
  expect(lift(centre)).toBeCloseTo((lift(a)+lift(b)+lift(c))/3,5)
  waves.update(air.sky,24,true)
  expect(waves.geometry).toBeUndefined()
  expect(waves.height(.32,-21.6)).toBe(0)
  waves.update(air.sky,25,false)
  expect(waves.geometry).toBe(grid)
  air.sky.advance({...gust,windMps:8},14)
  waves.update(air.sky,39,false)
  expect(waves.geometry).toBe(coarse)
  air.sky.advance(calm,14)
  waves.update(air.sky,53,false)
  expect(waves.strength).toBe(0)
  expect(waves.geometry).toBeUndefined()
  const dispose = vi.spyOn(grid,'dispose'), retire = vi.spyOn(coarse,'dispose')
  waves.dispose()
  expect(dispose).toHaveBeenCalledOnce()
  expect(retire).toHaveBeenCalledOnce()
})

it('VA-04 keeps the fan in light or cancelling wind and changes detail without a height jump', () => {
  const { sky } = new Surroundings(true)
  const waves = lakeWaves('low')
  sky.advance(resolve({minute:600,seed:808,windMps:5.1,direction:275},600),0)
  waves.update(sky,10,false)
  expect(waves.geometry).toBeUndefined()
  // Hold wave phases fixed while crossing the coarse/fine boundary both ways.
  const sample = (speed:number) => {
    sky.value.windMps=speed
    waves.update(sky,10,false)
    return waves.height(-1.9,land.lakeZ+1.43)
  }
  let y=sample(10.7), jump=0, changes=0
  for (let i=-200;i<=200;i++) {
    const mesh=waves.geometry
    const next=sample(11.1-Math.abs(i)*.002)
    if (mesh!==waves.geometry) changes++
    jump=Math.max(jump,Math.abs(next-y))
    y=next
  }
  expect(changes).toBe(2)
  expect(jump).toBeLessThan(.0003)
  sky.value.windX=sky.value.windZ=0
  expect(sample(20)).toBe(0)
  expect(waves.geometry).toBeUndefined()
  waves.dispose()
})

it.each(['low','medium','high'] as const)('VA-04 %s rain and float follow the moving grid split', level => {
  const { sky } = new Surroundings(level==='low')
  const waves = lakeWaves(level)
  sky.advance(resolve({minute:600,seed:808,windMps:12,direction:275},600),0)
  waves.update(sky,10,false)
  const {x:step,y:collapse}=waves.subdivision
  expect(collapse).toBeGreaterThan(0)
  expect(collapse).toBeLessThan(1)
  const split=step*(1+collapse)
  const lift=(x:number,z:number)=>waves.trains.reduce((h,w)=>h+w.w*Math.sin(w.x*x+w.y*z+w.z),0)
  const gradient=new Vector2()
  // A wide cell and its narrow neighbour on opposite sides of the centre.
  for (const [x,z,width] of [[0,-split,split],[split,-2*step,2*step-split]] as const) {
    const a=lift(x,z), b=lift(x+width,z), c=lift(x,z+width)
    const y=waves.height(x+.25*width,land.lakeZ+z+.25*width,gradient)
    expect(y).toBeCloseTo(.5*a+.25*b+.25*c,6)
    expect(gradient.x).toBeCloseTo((b-a)/width,6)
    expect(gradient.y).toBeCloseTo((c-a)/width,6)
  }
  waves.dispose()
})

it('VA-04 lifts rain rings with the wave and lets them disperse earlier in a gale', () => {
  const air = new Surroundings(true)
  air.sky.advance(resolve({minute:600,seed:808,rain:true,windMps:20,direction:275},600),0)
  air.rain = 1
  const waves = lakeWaves('low')
  const rain = lakeRain(air,waves), p = {x:.32,z:-21.6}
  rain.impact(p.x,p.z,0,1)
  for (const time of [.04,.31,.58]) {
    air.time=time
    waves.update(air.sky,time,false)
    rain.update(p,false)
    expect(rain.mesh.count).toBe(1)
    expect(rain.mesh.instanceMatrix.array[13]).toBeCloseTo(waves.height(p.x,p.z),6)
    expect(rain.mesh.material.uniforms.breeze!.value.length()).toBeCloseTo(1)
  }
  air.time=.82
  rain.update(p,false)
  expect(rain.mesh.count).toBe(0)
  waves.dispose()
  disposeScene(new Group().add(rain.mesh))
})

it('VA-04 spreads and fades overlapping rain rings in place, even as the observer moves', () => {
  const air = new Surroundings(true)
  air.rain = 1
  const rain = lakeRain(air)
  const p = {x:0,z:-18}
  const mesh = rain.mesh, wave = new Matrix4()
  const storage = mesh.instanceMatrix
  rain.impact(.7,-21,0,1)
  let diameter = 0, opacity = 1
  for (const time of [.05,.35,.7,1]) {
    air.time = time
    p.x += .09
    rain.update(p,false)
    expect(mesh.count).toBe(1)
    mesh.getMatrixAt(0,wave)
    const m = wave.elements
    expect(m[12]).toBeCloseTo(.7)
    expect(m[14]).toBe(-21)
    expect(m[0]).toBeGreaterThan(diameter)
    expect(m[5]).toBeLessThan(opacity)
    diameter = m[0]
    opacity = m[5]
  }
  expect(diameter).toBeGreaterThan(.6)
  expect(opacity).toBeLessThan(.03)
  rain.impact(.68,-21,.02,.5)
  rain.update(p,false)
  expect(mesh.count).toBe(2)
  air.time += .2
  rain.update(p,false)
  expect(mesh.count).toBe(1)
  air.time += 1
  rain.update(p,false)
  expect(mesh.visible).toBe(false)
  for (let i=0;i<air.budget.rain*2;i++) rain.impact(.4,-21,.05,.5)
  rain.update(p,false)
  expect(mesh.count).toBe(air.budget.rain)
  expect(mesh.instanceMatrix).toBe(storage)
  rain.update(p,true)
  rain.update(p,false)
  expect(mesh.count).toBe(0)
  rain.impact(.5,-22,0,.6)
  air.rain=0
  rain.update(p,false)
  expect(mesh.visible).toBe(false)
  disposeScene(new Group().add(mesh))
})

it('VA-04 pan reuses only a complete lake and invalidates on motion, optics, light or return', () => {
  const eye = new PerspectiveCamera(70, 844/390, .04, 420)
  eye.position.set(1.35,2.13,8.51)
  eye.rotation.set(-.085,0,0,'YXZ')
  const mirror = new Reflection(graphics('?quality=low'))
  const scene = new Scene()
  const gl = {getRenderTarget:()=>null, setRenderTarget:vi.fn(), render:()=>mirror.camera.updateMatrixWorld()} as unknown as WebGLRenderer
  const draw = () => {
    expect(mirror.needsPass(eye,false)).toBe(true)
    mirror.draw(gl,scene,eye,[])
  }
  draw()
  const stored = mirror.worldToMirror.clone()
  for (let i=1;i<=6;i++) {
    eye.rotation.y = i*.009
    eye.rotation.x -= .002
    expect(mirror.needsPass(eye,false)).toBe(false)
    expect(mirror.worldToMirror).toEqual(stored)
  }
  expect(mirror.needsPass(eye,true)).toBe(true)
  eye.rotation.y = .09
  draw()
  eye.position.z -= .001
  draw()
  mirror.dirty = true
  draw()
  eye.rotation.y = Math.PI
  expect(mirror.needsPass(eye,false)).toBe(false)
  eye.rotation.y = .09
  draw()
  eye.aspect = .5
  eye.updateProjectionMatrix()
  draw()
  eye.rotation.y += .001 // a narrow view cuts both banks
  draw()
  mirror.target.dispose()
})

it('VA-04 projects into the last completed mirror, then refreshes when the lake returns', () => {
  const eye = new PerspectiveCamera(70, 16/9, .04, 420)
  const mirror = new Reflection(graphics(''))
  const scene = new Scene()
  const hand = new Group(), lake = new Mesh(new BoxGeometry(),new MeshBasicMaterial())
  const gl = { getRenderTarget: () => null, setRenderTarget: vi.fn(),
    render() {
      expect(hand.visible || lake.visible).toBe(false)
      mirror.camera.updateMatrixWorld()
    },
  } as unknown as WebGLRenderer
  eye.position.set(0,2.13,0)
  eye.rotation.set(-.1,0,0,'YXZ')
  for (const aspect of [16/9,844/390,.5]) {
    eye.aspect = aspect
    eye.fov += 5
    eye.updateProjectionMatrix()
    expect(mirror.needsPass(eye,true)).toBe(true)
    mirror.draw(gl,scene,eye,[hand,lake])
    const centre = new Vector3(-3,0,-25)
    const main = centre.clone().project(eye)
    const reflected = centre.applyMatrix4(mirror.worldToMirror)
    expect(reflected.x).toBeCloseTo(main.x)
    expect(reflected.y).toBeCloseTo(-main.y)
    expect(hand.visible && lake.visible).toBe(true)
    eye.rotation.y = Math.PI
    expect(mirror.needsPass(eye,true)).toBe(false)
    eye.rotation.y = 0
    expect(mirror.needsPass(eye,true)).toBe(true)
  }
  mirror.target.dispose()
  lake.geometry.dispose()
  lake.material.dispose()
})

it('VA-05 keeps 60 plots rooted across moisture changes and sprays only eligible glass beds', () => {
  const map = new CanvasTexture()
  const view = garden({ pine: map, soil: map, wood: map }, 10)
  const s = new FarmSession(() => {})
  s.status = 'ready'
  s.farm = expanded()
  const eye = { x:17.1, z:-4.1 }
  for (const [i,p] of Object.values(s.farm.plots).entries()) {
    const cropId = varieties[i%varieties.length]!
    Object.assign(p,{tilled:true,cropId,growthMinutes:crops[cropId].minutes,moisture:10})
  }
  s.farm.plots['glass-1']!.moisture = 100
  expect(view.sync(s.farm,eye,s)).toBe(true)
  const batches = view.group.children.filter((m): m is InstancedMesh => m instanceof InstancedMesh)
  const soil = batches.find(m => m.geometry.attributes.planting)!
  const plants = batches.filter(m => m.geometry.attributes.compliance)
  expect(soil.count).toBe(60)
  expect(plants.reduce((n,m)=>n+m.count,0)).toBe(
    Object.values(s.farm.plots).reduce((n,p)=>n+crops[p.cropId!].rows**2,0))
  const matrices = plants.map(m=>m.instanceMatrix.version)
  const colors = soil.instanceColor!.array.slice()
  s.irrigate()
  expect(view.sync(s.farm,eye,s)).toBe(false)
  expect(plants.map(m=>m.instanceMatrix.version)).toEqual(matrices)
  expect(soil.instanceColor!.array.slice(0,49*3)).toEqual(colors.slice(0,49*3))
  expect(soil.instanceColor!.array[49*3]).toBeLessThan(colors[49*3]!)
  const rig = hands()
  const before = JSON.stringify(s.farm)
  s.time = .62
  view.animate(s,rig)
  const spray = batches.find(m=>m.visible && !m.instanceColor && m.count>0)!
  const nozzles = bodies.filter(b=>b.id.startsWith('glass-') && b.kind==='plot' && b.id!=='glass-1')
  const matrix = new Matrix4()
  expect(spray.count).toBeGreaterThanOrEqual(11)
  for (let i=0;i<spray.count;i++) {
    spray.getMatrixAt(i,matrix)
    const at = new Vector3().setFromMatrixPosition(matrix)
    expect(nozzles.some(b=>Math.abs(at.x-b.x)<.65 && Math.abs(at.z-b.z)<.65)).toBe(true)
    expect(at.y).toBeLessThanOrEqual(2.291)
  }
  s.time = 2
  view.animate(s,rig)
  expect(spray.visible).toBe(false)
  expect(JSON.stringify(s.farm)).toBe(before)
  disposeScene(view.group,rig.group)
})

it.each(['low','medium','high'])('VA-05 %s keeps the same 60-bed layout across growth, LOD and reload', quality => {
  const map = new CanvasTexture()
  const farm = expanded()
  const { crops: range } = graphics('?quality=' + quality)
  const near = { x: 17, z: -4 }
  const far = { x: -30, z: -30 }
  const make = () => garden({ pine: map, soil: map, wood: map }, range)
  const view = make()
  const matrix = new Matrix4()
  function roots(scene: ReturnType<typeof make>, eye: typeof near) {
    scene.sync({ ...farm, plots: { ...farm.plots } }, eye)
    const rows: number[][] = []
    for (const m of scene.group.children) {
      if (!(m instanceof InstancedMesh && m.visible && m.geometry.attributes.compliance)) continue
      for (let i = 0; i < m.count; i++) {
        m.getMatrixAt(i, matrix)
        rows.push([...matrix.elements.slice(12,15), ...m.instanceColor!.array.slice(i*3,i*3+3)])
      }
    }
    return rows.sort(([x],[y]) => x! - y!)
  }
  const plots = Object.values(farm.plots)
  plots.forEach((p, i) => Object.assign(p, {
    tilled: true, cropId: varieties[i % varieties.length], growthMinutes: 0,
  }))
  const seeded = roots(view, near)
  expect(seeded.length).toBe(plots.reduce((n,p) => n + crops[p.cropId!].rows ** 2, 0))
  for (const ratio of [.3,.65,1]) {
    for (const p of plots) p.growthMinutes = ratio * crops[p.cropId!].minutes
    expect(roots(view, near)).toEqual(seeded)
  }
  expect(roots(view, far)).toEqual(seeded)
  const fresh = make()
  expect(roots(fresh, near)).toEqual(seeded)
  disposeScene(view.group, fresh.group)
})

describe('VA-07 ENV-06 lighting', () => {
  it('Cabin 14 keeps plants, ceramics, prints and upholstery separate in two existing batches',()=>{
    const model=furniture()
    const interior=model.group.getObjectByName('cabin interior')!
    const batches=interior.children.filter((m):m is Mesh=>m instanceof Mesh && m.geometry.hasAttribute('cabinDye'))
    expect(batches).toHaveLength(2)
    const sample=(test:(x:number,y:number,z:number)=>boolean)=>{
      const tags=new Set<number>()
      for(const {geometry} of batches) {
        const pos=geometry.getAttribute('position'), mask=geometry.getAttribute('cabinDye')
        expect(geometry.groups).toHaveLength(0)
        expect(mask.count).toBe(pos.count)
        expect(mask.array).toBeInstanceOf(Uint8Array)
        for(let i=0;i<pos.count;i++) {
          if (test(pos.getX(i),pos.getY(i),pos.getZ(i))) tags.add(mask.getX(i))
        }
      }
      return [...tags]
    }
    // Green tiles, apples and book covers keep their own colours.
    expect(sample((x,y)=>x< -4.83 && y>.95 && y<1.67)).toEqual([0])
    expect(sample((x,y,z)=>Math.abs(x+1.73)<.2 && y>.985 && Math.abs(z-6.523)<.18)).toEqual([0])
    expect(sample((x,y,z)=>x< -3.7 && z<2.7 && y<2.1)).toEqual([0])
    expect(sample((x,y,z)=>x< -3.96 && z>6.95 && y>2.6)).toEqual([dyeId.leaf])
    expect(sample((x,y,z)=>Math.abs(x+4.556)<.15 && Math.abs(z-3.389)<.14 && y>.96 && y<1.185)).toEqual([dyeId.glaze])
    expect(sample((x,y,z)=>x>1.9 && z>9.75 && y>1.5)).toEqual([dyeId.print])
    expect(sample((x,y,z)=>x>2 && y>.35 && Math.abs(z-6.055)<.4)).toEqual([dyeId.sofa])
    disposeScene(model.group)
  })

  it('Cabin 14 snaps the latch, glass, sun and dust together on reduced-motion redraws',()=>{
    const {fixtures:f}=new FarmSession(()=>{})
    const model=furniture(), light=lighting(), air=new Surroundings(true)
    const room=model.group.getObjectByName('cabin interior')!
    const dust=room.children.find(m=>m.type==='Points')!
    for(const open of [true,false]) {
      f.curtains=f.glassOpen=open
      f.room(.1,windowEye)
      model.update(f)
      light.update(air,true,f)
      expect(light.cabinLight.value.x).toBeCloseTo(f.slide)
      expect(f.slide).toBeGreaterThan(0)
      expect(f.slide).toBeLessThan(1)
      model.update(f,undefined,true)
      light.update(air,true,f)
      expect(f.pictureLatch.x).toBeCloseTo(-2.26+1.26*Number(open))
      expect(light.cabinLight.value.x).toBe(Number(open))
      expect(light.cabinLight.value.y).toBe(Number(!open))
      expect(dust.visible).toBe(!open)
    }
    disposeScene(model.group)
  })

  const sample = (minute: number, rain = false) =>
    resolve({ seed:808, minute, rise:330, set:1095, rain, fog: minute === 345 }, minute)

  it('tracks the solar arc, keeps the fishing lane clear and blends from the displayed sky', () => {
    const air = new Surroundings(false)
    const { fixtures } = new FarmSession(() => {})
    const light = lighting()
    const { sun, dome, fog, uniforms } = light
    const pose = homePose(), unlocks = createFarm().unlocks
    const display = () => {
      light.update(air,false,fixtures)
      expect(uniforms.sun.value.distanceTo(sun.position.clone().normalize())).toBeLessThan(1e-6)
      expect(uniforms.horizon.value.toArray()).toEqual(fog.color.clone().convertLinearToSRGB().toArray())
      return [...uniforms.sun.value.toArray(), ...uniforms.horizon.value.toArray(),
        ...dome.color.toArray(), sun.intensity, dome.intensity, fog.density]
    }
    air.sky.advance(sample(345),0)
    let previous = display()
    expect(sun.position.x).toBeGreaterThan(0)
    const mist = fog.density
    expect(Math.exp(-((mist*20)**2))).toBeGreaterThan(.8)
    for (const target of [sample(720), sample(1085), sample(1260,true), sample(720)]) {
      air.sky.advance(target,0)
      expect(display()).toEqual(previous)
      let peak = 0
      for(let i=0;i<14*60;i++) {
        air.tick(pose,1/60,unlocks,target)
        const values = display()
        for(const [j,v] of values.entries()) peak = Math.max(peak,Math.abs(v-previous[j]!))
        previous = values
      }
      expect(peak).toBeLessThan(.025)
      if (target.localMinute === 720) {
        expect(fog.density).toBeLessThan(mist)
        expect(uniforms.sun.value.y).toBeGreaterThan(.8)
      } else if (target.rain) {
        expect(uniforms.skyState.value.toArray()).toEqual([0,.89,0,1])
        expect(dome.intensity).toBeGreaterThan(0)
      } else {
        expect(sun.position.x).toBeLessThan(0)
        expect(sun.color.r).toBeGreaterThan(sun.color.b)
      }
    }
  })

  it.each([330,1095])('fades one disc at a time around local minute %i, including cloud cover', event => {
    const air = new Surroundings(false)
    const { fixtures } = new FarmSession(() => {})
    const { update, uniforms } = lighting()
    const discs = uniforms.celestial.value
    const axis = uniforms.sun.value
    const morning = event === 330
    air.sky.advance(sample(event-64),0)
    const work = update(air,false,fixtures)
    expect(discs.toArray()).toEqual(morning ? [0,1] : [1,0])
    const previous = axis.clone(), last = discs.clone()
    let overlap = 0, maxTurn = 0, maxBlend = 0
    for (let minute=event-63; minute<=event+64; minute++) {
      const next = sample(minute)
      // Use the actual 14 s presentation blend and 60 Hz step at each change.
      for (let i=0; i<840; i++) {
        air.sky.advance(next,1/60)
        update(air,false,fixtures)
        maxTurn = Math.max(maxTurn,axis.distanceTo(previous))
        maxBlend = Math.max(maxBlend,discs.distanceTo(last))
        overlap = Math.max(overlap,Math.min(discs.x,discs.y))
        previous.copy(axis)
        last.copy(discs)
      }
    }
    expect(maxTurn).toBeLessThan(.001)
    expect(maxBlend).toBeLessThan(.004)
    expect(overlap).toBe(0)
    expect(discs.toArray()).toEqual(morning ? [1,0] : [0,1])
    air.sky.advance(sample(event+64,true),14)
    expect(update(air,false,fixtures)).toBe(work)
    expect(discs.toArray()).toEqual([0,0])
  })

  it.each([true,false])('closes and retires both distant forest belts together (low %s)', low => {
    const texture = new CanvasTexture()
    const world = createShore(texture,lighting().highland,low)
    const [mountains,trees] = world.children as [Mesh,InstancedMesh]
    expect(world.children).toHaveLength(2)
    const p = mountains.geometry.getAttribute('position')
    const stride = p.count/3
    expect(trees.count).toBe(stride-2)
    for (let i=0; i<p.count; i+=stride) {
      const start = new Vector3().fromBufferAttribute(p,i+1)
      expect(start.toArray()).toEqual(new Vector3().fromBufferAttribute(p,i+stride-1).toArray())
    }
    const listeners = [texture,trees,trees.geometry,mountains.geometry].map(resource => vi.spyOn(resource,'dispose'))
    disposeScene(world)
    for (const listener of listeners) expect(listener).toHaveBeenCalledTimes(1)
  })

  it.each([true,false])('separates caster, reflection and lamp invalidation (low %s)', low => {
    const { fixtures } = new FarmSession(() => {})
    const air = new Surroundings(low)
    const light = lighting()
    const update = () => light.update(air,low,fixtures)
    air.sky.advance(sample(720),0)
    fixtures.automatic = 0
    expect(update()).toEqual({shadows:true,mirror:true})
    let count = 0
    for (let i=0;i<600;i++) {
      air.time += 1/60
      air.sky.driftX += .01
      air.wetness = i/600
      if (update().shadows) count++
    }
    expect(count).toBe(0)
    for (const lamp of bodies.filter(b=>b.kind==='lamp')) {
      fixtures.setLight(lamp,'on',1)
      expect(update()).toEqual({shadows:false,mirror:true})
      expect(update().mirror).toBe(false)
      fixtures.setLight(lamp,'off',2)
      expect(update()).toEqual({shadows:false,mirror:true})
    }
    air.sky.advance(sample(1260,true),14)
    fixtures.automatic = air.sky.value.lamps
    expect(update().shadows).toBe(true)
    expect(fixtures.light).toBe('off')
    expect(fixtures.brightness('porch-light')).toBe(0)
    fixtures.setLight(fixtures.switch,'auto',3)
    expect(update()).toEqual({shadows:false,mirror:true})
    expect(fixtures.brightness('porch-light')).toBe(1)
    for (const panel of [fixtures.door,fixtures.window,...fixtures.store]) {
      for (const progress of [.01,.99,1,.99,.01,0]) {
        panel.progress = progress
        expect(update().shadows).toBe(true)
        expect(update().shadows).toBe(false)
      }
    }
  })
})

describe('VA-08 weather batches', () => {
  it('creates only the geometry required by a dry moving door', () => {
    const map = new CanvasTexture()
    const batch = new Batch({pine:map,soil:map,wood:map})
    for (const x of [-1,1]) batch.board('#dbab80',x,1,0,.5,.15,.2)
    const before = new BoxGeometry()
    const door = batch.finish()
    const after = new BoxGeometry()
    // Three assigns sequential BufferGeometry IDs during synchronous construction.
    expect(after.id-before.id-1).toBe(1)
    const board = door.getObjectByName('plank') as InstancedMesh
    expect(board.count).toBe(2)
    const exposure = board.geometry.getAttribute('exposure')
    expect(exposure.array.byteLength).toBe(1)
    expect(exposure).toMatchObject({meshPerAttribute:2,normalized:true})
    expect(exposure.getX(0)).toBe(0)
    disposeScene(door)
    before.dispose()
    after.dispose()
    map.dispose()
  })

  it('keeps the per-piece roof mask and the uniform outdoor mask distinct', () => {
    const map = new CanvasTexture()
    const air = new Surroundings(true)
    const contact = {shelter:air.shelter,map,feet:{value:new Vector4()}}
    const damp = {value:1}
    const make = () => {
      const batch = new Batch({pine:map,soil:map,wood:map})
      for (const z of [-2.1,-2.6,6]) {
        batch.board('#dbab80',0,0,z,.5,.15,.2)
        batch.put('rock','#666666',0,0,z,.5,.15,.2)
        batch.put('soil','#754231',0,0,z,.5,.15,.2)
      }
      return batch
    }
    const world = make().finish(damp,contact)
    const outside = make().finish(damp)
    for (const name of ['plank','rock','soil']) {
      const mixed = (world.getObjectByName(name) as InstancedMesh).geometry.getAttribute('exposure')
      const wet = (outside.getObjectByName(name) as InstancedMesh).geometry.getAttribute('exposure')
      expect(Array.from(mixed.array)).toEqual([0,255,0])
      expect(wet).toMatchObject({meshPerAttribute:3,normalized:true})
      expect(wet.getX(0)).toBe(1)
    }
    disposeScene(world,outside)
    map.dispose()
  })
})

describe('13.6 exterior timber', () => {
  const buildings = () => vi.importActual<typeof import('../../src/render/structures')>('../../src/render/structures')

  it('WOOD-01 shares one atlas across all labels, with readable orientation on both road faces', async () => {
    const { structures, extensions } = await buildings()
    const wood = new CanvasTexture(), signs = new MeshStandardMaterial()
    const maps = {wood, pine:wood, soil:wood, signs}
    const batch = new Batch(maps)
    structures(batch)
    const world = batch.finish()
    const { parts, entry, barns, valve } = extensions(maps)
    const cells = new Set<number>()
    let triangles = 0
    for (const group of [world,entry,...barns]) {
      const boards = group.children.filter(child => child.name === 'signs')
      expect(boards).toHaveLength(1)
      const mesh = boards[0] as Mesh
      expect(mesh.material).toBe(signs)
      const uv = mesh.geometry.getAttribute('uv')
      const pos = mesh.geometry.getAttribute('position')
      triangles += (mesh.geometry.index?.count ?? pos.count)/3
      const normal = mesh.geometry.getAttribute('normal')
      for (let i=0; i<pos.count; i++) {
        const u = uv.getX(i), v = uv.getY(i)
        expect(u>0 && u<1 && v>0 && v<1).toBe(true)
        const cell = Math.floor(u*2)+2*Math.floor((1-v)*8)
        cells.add(cell)
        if (cell===15 || i%3 !== 0) continue
        // Across a readable triangle, U increases with world X on the +Z
        // side, and decreases on -Z. Only the three road signs have two faces.
        const nz = normal.getZ(i)
        expect(Math.abs(nz)).toBeCloseTo(1)
        if (nz>0) expect(cell).toBeLessThan(3)
        expect((uv.getX(i+1)-u)*(pos.getX(i+1)-pos.getX(i))*nz).toBeGreaterThan(0)
      }
    }
    expect(cells.size).toBe(16)
    expect(triangles).toBeLessThanOrEqual(2500)
    disposeScene(world,entry,valve,...barns,...parts)
  })

  it('WOOD-03/04 keeps the room untreated and both finishes in one plank draw', async () => {
    const { structures } = await buildings()
    const map = new CanvasTexture(), signs = new MeshStandardMaterial()
    const batch = new Batch({wood:map,pine:map,soil:map,signs})
    structures(batch)
    const world = batch.finish()
    const stock = world.children.filter(node => node.name === 'plank')
    expect(stock).toHaveLength(1)
    const planks = stock[0] as InstancedMesh
    const finish = planks.geometry.getAttribute('finishWood')
    expect(finish.array.byteLength).toBe(3*planks.count)
    const seen = new Set<string>()
    const matrix = new Matrix4()
    for (let i=0; i<planks.count; i++) {
      planks.getMatrixAt(i,matrix)
      const x = matrix.elements[12], y = matrix.elements[13], z = matrix.elements[14]
      const grade = finish.getX(i)
      if (Math.abs(x)<4 && z===2 && Math.abs(y-1.8)<.001 && grade===2) {
        expect(finish.getZ(i)).toBe(-1)
        seen.add('outer wall')
      }
      if (z>3 && z<9 && Math.abs(x)<4 && y<.1) {
        expect(grade).toBe(0)
        seen.add('floor')
      }
      if (Math.abs(z+1.45)<.001 && Math.abs(y-.808)<.001 && grade===1) seen.add('porch')
      if (x>20 && Math.abs(z-4.5)<.001 && grade===2) seen.add('yard')
      if (grade===3 && (Math.abs(z+1.45)<.001 || Math.abs(z-4.5)<.001)) {
        // Taper follows the local X axis, including the short porch caps.
        expect(matrix.elements[1]).toBeGreaterThan(0)
        expect(y+matrix.elements[1]/2).toBeCloseTo(z<0 ? .98 : 1.11)
        seen.add(z<0 ? 'porch cap' : 'yard cap')
      }
    }
    expect(seen).toEqual(new Set(['outer wall','floor','porch','yard','porch cap','yard cap']))
    disposeScene(world)
  })
})

describe('13.6 WOOD-02 dock', () => {
  it.each(['low','high'] as const)('seats the vintage head on the sixth cap without moving the bulb on %s', level => {
    const {fixtures} = new FarmSession(() => {})
    fixtures.lights.set('dock-light','on')
    const {group,fill,update} = lanterns(level,new Texture(),foliageUniforms(),lighting().lanternLevels)
    update(new Vector3(-1.35,2,-18.55),fixtures,true,0)
    const hardware = group.getObjectByName('lantern hardware') as InstancedMesh
    const circuit = hardware.geometry.getAttribute('circuit')
    expect(hardware.count).toBe(2)
    expect([circuit.getX(0),circuit.getX(1)]).toEqual([0,1])
    const mount = new Matrix4()
    hardware.getMatrixAt(1,mount)
    const pos = hardware.geometry.getAttribute('position')
    const detail = hardware.geometry.getAttribute('detail')
    let headBottom = Infinity, headTop = -Infinity, porchBottom = Infinity
    for (let i=0; i<pos.count; i++) {
      const y = pos.getY(i)
      if (detail.getZ(i)<0) {
        porchBottom = Math.min(porchBottom,y)
      } else {
        const height = mount.elements[13]+mount.elements[5]*y
        headBottom = Math.min(headBottom,height)
        headTop = Math.max(headTop,height)
      }
    }
    // The skirt overlaps the chamfer, with no old shoe or shaft underneath.
    expect(porchBottom).toBeCloseTo(0,4)
    expect(headBottom).toBeGreaterThan(.977)
    expect(headBottom).toBeLessThanOrEqual(1.013)
    expect(headTop).toBeCloseTo(1.56,2)
    expect(fill.position.x).toBe(-1.35)
    expect(fill.position.z).toBe(-18.55)
    expect(fill.position.y).toBeCloseTo(.019+1.314*(1.56-.019)/1.72,5)
    disposeScene(group)
  })

  it('keeps the walking surface and fits the same cap and ironwork at all six anchors', () => {
    const map = new CanvasTexture()
    const batch = new Batch({pine:map,soil:map,wood:map})
    deck(batch)
    const scene = batch.finish()
    const stock = scene.getObjectByName('plank') as InstancedMesh
    const matrix = new Matrix4(), e = matrix.elements
    let boards = 0
    const posts = new Set<string>(), caps = new Set<string>()
    const anchor = (x:number, z:number) => x.toFixed(2)+','+z.toFixed(2)
    for (let i=0; i<stock.count; i++) {
      stock.getMatrixAt(i, matrix)
      const top = e[13] + (Math.abs(e[1])+Math.abs(e[5])+Math.abs(e[9]))/2
      if (e[12] === 0) {
        expect(top).toBeCloseTo(.019)
        expect(e[14]).toBeCloseTo(-18.83 + boards*.34)
        boards++
      } else if (Math.abs(e[12]) > 1.3 && top > 0) {
        if (stock.geometry.getAttribute('finishWood').getX(i) === 3) {
          expect(top).toBeCloseTo(1.013)
          expect(2*e[13] - top).toBeCloseTo(.977)
          caps.add(anchor(e[12],e[14]))
        } else {
          expect(2*e[13] - top).toBeCloseTo(-1)
          expect(top).toBeCloseTo(.977)
          posts.add(anchor(e[12],e[14]))
        }
      }
    }
    expect(boards).toBe(25)
    const rivets = scene.getObjectByName('pot') as InstancedMesh
    expect(rivets.count).toBe(12)
    for (const x of [-1.35,1.35]) for (const z of [-18.55,-15.45,-12.35]) {
      expect(posts.has(anchor(x,z))).toBe(true)
      expect(caps.has(anchor(x,z))).toBe(true)
      let heads = 0
      for (let i=0; i<rivets.count; i++) {
        rivets.getMatrixAt(i, matrix)
        if (Math.hypot(e[12]-x,e[14]-z) < .2) {
          expect(e[13]).toBeCloseTo(.886)
          heads++
        }
      }
      expect(heads).toBe(2)
    }
    disposeScene(scene)
  })

  it.each([true,false])('keeps four sags and six hitches in one indexed mesh, low=%s', low => {
    const rope = dockHemp(low)
    expect(rope.groups).toHaveLength(0)
    expect(rope.index!.count/3).toBeLessThanOrEqual(low ? 2400 : 4600)
    for (const name of ['position','normal','uv']) {
      expect(rope.getAttribute(name).array.every(Number.isFinite)).toBe(true)
    }
    const p = rope.getAttribute('position')
    const hasPoint = (x:number, y:number, z:number, tolerance=.05) => {
      for (let i=0; i<p.count; i++)
        if (Math.hypot(p.getX(i)-x,p.getY(i)-y,p.getZ(i)-z)<tolerance) return true
      return false
    }
    for (const side of [-1,1]) {
      for (const z of [-17,-13.9]) expect(hasPoint(side*1.35,.4,z)).toBe(true)
      for (const z of [-18.55,-15.45,-12.35]) {
        expect(hasPoint(side*1.06,.735,z)).toBe(true)
        for (const y of [.707, .763])
          expect(hasPoint(side*1.573,y,z+.168,.016)).toBe(true)
      }
    }
    rope.dispose()
  })
})

it('PF-02 retains all four rope spans and keeps the lake visible throughout a turn', () => {
  const ropes = dockRopes()
  expect(ropes.index!.count/3).toBe(4*22*7*2)
  ropes.computeBoundingBox()
  expect(ropes.boundingBox!.min.z).toBeLessThan(-18.55)
  expect(ropes.boundingBox!.max.z).toBeGreaterThan(-12.35)
  ropes.dispose()
  const water = lakeSurface(), points = water.getAttribute('position')
  const eye = new PerspectiveCamera(70,16/9,.04,420)
  const mirror = new Reflection(graphics(''))
  const point = new Vector3()
  eye.position.set(0,2,0)
  let skipped = 0
  for (let i=0;i<360;i++) {
    eye.rotation.set(-.1,i*Math.PI/180,0,'YXZ')
    if (mirror.needsPass(eye,false)) continue
    skipped++
    for (let j=0;j<points.count;j++) {
      point.fromBufferAttribute(points,j).project(eye)
      if (Math.max(Math.abs(point.x),Math.abs(point.y),Math.abs(point.z))<=1) throw Error('culled water at '+i)
    }
  }
  expect(skipped).toBeGreaterThan(360-247)
  mirror.target.dispose()
  water.dispose()
})

it('PF-03 ignores a late timber response after dispose and survives a missing texture', async () => {
  const { woodMap } = await import('../../src/render/wood')
  const { ImageLoader } = await import('three')
  const loader = new ImageLoader()
  const image = {} as HTMLImageElement
  const load = vi.spyOn(loader,'load').mockReturnValue(image)
  const stale = woodMap('old',loader)
  stale.dispose()
  load.mock.calls[0]![1]!(image)
  expect(stale.version).toBe(0)
  expect(stale.image).toBeNull()
  const live = woodMap('live',loader)
  load.mock.calls[1]![1]!(image)
  expect(live.image).toBe(image)
  const tile = {width:0,height:0,getContext:()=>({fillRect:vi.fn()})}
  vi.stubGlobal('document',{createElement:()=>tile})
  try {
    const missing = woodMap('missing',loader)
    load.mock.calls[2]![3]!(new Error('offline'))
    expect(missing.image).toBe(tile)
    expect(tile.width).toBe(1)
    missing.dispose()
  } finally {
    vi.unstubAllGlobals()
    live.dispose()
  }
})

it('PF-04 enforces consecutive windows, cooldown, pause and stable upgrades', () => {
  const scheduler = new Adaptive()
  let level: ReturnType<typeof graphics>['level'] = 'high'
  function play(hz:number, seconds:number) {
    for (let n=0;n<hz*seconds;n++) level = scheduler.sample(level,1/hz)
    return level
  }
  expect(play(50,4)).toBe('high')
  expect(play(60,1)).toBe('high')
  expect(play(40,4)).toBe('high')
  scheduler.sample(level,0)
  expect(play(40,4)).toBe('high')
  expect(play(40,1)).toBe('medium')
  expect(play(30,14)).toBe('medium')
  expect(play(30,1)).toBe('low')
  expect(play(30,60)).toBe('low')
  expect(play(45,29)).toBe('low')
  expect(play(45,1)).toBe('medium')
  expect(play(60,29)).toBe('medium')
  expect(play(59,1)).toBe('medium')
  expect(play(60,30)).toBe('high')
  expect(play(90,60)).toBe('high')
  expect(scheduler.sample(level,20)).toBe('high')
})

describe('PF-04 preset-dependent load', () => {
  type Rates = Record<Level, number>

  // Feed the selected preset back into the next frame, including the first
  // frame of a new profile. The renderer skips samples while building maps.
  function simulate(start: Level = 'medium') {
    const auto = new Adaptive()
    let level = start
    const changes: [number, Level][] = []
    let time = 0
    function play(seconds: number, rates: Rates) {
      const end = time + seconds
      while (time < end - 1e-6) {
        const dt = 1 / rates[level]
        time += dt
        const next = auto.sample(level, dt)
        if (next !== level) {
          level = next
          changes.push([Math.round(time), level])
          expect(auto.sample(level, 0)).toBe(level)
        }
      }
      return level
    }
    return { changes, play, pause: () => auto.sample(level, 0) }
  }

  const limited = { low: 90, medium: 60, high: 50 }

  it('stops the 60/50 cycle and spaces further probes even at a refresh cap', () => {
    const { play, changes } = simulate()
    expect(play(180, limited)).toBe('medium')
    expect(changes).toEqual([[30,'high'], [45,'medium']])
    play(2100, limited)
    expect(changes).toEqual([
      [30,'high'], [45,'medium'], [225,'high'], [240,'medium'],
      [600,'high'], [615,'medium'], [1335,'high'], [1350,'medium'],
      [2250,'high'], [2265,'medium'],
    ])
  })

  it('remembers a failed Low to Medium upgrade even with spare FPS on Low', () => {
    const { play, changes } = simulate('low')
    expect(play(180, {low:90, medium:40, high:25})).toBe('low')
    expect(changes).toEqual([[30,'medium'], [45,'low']])
  })

  it('still drops under load and recovers Medium independently of rejected High', () => {
    const { play, changes } = simulate()
    play(45, limited)
    expect(play(15, { ...limited, medium: 38 })).toBe('low')
    expect(play(120, limited)).toBe('medium')
    expect(changes).toEqual([[30,'high'],[45,'medium'],[60,'low'],[90,'medium']])
  })

  it('requires sustained headroom to retry early and forgets a recovered failure', () => {
    const { play, changes, pause } = simulate()
    const light = { ...limited, medium: 72, high: 60 }
    play(45, limited)
    play(29, light)
    pause()
    play(29, light)
    play(1, { ...light, medium: 71 })
    expect(play(29, light)).toBe('medium')
    expect(play(1, light)).toBe('high')
    expect(play(30, light)).toBe('high')
    expect(play(5, limited)).toBe('medium')
    // A later change in load after a successful trial is a new decision.
    expect(play(30, { ...limited, high: 60 })).toBe('high')
    expect(changes).toEqual([[30,'high'],[45,'medium'],[134,'high'],[169,'medium'],[199,'high']])
  })

  it('backs off again if a faster source still cannot sustain the promoted preset', () => {
    const { play, changes } = simulate()
    play(45, limited)
    const faster = { ...limited, medium: 72 }
    play(30, faster)
    // Almost stable on High. Falling back before 30 s must not erase the first failure.
    play(29, { ...faster, high: 60 })
    expect(play(5, faster)).toBe('medium')
    expect(play(359, faster)).toBe('medium')
    expect(play(1, faster)).toBe('high')
    expect(changes).toEqual([[30,'high'],[45,'medium'],[75,'high'],[109,'medium'],[469,'high']])
  })

  it('recovers at the same cap, but never counts a pause or a broken streak as stability', () => {
    const { play, pause, changes } = simulate()
    play(45, limited)
    for (let i=0; i<500; i++) pause()
    expect(play(179, limited)).toBe('medium')
    play(1, { ...limited, medium: 59 })
    const capped = { ...limited, high: 60 }
    expect(play(29, capped)).toBe('medium')
    expect(play(61, capped)).toBe('high')
    expect(changes).toEqual([[30,'high'],[45,'medium'],[255,'high']])
  })
})

describe('Fishing Overhaul meshes', () => {
  const loadModels = () => Uint8Array.from(readFileSync('src/render/aquatics/sculpt.bin')).buffer

  it('keeps Auto sampling in live inspection while the farm is paused, but stops in management', () => {
    const session = new FarmSession(() => {})
    const auto = new Adaptive()
    let level: Level = 'medium'
    const frames = (count: number) => {
      for (let i=0; i<count; i++) level = auto.sample(level, continuousView(true, session) ? .05 : 0)
      return level
    }
    expect(continuousView(false, session)).toBe(true)
    expect(continuousView(true, session)).toBe(false)
    session.viewingTank = true
    expect(frames(80)).toBe('medium')
    session.setManagingTank(true)
    expect(frames(120)).toBe('medium')
    session.setManagingTank(false)
    expect(frames(99)).toBe('medium')
    expect(frames(1)).toBe('low')
    expect(session.farm.activeSeconds).toBe(0)
  })

  it('selects LOD by displayed length and keeps one batch when removing an Oranda or switching quality', () => {
    const data = Uint8Array.from(readFileSync('src/render/aquatics/cove.bin')).buffer
    const texture = new Texture()
    const tank = aquariumView(data, texture, loadModels())
    const session = new FarmSession(() => {})
    const camera = new PerspectiveCamera(38, 16/9, .04, 420)
    const {x,y,z} = aquariumAnchor
    camera.position.set(x-1.31,land.level+y+1.035,z)
    camera.lookAt(x,camera.position.y,z)
    camera.updateMatrixWorld()
    session.viewingTank = true
    vi.stubGlobal('document', {hidden:false})
    try {
      const mesh = tank.group.children[2] as Mesh
      const triangles = (level: Level) => {
        tank.update(camera,session,1/30,level,false,1)
        expect(mesh.geometry.groups).toHaveLength(0)
        return mesh.geometry.index!.count/3
      }
      session.farm.specimens = Array.from({length:5},(_,i)=>({
        ...makeSpecimen(i+1,'10.3',6,5,12,'morning','clear',0), location:'tank',
      }))
      expect(triangles('low')).toBe(5*312)
      session.farm.specimens = session.farm.specimens.slice(1)
      expect(triangles('low')).toBe(4*312)
      // A large fish can keep its fine fins without upgrading all its neighbours.
      session.farm.specimens = [...session.farm.specimens,
        {...makeSpecimen(6,'10.3',12,41,12,'morning','clear',0),location:'tank'}]
      expect(triangles('low')).toBe(4*312+2150)
      const mixed = mesh.geometry
      const dispose = vi.spyOn(mixed,'dispose')
      expect(triangles('low')).toBe(4*312+2150)
      expect(mesh.geometry).toBe(mixed)
      session.trueSize = true
      expect(triangles('low')).toBe(5*312)
      expect(triangles('medium')).toBe(4*312+2150)
      expect(dispose).toHaveBeenCalledOnce()
      expect(triangles('high')).toBe(5*2150)
      session.farm.specimens = Array.from({length:20},(_,i)=>({
        ...makeSpecimen(i+1,'07.1',3.5,.5,12,'morning','clear',0),location:'tank',
      }))
      expect(triangles('medium')).toBe(20*346)
      const compact = mesh.geometry
      expect(triangles('low')).toBe(20*346)
      expect(mesh.geometry).toBe(compact)
      // Multiple large residents must not upgrade the whole 20-fish batch.
      session.trueSize = false
      session.farm.specimens = session.farm.specimens.map((s,i)=> i<4 ? {
        ...makeSpecimen(i+1,'10.3',16.8,135.48,12,'morning','clear',0), location:'tank',
      } : s)
      expect(triangles('low')).toBe(2150+3*312+16*346)
      const capped = mesh.geometry
      expect(triangles('low')).toBe(2150+3*312+16*346)
      expect(mesh.geometry).toBe(capped)
      expect(triangles('medium')).toBe(3*2150+312+16*346)
    } finally {
      vi.unstubAllGlobals()
      tank.dispose()
      texture.dispose()
    }
  })

  it('shares the tile across glass and scenery and retains anchored and moving leaves at each LOD', () => {
    const data = Uint8Array.from(readFileSync('src/render/aquatics/cove.bin')).buffer
    const { cabinet, glass, update, dispose } = cove(data)
    const uniforms = cabinet.material.uniforms
    const tile = uniforms.optics!.value as Texture
    const release = vi.spyOn(tile,'dispose')
    try {
      expect(glass.material.uniforms.optics!.value).toBe(tile)
      expect(tile.image).toMatchObject({width:128,height:128})
      const geometry = cabinet.geometry
      const index = geometry.index!.array
      const paint = geometry.attributes.paint!
      expect(index.every(i=>i<paint.count)).toBe(true)
      let offset=0
      for (const [level,limit] of [31000,10500,2550].entries()) {
        update(level,1/24,.9,.8,level===0)
        const {start,count} = geometry.drawRange
        expect(start).toBe(offset)
        expect(count%3).toBe(0)
        expect(count/3).toBeLessThanOrEqual(limit)
        expect(uniforms.detail!.value).toBe(level)
        const kinds = new Set<number>()
        for (const i of index.subarray(start,start+count)) kinds.add(paint.getW(i))
        for (const k of [3,6,7,8,16]) expect(kinds.has(k)).toBe(true)
        expect(Math.max(...kinds)).toBeGreaterThan(200)
        offset+=count
      }
      expect(offset).toBe(index.length)
    } finally {
      dispose()
    }
    expect(release).toHaveBeenCalledOnce()
  })

  it('picks a visible UID, reduces Low detail and suspends the water and fish behind a wall or hidden tab', () => {
    const data = Uint8Array.from(readFileSync('src/render/aquatics/cove.bin')).buffer
    const texture = new Texture()
    const tank = aquariumView(data, texture, loadModels())
    const session = new FarmSession(() => {})
    const camera = new PerspectiveCamera(38, 16/9, .04, 420)
    const {x,y,z} = aquariumAnchor
    const center = new Vector3(x, land.level + y + 1.035, z)
    const visibility = { hidden: false }
    vi.stubGlobal('document', visibility)
    try {
      const [cabinet, glass, fish] = tank.group.children as Mesh[]
      const water = (cabinet!.material as ShaderMaterial).uniforms
      const school = (fish!.material as ShaderMaterial).uniforms
      const refresh = (low: boolean, seeTank = true) => {
        camera.lookAt(seeTank ? center : camera.position.clone().add(new Vector3(-1,0,0)))
        camera.updateMatrixWorld()
        tank.update(camera,session,.05,low?'low':'high',false,1)
      }
      camera.position.copy(center)
      camera.position.x -= 1.31
      session.viewingTank = true
      refresh(false)
      expect(tank.group.visible).toBe(true)
      expect(fish!.visible).toBe(false)
      expect(tank.pick(0,0)).toBeUndefined()
      const full = cabinet!.geometry.drawRange.count, bubbles = glass!.geometry.drawRange.count
      session.farm.specimens = [{...makeSpecimen(7, '07.1', 3.5, .5, 12, 'morning', 'clear', 0), location:'tank'}]
      session.tankLight = 'night'
      refresh(true)
      expect(water.day!.value).toBe(0)
      expect(school.day!.value).toBe(0)
      expect(cabinet!.geometry.drawRange.count).toBeLessThan(full)
      expect(glass!.geometry.drawRange.count).toBeLessThan(bubbles)
      const body = new Vector3().setFromMatrixPosition(school.poses!.value[0])
      const hit = new Vector3(x-body.z, land.level+y+body.y, z+body.x).project(camera)
      expect(tank.pick(hit.x, hit.y)).toBe('catch-7')
      const glassUniforms=(glass!.material as ShaderMaterial).uniforms
      const range=glass!.geometry.drawRange.count
      session.selectedFish='catch-7'
      tank.update(camera,session,0,'low',false,1)
      expect(school.motions!.value[0].z).toBe(1)
      expect(glassUniforms.focus!.value.equals(body)).toBe(true)
      expect(glassUniforms.halo!.value.x).toBeGreaterThan(0)
      expect(glass!.geometry.drawRange.count).toBe(range)
      expect(tank.group.children).toHaveLength(3)
      session.selectedFish=''
      tank.update(camera,session,0,'low',false,1)
      expect(school.motions!.value[0].z).toBe(0)
      expect(glassUniforms.halo!.value.length()).toBe(0)
      const waterClock = water.clock!.value, fishClock = school.motions!.value[0].x
      tank.update(camera,session,.1,'high',true,.5)
      expect(water.clock!.value).toBe(waterClock)
      expect(school.motions!.value[0].x).toBe(fishClock)
      expect(school.motions!.value[0].y).toBe(0)
      expect(school.bends!.value[0].x).toBe(0)
      expect(glass!.geometry.drawRange.count).toBeLessThan(bubbles)
      for (const hidden of ['frustum', 'tab', 'wall']) {
        visibility.hidden = hidden === 'tab'
        if (hidden === 'wall') camera.position.x = 5.5
        refresh(false, hidden !== 'frustum')
        expect(tank.group.visible).toBe(false)
        expect(tank.pick(hit.x, hit.y)).toBeUndefined()
        expect(water.clock!.value).toBe(waterClock)
        expect(school.motions!.value[0].x).toBe(fishClock)
      }
      // The tank fits inside the projection of the closed rear shutter.
      camera.position.set(-4.625,land.level+1.6,10.7)
      session.viewingTank = false
      const shutter=session.fixtures.window
      shutter.reset(false)
      for(let i=0;i<4;i++) refresh(true)
      expect(tank.group.visible).toBe(false)
      expect(water.clock!.value).toBe(waterClock)
      expect(school.motions!.value[0].x).toBe(fishClock)
      shutter.open=true
      shutter.step(.26,camera.position,[])
      refresh(true)
      expect(tank.group.visible).toBe(true)
      shutter.reset(true)
      for(let i=0;i<3;i++) refresh(true)
      expect(tank.group.visible).toBe(true)
      expect(water.clock!.value).toBeGreaterThan(waterClock)
      expect(school.motions!.value[0].x).toBeGreaterThan(fishClock)
      shutter.reset(false)
      camera.position.copy(center)
      camera.position.x -= 1.31
      refresh(false)
      expect(tank.group.visible).toBe(true)
      session.farm.specimens = [
        {...makeSpecimen(8,'17.8',6,2.2,12,'morning','clear',0),location:'tank'},
        {...makeSpecimen(9,'28.1',15,350,12,'morning','clear',0),location:'tank'},
      ]
      session.viewingTank = true
      refresh(true)
      // Slots are ordered from the bottom up. Both fin styles share the same draw.
      expect(school.bends!.value[0].y).toBe(2)
      expect(school.bends!.value[1].y).toBe(1)
      for (let i=0; i<120 && Math.abs(school.bends!.value[0].x)<.4; i++) refresh(true)
      expect(Math.abs(school.bends!.value[0].x)).toBeGreaterThanOrEqual(.4)
      const ray = new Vector3().setFromMatrixPosition(school.poses!.value[0])
      const target = new Vector3(x-ray.z, land.level+y+ray.y, z+ray.x).project(camera)
      expect(tank.pick(target.x,target.y)).toBe('catch-9')
      tank.update(camera,session,.1,'low',true,1)
      expect(school.bends!.value[0].x).toBe(0)
      expect(school.motions!.value[0].y).toBe(0)
      expect(tank.group.children).toHaveLength(3)
    } finally {
      vi.unstubAllGlobals()
      tank.dispose()
      texture.dispose()
    }
  })

  it('gives all 90 forms a distinct tile, finite anatomy and a cheaper LOD', () => {
    const models = loadModels()
    const tiles = new Set<number>()
    // The three accepted pilot shapes keep their budgets. Every other Low
    // mesh is below the previous minimum of 344 triangles across the catalogue.
    const pilot = new Map([['07.1',346],['07.2',346],['07.3',346],['10.5',370],['17.8',363]])
    for (const {formId} of forms) {
      const tile = tileFor(formId)
      tiles.add(tile)
      const load = (coarse: boolean) => {
        const mesh = sculpt(models, [formId], coarse)
        const limit = coarse ? pilot.get(formId) ?? 340
          : formId.startsWith('28.') ? 1521
          : formId.startsWith('10.') || formId.startsWith('17.') ? 2250 : 2077
        expect(mesh.index!.count / 3, formId).toBeLessThanOrEqual(limit)
        const bend = mesh.attributes.flex!
        if (formId.startsWith('28.')) {
          expect(bend.array.some((v,i) => i%2===0 && v>6)).toBe(true)
        }
        expect(mesh.attributes.normal!.itemSize).toBe(3)
        expect(mesh.attributes.color!.itemSize).toBe(3)
        expect(mesh.attributes.flex!.array.some((v, i) => i % 2 === 0 && v !== 0)).toBe(true)
        return mesh
      }
      const full = load(false)
      const low = load(true)
      expect(low.index!.count).toBeLessThan(full.index!.count)
      expect(full.attributes.flex!.itemSize).toBe(2)
      expect(low.attributes.flex!.itemSize).toBe(2)
      for (const geometry of [full, low]) {
        const {position, uv} = geometry.attributes
        expect(geometry.index!.array.every(i => i < position!.count)).toBe(true)
        for (const attr of Object.values(geometry.attributes)) {
          expect(attr.count).toBe(position!.count)
          expect(attr.array.every(Number.isFinite)).toBe(true)
        }
        // Every textured vertex must be inside the form's tile. Untextured
        // details (e.g. the cornea) use a negative U sentinel.
        const coords = uv!.array
        let painted = 0
        for (let i=0; i<coords.length; i+=2) {
          const u = coords[i]!, v = coords[i+1]!
          if (u < 0) continue
          if (Math.floor(10 * u) !== tile % 10 || Math.floor(9 * (1 - v)) !== Math.floor(tile/10))
            throw Error('Wrong skin atlas tile for ' + formId)
          painted++
        }
        expect(painted).toBeGreaterThan(0)
        geometry.dispose()
      }
    }
    expect(tiles.size).toBe(90)
  })

  it('keeps shared colourways in their own tiles and offsets indices across a mixed full tank', () => {
    const models = loadModels()
    const forms = [
      '01.1','01.2','01.3','02.1','02.2','03.1','03.2','03.3','04.2','06.1',
      '06.2','12.1','12.2','12.3','14.1','14.2','14.3','15.1','19.1','23.1',
    ]
    const table = new DataView(models)
    const offset = (id: string) => table.getUint32(8+8*tileFor(id),true)
    expect(offset('01.2')).toBe(offset('01.3'))
    expect(offset('01.1')).not.toBe(offset('01.2'))
    const school = shoal(null,models)
    school.reset(forms)
    for (const coarse of [true,false]) {
      school.detail(coarse)
      const g = school.mesh.geometry
      const slot = g.attributes.slot!, uv = g.attributes.uv!
      const indices = g.index!.array
      expect(indices.length / 3).toBeLessThanOrEqual(coarse ? 5800 : 34000)
      expect(g.groups).toHaveLength(0)
      expect(new Set(slot.array).size).toBe(forms.length)
      expect(indices.every((v,i) => v<slot.count && slot.getX(v)===slot.getX(indices[i-i%3]!))).toBe(true)
      const painted = new Set<number>()
      for (let i=0; i<slot.count; i++) {
        const u=uv.getX(i), v=uv.getY(i)
        if (u<0) continue
        const id=slot.getX(i)
        if (Math.floor(10*u)+10*Math.floor(9*(1-v)) !== tileFor(forms[id]!))
          throw Error('Colourway in wrong tile '+forms[id])
        painted.add(id)
      }
      expect(painted.size).toBe(20)
    }
    school.dispose()
  })

  it('shares both geometry levels and one material for 20 fish and releases both buffers', () => {
    const school = shoal(null, loadModels())
    school.reset(Array.from({length: 20}, (_, i) => i % 2 ? '07.1' : '07.3'))
    const { mesh } = school
    const material = mesh.material
    expect(mesh.visible).toBe(false)
    school.detail(false)
    const full = mesh.geometry
    school.detail(true)
    const low = mesh.geometry
    expect(low.index!.count / 3).toBe(20 * 346)
    expect(full.index!.count / 3).toBe(20 * 1984)
    expect(low.index!.count).toBeLessThan(full.index!.count)
    for (const geometry of [full, low]) {
      expect(geometry.groups).toHaveLength(0)
      expect(new Set(geometry.attributes.slot!.array).size).toBe(20)
    }
    school.detail(false)
    expect(mesh.geometry).toBe(full)
    school.detail(true)
    expect(mesh.geometry).toBe(low)
    expect(mesh.material).toBe(material)
    const dropFull = vi.spyOn(full, 'dispose'), dropLow = vi.spyOn(low, 'dispose')
    school.reset([])
    expect(mesh.visible).toBe(false)
    expect(dropFull).toHaveBeenCalledOnce()
    expect(dropLow).toHaveBeenCalledOnce()
    school.dispose()
  })

  it('keeps the school inside the tank, preserves UID poses on removal and leaves measurements untouched', () => {
    const fish = Array.from({length: 20}, (_, i) =>
      ({ ...makeSpecimen(i+1, '07.1', 3.5, .5, 12, 'morning', 'clear', 0), location: 'tank' as const }))
    const before = structuredClone(fish)
    const group = lanes(fish, false, [])
    swim(group, 1/60, 0)
    const first = group[0]!
    expect(first.size).toBeCloseTo(.035 * (30 / 3.5) ** .33)
    const start = first.body.position.clone()
    for (let i=0; i<60; i++) swim(group, 1/60, 0)
    const centers = new Set<string>()
    for (const s of group) {
      const p = s.body.position
      expect(Math.abs(p.x) + s.reach).toBeLessThan(.6)
      expect(Math.abs(p.z) + s.radius).toBeLessThan(.225)
      expect(p.y - s.half).toBeGreaterThan(.8)
      expect(p.y + s.half).toBeLessThan(1.25)
      centers.add(p.toArray().join(','))
    }
    expect(centers.size).toBe(20)
    expect(first.body.position.distanceTo(start)).toBeGreaterThan(0)
    const survivors = lanes(fish.slice(1), true, group)
    expect(survivors[0]!.body).toBe(group[1]!.body)
    expect(survivors[0]!.size).toBeCloseTo(.035)
    expect(fish).toEqual(before)
  })
})
