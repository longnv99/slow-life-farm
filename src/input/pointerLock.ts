export type LookState = 'unlocked' | 'requesting' | 'locked' | 'releasing' | 'denied' | 'unsupported'

type Pending = { grant?: () => void; fail?: () => void; promise?: boolean }

// Promise callbacks follow the ticket, not the lifetime of a React component.
function observe(result: Promise<void> | void, request: Pending) {
  if (!result) return
  request.promise = true
  result.then(() => request.grant?.(), () => request.fail?.())
}

// A remount may reuse the same DOM node. Retire its old observer before
// requesting again. Neither the ticket nor the document holds the scene.
const retired = new WeakMap<HTMLElement, () => void>()
function retire(target: WeakRef<HTMLElement>, request: Pending) {
  const events = new AbortController()
  const { signal } = events
  const finish = () => {
    events.abort()
    clearTimeout(timer)
    const area = target.deref()
    if (area && retired.get(area) === finish) retired.delete(area)
  }
  const grant = () => {
    const area = target.deref()
    if (!area) return finish()
    if (retired.get(area) !== finish || document.pointerLockElement !== area) return
    finish()
    document.exitPointerLock()
  }
  // A legacy browser may never signal a result if the node was removed.
  // Expire the DOM listeners in either case. A Promise can still settle later.
  const timer = setTimeout(request.promise ? () => events.abort() : finish, 60_000)
  // A change on another element is unrelated. A settled Promise, however,
  // cannot still be waiting for our element if another owner is already set.
  request.grant = () => {
    if (document.pointerLockElement && document.pointerLockElement !== target.deref()) finish()
    else grant()
  }
  request.fail = finish
  document.addEventListener('pointerlockchange', grant, { signal })
  document.addEventListener('pointerlockerror', finish, { signal })
  return finish
}

// Lives as long as the scene, including when a dialog temporarily owns input.
// Only one native request may be outstanding: legacy implementations return
// void and their document events carry no request identifier.
export class PointerLook {
  private state: LookState = 'unlocked'
  private pending?: Pending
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

  private settled() {
    // A change event may have completed a request before its Promise.
    if (!this.pending) return
    delete this.pending.grant
    delete this.pending.fail
    delete this.pending
  }

  private set(state: LookState) {
    if (state !== 'requesting' && state !== 'releasing') this.settled()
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
      } else if (this.pending) this.exit()
    } else if (this.state === 'locked' || this.exiting) {
      if (this.state === 'locked') this.interrupt?.()
      this.set('unlocked')
    }
  }

  private failed() {
    if (this.state === 'requesting') this.set('denied')
    else if (this.state === 'releasing' && this.pending) this.set('unlocked')
  }

  // Return true when the press belongs to the browser, never to gameplay.
  consume(event: PointerEvent, retry: boolean) {
    if (this.locked) return false
    // Native ownership can change before the queued change event arrives.
    if (this.exiting || this.state === 'locked') this.sync()
    if (this.state === 'unsupported' || (this.state === 'denied' && !retry)) return false
    if (this.state !== 'unlocked' && this.state !== 'denied') return true
    if (event.pointerType !== 'mouse' || !event.isTrusted || event.button !== 0 ||
        document.hidden || !this.interrupt || document.pointerLockElement) return true
    retired.get(this.area)?.()
    const request: Pending = {
      grant: () => this.sync(),
      fail: () => this.failed(),
    }
    this.pending = request
    this.set('requesting')
    try {
      observe(this.area.requestPointerLock(), request)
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
    this.settled()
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
    if (this.pending) {
      retired.set(this.area, retire(new WeakRef(this.area), this.pending))
      delete this.pending
    }
  }
}
