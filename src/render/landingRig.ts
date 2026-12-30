import { DoubleSide, Group, Mesh, MeshStandardMaterial, Quaternion, Vector3, type PerspectiveCamera } from 'three'
import type { FarmSession } from '../farm/session'
import type { FishId } from '../fishing/config'
import type { Catch } from '../fishing/journal'
import { along } from '../fishing/cast'
import { ease } from './fishingRig'
import type { handModels } from './handModel'
import { Loft } from './loft'
import type { tackle } from './tackle'

// Match the journal's silhouettes and colours. The body and fins share one
// surface buffer; only the caudal half moves relative to the supporting hand.
const palette = {
  tilapia: ['#314f50', '#86b2a3', '#c07551', 1],
  carp: ['#905228', '#e8a442', '#bc5329', 1.03],
  grass: ['#315444', '#99ad78', '#765139', .78],
  trout: ['#224543', '#83aeae', '#ca6967', .72],
} as const

function specimen(id: FishId) {
  const [back, flank, fin, depth] = palette[id]
  const body = new Loft()
  const profile = [
    [-144, 0, 0], [-140, 9, 9], [-130, 16, 16], [-112, 23, 25], [-92, 29, 32],
    [-76, 31, 36], [-70, 32, 38], [-66, 30, 37], [-61, 32, 39], [-44, 33, 43],
    [-24, 33, 44], [-5, 30, 41], [14, 26, 36], [31, 21, 30], [54, 14, 22],
    [72, 9, 15], [90, 6, 12], [101, 4, 10], [105, 0, 0],
  ] as const
  body.strip(profile.length, 40, (j, a) => {
    const [x, w, h] = profile[j]!
    const c = Math.cos(a)
    const stripe = id === 'trout' && j > 6 && Math.abs(c) < .19
    const bar = id === 'tilapia' && j >= 8 && j % 2 === 0 && c > -.55
    const colour = stripe ? fin : c > .68 ? back : c < -.5 ? '#ffeac1' : flank
    body.vertex(x, c * h * depth, w * Math.sin(a), colour, bar || j === 7 ? .68 : .93 + .09 * c)
  })
  function finRay(x: number, y: number, z: number, end: number, tip: number, spread: number,
    width: number, height: number, colour: string) {
    body.strip(11, 12, (i, a) => {
      const t = i / 10
      const r = i === 10 ? 0 : .95 + .15 * Math.sin(t * 15)
      body.vertex(x + (end - x) * t + Math.cos(a) * width * r,
        (y + (tip - y) * t + Math.cos(a) * height * r) * depth,
        z + spread * t + Math.sin(a) * r * 2.3, colour, .94 + .11 * Math.cos(4 * a))
    })
  }
  // Forked tail, swept dorsal and pelvic fins.
  for (let i = -7; i <= 7; i++) {
    const t = i / 7
    finRay(85, 8 * t, 0, 131 + t*t*20, t * 41, 0, 0, 3.6, fin)
  }
  for (let i = 0; i < 11; i++) {
    finRay(-53 + i * 8, 28 - i, 0, -29 + i * 7, 65 - i * 3.2, 0, 5, 0, back)
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) finRay(-64, -3-i*2, side*30, -23-i*2, -19-i*4, side*5, 4, 1, fin)
    finRay(8, -26, 0, 32, -52, side*12, 11, 0, fin)
    function dot(x: number, y: number, z: number, r: number, color: string) {
      body.strip(9, 16, (j, a) => {
        const b = Math.PI * j / 8
        body.vertex(x - r * Math.cos(b), y * depth + r * Math.cos(a) * Math.sin(b),
          z * side + r * Math.sin(a) * Math.sin(b), color)
      })
    }
    dot(-109, 6, 22, 8.4, '#ffc667')
    dot(-110, 6, 25, 6.4, '#162e2e')
    dot(-112, 9, 30, 1.6, '#fff9df')
    body.tube([[-143, -3, 2 * side, 1], [-136, -5, 11 * side, 1.35], [-124, -4, 19 * side, .3]], back)
    if (id === 'carp') body.tube([[-135, -4, 10*side, 1.45], [-131, -16, 15*side, 1], [-126, -23, 16*side, .25]], fin)
    for (let i = 8; i < 16; i++) {
      const [x, w, h] = profile[i]!
      for (let k = 0; k < 4; k++) {
        const u = .65 - .23*k - .08*(i%2)
        if (id === 'trout') dot(x, h*u, w*Math.sqrt(1-u*u), 1.7, back)
        else {
          const z = side*w*Math.sqrt(1-u*u)
          body.tube([[x-1,h*u*depth-3,z,.25],[x+2,h*u*depth,z+.4*side,.68],[x-1,h*u*depth+3,z,.25]], '#faf0bf', 5)
        }
      }
    }
  }
  const geometry = body.finish()
  const p = geometry.attributes.position!
  const rest = p.array.slice()
  const mesh = new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, roughness: .39, side: DoubleSide }))
  mesh.visible = false
  function flex(phase: number, strength: number) {
    for (let i = 0; i < p.count; i++) {
      const x = rest[3*i]!
      if (x < .014) continue
      const a = (x - .014) / .14
      p.setZ(i, rest[3*i+2]! + a*a*strength*Math.sin(phase - 1.5*a))
    }
    p.needsUpdate = true
  }
  return { mesh, flex, depth }
}

