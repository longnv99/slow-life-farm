import { expect, it, vi } from 'vitest'
import { defaultControls, defaultKeys, validControls } from '../../src/input/controls'
import { loadSettings, saveSettings } from '../../src/persistence/settings'
import { crop, metadata } from '../../src/memories/lens'
import { limitCaption } from '../../src/ui/memories/photoPrint'
import { resolve } from '../../src/core/environment'

it('13.2 camera preserves old controls including conflicts on 7, and round-trips the new binding',()=>{
  const legacy = { ...defaultKeys } as Partial<typeof defaultKeys>
  delete legacy.slot7
  for (const forward of ['KeyW','Digit7']) {
    const controls = { ...defaultControls, leftHanded:true, bindings:{...legacy,forward} }
    let raw = JSON.stringify({schemaVersion:1,revision:4,savedAt:1,data:{sensitivity:1.3,controls}})
    vi.stubGlobal('localStorage',{getItem:()=>raw,setItem:(_:string,v:string)=>{ raw=v }})
    try {
      const settings=loadSettings()
      expect(settings).toMatchObject({revision:4,sensitivity:1.3,controls})
      const keys=settings.controls.bindings
      expect(validControls(settings.controls)).toBe(true)
      expect(keys.slot7).toBe(forward==='Digit7'?'Digit8':'Digit7')
      expect(saveSettings(1.3,false,false,4,{controls:settings.controls})).toBe(true)
      expect(loadSettings().controls).toEqual(settings.controls)
      expect(validControls({...controls,bindings:{...keys,slot7:forward}})).toBe(false)
    } finally { vi.unstubAllGlobals() }
  }
})

it('13.2 camera matches the centered 4:3 glass and bounds Low memory at any aspect ratio',()=>{
  for (const [width,height] of [[812,375],[1440,810],[1000,993],[4120,2000]] as const) {
    for (const low of [true,false]) {
      const shot=crop(width,height,low)
      expect(shot.width*3).toEqual(shot.height*4)
      expect(shot.width).toBeLessThanOrEqual(low ? 960 : 1600)
      expect(shot.w).toBeCloseTo(Math.min(width*.94,height*.94*4/3))
      expect(shot.x+shot.w/2).toBeCloseTo(width/2)
      expect(shot.y+shot.h/2).toBeCloseTo(height/2)
    }
  }
})

it('13.2 camera stamps weather and the displayed clock separately from notes',()=>{
  const sample=resolve({minute:140,seed:1,rain:true},140)
  expect(metadata('Bến câu',sample,Date.parse('2026-12-30T23:00:00Z'))).toEqual({
    area:'Bến câu',weather:'Mưa',timestamp:Date.UTC(2026,11,31,2,20),
  })
  expect(limitCaption('Gió\r\nTrời\nMây')).toBe('Gió\nTrời Mây')
  expect(limitCaption('ạ'.normalize('NFD').repeat(61))).toBe('ạ'.normalize('NFD').repeat(60))
})

it('14 captures the playing song at exposure without storing media paths or a paused selection', () => {
  const sky = resolve({ minute:140, seed:1, rain:true },140)
  const tracks = [{ id:'pine', title:'Pine', src:'/music/private.mp3' }]
  const radio = { playing:true, index:0, tracks }
  const info = metadata('Nhà',sky,0,radio)
  tracks[0]!.title='Next'
  expect(info.song).toEqual({ id:'pine', title:'Pine' })
  expect(metadata('Nhà',sky,0,{ ...radio, playing:false })).not.toHaveProperty('song')
  expect(metadata('Nhà',sky,0,{ ...radio, index:1 })).not.toHaveProperty('song')
})
