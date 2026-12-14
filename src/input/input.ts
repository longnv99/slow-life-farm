export type InputFrame = {
  right: number
  forward: number
  lookX: number
  lookY: number
}

export const movementKeys = ['KeyA', 'KeyD', 'KeyW', 'KeyS']

export class Input {
  private keys = new Set<string>()
  private stickX = 0
  private stickY = 0
  private dx = 0
  private dy = 0

  key(code: string, down: boolean) {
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

  sample(): InputFrame {
    const right = this.stickX + Number(this.keys.has('KeyD')) - Number(this.keys.has('KeyA'))
    const forward = this.stickY + Number(this.keys.has('KeyW')) - Number(this.keys.has('KeyS'))
    const norm = Math.max(1, Math.hypot(right, forward))
    const frame = { right: right / norm, forward: forward / norm, lookX: this.dx, lookY: this.dy }
    this.dx = this.dy = 0
    return frame
  }

  clear() {
    this.keys.clear()
    this.stick(0, 0)
    this.dx = this.dy = 0
  }
}
