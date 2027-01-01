import type { PlotAction } from '../farm/plotActions'
import { varieties, type CropId } from '../farm/config'
import { tools } from '../world/layout'
import { preview, timing } from '../config'
import { actions, defaultControls, normalizeKey, type Action } from './controls'

export type Supply = CropId | 'fertilizer'
export function isPlotAction(command: Command | undefined): command is PlotAction {
  return typeof command === 'string' && command.startsWith('plot:')
}

export type Command = PlotAction | 'petCat' | 'stand' | 'act' | 'putAway' | 'rotate' | 'cancel' | 'stopTool' | 'tea' | 'coffee' | 'cocoa' | 'autoLight' | number | { supply: Supply }

export function isFarmTool(command: Command | undefined) {
  return typeof command === 'number' || typeof command === 'object' || isPlotAction(command)
}

export const supplies: Supply[] = [...varieties, 'fertilizer']
export function nextSupply(current: Supply, direction = 1) {
  return supplies[(supplies.indexOf(current) + direction + supplies.length) % supplies.length]!
}

// Options are keyed by command. The first valid entry becomes the new
// default only if the previous command has actually disappeared.
export function choiceIndex<T>(options: readonly (readonly [T, ...unknown[]])[], preferred: T) {
  return Math.max(0, options.findIndex(([id]) => id === preferred))
}

export type ContextChoice = {
  aimId: string
  id: string
  turn: (direction: number) => void
  confirm: () => void
}

export type InputFrame = {
  jump: boolean
  run: boolean
  command: Command | undefined
  aimId?: string
  press?: number
  right: number
  forward: number
  lookX: number
  lookY: number
}

type PointerOwner = { id:number; captured:(() => boolean) | undefined }

export class Input {
  controls = defaultControls
  sensitivity = 1
  stopMotion = false
  touchAim = false
  aimId = ''
  canPour = false
  canSweep = false
  canFish = false
  rodSelected = false
  interrupted: boolean | 'pointer' | 'rotation' = false
  private usePointer: PointerOwner | undefined
  private keys = new Set<string>()
  private pressed = new Set<Action>()
  private runPointer: PointerOwner | undefined
  checkSceneCapture?: () => void
  private toggled = false
  private stickX = 0
  private stickY = 0
  private dx = 0
  private dy = 0
  private press = 0
  private commands: { command: Command; owner?: number; aimId?: string; press?: number }[] = []
  private jumping = false
  private jumpTicks = 0
  private jumpUntil = 0
  private locked = false
  onLock?: () => void
  onRun?: (running: boolean) => void

  action(code: string) {
    const key = normalizeKey(code)
    return actions.find(a => this.controls.bindings[a] === key)
  }

  // Mirror the last rendered tool. A digit, wheel and click may arrive
  // before the next fixed tick. Project queued selections in order.
  inside = false
  slot = 0
  supply: Supply = 'lettuce'
  choice?: ContextChoice

  cycle(direction: number) {
    if (this.locked || this.holding || !direction) return
    let { slot, supply } = this
    for (const {command} of this.commands) {
      if (typeof command === 'number') {
        if (command === 2 && slot === 2) supply = nextSupply(supply)
        slot = command
      } else if (typeof command === 'object') {
        slot = 2
        supply = command.supply
      } else if (command === 'cancel') slot = 0
      else return // Never change tools across an uncommitted action.
    }
    if (this.choice && !this.commands.length) {
      if (this.choice.aimId === this.aimId) this.choice.turn(direction)
    } else if (slot === 2) this.send({ supply: nextSupply(supply, direction) })
    else this.send((slot + direction + tools.length) % tools.length)
  }

  confirmChoice() {
    if (!this.choice || this.commands.some(({ command }) =>
      typeof command === 'number' || typeof command === 'object' || command === 'cancel')) return false
    if (this.choice.aimId === this.aimId && !this.commands.length) this.choice.confirm()
    return true
  }

  private down(action: Action) {
    const code = this.controls.bindings[action]
    return this.keys.has(code) || (code === 'ShiftLeft' && this.keys.has('ShiftRight'))
  }

  get holding() {
    return this.down('act') || !!this.usePointer
  }

  // A slot key and pointerdown can arrive before the next simulation step.
  // Only classify the gesture here. Interaction still validates the cast in order.
  get rod() {
    if (!this.canFish) return false
    for (let i = this.commands.length - 1; i >= 0; i--) {
      const { command } = this.commands[i]!
      if (typeof command === 'number') return command === 5
      if (command === 'cancel' || typeof command === 'object') return false
    }
    return this.rodSelected
  }

  get walkingKeys() {
    return this.down('forward') || this.down('back') || this.down('left') || this.down('right')
  }

  get running() {
    return this.controls.toggleRun ? this.toggled : this.down('run') || !!this.runPointer
  }

  run(id: number, down: boolean, cancelled = false, captured?: () => boolean) {
    if (this.locked) return
    if (down) {
      if (this.runPointer) return
      this.runPointer = { id, captured }
      if (this.controls.toggleRun) this.toggled = !this.toggled
    } else {
      if (this.runPointer?.id !== id) return
      this.runPointer = undefined
      if (cancelled) this.toggled = false
    }
    this.onRun?.(this.running)
  }

