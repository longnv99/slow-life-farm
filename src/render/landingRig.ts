import { Group, Mesh, Quaternion, Vector3, type PerspectiveCamera, type Texture } from 'three'
import type { FarmSession } from '../farm/session'
import { fish, type FishId } from '../fishing/config'
import type { Catch } from '../fishing/journal'
import { along } from '../fishing/cast'
import { ease } from './fishingRig'
import type { handModels } from './handModel'
import { fullness, shoal } from './aquatics/shoal'
import type { tackle } from './tackle'

type Hand = ReturnType<typeof handModels>['left'] & {
  socket: Group
  solve: (grip: number, support: number) => void
}

export function landingRig(body: Group, left: Hand, line: ReturnType<typeof tackle>, basket: Mesh, skin: Texture | null, models?: ArrayBuffer) {
  const model = shoal(skin,models)
  body.add(model.mesh)
  let prepared = '', depth = 1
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
  let current: typeof model | undefined
  let cue: 'keep' | 'release' | undefined
  function obtain(id: FishId, formId = '', cm = 0, grams = 0) {
    const form = formId || fish[id].forms[0]!.formId
    if (prepared !== form) {
      prepared = form
      model.reset([form])
    }
    const bounds = model.detail(false)
    const size = Math.min(.292, .24/(bounds.max.y-bounds.min.y))
    const ratio = cm && grams ? fullness(fish[id].speciesId,cm,grams) : 1
    depth = Math.max(.56,-bounds.min.y*size*ratio/.044)
    model.poses[0]!.makeScale(size,size*ratio,size*ratio)
    model.motions[0]!.w = Number(fish[id].speciesId===23)
    return model
  }
  function flex(phase:number, strength:number) {
    const motion = model.motions[0]!
    motion.x = phase
    motion.y = strength*5.5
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
        current = obtain(f.species,f.formId,f.cm,f.grams)
        const { mesh } = current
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
      current = obtain(held.species,held.specimen?.formId,held.cm,held.kg*1000)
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
    const { mesh } = current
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
    mesh.rotation.set(held.specimen?.speciesId === 28 ? 1.2 : 0, -.11 + (keep ? .16 : -1.23)*drop, -.09 + (1-lift)*.92 + .37*drop)
    flex(elapsed * 16, (steady ? 0 : .012) + (1 - lift + drop) * .032)
  }
  return {
    update, creel,
    // The roll is already settled when the float lands. Keep the cached
    // specimen hidden until update() actually presents it.
    prepare(id: FishId, formId = '') {
      if (prepared === (formId || fish[id].forms[0]!.formId)) return
      const { mesh } = obtain(id,formId)
      mesh.visible = false
      return mesh
    },
    get cue() { return cue },
    get follow() { return 1 - ease((departing - .82) / .43) },
    get fish() { return current?.mesh },
    get active() { return !!held },
    get lifting() { return !!held && elapsed < 1.2 },
  }
}
