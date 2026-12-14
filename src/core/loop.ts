import { timing } from '../config'

export type Step = (seconds: number, animalTick: boolean, farmTick: boolean) => void

// Receives only active frame time. Wall time and environmental time never enter this clock.
export class FixedLoop {
  private fraction = 0
  private ticks = 0

  advance(seconds: number, step: Step) {
    if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Invalid frame time')
    this.fraction += seconds * timing.hz
    const due = Math.floor(this.fraction + 1e-9)
    this.fraction = Math.max(0, this.fraction - due)
    const steps = Math.min(due, timing.maxSteps)
    for (let i = 0; i < steps; i++) {
      this.ticks++
      step(1 / timing.hz, this.ticks % (timing.hz / timing.animalHz) === 0,
        this.ticks % (timing.hz / timing.farmHz) === 0)
    }
    return { alpha: this.fraction, dropped: due - steps }
  }
}
