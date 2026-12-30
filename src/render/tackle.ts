import {
  BufferAttribute,
  InstancedBufferGeometry,
  InstancedBufferAttribute,
  DynamicDrawUsage,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  Line,
  ShaderMaterial,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  RingGeometry,
  SphereGeometry,
  Vector2,
  Vector3,
  Vector4,
} from 'three'
import { along, arc, clearCast, fishingSpot, flightTime, openWater } from '../fishing/cast'
import type { Fishing } from '../fishing/fishing'
import { rod } from '../fishing/config'
import type { Pose } from '../world/navigation'
import { ease, type RodMotion } from './fishingRig'
import { Loft } from './loft'
import { rodModel } from './rodModel'

// A dark edge on either side of the fine bright filament keeps it legible
// against sky, trees and sun. All three strokes use the same 37 positions,
// one draw and the real depth buffer. WebGL ignores LineBasicMaterial.linewidth.
function filament() {
  const geometry = new InstancedBufferGeometry()
  const points = new Float32BufferAttribute(new Float32Array(3 * 37), 3)
  const tangent = new Float32BufferAttribute(new Float32Array(3 * 37), 3)
  geometry.setAttribute('position', points.setUsage(DynamicDrawUsage))
  geometry.setAttribute('tangentLine', tangent.setUsage(DynamicDrawUsage))
  geometry.setAttribute('edge', new InstancedBufferAttribute(new Float32Array([-1,1,0]),1))
  geometry.instanceCount = 3
  const screen = new Vector2()
  const line = new Line(geometry, new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { screen: { value: screen } },
    vertexShader: `
      uniform vec2 screen;
      attribute float edge;
      attribute vec3 tangentLine;
      varying float border;
      void main() {
        vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.);
        vec4 d = projectionMatrix*modelViewMatrix*vec4(tangentLine,0.);
        vec2 dir = (d.xy*p.w-p.xy*d.w)*screen;
        vec2 side = vec2(-dir.y,dir.x)/max(length(dir),.00001);
        p.xy += side*edge*1.86*p.w/screen;
        border = abs(edge);
        gl_Position = p;
      }
    `,
    fragmentShader: `
      varying float border;
      void main() {
        gl_FragColor = mix(vec4(1.,.895,.59,.93),vec4(.008,.021,.024,.45),border);
        #include <colorspace_fragment>
      }
    `,
  }))
  line.onBeforeRender = renderer => { renderer.getDrawingBufferSize(screen) }
  line.frustumCulled = false
  const a = new Vector3(), b = new Vector3()
  function update() {
    for (let i=0;i<points.count;i++) {
      a.fromBufferAttribute(points,Math.min(points.count-1,i+1))
      b.fromBufferAttribute(points,Math.max(0,i-1))
      a.sub(b)
      tangent.setXYZ(i,a.x,a.y,a.z)
    }
    points.needsUpdate = tangent.needsUpdate = true
  }
  return { line, points, update }
}

function floatModel() {
  const bob = new Group(), wood = new Loft()
  const red = '#ff4b1b', cream = '#fff4bc', ink = '#212e2c'
  const profile = [
    [-106,0,ink],[-88,14,ink],[-53,38,cream],[0,59,cream],[29,60,cream],
    [31,60,ink],[42,59,ink],[44,59,red],[70,54,red],[88,42,red],
    [102,23,red],[106,12,ink],[142,12,ink],[144,14,cream],[170,14,cream],
    [173,17,ink],[189,17,ink],[191,21,red],[251,21,red],[261,16,red],[264,0,cream],
  ] as const
  wood.strip(profile.length,20,(i,a)=>{
    const [y,r,color] = profile[i]!
    wood.vertex(r*Math.cos(a),y,-r*Math.sin(a),color)
  })
  // A little self illumination preserves the paint bands without a night-only icon.
  const paint = new MeshStandardMaterial({ vertexColors: true, roughness: .34 })
  paint.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>',
      'totalEmissiveRadiance += diffuseColor.rgb * .47;')
  }
  bob.add(new Mesh(wood.finish(),paint))
  return bob
}

