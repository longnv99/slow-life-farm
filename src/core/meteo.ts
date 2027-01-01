// Only these fields may enter the weather cache. Discard grid coordinates and metadata.
const units = {
  time: 'unixtime', interval: 'seconds', temperature_2m: '°C', relative_humidity_2m: '%',
  apparent_temperature: '°C', precipitation: 'mm', rain: 'mm', weather_code: 'wmo code',
  cloud_cover: '%', wind_speed_10m: 'm/s', wind_direction_10m: '°', is_day: '',
}
const solar = { time: 'unixtime', sunrise: 'unixtime', sunset: 'unixtime' }
const wet = [51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,97,99]
const codes = [0,1,2,3,45,48,71,73,75,77,85,86,...wet]
export const policy = {
  timeout: 8000, refresh: 900_000, stale: 3600_000, hotC: 30, maxWind: 20,
  cache: 'slow-life.weather.da-lat.v1',
}
export const dalat = { latitude: 11.94, longitude: 108.44 }

function check(ok: unknown): asserts ok {
  if (!ok) throw new Error('Invalid weather data')
}

function number(value: unknown, min: number, max: number) {
  check(typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max)
  return value
}

export function approximate({ latitude, longitude }: typeof dalat) {
  return {
    latitude: Math.round(number(latitude, -90, 90) * 10) / 10,
    longitude: Math.round(number(longitude, -180, 180) * 10) / 10,
  }
}

export function forecastUrl(point: typeof dalat) {
  return 'https://api.open-meteo.com/v1/forecast?' + new URLSearchParams({
    latitude: String(point.latitude), longitude: String(point.longitude),
    current: Object.keys(units).slice(2).join(','), daily: 'sunrise,sunset',
    timezone: 'auto', timeformat: 'unixtime', wind_speed_unit: 'ms',
    temperature_unit: 'celsius', precipitation_unit: 'mm', forecast_days: '1',
  })
}

function record(value: unknown): Record<string, unknown> {
  check(value && typeof value === 'object' && !Array.isArray(value))
  return value as Record<string, unknown>
}

function verify(actual: unknown, expected: Record<string,string>) {
  const data = record(actual)
  for (const [key, unit] of Object.entries(expected)) check(data[key] === unit)
}

function seconds(value: unknown) {
  check(Number.isSafeInteger(value))
  return number(value, 1, 9_999_999_999)
}

function first(value: unknown) {
  check(Array.isArray(value) && value.length === 1)
  return seconds(value[0])
}

export function parseForecast(raw: unknown, received: number) {
  const data = record(raw)
  verify(data.current_units, units)
  verify(data.daily_units, solar)
  const timezone = data.timezone
  check(typeof timezone === 'string' && timezone.length <= 64)
  // Validate the IANA name before using it for the regional clock.
  new Intl.DateTimeFormat('en', { timeZone: timezone })
  const offset = number(data.utc_offset_seconds, -43200, 50400)
  check(Number.isInteger(offset))
  const c = record(data.current)
  const d = record(data.daily)
  const time = seconds(c.time)
  const start = first(d.time), sunrise = first(d.sunrise), sunset = first(d.sunset)
  check(time * 1000 <= received && start <= time && time < start + 25 * 3600 &&
    start <= sunrise && sunrise < sunset && sunset <= start + 25 * 3600)
  check(c.is_day === 0 || c.is_day === 1)
  const code = number(c.weather_code, 0, 99)
  check(codes.includes(code))
  return {
    timezone, utc_offset_seconds: offset, current_units: units, daily_units: solar,
    daily: { time: [start], sunrise: [sunrise], sunset: [sunset] },
    current: {
      time, interval: number(c.interval, 1, 3600), weather_code: code, is_day: c.is_day,
      temperature_2m: number(c.temperature_2m, -100, 70),
      relative_humidity_2m: number(c.relative_humidity_2m, 0, 100),
      apparent_temperature: number(c.apparent_temperature, -150, 100),
      precipitation: number(c.precipitation, 0, 2000), rain: number(c.rain, 0, 2000),
      cloud_cover: number(c.cloud_cover, 0, 100),
      wind_speed_10m: number(c.wind_speed_10m, 0, 150),
      wind_direction_10m: number(c.wind_direction_10m, 0, 360),
    },
  }
}

export type Forecast = ReturnType<typeof parseForecast>
export type Cached = { received: number, data: Forecast }

export function readCache(now: number): Cached | undefined {
  try {
    const entry = record(JSON.parse(localStorage.getItem(policy.cache) ?? 'null'))
    const received = number(entry.received, 1, now)
    const data = parseForecast(entry.data, received)
    if (data.timezone === 'Asia/Ho_Chi_Minh' && data.utc_offset_seconds === 25200)
      return { received, data }
  } catch { /* Optional, including in private browsing. */ }
}

export function region(timezone: string) {
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  })
  const minute = (ms: number) => {
    const value = format.format(ms)
    return Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5))
  }
  return Object.assign(minute, { zone: timezone })
}

export function conditions(data: Forecast, now: number, minute: ReturnType<typeof region>) {
  const c = data.current
  const rise = minute(data.daily.sunrise[0]! * 1000)
  const set = minute(data.daily.sunset[0]! * 1000)
  const local = minute(now)
  const near = (event: number) => Math.abs((local - event + 2160) % 1440 - 720) < 60
  const day = rise < set ? local >= rise && local < set : local >= rise || local < set
  const light = near(rise) ? 'dawn' : near(set) ? 'dusk' : day ? 'day' : 'night'
  return {
    ...(c.weather_code>=95 ? {storm:true} : {}),
    minute: local, light, rain: c.rain > 0 || wet.includes(c.weather_code),
    fog: [45,48].includes(c.weather_code), hot: c.temperature_2m >= policy.hotC,
    windMps: Math.min(c.wind_speed_10m, policy.maxWind),
    cloud: c.cloud_cover, direction: c.wind_direction_10m, rise, set,
  } as const
}
