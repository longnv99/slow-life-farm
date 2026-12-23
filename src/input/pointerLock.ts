export type LookState = 'unlocked' | 'requesting' | 'locked' | 'releasing' | 'denied' | 'unsupported'

// Lives as long as the scene, including when a dialog temporarily owns input.
// Only one native request may be outstanding: legacy implementations return
// void and their document events carry no request identifier.
export class PointerLook {
  private state: LookState = 'unlocked'
  private requestId = 0
  private exiting = false
  private readonly events = new AbortController()
  private readonly area: HTMLElement
  private readonly notify: (state: LookState) => void
  interrupt?: () => void

  constructor(area: HTMLElement, notify: (state: LookState) => void) {
    this.area = area
    this.notify = notify
    const { signal } = this.events
    document.addEventListener('pointerlockchange', () => this.sync(), { signal })
    document.addEventListener('pointerlockerror', () => this.failed(), { signal })
    this.set(typeof area.requestPointerLock === 'function' && typeof document.exitPointerLock === 'function'
      ? 'unlocked' : 'unsupported')
  }

  private set(state: LookState) {
    this.state = state
    if (state !== 'releasing') this.exiting = false
    if (!this.events.signal.aborted) this.notify(state)
  }

  get locked() {
    return this.state === 'locked' && document.pointerLockElement === this.area
  }

  private sync() {
    if (document.pointerLockElement === this.area) {
      if (this.locked) return
      if (this.state === 'requesting' && this.interrupt && !document.hidden) {
        if (document.activeElement && document.activeElement instanceof HTMLElement) document.activeElement.blur()
        this.set('locked')
      } else this.exit()
    } else if (this.state === 'locked' || this.state === 'releasing') {
      if (this.state === 'locked') this.interrupt?.()
      this.set('unlocked')
    }
  }

  private failed() {
    if (this.state === 'requesting') this.set('denied')
    else if (this.state === 'releasing') this.sync()
  }

  // Return true when the press belongs to the browser, never to gameplay.
  consume(event: PointerEvent, retry: boolean) {
    if (this.locked) return false
    if (this.state === 'unsupported' || (this.state === 'denied' && !retry)) return false
    if (this.state !== 'unlocked' && this.state !== 'denied') return true
    if (event.pointerType !== 'mouse' || !event.isTrusted || event.button !== 0 ||
        document.hidden || !this.interrupt || document.pointerLockElement) return true
    this.set('requesting')
    const id = ++this.requestId
    try {
      this.area.requestPointerLock()?.then(
        () => { if (id === this.requestId) this.sync() },
        () => { if (id === this.requestId) this.failed() },
      )
    } catch {
      this.failed()
    }
    return true
  }

  retry() {
    if (this.state === 'denied') this.set('unlocked')
  }

  private exit() {
    // The Promise and pointerlockchange may both observe the same late grant.
    if (this.exiting) return
    this.exiting = true
    this.set('releasing')
    document.exitPointerLock()
  }

  release() {
    if (this.state !== 'requesting' && this.state !== 'locked') return false
    this.interrupt?.()
    // A pending request cannot be cancelled. Reject its eventual grant.
    if (document.pointerLockElement === this.area) this.exit()
    else this.set(this.state === 'requesting' ? 'releasing' : 'unlocked')
    return true
  }

  dispose() {
    this.events.abort()
    this.release()
    delete this.interrupt
  }
}