  abortHold(id: number) {
    if (this.usePointer?.id !== id) return
    this.usePointer = undefined
    this.commands = this.commands.filter(c => c.owner !== id)
    // Entering Relax removes the hand button while the finger can still
    // be down. Its capture loss ends the hold, not the committed seat.
    if (!this.holding && this.aimId !== 'relax') this.interrupted = true
  }

  // Releasing pending capture can skip both got/lostpointercapture events.
  checkHolds() {
    this.checkSceneCapture?.()
    const run = this.runPointer, use = this.usePointer
    if (run?.captured && !run.captured()) this.run(run.id, false, true)
    if (use?.captured && !use.captured()) this.abortHold(use.id)
  }

  // One owner even when the HUD and the fishing card offer the same action.
  hold(id: number, active: boolean, captured?: () => boolean) {
    if (active && !this.usePointer) {
      this.usePointer = { id, captured }
      this.commands.push({ command: 'act', owner: id, aimId: this.aimId, press: ++this.press })
    } else if (!active && this.usePointer?.id === id) this.usePointer = undefined
  }

  send(command: Command) {
    if (this.inside && isFarmTool(command)) return
    if (command === 'cancel') this.commands.length = 0
    if (command !== 'act') this.jumpTicks = 0
    this.commands.push(command === 'act' || command === 'autoLight' || command === 'rotate' || command === 'putAway' || isPlotAction(command) ? { command, aimId: this.aimId, press: ++this.press } : { command })
  }

  jump(now = performance.now()) {
    if (this.locked) return
    this.jumping = true
    this.jumpUntil = now + preview.jumpBufferMs
  }

  // Only a new press can compete with a pending mouse click.
  key(code: string, down: boolean): Action | undefined {
    const action = this.action(code)
    if (!action || this.keys.has(code) === down) return
    const first = down && !this.down(action)
    const motion = action === 'forward' || action === 'back' || action === 'left' || action === 'right'
    if (this.locked && (motion || action === 'run' || action === 'jump')) return
    if (first && action === 'act' && this.confirmChoice()) return action
    if (down) this.keys.add(code)
    else this.keys.delete(code)
    if (action === 'run') {
      if (first && this.controls.toggleRun) this.toggled = !this.toggled
      this.onRun?.(this.running)
    }
    if (!first) return
    if (this.aimId === 'choose-drink' && (action === 'slot1' || action === 'slot2')) {
      this.send(action === 'slot1' ? 'tea' : 'coffee')
      return action
    }
    // Preserve a short down/up between ticks without extending a sampled hold.
    if (motion || action === 'run') this.pressed.add(action)
    if (action === 'jump') this.jump()
    if (action === 'act' || action === 'cancel') this.send(action)
    if (action !== 'slot7' && action.startsWith('slot')) this.send(Number(action.slice(-1)) - 1)
    return action
  }

  stick(right: number, forward: number) {
    if (this.locked) return
    this.stickX = right
    this.stickY = forward
  }

  look(dx: number, dy: number, touch = false) {
    this.touchAim = touch
    const factor = touch ? this.controls.touchSensitivity : this.sensitivity
    this.dx += dx * factor
    this.dy += dy * factor
  }

  get lookX() { return this.dx }
  get lookY() { return this.dy }

  private axis(action: Action) {
    return Number(this.down(action) || this.pressed.has(action))
  }

  sample(grounded = true, descending = false, now = performance.now()): InputFrame {
    const right = this.stickX + this.axis('right') - this.axis('left')
    const forward = this.stickY + this.axis('forward') - this.axis('back')
    const norm = Math.max(1, Math.hypot(right, forward))
    if (this.jumping && descending && !grounded && now <= this.jumpUntil) {
      this.jumpTicks = Math.ceil(timing.hz * preview.jumpBufferMs / 1000)
    }
    const intent = this.commands.shift()
    const frame: InputFrame = {
      jump: grounded && (this.jumping || (this.jumpTicks > 0 && now <= this.jumpUntil)),
      command: intent?.command,
      run: this.running || (!this.controls.toggleRun && this.pressed.has('run')),
      right: right / norm,
      forward: forward / norm,
      lookX: this.dx,
      lookY: this.dy,
    }
    if (intent?.aimId !== undefined) frame.aimId = intent.aimId
    if (intent?.press !== undefined) frame.press = intent.press
    if (grounded) this.jumpTicks = 0
    else if (this.jumpTicks) this.jumpTicks--
    this.pressed.clear()
    this.dx = this.dy = 0
    this.jumping = false
    return frame
  }

  private clearMotion() {
    this.jumping = this.toggled = false
    this.jumpTicks = this.stickX = this.stickY = 0
    this.pressed.clear()
    this.runPointer = undefined
    for (const code of this.keys) if (this.action(code) !== 'act') this.keys.delete(code)
    this.onRun?.(false)
  }

  setLocked(locked: boolean) {
    if (this.locked === locked) return
    this.locked = locked
    this.clearMotion()
    this.onLock?.()
  }

  clear() {
    this.stopMotion = true
    this.usePointer = undefined
    this.aimId = ''
    this.canPour = false
    this.canSweep = false
    this.commands.length = 0
    this.keys.clear()
    this.clearMotion()
    this.dx = this.dy = 0
  }
}
