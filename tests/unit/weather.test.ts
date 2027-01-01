import { Atmosphere } from '../../src/world/atmosphere'
import { resolve } from '../../src/core/environment'
import { afterEach, expect, it, vi } from 'vitest'
import { policy, parseForecast, conditions, readCache, region } from '../../src/core/meteo'
import { WeatherService } from '../../src/core/weather'
import { now, forecast } from '../weather'
import { FarmSession } from '../../src/farm/session'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function scene() {
  vi.useFakeTimers({ now })
  const store = new Map<string,string>()
  const win = Object.assign(new EventTarget(), { setTimeout, clearTimeout, setInterval, clearInterval })
  const doc = Object.assign(new EventTarget(), { hidden:false })
  const geo = vi.fn()
  const nav = { onLine:true, geolocation:{ getCurrentPosition:geo } }
  const fetch = vi.fn<typeof globalThis.fetch>().mockImplementation(async () => Response.json(forecast()))
  vi.stubGlobal('fetch', fetch)
  vi.stubGlobal('navigator', nav)
  vi.stubGlobal('window', win)
  vi.stubGlobal('document', doc)
  vi.stubGlobal('localStorage', { getItem:store.get.bind(store), setItem:store.set.bind(store) })
  const service = new WeatherService(vi.fn(), null)
  const stop = service.start()
  service.setActive(true)
  return { service, store, fetch, stop, nav, win, doc, geo }
}

it('08B rejects partial, impossible, future and wrong-unit data', () => {
  for (const mutate of [
    (d:ReturnType<typeof forecast>) => d.current_units.wind_speed_10m = 'km/h',
    (d:ReturnType<typeof forecast>) => d.current_units.rain = 'inch',
    (d:ReturnType<typeof forecast>) => d.daily_units.sunset = 'iso8601',
    (d:ReturnType<typeof forecast>) => d.current.weather_code = 98,
    (d:ReturnType<typeof forecast>) => d.current.cloud_cover = 101,
    (d:ReturnType<typeof forecast>) => d.current.time++,
    (d:ReturnType<typeof forecast>) => d.daily.sunrise = [],
    (d:ReturnType<typeof forecast>) => d.timezone = 'Bad/Zone',
    (d:ReturnType<typeof forecast>) => Object.assign(d.current, { rain:null }),
  ]) {
    const d = forecast()
    mutate(d)
    expect(() => parseForecast(d, now)).toThrow()
  }
})

it('08B W09 derives local solar phases, wind and fog from the regional clock', () => {
  const d = forecast()
  Object.assign(d.current, { weather_code:45, wind_speed_10m:45, temperature_2m:30 })
  const sample = parseForecast(d, now)
  const at = (hour:number) => conditions(sample,now+(hour-10)*3600000,region(sample.timezone))
  expect(at(6)).toMatchObject({ minute:360, light:'dawn', fog:true, hot:true, rain:false, windMps:20 })
  expect(at(10).light).toBe('day')
  expect(at(18).light).toBe('dusk')
  expect(at(23).light).toBe('night')
  expect(region('America/New_York')(now)).toBe(1320)
})

it('08B W09 W12 keeps active refresh separate from pause and FarmClock, marks stale after 60 min', async () => {
  const { service, fetch, geo, doc, stop } = scene()
  await vi.advanceTimersByTimeAsync(0)
  const farm = new FarmSession(() => {})
  farm.status = 'ready'
  expect(service.read()).toMatchObject({ source:'live', localMinute:600, weather:'rain',
    water:{ light:'day', weather:'rain' }, direction:92, cloud:90 })
  farm.step(1/60,true,service.read())
  await vi.advanceTimersByTimeAsync(policy.refresh-1)
  expect(fetch).toHaveBeenCalledTimes(1)
  await vi.advanceTimersByTimeAsync(1)
  expect(fetch).toHaveBeenCalledTimes(2)
  service.setActive(false)
  await vi.advanceTimersByTimeAsync(2700000)
  expect(service.read().source).toBe('cache')
  doc.hidden = true
  service.setActive(true)
  await vi.advanceTimersByTimeAsync(1000)
  expect(service.read().source).toBe('stale')
  expect(fetch).toHaveBeenCalledTimes(2)
  doc.hidden = false
  doc.dispatchEvent(new Event('visibilitychange'))
  expect(fetch).toHaveBeenCalledTimes(3)
  expect(geo).not.toHaveBeenCalled()
  expect(farm.farm.farmClock).toBe(1)
  stop()
  expect(vi.getTimerCount()).toBe(0)
})

