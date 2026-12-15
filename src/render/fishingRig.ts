import type { Phase } from '../fishing/fishing'
import type { tackle } from './tackle'

// This is a visual constraint on the existing tackle, never a fishing clock.
// The right hand owns the rod. Solve the left hand after the crank transform.
export function fishingRig({ grip, reelSeat, crank, knob }: ReturnType<typeof tackle>) {
  let reach = 0
  function approach(phase: Phase, dt: number, active: boolean) {
    if (!active) return (reach = 0)
    // Leave the free arm at rest while watching the float. A bite cues
    // the reach, but only the existing winding signal can turn the crank.
    const engage = phase === 'Bite' || phase === 'Reeling'
    reach = Math.min(1, Math.max(0, reach + ((engage ? 1 : -1) * Math.min(dt, 1 / 12)) / 0.38))
    return reach * reach * (3 - 2 * reach)
  }
  return { grip, reelSeat, crank, knob, approach }
}
