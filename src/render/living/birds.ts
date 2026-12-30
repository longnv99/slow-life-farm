import { Frustum, Group, MathUtils, Matrix4, Sphere } from 'three'
import { generator, land, type Point } from '../../world/layout'
import { PineForest } from '../pine'
import type { NatureFrame } from './frame'
import { sparrowShape } from './birdsModel'

type Rig = ReturnType<ReturnType<typeof sparrowShape>>
type Actor = { rig: Rig, perch: Site | undefined, elapsed: number, near: boolean, reduced: boolean }
const smooth = MathUtils.smoothstep
const range = { low:7, medium:9, high:12 }
const density = { low:1, medium:2, high:3 }
const cadence = { low:24, medium:36, high:60 }

function perches(world: Group, random: () => number) {
  function perch(x: number, y: number, z: number, yaw: number, companion = false) {
    return {
      x,y,z,yaw,companion,phase:random()*19, cycle:9+random()*4,
      startle:1.11+random()*.17, awayUntil:0,
      takeoff:Infinity, landing:-Infinity, escape:yaw,
    }
  }
  // Heights follow the actual dock caps and timber top rails. The two
  // yard birds sit between posts with room to stretch both wings.
  const sites = [
    perch(1.35,1.013,-18.55,.58),
    perch(-2.7,.837,-1.45,1.34),
    perch(20.78,.889,4.5,1.26),
    perch(21.27,.889,4.5,-1.14,true),
    perch(-24,1.025,14,-1.52),
  ]
  const trees = world.children.find(child => child instanceof PineForest)
  for (const [x,z] of [[-14,-8],[7,-9],[20,-7]] as const) {
    const p = trees?.lowerBough(x,z)
    if (p) sites.push(perch(p.x,p.y,p.z,Math.atan2(p.x-x,p.z-z)))
  }
  return sites
}
type Site = ReturnType<typeof perches>[number]

// Perch timers keep running out of view. Approach during a landing sends
// the bird back along its arc without teleporting it to the post first.
function visit(site: Site, frame: NatureFrame, distance: number, random: () => number) {
  const { time, player } = frame
  if (site.awayUntil) {
    if (time<site.awayUntil || distance<2.35) return false
    site.awayUntil = 0
    site.landing = time+1.65
    site.takeoff = Infinity
  }
  if (time-site.takeoff>=1.65) {
    site.awayUntil = time+17+23*random()
    return false
  }
  if (distance<site.startle && site.takeoff===Infinity) {
    site.takeoff = time-Math.max(0,site.landing-time)
    site.escape = site.landing>time ? site.escape : Math.atan2(site.x-player.x,site.z-player.z)
    // Clear the porch awning and the trunk of the host pine.
    if (site.z===-1.45) site.escape = -2.47
    else if (site.y>2) site.escape = site.yaw
  }
  return true
}

function pose(rig: Rig, site: Site, frame: NatureFrame, flight: number, near: boolean) {
  const { mesh, body, head, tail, feet } = rig
  const t = frame.time+site.phase
  const at = t%site.cycle
  const rest = frame.reduced ? 0 : 1-flight
  const preen = rest*smooth(at,3.1,3.53)*(1-smooth(at,4.7,5.13))
  const hop = rest*Math.max(0,1-((at-7.2)/.15)**2)
  const breath = rest*Math.sin(4.1*t)
  const glance = Math.tanh(4*Math.sin(2.22*t)+2*Math.sin(4.91*t))
  const peck = Math.sin(15*t)*preen
  mesh.position.y += .052*hop
  mesh.rotation.y += rest*(.19*Math.sin(1.27*t)+.23*hop)
  body.position.y = 78+breath*1.25-preen*5
  body.rotation.x = .021*breath+.14*hop+.46*flight
  head.rotation.set(-.04+.08*rest*Math.sin(3.29*t)+.62*preen+.18*peck-.53*flight,
    .46*glance*rest+(site.phase<10 ? 1 : -1)*2.25*preen,.14*rest*glance,'YXZ')
  head.position.y = 40+hop*4-6*preen
  tail.rotation.x = .07*breath+rest*.18*Math.sin(2.9*t)**9-.28*flight
  feet.position.set(0,flight*35,-flight*26)
  feet.rotation.x = .57*flight
  const stroke = flight*(.18+1.12*Math.sin(46*t+.36*Math.sin(13*t)))
  rig.wings(flight,stroke+.12*preen,near)
}