export function tackle() {
  const effects = new Group()
  const { grip, reelSeat, crank, knob, bail, rotor, eyes, flex } = rodModel()
  const thread = filament()
  const { points, line } = thread
  const bob = floatModel()
  effects.add(bob,line)
  const marker = new Mesh(
    new RingGeometry(0.85, 1, 56),
    new MeshBasicMaterial({ transparent: true, opacity: 0.92 }),
  )
  marker.rotation.x = -Math.PI / 2
  let curvedRim = false
  const rim = marker.geometry.getAttribute('position')
  if (rim instanceof BufferAttribute) rim.setUsage(DynamicDrawUsage)
  marker.geometry.computeBoundingSphere()
  marker.geometry.boundingSphere!.radius = 1.08 // Allow for the lake's maximum slope.
  effects.add(marker)
  const bead = new SphereGeometry(1, 6, 5)
  // A cool lower rim and a white sky glint, without another lighting pass.
  const tint = [], normal = bead.getAttribute('normal')
  for (let i=0; i<normal.count; i++) {
    const light = ease(.54+.58*normal.getY(i)-.3*normal.getX(i))
    tint.push(.11+.89*light, .3+.7*light, .4+.6*light)
  }
  bead.setAttribute('color',new Float32BufferAttribute(tint,3))
  const drops = new InstancedMesh(bead, new MeshBasicMaterial({ vertexColors:true }), 24)
  const dots = new InstancedMesh(new SphereGeometry(1, 6, 5), marker.material, 22)
  dots.instanceMatrix.setUsage(DynamicDrawUsage)
  drops.instanceMatrix.setUsage(DynamicDrawUsage)
  drops.frustumCulled = dots.frustumCulled = false
  effects.add(dots)
  const matrix = new Object3D()
  // A crest lasts 1.88 s and a struggle can strike every .64 s. By the
  // fourth strike the first slot has faded. Never move a live origin.
  const ripples = Array.from({ length: 3 }, () => new Vector4(0,0,0,0))
  let nextRipple = 0, ripple = ripples[0]!
  const wake = new Vector4()
  const trail = new Vector4(0,0,0,0), hooked = new Vector4(), end = new Vector3()
  const sprayBias = new Vector2()
  const point = new Vector3(), flightPoint = new Vector3()
  let lastSample = 0, heading = 0
  const start = new Vector3(),
    delta = new Vector3()
  let lastSplash = -Infinity
  let struggle: Vector3 | undefined
  let previous: Fishing['phase'] = 'Idle'

  function swim(f: Fishing, dt: number, entered: boolean) {
    if (entered || dt < 0) {
      heading = f.origin.yaw
      trail.w = f.winding ? .46 : 0
    } else if (dt > 0) {
      const dx = point.x-wake.x, dz = point.z-wake.y
      const speed = Math.hypot(dx,dz)/dt
      // Shortest turn across ±π. Ignore tiny side drift when the reel
      // stops, ease into motion and cap even a full reversal near shore.
      if (speed > .14) {
        const angle = Math.atan2(dx*trail.y-dz*trail.x, dx*trail.x+dz*trail.y)
        const response = ease((speed-.14)/.48)*(1-Math.exp(-dt*5))
        const limit = (3.6-1.2*hooked.y)*Math.min(.1,dt)
        heading += Math.max(-limit, Math.min(limit, angle*response))
      }
      trail.w += (Math.min(1,speed*.69)-trail.w)*(1-Math.exp(-dt*9))
      if (trail.w < .001) trail.w = 0
    }
    trail.set(Math.sin(heading), Math.cos(heading), f.surge, trail.w)
  }

  // Shared ballistic pool for entry, struggle, lift and the committed release.
  function spray(x: number, z: number, age: number, power: number, steady: boolean,
    bias?: Vector2, bubbles = false, sizeScale = 1) {
    drops.count = 0
    const budget = steady ? 8 : rig.low ? 12 : 24
    const surface = rig.waterHeight(x,z)
    if (age >= 0 && age < .65) {
      const count = bubbles ? budget/2 : Math.round(budget*(.5+.5*Math.min(1,power)))
      for (let i = 0; i < count; i++) {
        const t = age-(i%4)*.011
        const v = (.56+(i%6)*.205)*power
        const up = (1.34+(i%5)*.39)*power
        const h = t*(up-4.905*t)
        if (t <= 0 || h < 0) continue
        const vx = v*Math.sin(i*2.4)+(bias?.x ?? 0)
        const vz = v*Math.cos(i*2.4)+(bias?.y ?? 0)
        matrix.position.set(x+t*vx,surface+h,z+t*vz)
        const size = sizeScale*(.012+.005*(i%3))*Math.min(1,h*40)
        matrix.scale.set(size,size*(1.14+.64*Math.abs(up-9.81*t)),size)
        matrix.rotation.set(Math.atan2(Math.hypot(vx,vz),up-9.81*t),Math.atan2(vx,vz),0,'YXZ')
        matrix.updateMatrix()
        drops.setMatrixAt(drops.count++,matrix.matrix)
      }
    }
    matrix.rotation.set(0,0,0)
    if (bubbles && age > 0) {
      // Stagger small, round air pockets through the same instance pool.
      for (let i=0; i<budget/2; i++) {
        const t = (age*(1.4+.09*(i%4))+i*.618)%1
        const r = .058+.21*t+.018*(i%3)
        const size = sizeScale*(.014+.006*(i%3))*ease(age*9)*Math.sin(Math.PI*t)
        matrix.position.set(x+r*Math.sin(i*2.4),surface+.2*size,z+r*Math.cos(i*2.4))
        matrix.scale.set(size,size*.74,size)
        matrix.updateMatrix()
        drops.setMatrixAt(drops.count++,matrix.matrix)
      }
    }
    drops.visible = drops.count > 0
    if (drops.visible) drops.instanceMatrix.needsUpdate = true
  }

  function landing(at: Vector3, age: number, steady: boolean, release: boolean) {
    if (age < 0 || age >= .51) return
    const fade = (release ? 1 : .62)*(1-(age/.51)**2)
    ripple.set(at.x,at.z,age,fade)
    wake.set(at.x,at.z,0,1.5*fade)
    spray(at.x,at.z,age,release ? .82 : .62,steady)
  }

  let power = 1, dropScale = 1
  function update(p: Pose, f: Fishing, slot: number, time: number, motion: RodMotion, steady: boolean) {
    struggle = undefined
    const state = f.phase,
      charging = state === 'Charging',
      reeling = state === 'Reeling'
    const entered = previous !== state
    previous = state
    const waiting = state === 'Waiting',
      bite = state === 'Bite'
    const flying = state === 'Casting'
    const dt = time-lastSample
    lastSample = time
    wake.w = hooked.y = 0
    if (!reeling || slot !== 5) trail.w = 0
    drops.visible = false
    drops.count = 0
    if (slot !== 5 || !(waiting || bite || reeling) || dt < 0) {
      lastSplash = -Infinity
      nextRipple = 0
      ripple = ripples[0]!
      for (let i=0; i<ripples.length; i++) ripples[i]!.w = 0
    } else if (dt > 0) {
      for (let i=0; i<ripples.length; i++) {
        const ring = ripples[i]!
        if (ring.w <= 0) continue
        ring.z += dt
        if (ring.z >= 1.88) ring.w = 0
      }
    }
    effects.visible = slot === 5 && state !== 'Caught'
    const cast = state === 'Idle' ? rod.max : f.cast
    const flight = Math.min(1, f.elapsed / flightTime(cast))
    const pull = Math.min(1, motion.load)
    bob.visible = effects.visible && (flying || waiting || bite || reeling)
    line.visible = bob.visible && grip.visible
    if (!grip.visible && !effects.visible) return
    crank.rotation.x = motion.turn
    rotor.rotation.y = motion.turn * 3.6
    knob.rotation.set(-motion.turn, 0, -Math.PI / 2, 'XYZ')
    flex(motion.bend,reeling ? .17*f.side*pull : 0)
    marker.visible = fishingSpot(p) && (charging || state === 'Idle')
    dots.visible = marker.visible
    if (marker.visible) {
      const target = along(p, cast, 0, point)
      const surface = rig.waterHeight(target.x,target.z)
      marker.position.set(target.x, surface+.034, target.z)
      const radius = .19+cast*.026
      marker.scale.setScalar(radius)
      // The outer edge can span a crest and a trough. Local Z is world up.
      if (rig.waterHeight !== flat || curvedRim) {
        for (let i=0; i<rim.count; i++) {
          const h = rig.waterHeight(target.x+radius*rim.getX(i),target.z-radius*rim.getY(i))
          rim.setZ(i,(h-surface)/radius)
        }
        rim.needsUpdate = true
        curvedRim = rig.waterHeight !== flat
      }
      marker.material.color.set(clearCast(p, cast, flightPoint) ? '#ffedaa' : '#ff8359')
      for (let i = 0; i < dots.count; i++) {
        const t = (i+1)/(dots.count+1)
        const q = arc(p, cast, t, flightPoint)
        matrix.position.set(q.x, q.y+t*surface, q.z)
        matrix.scale.setScalar(0.016 + i * cast * 0.000125)
        matrix.updateMatrix()
        dots.setMatrixAt(i, matrix.matrix)
      }
      dots.instanceMatrix.needsUpdate = true
    }
    if (!bob.visible) return
    // Waiting has no knowledge of the bite deadline.
    const wave = steady ? 0 : Math.sin(time*3.8)*.014 + Math.sin(time*6.3)*.007
    const dip = bite ? ease(f.elapsed * 10) * (steady ? .146 : .158 + .034 * Math.sin(f.elapsed * 12))
      : reeling ? .042*pull + .054*f.surge : 0
    const reach = 1.75 + ((f.cast - 1.75) * f.distance) / f.cast
    along(f.origin, reach, reeling ? f.side : 0, point)
    if (!openWater(point)) along(f.origin, Math.max(rod.min, reach), 0, point)
    point.y = wave - dip
    const pos = flying ? arc(f.origin, cast, flight, flightPoint) : point
    // Match the preview's launch and landing heights. The thread follows
    // the transformed eye of the float, including its independent bite dip.
    bob.position.set(pos.x, pos.y+rig.waterHeight(point.x,point.z)*(flying ? flight : 1), pos.z)
    const size = Math.max(1, reach * .141)
    const height = flying ? 1 + (size - 1) * flight : size
    const width = height*(1+.12*(height-1))
    bob.scale.set(width,height,width)
    if (!flying) bob.position.y -= dip * (size - 1)
    const settle = waiting && !steady ? .29*Math.exp(-f.elapsed*4)*Math.sin(f.elapsed*15) : 0
    if (reeling) {
      // Length, visibility, lateral tail stroke, warm flank pigment.
      hooked.set(.295*(.84+.008*f.force), ease((4.8-f.distance)/2.1),
        steady ? 0 : Math.sin(f.elapsed*17)*(.07+.1*f.surge), f.species === 'carp' ? 1 : 0)
      swim(f,dt,entered)
    }
    // Lean into the same heading as the fish before solving the line eye.
    bob.rotation.set(reeling ? .09 + .34*pull : bite ? .19 : 0, reeling ? heading : 0,
      settle+(steady ? 0 : .085*Math.sin(time*3.8)), 'YXZ')
    grip.updateWorldMatrix(true, false)
    bail.localToWorld(start.set(-.8 * .041, .6 * .041, 0))
    points.setXYZ(0, start.x, start.y, start.z)
    for (let i = 0; i < eyes.length; i++) {
      start.copy(eyes[i]!.position).applyMatrix4(grip.matrixWorld)
      points.setXYZ(i + 1, start.x, start.y, start.z)
    }
    bob.localToWorld(end.set(0, .073, 0))
    delta.subVectors(end, start)
    // Near the eye the view model can be compressed for clearance. Limit
    // the slope at the float so the last span stays above the surface.
    const sag = (1 - pull) ** 2 * Math.min(.18, delta.length() * .013, Math.abs(delta.y) * .106)
    const drift = steady ? 0 : Math.sin(time*2.1)*sag*.24
    for (let i = 0; i <= 32; i++) {
      const t = i / 32
      points.setXYZ(
        i + 4,
        start.x + t * delta.x + drift*4*t*(1-t),
        start.y + t * delta.y - sag * 4 * t * (1 - t),
        start.z + t * delta.z,
      )
    }
    thread.update()
    if (flying || !openWater(pos)) {
      trail.w = 0
      hooked.y = 0
      return
    }
    const burst = reeling && f.surge > .23 && time-lastSplash >= .64
    if (burst) struggle = bob.position
    if (((waiting || bite) && entered) || burst) {
      // Keep far droplets legible at phone resolution without enlarging the
      // near-shore spray or growing the pool. Fix scale at launch, like bias.
      dropScale = Math.min(3.2,Math.max(1,reach*.21))
      power = waiting ? .83 + .17*cast/rod.max : bite ? .52 : .81+.34*f.surge
      if (burst) {
        // A tail slap ejects spray to one side of the run. Freeze this
        // launch vector until the next impulse, even if the fish reverses.
        const side = (f.side < 0 ? 1 : -1)*(.91+.51*f.surge)
        sprayBias.set(side*trail.y-.53*trail.x,-side*trail.x-.53*trail.y)
      } else sprayBias.set(0,0)
      lastSplash = time - (reeling ? 0 : f.elapsed)
      ripple = ripples[nextRipple]!
      nextRipple = (nextRipple+1) % ripples.length
      const elapsed = time-lastSplash
      ripple.set(pos.x,pos.z,elapsed,elapsed < 1.88 ? power : 0)
    }
    const age = time-lastSplash
    wake.set(pos.x,pos.z,reeling ? f.side : 0,reeling ? 1.42+f.surge : bite ? 1.86 : .46)
    if (bite || age < .65) spray(ripple.x,ripple.y,age,power,steady,sprayBias,bite,dropScale)
  }
  const flat: (x: number, z: number) => number = () => 0
  const rig = { flat, waterHeight: flat, low: false, hooked, get struggle() { return struggle }, effects, grip, reelSeat, bail, crank, knob, update,
    ripples, get ripple() { return ripple }, wake, trail, bob, eyes, points, drops, landing }
  return rig
}
