import { describe, expect, it, vi } from 'vitest'
import { storage } from '../../src/config'
import { resolve } from '../../src/core/environment'
import { defaultMix } from '../../src/audio/mixer'
import { direction, soundField } from '../../src/audio/soundscape'
import { loadSettings, saveSettings } from '../../src/persistence/settings'
import { Surroundings } from '../../src/world/surroundings'
import { expanded } from '../fullFarm'

describe('08D', () => {
  const room = { draft:0, crackle:0, door:{ progress:0 } }
  it('W06 W07 exposure follows enabled upper roofs, door, draft and fire', () => {
    const air = new Surroundings(false)
    air.cover = air.rain = air.wind = 1
    const eye = {x:2.18,z:2.5,yaw:0}
    const cabin = soundField(air,eye,room)
    expect(cabin).toMatchObject({cabin:true,glass:false,roof:1,fire:0})
    expect(cabin.rain).toBeLessThan(.2)
    expect(soundField(air,eye,{...room,door:{progress:1}}).rain).toBeGreaterThan(.5)
    const warm = soundField(air,eye,{...room,draft:1,crackle:.8})
    expect(warm.breeze).toBeGreaterThan(cabin.breeze)
    expect(warm.fire).toBe(.8)
    expect(warm.firePan).toBeGreaterThan(0)
    expect(soundField(air,{...eye,x:14,z:14},room)).toMatchObject({glass:true,roof:1})
    expect(air.shelter.roofAt(-21,33)).toBe('')
    air.shelter.sync(expanded().unlocks)
    expect(air.shelter.roofAt(-21,33)).toBe('cow')
    expect(soundField(air,{...eye,x:-21,z:33},room).rain).toBeGreaterThan(cabin.rain)
  })

  it('ENV-06 W08 birds yield to insects on the same 14 second fade as light', () => {
    const air = new Surroundings(false)
    const eye = {x:0,z:-18,yaw:0}
    const sample = {minute:0,seed:808,windMps:2}
    air.sky.advance(resolve(sample,600),0)
    const day = soundField(air,eye,room)
    const night = resolve(sample,1260)
    air.sky.advance(night,7)
    const mid = soundField(air,eye,room)
    air.sky.advance(night,7)
    const dark = soundField(air,eye,room)
    expect(day.crickets).toBe(0)
    expect(mid.crickets).toBeCloseTo(.5)
    expect(mid.birds).toBeLessThan(day.birds)
    expect(dark.birds).toBe(0)
    expect(dark.crickets).toBe(1)
    air.rain = 1
    expect(soundField(air,eye,room).crickets).toBe(0)
  })

  it('W03 water falls off at both shores and pans with the listener', () => {
    const air = new Surroundings(false)
    const at = (x:number,z:number,yaw=0) => soundField(air,{x,z,yaw},room)
    expect(at(0,-18).water).toBeGreaterThan(at(0,0).water)
    expect(at(14,12).water).toBe(0)
    expect(at(34,5).water).toBeGreaterThan(0)
    expect(at(34,5).waterPan).toBeGreaterThan(.9)
    expect(at(34,5,Math.PI).waterPan).toBeLessThan(-.9)
    expect(direction({x:0,z:0,yaw:0},0,0)).toBe(0)
  })

  it('UX-05 W13 reads legacy settings and guards revisions and invalid levels', () => {
    let raw = JSON.stringify({schemaVersion:1,revision:4,savedAt:1,data:{sensitivity:1.5}})
    vi.stubGlobal('localStorage',{getItem:()=>raw,setItem:(key:string,value:string)=>{
      expect(key).toBe(storage.settings)
      raw = value
    }})
    try {
      expect(loadSettings().audio).toEqual(defaultMix)
      const audio = {master:100,ambient:0,sfx:26,muted:true}
      expect(saveSettings(1.5,false,false,4,{audio})).toBe(true)
      const saved = raw
      expect(saveSettings(1,false,false,4)).toBe(false)
      for (const master of [-1,NaN,2.5,101])
        expect(saveSettings(1,false,false,5,{audio:{...audio,master}})).toBe(false)
      expect(raw).toBe(saved)
      expect(saveSettings(1,false,false,5)).toBe(true)
      expect(loadSettings().audio).toEqual(audio)
    } finally { vi.unstubAllGlobals() }
  })
})
