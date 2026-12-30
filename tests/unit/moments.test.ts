import { describe, expect, it } from 'vitest'
import { resolve, type EnvironmentSnapshot } from '../../src/core/environment'
import { Atmosphere } from '../../src/world/atmosphere'
import { Moments } from '../../src/world/moments'

function sky(minute: number, change: Partial<Parameters<typeof resolve>[0]> = {}) {
  return resolve({ seed:808, minute, ...change },minute)
}
const noon = sky(720), night = sky(1300), shower = sky(720,{rain:true})
function visit(seed = 53) {
  const weather = new Atmosphere(), moments = new Moments(seed)
  function pass(sample: EnvironmentSnapshot, seconds: number, reduced = false) {
    for (let i=0;i<Math.round(seconds*20);i++) {
      weather.advance(sample,.05)
      moments.advance(.05,sample,weather,reduced)
    }
    return moments
  }
  return { weather, moments, pass }
}

describe('13.3 living nature schedule', () => {
  it.each([299,300,301])('checks the five-second rainbow threshold after %i rain ticks at 60 Hz', ticks => {
    const {weather,moments} = visit(53) // The first eligible clearing wins the rainbow roll.
    for (let i=0;i<ticks+25*60;i++) {
      const sample = i<ticks ? shower : noon
      weather.advance(sample,1/60)
      moments.advance(1/60,sample,weather,false)
    }
    expect(moments.rainbow).toBe(ticks<300 ? 0 : 1)
  })
  it('gives one chance after real rain, waits for sun, fades and observes the cooldown', () => {
    const {pass} = visit()
    expect(pass(noon,30).rainbow).toBe(0)
    pass(shower,3)
    expect(pass(noon,20).rainbow).toBe(0)
    pass(shower,20)
    expect(pass(sky(720,{cloud:89}),30).rainbow).toBe(0)
    expect(pass(noon,11).rainbow).toBeGreaterThan(0)
    expect(pass(noon,1).rainbow).toBeLessThan(1)
    expect(pass(noon,60).rainbow).toBe(1)
    expect(pass(noon,65).rainbow).toBe(0)
    pass(shower,18)
    expect(pass(noon,30).rainbow).toBe(0)
    expect(pass(noon,350).rainbow).toBe(0)
  })
  it('allows a miss, expires an overcast clearing, and yields to a new shower', () => {
    const miss = visit(51)
    miss.pass(shower,10)
    expect(miss.pass(noon,38).rainbow).toBe(0)
    expect(miss.pass(noon,30).rainbow).toBe(0)
    const late = visit()
    late.pass(shower,10)
    late.pass(sky(720,{fog:true}),175)
    expect(late.pass(noon,24).rainbow).toBe(0)
    const wet = visit()
    wet.pass(shower,10)
    expect(wet.pass(noon,25).rainbow).toBe(1)
    expect(wet.pass(shower,1).rainbow).toBeGreaterThan(0)
    expect(wet.pass(shower,4).rainbow).toBe(0)
  })
  it('switches from daylight visitors to intermittent fireflies and leaves the farm clock alone', () => {
    const {pass,weather,moments} = visit()
    expect(pass(noon,20)).toMatchObject({birds:1,butterflies:1,fireflies:0,mist:0})
    expect(pass(shower,5)).toMatchObject({birds:0,butterflies:0,fireflies:0})
    expect(pass(night,30)).toMatchObject({birds:0,butterflies:0,fireflies:1})
    const before = {...moments}
    moments.advance(0,shower,weather,false)
    expect({...moments}).toEqual(before)
    const samples = Array.from({length:200},()=>pass(night,1).fireflies)
    expect(samples).toContain(0)
    expect(samples.slice(samples.indexOf(0))).toContain(1)
    expect(pass(sky(1300,{rain:true}),6).fireflies).toBe(0)
    const dusk = visit()
    expect(dusk.pass(sky(1090),14).fireflies).toBeGreaterThan(.2)
  })
  it('keeps animals solid or absent when creative time stops at dawn', () => {
    const {pass} = visit()
    expect(pass(night,18).fireflies).toBe(1)
    expect(pass(sky(366),30)).toMatchObject({ birds:0, butterflies:0, fireflies:0 })
    expect(pass(sky(360),160).fireflies).toBe(0)
    expect(pass(sky(383),24)).toMatchObject({ birds:1, butterflies:0 })
    expect(pass(sky(401),24)).toMatchObject({ birds:1, butterflies:1 })
  })
  it('uses local sunrise across midnight and remembers a damp night past surface drying', () => {
    const dawn = sky(8,{rise:1435,set:680})
    const wet = visit(), dry = visit()
    wet.pass(sky(1370,{rain:true,rise:1435,set:680}),18)
    wet.pass(sky(1380,{rise:1435,set:680}),40)
    expect(wet.weather.wetness).toBe(0)
    expect(wet.pass(dawn,20).mist).toBeGreaterThan(dry.pass(dawn,20).mist+.4)
    expect(dry.moments.mist).toBeGreaterThan(0)
    expect(wet.pass(sky(91,{rise:1435,set:680}),12).mist).toBe(0)
    expect(wet.pass(noon,20).mist).toBe(0)
  })
  it('reserves isolated streaks or spaced clusters for clear night seconds only', () => {
    const {pass} = visit(52)
    const hidden = [noon,sky(1300,{cloud:67}),sky(1300,{fog:true}),sky(1300,{rain:true})]
    for (const sample of hidden) {
      const overcast = visit(52)
      let peak = 0
      for (let i=0;i<900;i++) peak = Math.max(peak,overcast.pass(sample,.2).meteor)
      expect(peak).toBe(0)
    }
    const starts:number[]=[]
    let glowing = false
    for (let i=0;i<1900;i++) {
      const m = pass(night,.1)
      if (!glowing && m.meteor>0) starts.push(m.time)
      glowing = m.meteor>0
    }
    expect(starts.length).toBeGreaterThanOrEqual(2)
    expect(starts.length).toBeLessThanOrEqual(3)
    expect(starts[1]!-starts[0]!).toBeGreaterThanOrEqual(2.9)
    expect(starts[1]!-starts[0]!).toBeLessThanOrEqual(8.1)
  })
  it('holds the meteor still on Reduce Motion and cancels later streaks under clouds', () => {
    const {pass} = visit(52)
    pass(night,73,true)
    let peak = 0
    for (let i=0;i<25;i++) {
      const m = pass(night,.1,true)
      peak = Math.max(peak,m.meteor)
      expect(m.progress).toBe(.52)
    }
    expect(peak).toBeGreaterThan(.95)
    expect(pass(sky(1300,{cloud:90}),2).meteor).toBe(0)
    for (let i=0;i<30;i++) expect(pass(night,1).meteor).toBe(0)
  })
})
