import { Group } from 'three'
import { Moments } from '../../world/moments'
import type { NatureFrame } from './frame'
import type { lighting } from '../lighting'
import { mist } from './mist'
import { fireflies } from './fireflies'
import { butterflies } from './butterflies'
import { birds } from './birds'

// Retain timing, habitats and perches through adaptive quality changes.
// Each pool is built at first use, outside the initial scene warmup.
export function livingNature(seed: number) {
  const moments = new Moments(seed)
  const group = new Group()
  group.name = 'Living nature'
  function pool(create: () => { group: Group, update(frame: NatureFrame): void }) {
    let effect: ReturnType<typeof create> | undefined
    return (frame: NatureFrame, strength: number) => {
      if (!effect) {
        if (!strength) return
        effect = create()
        group.add(effect.group)
      }
      frame.strength = strength
      effect.update(frame)
    }
  }
  const insects = pool(fireflies), haze = pool(mist), wings = pool(butterflies), flock = pool(birds)
  function update(frame: NatureFrame, uniforms: ReturnType<typeof lighting>['uniforms']) {
    uniforms.bow.value.set(moments.rainbow,moments.bowOffset)
    const travel = moments.progress*.56
    uniforms.streak.value.set(moments.startX+.28-travel, moments.startY+travel*moments.slope,
      moments.slope,moments.meteor)
    insects(frame,moments.fireflies)
    haze(frame,moments.mist)
    wings(frame,moments.butterflies)
    flock(frame,moments.birds)
  }
  return { group, moments, update }
}
