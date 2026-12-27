export const levels = ['low','medium','high'] as const
export type Level = typeof levels[number]
export type Quality = 'auto' | Level
export function isLevel(value: unknown): value is Level {
  return levels.some(level => level === value)
}

const target = { low:30, medium:45, high:60 }

// Evaluate consecutive one-second windows of active play. A single long
// frame can spoil one window but cannot trigger a multi-second transition.
export class Adaptive {
  private elapsed = 0
  private frames = 0
  private slow = 0
  private stable = 0
  private cooldown = 0

  reset() {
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
    const fps = this.frames / this.elapsed
    this.cooldown = Math.max(0,this.cooldown-this.elapsed)
    const index = levels.indexOf(level)
    const up = levels[index+1], down = levels[index-1]
    this.slow = fps+1e-6 < target[level] ? this.slow+this.elapsed : 0
    this.stable = up && fps+1e-6 >= target[up] ? this.stable+this.elapsed : 0
    this.elapsed = this.frames = 0
    if (this.cooldown > 1e-6) return level
    const next = down && this.slow >= 5-1e-6 ? down : up && this.stable >= 30-1e-6 ? up : level
    if (next !== level) {
      this.cooldown = 15
      this.reset()
    }
    return next
  }
}
