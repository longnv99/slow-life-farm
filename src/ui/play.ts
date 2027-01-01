import { FarmSession } from '../farm/session'
import { CloudSync } from '../persistence/cloud'
import { openWriter, type WorldRepository } from '../persistence/world'
import { Wake } from '../world/wake'

// Read-only inspection precedes the explicit request to enter the farm.
export class PlayRequest {
  readonly wake = new Wake()
  refresh = () => {}
  panel: (name: 'library' | 'wall' | 'aquarium' | 'cat' | 'radio' | 'shop' | 'storage' | 'kitchen' | 'decor') => void = () => {}
  readonly session = new FarmSession(() => this.refresh(), name => this.panel(name))
  readonly cloud = new CloudSync(this)
  private writer: WorldRepository|undefined
  private acquire = async () => this.writer = await openWriter()
  entered = false
  starting = false
  private loading?: Promise<void>
  private restore?: Promise<void>

  load() {
    this.loading ??= this.session.load(this.acquire).then(() => {
      if (this.writer) void this.cloud.connect(this.writer)
      performance.mark('farm:loaded')
      this.refresh()
    })
    return this.loading
  }

  async start(fresh: boolean) {
    if (this.entered || this.starting || this.cloud.applying || !this.session.writable || this.wake.suspended) return false
    this.starting = true
    try {
      const ok = fresh ? await this.session.createBeforePlay() : this.session.hasSave
      this.entered = ok
      if (ok) performance.mark('farm:enter')
      return ok
    } finally {
      this.starting = false
      this.refresh()
    }
  }

  resumePage() {
    this.restore ??= this.load().then(() => this.session.reacquire(this.acquire)).finally(() => {
      delete this.restore
      this.wake.suspended = false
      if (this.writer) void this.cloud.connect(this.writer)
      this.refresh()
    })
    return this.restore
  }
}
