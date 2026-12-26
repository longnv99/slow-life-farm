export type LookState = 'unlocked' | 'requesting' | 'locked' | 'releasing' | 'denied' | 'unsupported'

type Pending = { grant?: () => void; fail?: () => void; promise?: boolean }

// Promise callbacks follow the ticket, not the lifetime of a React component.
function observe(result: Promise<void> | void, request: Pending) {
  if (!result) return
  request.promise = true
  result.then(() => request.grant?.(), () => request.fail?.())
}

// Only one retired observer can claim an anonymous document error. A
// legacy claim is tentative if a different request was also outstanding.
const claimed = new WeakMap<Event, WeakRef<HTMLElement> | null>()
const uncertain = new WeakMap<Element, number>()
const observationMs = 60_000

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
  const timer = setTimeout(request.promise ? () => events.abort() : finish, observationMs)
  // A change on another element is unrelated. A settled Promise, however,
  // cannot still be waiting for our element if another owner is already set.
  request.grant = () => {
    if (document.pointerLockElement && document.pointerLockElement !== target.deref()) finish()
    else grant()
  }
  request.fail = finish
  document.addEventListener('pointerlockchange', grant, { signal })
  function onError(event: Event) {
    // A grant already visible on this node rules it out as the failure.
    if (document.pointerLockElement === target.deref()) return grant()
    if (claimed.has(event)) return
    claimed.set(event, request.promise ? null : target)
    document.removeEventListener('pointerlockerror', onError, { capture: true })
    // A different request may have failed. Only the Promise can reject
    // its own ticket. Keep watching for a late grant to this exact node.
    if (!request.promise) finish()
  }
  document.addEventListener('pointerlockerror', onError, { capture: true, signal })
  return finish
}

// Lives as long as the scene, including when a dialog temporarily owns input.
// Only one native request may be outstanding: legacy implementations return
// void and their document events carry no request identifier.
export class PointerLook {
  private state: LookState = 'unlocked'
  private pending?: Pending
  private exiting = false
  private ambiguous?: ReturnType<typeof setTimeout>
  private legacyError?: 'active' | 'cancelled'
  private readonly events = new AbortController()
  private readonly area: HTMLElement
  private readonly notify: (state: LookState) => void
  interrupt?: () => void

  constructor(area: HTMLElement, notify: (state: LookState) => void) {
    this.area = area
    this.notify = notify
    const { signal } = this.events
    document.addEventListener('pointerlockchange', () => this.sync(), { signal })
    document.addEventListener('pointerlockerror', event => this.onError(event), { signal })
    this.set(typeof area.requestPointerLock === 'function' && typeof document.exitPointerLock === 'function'
      ? 'unlocked' : 'unsupported')
  }

  private onError(event: Event) {
    if (!this.pending) return
    if (document.pointerLockElement === this.area) return this.sync()
    const old = claimed.get(event)?.deref()
    if (old) uncertain.set(old, performance.now() + observationMs)
    if (this.pending.promise) return
    if (!claimed.has(event)) return this.legacyFailure()
    // The removed legacy node might never signal. Bound the wait in case
    // this was actually our rejection, with no further event to follow.
    this.ambiguous ??= setTimeout(() => this.legacyFailure(), observationMs)
  }

  private legacyFailure() {
    // A rejection can outlive its Promise and its retired listener. Allow
    // Drag now, but reconcile a subsequent grant to our exact target.
    this.legacyError = this.state === 'requesting' ? 'active' : 'cancelled'
    this.failed()
  }

  private settled() {
    clearTimeout(this.ambiguous)
    delete this.ambiguous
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
    const owner = document.pointerLockElement
    // If the error was ours, a retired legacy target can still be granted.
    // Its own listeners are gone. A new gesture on that node clears this guard.
    if (owner && uncertain.has(owner)) {
      const deadline = uncertain.get(owner)!
      uncertain.delete(owner)
      if (performance.now() < deadline) document.exitPointerLock()
    }
    if (owner === this.area) {
      if (this.locked) return
      const legacy = this.legacyError
      delete this.legacyError
      if ((this.state === 'requesting' || legacy === 'active') && this.interrupt && !document.hidden) {
        if (legacy) this.interrupt() // Cancel a fallback drag before accepting relative movement.
        if (document.activeElement && document.activeElement instanceof HTMLElement) document.activeElement.blur()
        this.set('locked')
      } else if (this.pending || legacy) this.exit()
    } else if (this.state === 'locked' || this.exiting) {
      if (this.state === 'locked') this.interrupt?.()
      this.set('unlocked')
    }
  }

  private failed() {
    if (document.pointerLockElement === this.area) return this.sync()
    if (this.state === 'requesting') this.set('denied')
    else if (this.state === 'releasing' && this.pending) this.set('unlocked')
  }

  // Return true when the press belongs to the browser, never to gameplay.
  consume(event: PointerEvent, retry: boolean) {
    if (this.legacyError && document.pointerLockElement === this.area) this.sync()
    if (this.locked) return false
    // Native ownership can change before the queued change event arrives.
    if (this.state === 'locked') {
      // This press began during loss of ownership. Never use it as a
      // fresh request or as a Drag click after the interrupt.
      this.sync()
      return true
    }
    if (this.exiting) this.sync()
    if (this.state === 'unsupported' || (this.state === 'denied' && !retry)) return false
    if (this.state !== 'unlocked' && this.state !== 'denied') return true
    if (event.pointerType !== 'mouse' || !event.isTrusted || event.button !== 0 ||
        document.hidden || !this.interrupt || document.pointerLockElement) return true
    delete this.legacyError
    uncertain.delete(this.area)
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
    if (this.legacyError) {
      this.legacyError = 'cancelled'
      if (document.pointerLockElement === this.area) {
        this.sync()
        return true
      }
    }
    if (this.state !== 'requesting' && this.state !== 'locked') return false
    this.interrupt?.()
    // A pending request cannot be cancelled. Reject its eventual grant.
    if (document.pointerLockElement === this.area) this.exit()
    else this.set(this.state === 'requesting' ? 'releasing' : 'unlocked')
    return true
  }

  dispose() {
    this.events.abort()
    clearTimeout(this.ambiguous)
    this.release()
    delete this.interrupt
    if (this.pending) {
      retired.set(this.area, retire(new WeakRef(this.area), this.pending))
      delete this.pending
    }
  }
}
