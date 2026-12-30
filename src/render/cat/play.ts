import { MathUtils, Vector3, type Bone, type Group } from 'three'
import { playSeconds, type ButterflyPlay } from '../../companion/play'

const { clamp, damp, lerp, smoothstep } = MathUtils

// The agent moves the feet along the ground. All of the hop, including
// landing compression, lives in the rig so its origin stays on that ground.
export class PlayMotion {
  private readonly target = new Vector3()
  private yaw = 0
  private pitch = 0
  private tilt = 0
  private side = 1
  private reach = 0
  focus = 0
  stalk = 0
  load = 0
  spring = 0
  air = 0

  update(play: ButterflyPlay | undefined, root: Group, dt: number) {
    if (!play || play.stage === 'idle' || (play.reduced && play.stage !== 'watch')) {
      if (!this.focus) return
      // Interrupted by a call, a stroke, a meal or a change in weather.
      const fade = Math.exp(-16 * dt)
      this.focus = this.focus * fade < .001 ? 0 : this.focus * fade
      const release = this.focus ? fade : 0
      this.stalk *= release
      this.load *= release
      this.spring *= release
      this.air *= release
      this.reach *= release
      return
    }
    const { stage, time: t, reduced, side } = play
    const dx = play.x - root.position.x, dz = play.z - root.position.z
    const cos = Math.cos(root.rotation.y), sin = Math.sin(root.rotation.y)
    this.target.set(dx*cos - dz*sin, play.y - root.position.y, dx*sin + dz*cos).divide(root.scale)
    this.focus = damp(this.focus, 1, reduced ? 5 : 10, dt)
    this.side = side
    this.tilt = reduced ? 0 : side * (stage === 'watch' ? .21 * Math.sin(Math.PI * t / playSeconds.watch) : 0)
    this.stalk = damp(this.stalk, +(!reduced && (stage === 'stalk' || stage === 'crouch')), 9, dt)
    this.load = this.spring = this.reach = this.air = 0
    if (reduced) return
    if (stage === 'crouch') this.load = smoothstep(t, 0, playSeconds.crouch * .84)
    if (stage === 'swat') {
      // Push off with the hind feet, arc for 250 ms, then fold the legs
      // as weight comes back down. Sample stage time even on skipped frames.
      const u = clamp((t - .1) / .25, 0, 1)
      this.air = 4 * u * (1 - u)
      this.load = 1 - smoothstep(t, 0, .1)
        + .76 * smoothstep(t, .35, .42) * (1 - smoothstep(t, .42, playSeconds.swat))
      this.spring = smoothstep(t, .025, .16) * (1 - smoothstep(t, .24, .37))
      this.reach = smoothstep(t, .055, .23) * (1 - smoothstep(t, .23, .39))
    }
  }

  look(skull: Group, dt: number, reduced: boolean) {
    const { target, focus, spring, side } = this
    skull.position.x -= .014 * side * spring
    skull.position.y += .012 * focus + .065 * this.air + .018 * spring - .046 * this.stalk - .035 * this.load
    skull.position.z += .014 * this.stalk - .019 * this.load
    const x = target.x - skull.position.x, z = target.z - skull.position.z
    const pitch = Math.atan2(skull.position.y + .011 - target.y, Math.hypot(x,z))
    const speed = reduced ? 5 : 16
    this.yaw = damp(this.yaw, clamp(Math.atan2(x,z), -.92, .92), speed, dt)
    this.pitch = damp(this.pitch, clamp(pitch, -.88, .51), speed, dt)
    skull.rotation.x = lerp(skull.rotation.x, this.pitch, focus)
    skull.rotation.y = lerp(skull.rotation.y, this.yaw, focus)
    skull.rotation.z = lerp(skull.rotation.z, this.tilt - .11 * this.yaw, focus)
  }

  leg(front: boolean, side: number, hip: Vector3, elbow: Vector3, paw: Bone) {
    const { air, spring, load, stalk, reach, target } = this
    const lift = .065 * air + (front ? .041 : .006) * spring
    paw.position.y += lift
    paw.position.z += (front ? .032 : -.027) * spring
    paw.rotation.x += (front ? .31 : .46) * spring
    elbow.y += .54 * lift
    elbow.z += (front ? .016 : -.014) * spring - .023 * load - .012 * stalk
    if (!front || side !== this.side || !reach) return

    // Lead with the wrist, opening the elbow along an arc. Stop short
    // of the butterfly and keep a little space between paw and chin.
    const arc = 4 * reach * (1 - reach)
    const p = paw.position
    p.x = lerp(p.x, side * clamp(side * target.x, .038, .074), reach) + side * .023 * arc
    p.z = lerp(p.z, clamp(target.z - .033, .24, .274), reach) + .047 * arc
    p.y = lerp(p.y, clamp(target.y - .052, .234, .286), reach)
    paw.rotation.x = lerp(paw.rotation.x, -.6, reach)
    paw.rotation.z = side * .32 * reach
    const dy = p.y - hip.y, dz = p.z - hip.z
    const span = Math.max(.001, Math.hypot(dy,dz))
    const bend = Math.sqrt(Math.max(.0004, .09 ** 2 - .25 * span ** 2)) / span
    const weight = smoothstep(reach, 0, .32)
    elbow.x = lerp(elbow.x, (hip.x + p.x) * .5 + side * .02, weight)
    elbow.y = lerp(elbow.y, hip.y + .5 * dy - dz * bend, weight)
    elbow.z = lerp(elbow.z, hip.z + .5 * dz + dy * bend, weight)
  }
}
