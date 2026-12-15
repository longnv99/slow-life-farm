import type { CropId } from '../farm/config'

export type Supply = CropId | 'fertilizer'
export type Command = 'act' | 'cancel' | number | { supply: Supply }

export type InputFrame = {
  jump: boolean
  run: boolean
  command: Command | undefined
  right: number
  forward: number
  lookX: number
  lookY: number
}

export const movementKeys = [
  'KeyA',
  'KeyD',
  'KeyW',
  'KeyS',
  'ShiftLeft',
  'ShiftRight',
  'Space',
  'KeyE',
  'Digit1',
  'Digit2',
  'Digit3',
  'Digit4',
  'Digit5',
  'Digit6',
]

export class Input {
  stopMotion = false
  canPour = false
  rod = false
  interrupted = false
  abortHold(id: number) {
    if (this.holds.has(id)) {
      this.clear()
      this.interrupted = true
    }
  }
  private holds = new Set<number>()
  get holding() {
    return this.keys.has('KeyE') || this.holds.size > 0
  }

  hold(id: number, active: boolean) {
    if (active) {
      this.holds.add(id)
      this.send('act')
    } else this.holds.delete(id)
  }
  private keys = new Set<string>()
  private stickX = 0
  private stickY = 0
  private dx = 0
  private dy = 0

  private commands: Command[] = []
  private jumping = false

  send(command: Command) {
    if (command === 'cancel') this.commands.length = 0
    this.commands.push(command)
  }

  jump() {
    this.jumping = true
  }

  key(code: string, down: boolean) {
    if (down && !this.keys.has(code)) {
      if (code === 'Space') this.jump()
      if (code === 'KeyE') this.send('act')
      if (code.startsWith('Digit')) this.send(Number(code.slice(-1)) - 1)
    }
    if (down) this.keys.add(code)
    else this.keys.delete(code)
  }

  stick(right: number, forward: number) {
    this.stickX = right
    this.stickY = forward
  }

  look(dx: number, dy: number) {
    this.dx += dx
    this.dy += dy
  }

  // A display frame can arrive before the next simulation tick. Only sample() consumes input.
  get lookX() { return this.dx }
  get lookY() { return this.dy }

  sample(): InputFrame {
    const right = this.stickX + Number(this.keys.has('KeyD')) - Number(this.keys.has('KeyA'))
    const forward = this.stickY + Number(this.keys.has('KeyW')) - Number(this.keys.has('KeyS'))
    const norm = Math.max(1, Math.hypot(right, forward))
    const frame = {
      jump: this.jumping,
      command: this.commands.shift(),
      run: this.keys.has('ShiftLeft') || this.keys.has('ShiftRight'),
      right: right / norm,
      forward: forward / norm,
      lookX: this.dx,
      lookY: this.dy,
    }
    this.dx = this.dy = 0
    this.jumping = false
    return frame
  }

  clear() {
    this.stopMotion = true
    this.holds.clear()
    this.canPour = false
    this.commands.length = 0
    this.jumping = false
    this.keys.clear()
    this.stick(0, 0)
    this.dx = this.dy = 0
  }
}