it('08B W12 offline, reload and invalid storage never manufacture Live', async () => {
  const { service, store, nav, win, stop, fetch } = scene()
  await vi.advanceTimersByTimeAsync(0)
  nav.onLine = false
  win.dispatchEvent(new Event('offline'))
  expect(service.read().source).toBe('cache')
  expect(readCache(now)?.received).toBe(now)
  expect(readCache(now-1)).toBeUndefined()
  stop()
  const again = new WeatherService(vi.fn(), null)
  again.start()
  again.setActive(true)
  expect(again.read().source).toBe('cache')
  store.set(policy.cache,'bad')
  expect(readCache(now)).toBeUndefined()
  const cold = new WeatherService(vi.fn(), null)
  cold.start()
  cold.setActive(true)
  expect(cold.read().source).toBe('simulation')
  expect(fetch).toHaveBeenCalledTimes(1)
})

it('08B W10 W11 ignores late location, denied and revoked permission, keeps only coarse session data', async () => {
  const { service, geo, fetch, store, nav } = scene()
  await vi.advanceTimersByTimeAsync(0)
  const saved = store.get(policy.cache)
  service.local()
  service.local()
  expect(geo).toHaveBeenCalledTimes(1)
  const position = { coords:{ latitude:35.12345, longitude:138.67891 } }
  service.edit()
  geo.mock.calls[0]![0](position)
  expect(service.mode).toBe('creative')
  service.local()
  geo.mock.calls[1]![1]({ code:1 })
  expect(service.mode).toBe('da-lat')
  expect(service.access).toBe('denied')
  const status = Object.assign(new EventTarget(), { state:'granted' })
  Object.assign(nav,{ permissions:{ query:async () => status } })
  service.local()
  geo.mock.calls[2]![0](position)
  await vi.advanceTimersByTimeAsync(0)
  expect(service.read().mode).toBe('local')
  expect(fetch.mock.calls[1]![0]).toContain('latitude=35.1&longitude=138.7&')
  expect(store.size).toBe(1)
  expect(store.get(policy.cache)).toBe(saved)
  status.state = 'denied'
  status.dispatchEvent(new Event('change'))
  expect(service.mode).toBe('da-lat')
})

it('08B W11 aborts on selection and rejects an already parsing response in a later generation', async () => {
  const { service, fetch, store } = scene()
  let finish!: (value:unknown) => void
  fetch.mockResolvedValueOnce({ ok:true, json:() => new Promise(resolve => { finish = resolve }) } as Response)
  service.edit()
  expect(fetch.mock.calls[0]![1]!.signal!.aborted).toBe(true)
  service.useHome()
  await vi.advanceTimersByTimeAsync(0)
  service.edit({ minute:1380, rain:true, windMps:3 })
  finish(forecast())
  await vi.advanceTimersByTimeAsync(2*policy.refresh)
  expect(store.size).toBe(0)
  expect(fetch).toHaveBeenCalledTimes(2)
  expect(service.read()).toMatchObject({ mode:'creative', light:'night', rain:true, windMps:3 })
})

it('08B W12 times out at 8 seconds, keeps cache through 429 and bad JSON, recovers', async () => {
  const { service, fetch } = scene()
  await vi.advanceTimersByTimeAsync(0)
  fetch.mockImplementationOnce(() => new Promise(() => {}))
    .mockResolvedValueOnce(new Response('', { status:429 })).mockResolvedValueOnce(new Response('{'))
  await vi.advanceTimersByTimeAsync(policy.refresh + 7999)
  expect(service.busy).toBe(true)
  await vi.advanceTimersByTimeAsync(1)
  expect(service.notice).toContain('8')
  expect(fetch.mock.calls[1]![1]!.signal!.aborted).toBe(true)
  await vi.advanceTimersByTimeAsync(policy.refresh-8000)
  expect(service.read().source).toBe('cache')
  await vi.advanceTimersByTimeAsync(policy.refresh)
  expect(service.read().source).toBe('cache')
  await vi.advanceTimersByTimeAsync(policy.refresh)
  expect(service.read().source).toBe('live')
})

const position = {coords:{latitude:35.12345,longitude:138.67891}}
it('11.6A one local request while paused, reuse rounded region and never poll until active',async()=>{
  const {service,geo,fetch,store}=scene()
  await vi.advanceTimersByTimeAsync(0)
  service.setActive(false)
  const home=store.get(policy.cache)
  service.local()
  expect(service.access).toBe('asking')
  geo.mock.calls[0]![0](position)
  service.local()
  expect(service.busy).toBe(true)
  expect(service.read().source).toBe('simulation')
  await vi.advanceTimersByTimeAsync(0)
  expect(service.read()).toMatchObject({source:'live',mode:'local'})
  expect(fetch).toHaveBeenCalledTimes(2)
  expect(store.get(policy.cache)).toBe(home)
  service.local()
  service.useHome()
  service.local()
  geo.mock.calls[1]![0](position)
  expect(service.read().source).toBe('cache')
  await vi.advanceTimersByTimeAsync(policy.refresh+1)
  expect(fetch).toHaveBeenCalledTimes(2)
  service.local()
  expect(fetch).toHaveBeenCalledTimes(3)
  expect(geo).toHaveBeenCalledTimes(2)
})

