import { FarmSession } from '../farm/session'
import { openWriter } from '../persistence/world'
import { Wake } from '../world/wake'

// Read-only inspection precedes the explicit request to enter the farm.
export class PlayRequest {
  readonly wake = new Wake()
  refresh = () => {}
  panel: (name: 'shop' | 'storage' | 'kitchen' | 'decor') => void = () => {}
  readonly session = new FarmSession(() => this.refresh(), name => this.panel(name))
  entered = false
  starting = false
  private loading?: Promise<void>
  private restore?: Promise<void>

  load() {
    this.loading ??= this.session.load(openWriter).then(() => {
      // Recovery precedes the normal menu and remains in this session after
      // the player resolves a pending catch.
      this.entered = this.session.status !== 'ready' || !!this.session.farm.pendingCatch
      performance.mark('farm:loaded')
      this.refresh()
    })
    return this.loading
  }

  async start(fresh: boolean) {
    if (this.entered || this.starting || !this.session.writable || this.wake.suspended) return false
    this.starting = true
    try {
      const ok = fresh ? await this.session.createBeforePlay() : this.session.hasSave
      this.entered = ok || this.session.status !== 'ready'
      if (ok) performance.mark('farm:enter')
      return ok
    } finally {
      this.starting = false
      this.refresh()
    }
  }

  resumePage() {
    this.restore ??= this.load().then(() => this.session.reacquire(openWriter)).finally(() => {
      delete this.restore
      this.wake.suspended = false
      this.refresh()
    })
    return this.restore
  }
}