export function birds() {
  const group = new Group()
  group.visible = false
  const pool: Actor[] = []
  const frustum = new Frustum(), matrix = new Matrix4(), bounds = new Sphere()
  bounds.radius = .23
  let build: ReturnType<typeof sparrowShape> | undefined
  let sites: Site[] = [], seed: number | undefined
  let random = generator(1)
  function update(frame: NatureFrame) {
    const { time, strength, level, camera, reduced, player } = frame
    let singer: Point | undefined
    let closest = 8
    group.visible = false
    if (!strength) {
      frame.sound.perchedBird(undefined)
      return
    }
    if (seed!==frame.seed) {
      seed = frame.seed
      random = generator(seed^93117)
      sites = perches(frame.world,random)
    }
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const far = range[level]
    let used = 0
    for (const site of sites) {
      if (site.companion && level==='low') continue
      const distance = Math.hypot(site.x-player.x,site.z-player.z)
      if (!visit(site,frame,distance,random) || distance>=far) continue
      const outbound = time>=site.takeoff
      const age = Math.max(0,outbound ? time-site.takeoff : site.landing-time)
      const fade = strength*(1-smooth(distance,far-2,far))*(1-smooth(age,reduced ? 0 : .96,1.65))
      if (fade<.005) continue
      if (!age && distance<closest && fade>.5) {
        singer = site
        closest = distance
      }
      if (used>=density[level]) continue
      const flight = reduced ? 0 : smooth(age,0,.2)
      const travel = reduced ? 0 : age*(2+1.8*age)
      const { windX, windZ } = frame.sky.value
      const x = site.x+Math.sin(site.escape)*travel+.24*windX*age*flight
      const y = site.y+flight*(age*2.6+.035*Math.sin(time*32))
      const z = site.z+Math.cos(site.escape)*travel+.24*windZ*age*flight
      bounds.center.set(x,y+land.level+.079,z)
      if (!frustum.intersectsSphere(bounds)) continue
      if (used===pool.length) {
        build ??= sparrowShape()
        const rig = build()
        pool.push({rig, perch:undefined, elapsed:0, near:false, reduced})
        group.add(rig.mesh)
      }
      const actor = pool[used++]!, mesh = actor.rig.mesh
      const near = distance<3.8*camera.projectionMatrix.elements[5]
      const period = 1/cadence[level]*(near ? 1 : 2)
      mesh.visible = true
      mesh.material.opacity = fade
      // Keep flight and landing smooth. Idle gestures need fewer updates
      // at a distance, but a recycled slot must always get a fresh pose.
      actor.elapsed += frame.dt
      if (!flight && actor.perch===site && actor.near===near && actor.reduced===reduced &&
          (reduced || actor.elapsed<period)) continue
      actor.elapsed %= period
      actor.near = near
      actor.reduced = reduced
      actor.perch = flight ? undefined : site
      mesh.position.set(x,y,z)
      const turn = site.escape+(outbound ? 0 : Math.PI)-site.yaw
      mesh.rotation.y = site.yaw+flight*Math.atan2(Math.sin(turn),Math.cos(turn))
      pose(actor.rig,site,frame,flight,near)
    }
    for (let i=used;i<pool.length;i++) pool[i]!.rig.mesh.visible = false
    frame.sound.perchedBird(singer)
    group.visible = !!used
  }
  return { group, update }
}
