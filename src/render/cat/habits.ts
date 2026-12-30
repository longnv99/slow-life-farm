import { MathUtils, Vector3, type Bone, type Group } from 'three'
import { habits } from '../../companion/habits'
import type { CatPose } from './index'

const { smoothstep, lerp } = MathUtils
const release = (v: number, fade: number) => v > .001 ? v * fade : 0
const swell = (t: number, start: number, rise: number, hold: number, end: number) =>
  smoothstep(t, start, rise) * (1 - smoothstep(t, hold, end))

// One set of controls per rig. Sample the agent's clock even at reduced
// update rates. Fade out only on interruption, e.g. a call during washing.
export class RestMotion {
  private readonly target = new Vector3()
  yawn = 0
  gape = 0
  bow = 0
  reach = 0
  wash = 0
  lick = 0
  wipe = 0
  sweep = 0
  press = 0
  rock = 0
  beat = 0

  update(pose: CatPose, t: number, dt: number, far: boolean) {
    if (!this.yawn && !this.reach && !this.wash && !this.press && !this.gape && !this.bow && !this.lick && !this.wipe &&
        pose !== 'yawn' && pose !== 'stretch' && pose !== 'groom' && pose !== 'knead') return
    const fade = Math.max(0, 1 - dt * 13)
    if (pose === 'yawn' && !far) {
      this.yawn = swell(t,.08,1.28,1.45,habits.yawn)
      this.gape = swell(t,.32,1.19,1.43,2.06)
    } else {
      this.yawn = release(this.yawn, fade)
      this.gape = release(this.gape, fade)
    }
    if (pose === 'stretch') {
      // Reach out first, rock the weight back onto the hind feet, then
      // lift the shoulders before bringing the paws back underneath.
      this.reach = swell(t,.38,1.3,2.12,habits.stretch)
      this.bow = swell(t,.52,1.56,1.92,2.95)
    } else {
      this.reach = release(this.reach, fade)
      this.bow = release(this.bow, fade)
    }
    if (pose === 'groom' && !far) {
      this.wash = swell(t,.15,.82,4.83,habits.groom)
      // The second wash is a little quicker and lighter.
      const first = t < 2.73
      const pass = first ? t : .61 + (t - 2.73) * 1.06
      this.lick = swell(pass,.75,.92,.96,1.16) + swell(pass,1.17,1.32,1.37,1.58)
      this.wipe = swell(pass,1.56,1.96,2.39,2.73)
      if (!first) this.wipe *= .92
      this.sweep = smoothstep(pass,1.94,2.6)
    } else {
      this.wash = release(this.wash, fade)
      this.lick = release(this.lick, fade)
      this.wipe = release(this.wipe, fade)
    }
    if (pose === 'knead' && !far) {
      this.press = swell(t,0,.36,2.08,habits.knead)
      this.beat = Math.sin(t * 7.3 + .4 * Math.sin(t*2.3))
      this.rock = this.press * this.beat
    } else {
      this.press = release(this.press, fade)
      this.rock = this.press * this.beat
    }
  }

  foreleg(side: number, hip: Vector3, elbow: Vector3, paw: Bone, skull: Group) {
    if (this.reach) {
      // Stagger the two reaches by a fraction of a step.
      const reach = this.reach + side * .36 * this.reach * (1 - this.reach)
      const lift = .022 * Math.sin(Math.PI * reach)
      paw.position.z += .123 * reach
      paw.position.y += lift
      paw.position.x += side * .009 * reach
      paw.rotation.x -= lift * 7
      elbow.z += .079 * reach
      elbow.y -= .019 * this.bow
    }
    if (this.press) {
      const raised = Math.max(0, -side * this.beat) * this.press
      const planted = Math.max(0, side * this.beat) * this.press
      paw.position.y += .036 * raised
      paw.position.z += .018 * this.press - .011 * raised
      paw.rotation.x += .32 * raised
      paw.scale.x += .10 * planted
      paw.scale.y -= .08 * planted
      hip.y -= .012 * planted
      elbow.y += .027 * raised - .009 * planted
      elbow.z -= .01 * raised
    }
    if (side === -1 && this.wash) {
      // Work in head space so the paw stays at the muzzle through the lick,
      // arcs past the cheek, then strokes down from just below the ear.
      const { target, wash, wipe, sweep } = this
      target.set(
        lerp(-.006, -.053 + .009*sweep, wipe) - .017 * wipe * (1-wipe)*4,
        lerp(-.044, .019 - .042*sweep, wipe),
        lerp(.053 + .002*this.lick, .017 + .022*sweep, wipe),
      )
      target.multiply(skull.scale).applyQuaternion(skull.quaternion).add(skull.position)
      paw.position.lerp(target,wash)
      paw.rotation.x -= wash * (.85 + .39 * wipe)
      paw.rotation.y += wash * (.23 + .69 * wipe)
      paw.rotation.z += wash * .27
      elbow.x = lerp(elbow.x, -.055 - .024*wipe, wash)
      elbow.y = lerp(elbow.y, .117 + .068*wipe, wash)
      elbow.z = lerp(elbow.z, .116 - .027*wipe, wash)
    }
  }
}
