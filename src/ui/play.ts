import { FarmSession } from '../farm/session'
import { openWriter } from '../persistence/world'
import { Wake } from '../world/wake'

// Direct boot now. A future New Game / Continue action creates one of
// these after replacement succeeds, never from a component initializer.
export class PlayRequest {
  readonly wake = new Wake()
  refresh = () => {}
  panel: (name: 'shop' | 'storage' | 'kitchen' | 'decor') => void = () => {}
  readonly session = new FarmSession(() => this.refresh(), name => this.panel(name))
  private loading?: Promise<void>
  private restore?: Promise<void>

  load() {
    this.loading ??= this.session.load(openWriter).then(() => { performance.mark('farm:loaded') })
    return this.loading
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
