import type { Weather } from '../farm/config'
import type { Water } from '../fishing/config'
import { generator } from '../world/layout'

export type MockEnvironment = Readonly<{
  minute: number
  seed: number
  fixed?: boolean
  mode?: 'da-lat' | 'creative' | 'local'
  storm?: boolean
  rain?: boolean
  hot?: boolean
  fog?: boolean
  windMps?: number
}>

// Only the environmental part of the VISUAL_QUALITY fixtures. No farm or camera overrides.
export const views = {
  V1: { minute: 345, fog: true },
  V2: { minute: 600 },
  V3: { minute: 480 },
  V4: { minute: 1085, windMps: 2 },
  V5: { minute: 840, rain: true, windMps: 3 },
  V6: { minute: 1260 },
} as const

export function mockEnvironment(view: string | null): MockEnvironment {
  const seed = 808
  if (view && Object.hasOwn(views, view))
    return { ...views[view as keyof typeof views], seed, fixed: true }
  return { ...views.V2, seed }
}

const minuteMs = 60_000
const midnight = Date.parse('2026-12-17T00:00:00+07:00')

function phase(minute: number): Water['light'] {
  if (minute < 300 || minute >= 1140) return 'night'
  if (minute < 420) return 'dawn'
  return minute < 1020 ? 'day' : 'dusk'
}

type Reading = {
  sampledAtMs: number
  source: 'live' | 'cache' | 'stale' | 'simulation'
  timezone: string
  temperature: number | undefined
}

export function resolve(sample: MockEnvironment & {
  light?: Water['light'], cloud?: number, direction?: number, rise?: number, set?: number
}, minutes: number, reading?: Reading) {
  const localMinute = minutes % 1440
  const light = sample.light ?? phase(localMinute)
  const rain = !!sample.rain
  const hot = !!sample.hot
  const fog = !!sample.fog
  const weather: Weather = rain ? 'rain' : hot ? 'hot' : 'normal'
  const water: Water = { light, weather: rain ? 'rain' : fog ? 'fog' : hot ? 'hot' : 'clear' }
  const windMps = sample.windMps ?? 1 + 2 * generator(sample.seed + Math.floor(minutes / 15))()
  return Object.freeze({
    version: 1, sampledAtMs: reading?.sampledAtMs ?? midnight + minutes * minuteMs,
    source: reading?.source ?? 'simulation', mode: sample.mode ?? 'da-lat', seed: sample.seed,
    timezone: reading?.timezone, temperature: reading?.temperature,
    cloud: sample.cloud, direction: sample.direction, rise: sample.rise, set: sample.set,
    localMinute, light, rain, hot, fog, windMps,
    ...(sample.storm ? {storm:true} : {}),
    weather, night: light === 'night', water: Object.freeze(water),
  } as const)
}

export type EnvironmentSnapshot = ReturnType<typeof resolve>

// The mock timeline has its own origin. No deltas or elapsed minutes go to the farm.
export class EnvironmentClock {
  private sample!: MockEnvironment
  private origin!: number
  private current!: EnvironmentSnapshot

  constructor(sample = mockEnvironment(null), private readonly now = () => performance.now()) {
    this.select(sample)
  }

  select(sample: MockEnvironment) {
    if (!Number.isInteger(sample.minute) || sample.minute < 0 || sample.minute >= 1440 ||
        !Number.isSafeInteger(sample.seed) ||
        (sample.windMps !== undefined && (!Number.isFinite(sample.windMps) || sample.windMps < 0)))
      throw new RangeError('Invalid mock environment')
    this.sample = { ...sample }
    this.origin = this.now()
    this.current = resolve(sample, sample.minute)
  }

  read(): EnvironmentSnapshot {
    if (this.sample.fixed) return this.current
    const elapsed = Math.max(0, this.now() - this.origin)
    const minutes = this.sample.minute + Math.floor(elapsed / minuteMs)
    if (midnight + minutes * minuteMs !== this.current.sampledAtMs)
      this.current = resolve(this.sample, minutes)
    return this.current
  }
}