it('11.6A local denial, timeout, unavailable and insecure or unsupported contexts fall back',async()=>{
  const {service,geo,win,nav,fetch}=scene()
  await vi.advanceTimersByTimeAsync(0)
  service.setActive(false)
  for(const [i,reason] of ['denied','unavailable','timeout'].entries()) {
    service.local()
    geo.mock.calls[i]![1]({code:i+1})
    expect(service.mode).toBe('da-lat')
    expect(service.access).toBe(reason)
  }
  Object.assign(win,{isSecureContext:false})
  service.local()
  expect(service.access).toBe('insecure')
  Object.assign(win,{isSecureContext:true})
  Object.assign(nav,{geolocation:undefined})
  service.local()
  expect(service.access).toBe('unsupported')
  expect(geo).toHaveBeenCalledTimes(3)
  expect(fetch).toHaveBeenCalledTimes(1)
})

it('11.6A offline, failed forecast, timeout and retry in panel without new permission',async()=>{
  const {service,geo,fetch,nav,win}=scene()
  await vi.advanceTimersByTimeAsync(0)
  service.setActive(false)
  nav.onLine=false
  win.dispatchEvent(new Event('offline'))
  service.local()
  geo.mock.calls[0]![0](position)
  expect(service.notice).toBe('Ngoại tuyến')
  expect(fetch).toHaveBeenCalledTimes(1)
  nav.onLine=true
  win.dispatchEvent(new Event('online'))
  expect(fetch).toHaveBeenCalledTimes(1)
  fetch.mockResolvedValueOnce(new Response(null,{status:503}))
  service.local()
  await vi.advanceTimersByTimeAsync(0)
  expect(service.notice).toBe('Không lấy được thời tiết')
  expect(service.read().source).toBe('simulation')
  fetch.mockImplementationOnce(()=>new Promise(()=>{}))
  service.local()
  await vi.advanceTimersByTimeAsync(policy.timeout)
  expect(service.notice).toBe('Quá 8 giây')
  service.local()
  await vi.advanceTimersByTimeAsync(0)
  expect(service.read().source).toBe('live')
  expect(geo).toHaveBeenCalledTimes(1)
})

it('11.6A ignores late local forecast after switching to Creative during pause',async()=>{
  const {service,geo,fetch}=scene()
  await vi.advanceTimersByTimeAsync(0)
  service.setActive(false)
  let finish!: (response:Response)=>void
  fetch.mockReturnValueOnce(new Promise(resolve=>{finish=resolve}))
  service.local()
  geo.mock.calls[0]![0](position)
  service.edit()
  finish(Response.json(forecast()))
  await vi.advanceTimersByTimeAsync(0)
  expect(service.read()).toMatchObject({mode:'creative',source:'simulation'})
  expect(service.busy).toBe(false)
})

it('11.6A distinguishes permission from locating and removes the listener on switching modes',async()=>{
  const {service,nav,geo,fetch}=scene()
  await vi.advanceTimersByTimeAsync(0)
  service.setActive(false)
  const status=Object.assign(new EventTarget(),{state:'prompt'})
  const query=vi.fn(async()=>status)
  Object.assign(nav,{permissions:{query}})
  expect(geo).not.toHaveBeenCalled()
  service.local()
  await vi.advanceTimersByTimeAsync(0)
  expect(service.access).toBe('asking')
  status.state='granted'
  status.dispatchEvent(new Event('change'))
  expect(service.access).toBe('locating')
  expect(fetch).toHaveBeenCalledTimes(1)
  service.edit()
  status.state='denied'
  status.dispatchEvent(new Event('change'))
  geo.mock.calls[0]![0](position)
  expect(service.mode).toBe('creative')
  expect(query).toHaveBeenCalledTimes(1)
})

it('Cabin 14 WMO storm light fades independently of the rain used for watering and fishing',()=>{
  const sky = new Atmosphere()
  const read = (code:number)=>{
    const data = forecast()
    data.current.weather_code=code
    const local=conditions(parseForecast(data,now),now,region(data.timezone))
    return resolve({...local,seed:808},local.minute)
  }
  const storm=read(95), rain=read(61)
  expect(storm.water).toEqual(rain.water)
  expect(storm.weather).toBe('rain')
  sky.advance(storm,0)
  expect(sky.value.storm).toBe(1)
  sky.advance(rain,.01)
  expect(sky.value.storm).toBeGreaterThan(.8)
  sky.advance(rain,90)
  expect(sky.value).toMatchObject({rain:1,storm:0})
})