type Hand = ReturnType<typeof handModels>['left'] & {
  socket: Group
  solve: (grip: number, support: number) => void
}

export function landingRig(body: Group, left: Hand, line: ReturnType<typeof tackle>, basket: Mesh) {
  const models = new Map<FishId, ReturnType<typeof specimen>>()
  const hand = new Vector3(), target = new Vector3(), water = new Vector3(), origin = new Vector3()
  const inverse = new Quaternion()
  const rotation = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), -Math.PI / 2)
  // Share the basket geometry only. Its temporary crop contents stay with slot 4.
  const creel = new Mesh(basket.geometry, basket.material)
  creel.rotation.set(-Math.PI / 2, .08, Math.PI / 2, 'YXZ')
  creel.visible = false
  body.add(creel)
  let held: Catch | null = null
  let elapsed = 0, departing = 0, kept = 0
  let choice: 'keep' | 'release' | undefined
  let current: ReturnType<typeof specimen> | undefined
  let cue: 'keep' | 'release' | undefined
  function obtain(id: FishId) {
    let model = models.get(id)
    if (!model) {
      model = specimen(id)
      models.set(id, model)
      body.add(model.mesh)
    }
    return model
  }
  function update(session: FarmSession, camera: PerspectiveCamera, equipped: boolean, dt: number, steady: boolean) {
    const f = session.fishing, pending = session.farm.pendingCatch
    cue = undefined
    if (current) current.mesh.visible = false
    creel.visible = false
    if (!equipped || !f.origin || (f.phase !== 'Caught' && f.phase !== 'Idle')) {
      held = null
      // A back and a tail break the surface on the same burst as the wake.
      if (equipped && f.phase === 'Reeling' && f.surge > .23) {
        current = obtain(f.species)
        const { mesh, flex } = current
        mesh.visible = true
        const bob = line.bob.position
        body.worldToLocal(mesh.position.copy(bob).setY(line.waterHeight(bob.x,bob.z)-.082+.112*f.surge))
        mesh.scale.setScalar((.84 + .008 * f.force) / body.scale.x)
        // The submerged silhouette and breaching specimen share a heading.
        const { trail } = line
        mesh.rotation.set(0, Math.atan2(trail.x,trail.y) + Math.PI/2, -.12)
        mesh.quaternion.premultiply(inverse.copy(body.quaternion).invert())
        flex(f.elapsed * 20, .048 * f.surge)
      }
      return
    }
    if (f.phase === 'Caught' && pending && pending !== held) {
      held = pending
      elapsed = departing = 0
      choice = undefined
      kept = session.farm.journal[held.species]!.kept
      current = obtain(held.species)
      origin.copy(line.bob.position)
      const q = along(f.origin, 3)
      water.set(q.x, 0, q.z)
    }
    if (!held || !current) return
    // Caught survives a slow write, even when the tentative farm has no
    // pendingCatch. Only restore(null) from a successful commit frees the fish.
    if (!choice && f.phase === 'Idle' && !pending && !session.savingCatch && session.status === 'ready') {
      choice = session.farm.journal[held.species]!.kept > kept ? 'keep' : 'release'
    }
    elapsed += Math.min(dt, 1 / 12)
    const previous = departing
    if (choice && elapsed > .65) departing += Math.min(dt, 1 / 12)
    if (previous < .74 && departing >= .74) cue = choice
    if (departing >= 1.25) {
      held = null
      return
    }
    const lift = ease(elapsed / .65)
    const support = ease((elapsed - .085) / .32) * (1 - ease((departing - .34) / .48))
    const keep = choice === 'keep'
    const offer = ease(departing / .32)
    const drop = ease((departing - .27) / .47)
    const size = Math.min(.98, .56 + held.cm / 125, camera.aspect * 1.1)
    const x = Math.min(.13, .068 * camera.aspect)
    const y = camera.aspect < 1 ? -.085 : -.022
    hand.set(x + offer * (keep ? .06 : .016), y - .12 * (1 - lift) - offer * (keep ? .032 : .015),
      -.405 - offer * (keep ? .012 : .084))
    left.socket.position.lerp(hand, support)
    left.socket.quaternion.slerp(rotation, support)
    left.hand.rotation.y *= 1 - support
    if (support) {
      left.curl(.15 + .29 * lift * (1 - offer), 0, 0, 'cradle')
      left.solve(.17 * lift, .46 * support)
    }
    const { mesh, flex, depth } = current
    if (keep) {
      creel.visible = departing > 0 && departing < 1.12
      creel.position.set(-x - .06, -.045 - .45 * (1 - offer + ease((departing - .76) / .36)), -.42)
    }
    mesh.visible = drop < 1
    if (lift < 1) line.landing(origin,elapsed,steady,false)
    if (!mesh.visible) {
      if (!keep) line.landing(water,departing-.74,steady,true)
      return
    }
    const onWater = 1 - lift + (keep ? 0 : drop)
    mesh.scale.setScalar(size * (1 + onWater * (1 / body.scale.x - 1)))
    mesh.position.set(-hand.x, hand.y + .044 * depth * size - .013, hand.z - .002)
    if (lift < 1) {
      body.worldToLocal(target.copy(origin))
      mesh.position.lerp(target, 1 - lift)
      mesh.position.y += .16 * Math.sin(Math.PI * lift)
    }
    if (keep) {
      mesh.position.lerp(creel.position, drop)
      mesh.position.y -= .158 * drop
    } else if (drop) {
      water.y = line.waterHeight(water.x,water.z)
      body.worldToLocal(target.copy(water))
      mesh.position.lerp(target, drop)
      mesh.position.y += .21 * Math.sin(Math.PI * drop)
    }
    mesh.rotation.set(0, -.11 + (keep ? .16 : -1.23)*drop, -.09 + (1-lift)*.92 + .37*drop)
    flex(elapsed * 16, (steady ? 0 : .012) + (1 - lift + drop) * .032)
  }
  return {
    update, creel,
    // The roll is already settled when the float lands. Keep the cached
    // specimen hidden until update() actually presents it.
    prepare(id: FishId) {
      if (!models.has(id)) return obtain(id).mesh
    },
    get cue() { return cue },
    get follow() { return 1 - ease((departing - .82) / .43) },
    get fish() { return current?.mesh },
    get active() { return !!held },
    get lifting() { return !!held && elapsed < 1.2 },
  }
}
