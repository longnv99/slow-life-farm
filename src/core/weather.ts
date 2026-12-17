import { EnvironmentClock, mockEnvironment, resolve, type EnvironmentSnapshot } from './environment'
import { approximate, conditions, dalat, forecastUrl, parseForecast, policy, readCache, region, type Cached } from './meteo'

export type Mode = 'da-lat' | 'local' | 'creative'
export type Creative = { minute: number, rain: boolean, windMps: number }
type Access = 'idle' | 'asking' | 'allowed' | 'denied' | 'unavailable'

export class WeatherService {
  private readonly simulation: EnvironmentClock
  private pinned: boolean
  private active = false
  private generation = 0
  private locationId = 0
  private pending?: AbortController
  private timeout = 0
  private next = 0
  private live = false
  private lastKey = ''
  private entry: Cached | undefined
  private home: Cached | undefined
  private point = dalat
  private minute = region('Asia/Ho_Chi_Minh')
  private permission: PermissionStatus | undefined
  private sample: EnvironmentSnapshot
  private selected: Mode = 'da-lat'
  access: Access = 'idle'
  creative: Creative = { minute: 600, rain: false, windMps: 2 }
  notice = ''

  constructor(private readonly notify: () => void, view: string | null) {
    const fixture = mockEnvironment(view)
    this.pinned = !!fixture.fixed
    this.simulation = new EnvironmentClock(fixture)
    this.sample = this.simulation.read()
  }

  get mode() { return this.selected }
  get busy() { return !!this.pending }
  read() { return this.sample }

  start() {
    this.home = readCache(Date.now())
    if (!this.pinned) this.useHome()
    const timer = window.setInterval(this.update, 1000)
    window.addEventListener('online', this.update)
    window.addEventListener('offline', this.disconnect)
    window.addEventListener('pagehide', this.cancel)
    document.addEventListener('visibilitychange', this.update)
    return () => {
      this.cancel()
      this.unwatch()
      window.clearInterval(timer)
      window.removeEventListener('online', this.update)
      window.removeEventListener('offline', this.disconnect)
      window.removeEventListener('pagehide', this.cancel)
      document.removeEventListener('visibilitychange', this.update)
    }
  }

  setActive(value: boolean) {
    this.active = value
    this.update()
  }

  private cancel = () => {
    this.generation++
    window.clearTimeout(this.timeout)
    this.pending?.abort()
    delete this.pending
  }

  private unwatch() {
    this.locationId++
    this.permission?.removeEventListener('change', this.revoked)
    this.permission = undefined
  }

  private revoked = () => {
    if (this.permission?.state !== 'granted') this.useHome('denied')
  }

  private disconnect = () => {
    if (this.pinned || this.mode === 'creative') return
    if (this.pending) this.cancel()
    this.live = false
    this.next = 0
    this.notice = 'Ngoại tuyến'
    this.update()
  }

  private reset(mode: Mode) {
    this.cancel()
    this.unwatch()
    this.selected = mode
    this.pinned = this.live = false
    this.access = 'idle'
    this.point = dalat
    this.entry = undefined
    this.next = 0
    this.notice = this.lastKey = ''
  }

  useHome(access: Access = 'idle') {
    this.reset('da-lat')
    this.access = access
    this.minute = region('Asia/Ho_Chi_Minh')
    this.entry = this.home
    this.next = this.home ? this.home.received + policy.refresh : 0
    this.update()
  }

  edit(change: Partial<Creative> = {}) {
    if (this.mode !== 'creative') this.reset('creative')
    this.creative = { ...this.creative, ...change }
    this.simulation.select({ ...this.creative, seed: 808, fixed: true, mode: 'creative' })
    this.update()
  }

  // Only called by the informed Local button. Geolocation callbacks cannot be aborted.
  local() {
    if (this.mode === 'local') return
    this.reset('local')
    this.access = 'asking'
    this.minute = region(Intl.DateTimeFormat().resolvedOptions().timeZone)
    this.update()
    const id = this.locationId
    try {
      navigator.geolocation.getCurrentPosition(position => {
        if (id !== this.locationId) return
        try { this.point = approximate(position.coords) }
        catch { this.useHome('unavailable'); return }
        this.access = 'allowed'
        this.lastKey = ''
        this.update()
        void navigator.permissions?.query({ name: 'geolocation' }).then(status => {
          if (id !== this.locationId) return
          this.permission = status
          status.addEventListener('change', this.revoked)
          this.revoked()
        }).catch(() => {})
      }, error => {
        if (id === this.locationId) this.useHome(error.code === 1 ? 'denied' : 'unavailable')
      }, { timeout: policy.timeout, enableHighAccuracy: false, maximumAge: 0 })
    } catch { this.useHome('unavailable') }
  }

  private update = () => {
    if (this.pinned) return
    if (this.mode === 'creative') {
      if (this.sample !== this.simulation.read()) {
        this.sample = this.simulation.read()
        this.notify()
      }
      return
    }
    const now = Date.now()
    if (this.entry && now < this.entry.received) {
      this.entry = undefined
      this.next = 0
    }
    if (!navigator.onLine) {
      this.notice = 'Ngoại tuyến'
      this.live = false
    } else {
      if (this.notice === 'Ngoại tuyến') this.notice = ''
      if (this.active && !document.hidden && !this.pending && this.access !== 'asking' &&
          (now >= this.next || this.next - now > policy.refresh)) void this.request()
    }
    const entry = this.entry
    const sampledAtMs = entry ? entry.data.current.time * 1000 : now
    const source = !entry ? 'simulation' : now - sampledAtMs > policy.stale ? 'stale' :
      this.live && now < this.next ? 'live' : 'cache'
    const key = [Math.floor(now / 60000), Math.floor((now - sampledAtMs) / 60000),
      this.notice, this.busy, source, this.access].join('/')
    if (key === this.lastKey) return
    this.lastKey = key
    const local = entry ? conditions(entry.data, now, this.minute) : { minute: this.minute(now) }
    this.sample = resolve({ ...local, mode: this.mode, seed: 808 }, local.minute, {
      sampledAtMs, source, timezone: entry?.data.timezone ?? this.minute.zone,
      temperature: entry?.data.current.temperature_2m,
    })
    this.notify()
  }

  private async request() {
    const id = this.generation
    const controller = this.pending = new AbortController()
    this.notice = ''
    this.live = false
    this.next = Date.now() + policy.refresh
    this.timeout = window.setTimeout(() => {
      this.cancel()
      this.notice = 'Quá 8 giây'
      this.update()
    }, policy.timeout)
    try {
      const response = await fetch(forecastUrl(this.point), {
        signal: controller.signal, credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
      })
      if (!response.ok) throw new Error()
      const raw: unknown = await response.json()
      if (id !== this.generation || !navigator.onLine) return
      const received = Date.now()
      const data = parseForecast(raw, received)
      if (this.mode === 'da-lat' && (data.timezone !== 'Asia/Ho_Chi_Minh' || data.utc_offset_seconds !== 25200)) throw new Error()
      this.minute = region(data.timezone)
      this.entry = { data, received }
      this.next = received + policy.refresh
      this.live = true
      if (this.mode === 'da-lat') {
        this.home = this.entry
        try { localStorage.setItem(policy.cache, JSON.stringify(this.entry)) }
        catch { /* Memory still works. */ }
      }
    } catch {
      if (id === this.generation) this.notice = 'Không lấy được thời tiết'
    } finally {
      if (id === this.generation) {
        window.clearTimeout(this.timeout)
        delete this.pending
        this.update()
      }
    }
  }
}
