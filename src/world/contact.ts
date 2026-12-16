import type { Action } from '../farm/farm'
import type { Effect } from '../farm/session'
import type { Point } from './layout'
import { contactDelay } from '../animals/gesture'

// Active seconds. Instant farm commands still apply on the input tick.
// These offsets time the visible stroke, never the inventory mutation.
// First positive flow at the rose on the sixteenth 60 Hz step after a pour.
export const impact = { till: .48, water: 16 / 60, sow: .144, feed: .144, pick: .24, remove: .24, irrigate: .21 }
export type ObjectSound = 'latch' | 'slide' | 'wood' | 'cloth' | 'click' | 'lift' | 'pour' | 'sip' | 'china'
type Kind = ObjectSound | Action | 'care' | 'gather' | 'irrigate'
type State = 'started' | 'cancelled' | 'denied' | 'applied' | 'saved' | 'failed'
export type Intent = {
  readonly serial: number
  readonly press: number
  readonly action: Kind
  readonly id: string
  readonly slot: number
  readonly start: number
  state: State
  revision?: number
}

export type Contact = Point & {
  intent: Intent
  material: 'soil' | 'water' | 'plant' | 'animal' | 'wood'
  at: number
  due: number
  effect?: Effect
}

function push<T>(queue: T[], value: T, capacity = 32) {
  if (queue.length === capacity) queue.shift()
  queue.push(value)
}

// One per FarmSession. Only presentation data is bounded or discarded.
// A snapshot takes its own batch before awaiting IndexedDB.
export class Contacts {
  private serial = 0
  private open = new WeakSet<Intent>()
  private pending: Contact[] = []
  private sounds: Contact[] = []
  private harvest: Effect[] = []
  last?: Intent

  begin(action: Kind, id: string, slot: number, start: number, press = 0): Intent {
    const intent: Intent = { serial: ++this.serial, press, action, id, slot, start, state: 'started' }
    this.open.add(intent)
    this.last = intent
    return intent
  }

  accepts(intent: Intent, action: Kind, id: string) {
    return this.open.has(intent) && intent.state === 'started' && intent.action === action && intent.id === id
  }

  cancel(intent: Intent, state: 'cancelled' | 'denied' = 'cancelled') {
    if (this.open.delete(intent)) intent.state = state
  }

  apply(intent: Intent, point: Point, at: number, effect?: Effect, animal = false) {
    if (intent.state !== 'started' || !this.open.delete(intent)) return false
    intent.state = 'applied'
    const action = intent.action
    const offset = action === 'till' || action === 'water' || action === 'sow' || action === 'feed' || action === 'irrigate'
      ? impact[action] : 0
    const contact: Contact = {
      intent, at, due: at + offset, x: point.x, z: point.z,
      material: action === 'water' || action === 'irrigate' || intent.id === 'pond' || intent.id.endsWith('-water')
        ? 'water' : animal || action === 'gather' ? 'animal' : action === 'care' ? 'wood'
        : action === 'pick' || action === 'remove' ? 'plant' : 'soil',
    }
    if (effect) contact.effect = effect
    push(this.pending, contact)
    push(this.sounds, contact)
    return true
  }

  // Local fixtures only emit a cue. Never attach them to a farm write.
  local(body: Point & { id: string }, sound: ObjectSound, at: number, press: number) {
    const intent = this.begin(sound, body.id, 0, at, press)
    this.open.delete(intent)
    intent.state = 'applied'
    push(this.sounds, { intent, at, due: at, x: body.x, z: body.z, material: 'wood' })
  }

  stop() {
    this.sounds.length = 0
  }

  take(now: number, presentation = false) {
    for (let i = 0; i < this.sounds.length; i++) {
      const cue = this.sounds[i]!
      const action = cue.intent.action
      // PB-02 exposes the immediate harvest receipt. Delay just the leaf
      // sound and haptic until detachment, independently of disk latency.
      const delay = !presentation ? 0 : action === 'pick' || action === 'remove' ? impact[action] :
        action === 'care' ? contactDelay(cue.intent.id) : 0
      if (cue.due + delay <= now + 1e-8) return this.sounds.splice(i, 1)[0]
    }
  }

  snapshot() {
    const batch = this.pending
    this.pending = []
    return batch
  }

  settle(batch: Contact[], revision: number | null, now: number) {
    for (const { intent, effect } of batch) {
      if (intent.state !== 'applied') continue
      if (revision === null) intent.state = 'failed'
      else {
        intent.state = 'saved'
        intent.revision = revision
        if (effect?.action === 'pick') push(this.harvest, { ...effect, start: now }, 8)
      }
    }
  }

  takeHarvest() {
    return this.harvest.shift()
  }
}
