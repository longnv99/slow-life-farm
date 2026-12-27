export const levels = ['low','medium','high'] as const
export type Level = typeof levels[number]
export type Quality = 'auto' | Level
export function isLevel(value: unknown): value is Level {
  return levels.some(level => level === value)
}

const target = { low:30, medium:45, high:60 }
const stability = 30
const firstRetry = 180, maxRetry = 900, gain = 1.2
type Retry = { delay: number; after: number; fasterAt: number }

// Evaluate consecutive one-second windows of active play. A single long
// frame can spoil one window but cannot trigger a multi-second transition.
export class Adaptive {
  private elapsed = 0
  private frames = 0
  private slow = 0
  private stable = 0
  private stableFrames = 0
  private faster = 0
  private sustained = 0
  private cooldown = 0
  private active = 0
  private trial: { level: Level; sourceFps: number } | undefined
  private readonly retries: Partial<Record<Level, Retry>> = {}

  // Pausing or preparing a new profile breaks streaks, but must not forget
  // the trial, spend its backoff or turn the next frame into a fresh start.
  reset() {
    this.sustained = this.faster = this.stableFrames = 0
    this.frames = this.elapsed = this.slow = this.stable = 0
  }

  sample(level: Level, dt: number): Level {
    if (!Number.isFinite(dt) || dt <= 0) {
      this.reset()
      return level
    }
    this.frames++
    this.elapsed += Math.min(dt, 1)
    if (this.elapsed < 1-1e-9) return level
    const seconds = this.elapsed, frames = this.frames
    this.elapsed = this.frames = 0
    this.active += seconds
    this.cooldown = Math.max(0, this.cooldown - seconds)
    const fps = frames / seconds + 1e-6
    const index = levels.indexOf(level)
    const up = levels[index+1], down = levels[index-1]
    const retry = up && this.retries[up]
    this.slow = fps < target[level] ? this.slow + seconds : 0
    this.sustained = fps >= target[level] ? this.sustained + seconds : 0
    if (this.trial?.level === level && this.sustained >= stability - 1e-6) {
      delete this.retries[level]
      this.trial = undefined
    }

    const qualifies = up && fps >= target[up]
    this.stable = qualifies ? this.stable + seconds : 0
    this.stableFrames = qualifies ? this.stableFrames + frames : 0
    this.faster = qualifies && retry && fps >= retry.fasterAt ? this.faster + seconds : 0
    if (this.cooldown > 1e-6) return level

    let next = level
    if (down && this.slow >= 5 - 1e-6) {
      // Only a failed promotion penalizes this edge. Never delay a downgrade.
      if (this.trial?.level === level) {
        const previous = this.retries[level]
        const delay = previous ? Math.min(maxRetry, previous.delay * 2) : firstRetry
        this.retries[level] = { delay, after: this.active + delay, fasterAt: this.trial.sourceFps * gain }
      }
      this.trial = undefined
      next = down
    } else if (up && this.stable >= stability - 1e-6) {
      // A refresh cap may hide a real recovery. Allow a bounded periodic
      // probe, or an earlier one after a full streak of improved throughput.
      const early = retry && this.active + 1e-6 < retry.after
      if (early && this.faster < stability - 1e-6) return level
      const sourceFps = Math.max(this.stableFrames / this.stable, early ? retry.fasterAt : 0)
      this.trial = { level: up, sourceFps }
      next = up
    }
    if (next !== level) {
      this.cooldown = 15
      this.reset()
    }
    return next
  }
}
