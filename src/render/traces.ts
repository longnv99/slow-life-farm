import {
  BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, Group, InstancedMesh,
  LineSegments, MeshBasicMaterial, Object3D, PlaneGeometry, ShaderMaterial, SphereGeometry,
} from 'three'
import { awning, canopy } from '../world/shelter'
import { ambient } from './ambient'
import { lakeWaves } from './waves'
import { lakeRain } from './water'
import type { Graphics } from './graphics'
import { groundAt, landing, pond, rainImpactHeight } from '../world/ground'
import { bank, generator, land, type Point } from '../world/layout'
import { limits, type Surroundings } from '../world/surroundings'

// One quad batch for both soft boot impressions and rings clipped to the shallows.
// instanceColor stores lifetime opacity, foot side (zero for a ring), and ring phase.
function decals(size: number) {
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { pondCenter: { value: [pond.x,pond.z] }, pondRadius: { value: [pond.rx,pond.rz] } },
    vertexShader: `
      varying vec2 local, at;
      varying vec3 mark;
      void main() {
        vec4 world = modelMatrix * instanceMatrix * vec4(position,1.);
        at = world.xz;
        local = uv * 2. - 1.;
        mark = instanceColor;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: `
      varying vec2 local, at;
      varying vec3 mark;
      uniform vec2 pondCenter, pondRadius;
      void main() {
        if (mark.y == 0.) {
          float edge = 1.-smoothstep(.84,.94,length((at-pondCenter)/pondRadius));
          float r = length(local);
          float ring = 1.-smoothstep(.012,.066,abs(r-.89));
          float echo = 1.-smoothstep(.01,.048,abs(r-.61));
          gl_FragColor = vec4(.69,.94,.94,edge*mark.x*(ring+.49*echo*mark.z));
        } else {
          vec2 p = local * vec2(mark.y,1.);
          float toe = length((p-vec2(-.03,.34))/vec2(.83,.59));
          float heel = length((p-vec2(.08,-.56))/vec2(.66,.34));
          float tread = .86+.14*smoothstep(-.6,.2,sin(p.y*27.+abs(p.x)*3.));
          float sole = (1.-smoothstep(.73,1.06,min(toe,heel)))*tread;
          gl_FragColor = vec4(.082,.033,.013,sole*mark.x);
        }
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new InstancedMesh(new PlaneGeometry(), material, size)
  mesh.setColorAt(0,new Color())
  mesh.frustumCulled = false
  return mesh
}

// A slanting drop can exit the footprint below the drip edge after it
// would already have hit the canopy. Back-project to the upper skin.
function hitCanopy(x:number,y:number,z:number,sx:number,sz:number) {
  const dy=(canopy.top+(z-awning.z)*canopy.tilt-y)/(1+sz*canopy.tilt)
  return dy>0 && Math.abs(x-sx*dy-awning.x)<=awning.width/2 && Math.abs(z-sz*dy-awning.z)<=canopy.halfZ
}

// The pier stays at field height, including the exposed feet of its posts.
function pier(x:number,z:number) {
  return z>=land.dockEnd && (Math.abs(x)<=1.32 ||
    (Math.abs(x)-1.35)**2+Math.min((z+18.55)**2,(z+15.45)**2,(z+12.35)**2)<.18**2)
}

// The incoming line passes (x,0,z) at field height. Follow the same
// one-to-one bank slope as terrain.ts down to the actual water plane.
function rainFloor(x:number,z:number,sx:number,sz:number,lift:number) {
  if (z>land.lakeZ+land.radius+3) return rainImpactHeight(x,z,sx,sz)
  const edge = bank(x,z)
  if (edge>=0 || pier(x,z)) return 0
  const u = x+sx*land.level, v = z+sz*land.level
  if (pier(u,v)) return 0
  const end = bank(u,v)
  if (end<=-land.level) return lift-land.level
  const slope = 1+(end-edge)/land.level
  const h = edge/slope
  return h+(bank(x-sx*h,z-sz*h)-h)/slope
}

export function traces(air: Surroundings, level: Graphics['level'] = air.budget===limits.low ? 'low' : 'medium') {
  const group = new Group(), b = air.budget, transform = new Object3D()
  const marks = decals(b.prints + b.rings)
  const drops = new InstancedMesh(new SphereGeometry(1,5,4),
    new MeshBasicMaterial({ color: '#d5f4f1', transparent: true, opacity: .72, depthWrite: false }),
    b.rings*b.drops)
  drops.frustumCulled = false
  const contacts = [marks,drops]
  const random = generator(682)
  const seeds = Array.from({length:b.rain}, (_,i) => ({
    depth: 6.4+land.level, lastImpact: -Infinity,
    span: i%3 ? 11 : 22, x: random(), z: random(), phase: random()*8,
    speed: 5.6 + random()*4, size: random(), drift: .86+random()*.65, onset:random()*.83,
  }))
  const lines = new BufferGeometry()
  const points = new BufferAttribute(new Float32Array(b.rain*6),3).setUsage(DynamicDrawUsage)
  const alpha = new BufferAttribute(new Float32Array(b.rain*2),1).setUsage(DynamicDrawUsage)
  lines.setAttribute('position',points)
  lines.setAttribute('strength',alpha)
  const rain = new LineSegments(lines, new ShaderMaterial({
    transparent:true, depthWrite:false,
    uniforms:{ daylight:{ value:1 } },
    vertexShader:`
      attribute float strength;
      varying float fade;
      void main(){
        vec4 eye = modelViewMatrix*vec4(position,1.);
        fade = strength*smoothstep(.7,1.65,-eye.z)*(1.-smoothstep(4.,11.,-eye.z));
        gl_Position = projectionMatrix*eye;
      }`,
    fragmentShader:`
      uniform float daylight;
      varying float fade;
      void main(){
        gl_FragColor = vec4(mix(vec3(.19,.29,.42),vec3(.62,.78,.87),daylight),fade);
        #include <colorspace_fragment>
      }`,
  }))
  rain.frustumCulled = false
  rain.name = 'shower'
  const motes = ambient(air,level)
  const waves = lakeWaves(level)
  const ripples = lakeRain(air,waves)
  group.add(marks, drops, rain, motes.mesh, ripples.mesh)
  let lastDraw = air.time
  function shower(p: Point, steady: boolean) {
    if (air.time<lastDraw) for (const seed of seeds) {
      seed.lastImpact = -Infinity
      seed.depth = 6.4+land.level
    }
    const since = Math.max(lastDraw,air.time-.16)
    lastDraw = air.time
    rain.visible = air.rain > .015
    lines.setDrawRange(0,0)
    if (!rain.visible) return
    const sky = air.sky
    rain.material.uniforms.daylight!.value = sky.value.day
    let count = 0
    for (const seed of seeds) {
      const opacity = Math.min(1,(air.rain-seed.onset)*6)*(steady ? .23 : .64)*(.48+.52*seed.size)
      if (opacity <= 0) continue
      const { span, speed } = seed
      const lean = seed.drift*(steady ? .48 : 1)
      const dx = seed.x*span + sky.driftX*lean, dz = seed.z*span + sky.driftZ*lean
      const x = dx + span*Math.round((p.x-dx)/span)
      const z = dz + span*Math.round((p.z-dz)/span)
      const phase = seed.phase+air.time*speed
      const y = 6.4 - phase%8
      const sx = lean*sky.value.windX/speed, sz = lean*sky.value.windZ/speed
      if (hitCanopy(x,y,z,sx,sz)) continue
      // The lower end of the slanted streak meets a moving triangle.
      // Record both depths so a crest cannot trigger the same drop twice.
      const length = (steady ? .009 : .022)*speed*(.55+seed.size)
      const nearLake = z<land.lakeZ+land.radius+4
      const low = y<2*landing.rise+length
      const wrapped = y>6.4-(air.time-since)*speed
      let lift = 0
      if (nearLake && waves.strength && (low || wrapped)) {
        // A wrapped slot is already eight metres higher than its old tip.
        // Refine the sloping ray once against the displaced contact.
        const fall = y+land.level-(wrapped ? 8 : 0)
        lift = waves.height(x+sx*fall,z+sz*fall)
        if (lift) lift = waves.height(x+sx*(fall-lift),z+sz*(fall-lift))
      }
      const depth = 6.4+land.level-lift
      if (!steady && nearLake && air.time>since) {
        const cycle = Math.floor((phase-depth)/8)
        if (cycle>seed.lastImpact && cycle>Math.floor((seed.phase+since*speed-seed.depth)/8)) {
          const distance = phase-depth-8*cycle
          const elapsed = (air.time-since)*speed
          const past = distance*elapsed/Math.max(.00001,elapsed+seed.depth-depth)
          const u = x-sx*past, v = z-sz*past
          if (!pier(u,v) && !pier(u-sx*(land.level-lift),v-sz*(land.level-lift)) && bank(u,v)<-land.level) {
            ripples.impact(u,v,past/speed,seed.size)
            seed.lastImpact = cycle
          }
        }
      }
      seed.depth = depth
      const h = low ? rainFloor(x+sx*y,z+sz*y,sx,sz,lift) : 0
      // A slot changes from a clipped streak to a short ballistic arc.
      // Rewind along the same line, including the horizontal displacement.
      if (y <= h) {
        if (h<0 || steady || seed.size < .32) continue
        const age = (h-y)/speed
        if (age > .16) continue
        const u = x+sx*(y-h), v = z+sz*(y-h)
        if (air.shelter.height(u,v,.12)) continue
        const floor = groundAt(u,v)
        if (Math.abs(floor.height-h)>.00001) continue // vertical riser
        if (floor.support !== 'dock' && (bank(u,v)<.6 || floor.material==='grass' || floor.support==='garden')) continue
        const side = seed.x-.5, end = u+(age+.04)*side
        if (rainImpactHeight(end,v+.009,0,0)!==h || rainImpactHeight(u+age*side,v,0,0)!==h) continue
        const lift = h+.004+age*(.81-4.905*age)
        points.setXYZ(count,u+age*side,lift,v)
        alpha.setX(count++,opacity)
        points.setXYZ(count,end,Math.max(h+.004,lift+.024-age*.2),v+.009)
        alpha.setX(count++,opacity*.42)
        continue
      }
      const pad = length*Math.max(Math.abs(sx),Math.abs(sz)) + .0001
      const roof = air.shelter.height(x,z,pad) || h
      if (y <= roof) continue
      const fall = Math.min(length,y-Math.max(h,roof))
      points.setXYZ(count,x,y,z)
      alpha.setX(count++,opacity*.13)
      points.setXYZ(count,x+sx*fall,y-fall,z+sz*fall)
      alpha.setX(count++,opacity)
    }
    lines.setDrawRange(0,count)
    points.needsUpdate = alpha.needsUpdate = true
  }
  function update(p: Point, steady: boolean, smoke = 0, reduceHearth = steady, time = air.time) {
    waves.update(air.sky,time,steady)
    shower(p,steady)
    ripples.update(p,steady)
    motes.update(p,steady,reduceHearth ? 0 : smoke)
    marks.count = drops.count = 0
    for (const m of air.prints) {
      const t = m.age/limits.printLife
      if (t >= 1) continue
      transform.position.set(m.x,.006,m.z)
      transform.rotation.set(-Math.PI/2,m.yaw,0,'YXZ')
      transform.scale.set(.151,.292,1)
      transform.updateMatrix()
      marks.setMatrixAt(marks.count, transform.matrix)
      marks.instanceColor!.setXYZ(marks.count++, .51*(1-t*t),m.side,0)
    }
    for (const r of air.rings) {
      const t = r.age/limits.ringLife
      if (t >= 1) continue
      transform.position.set(r.x,pond.height+.006,r.z)
      transform.rotation.set(-Math.PI/2,0,0)
      transform.scale.setScalar(.155+1.29*t)
      transform.updateMatrix()
      marks.setMatrixAt(marks.count,transform.matrix)
      marks.instanceColor!.setXYZ(marks.count++,.78*(1-t)**2,0,t)
      for (let i=0; i<(steady ? 3 : b.drops); i++) {
        const h = r.age * (.92 + i%4*.24 - 4.905*r.age)
        if (h <= 0) continue
        const radius = r.age * (.55 + i%3*.16)
        transform.position.set(r.x+radius*Math.sin(i*2.4),pond.height+h,r.z+radius*Math.cos(i*2.4))
        transform.scale.set(.011,.011,.019)
        transform.updateMatrix()
        drops.setMatrixAt(drops.count++,transform.matrix)
      }
    }
    for (const mesh of contacts) {
      mesh.visible = mesh.count > 0
      if (mesh.visible) mesh.instanceMatrix.needsUpdate = true
    }
    if (marks.visible) marks.instanceColor!.needsUpdate = true
  }
  return { group, update, waves }
}
