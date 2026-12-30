import { expect, it, vi } from 'vitest'
import { CatVoice } from '../../src/audio/catVoice'
import { meowMouth } from '../../src/companion/voice'
import { purrCycle } from '../../src/audio/purr'
import { CatAgent } from '../../src/companion/ai'
import { homePose } from '../../src/core/preview'
import { FarmSession } from '../../src/farm/session'
import { Interaction } from '../../src/world/interaction'
import { bodies, player } from '../../src/world/layout'

const dt = 1/60

function start() {
  const open = vi.fn()
  const session = new FarmSession(()=>{},open)
  session.status = 'ready'
  const hand = new Interaction(session)
  const pose = homePose()
  return { session, hand, pose, open }
}

it('13.1 cat responds to a fresh hand press only, never through glass or behind a tool',()=>{
  const {session,hand,pose,open} = start()
  const cat = session.cat
  pose.yaw = Math.atan2(-cat.x,-cat.z)
  pose.pitch = Math.atan2(.2-player.eye,Math.hypot(cat.x,cat.z))
  hand.update(pose,undefined,dt)
  expect(hand.hud(pose).prompt).toBe('Gặp mèo')
  hand.update(pose,'act',dt,false,false,false,false,'black-cat',1)
  hand.update(pose,'act',dt,false,false,false,false,'black-cat',1)
  expect(open).toHaveBeenCalledExactlyOnceWith('cat')
  hand.update(pose,1,dt)
  expect(hand.aimId).not.toBe('black-cat')
  hand.update(pose,0,dt)
  Object.assign(pose,{x:-1.5,z:3.3,yaw:0,pitch:-.77})
  Object.assign(cat,{x:-1.5,z:1.78})
  hand.update(pose,'act',dt,false,false,true,false,'black-cat',2)
  expect(hand.aimId).not.toBe('black-cat')
  expect(open).toHaveBeenCalledTimes(1)
  expect(session.fixtures.rest).toBeUndefined()
})

it('13.1 cat reserves the hand for one seat gesture, leaves free look unchanged and releases tea',()=>{
  const {session,hand,pose} = start()
  const f = session.fixtures
  session.farm.cat = {name:'Bug',bond:40,adopted:true}
  session.cat = new CatAgent(session.farm.cat)
  Object.assign(pose,{x:-2.12,z:4.14,pitch:-.58})
  hand.update(pose,'act',dt)
  expect(f.rest?.body).toBe(bodies.find(b=>b.id==='window-seat'))
  const look = {yaw:-.94,pitch:-.5}
  Object.assign(pose,look)
  const tick = (seconds:number)=>{
    for(let i=0;i<60*seconds;i++) session.step(dt,false,'rain',pose)
  }
  hand.update(pose,'petCat',dt)
  expect(session.farm.cat.bond).toBe(40)
  tick(12)
  expect(hand.hud(pose).seatCat).toBe(true)
  hand.update(pose,'petCat',dt)
  expect(session.cat.pose).toBe('snuggle')
  expect(hand.hud(pose).stroking).toBe(true)
  hand.update(pose,'tea',dt)
  expect(f.drink).toBeUndefined()
  expect(session.farm.cat.bond).toBe(55)
  tick(2.1)
  hand.update(pose,'tea',dt)
  expect(f.drink?.kind).toBe('tea')
  hand.update(pose,'petCat',dt)
  expect(session.farm.cat.bond).toBe(55)
  expect(pose).toMatchObject(look)
  hand.update(pose,'stand',dt)
  tick(3)
  expect(f.rest).toBeUndefined()
  expect(session.cat.onSeat).toBe(false)
  expect(hand.hud(pose).seatCat).toBe(false)
})

it('13.1 cat returns call feedback when a closed cabin door separates the player',()=>{
  const {session,hand,pose} = start()
  pose.z = 4
  session.callCat(pose)
  expect(session.catNotice).toBe('')
  session.careForCat('feed')
  session.callCat(pose)
  hand.update(pose,undefined,dt)
  expect(hand.hud(pose).message).toBe('Hãy mở cửa cho mèo')
  expect(session.cat.z).toBeLessThan(2)
})

it('13.1 cat purr has a quiet loop boundary and finite headroom',()=>{
  const audio = purrCycle()
  expect(audio[0]).toBe(0)
  expect(Math.abs(audio.at(-1)!)).toBeLessThan(.01)
  const peak = audio.reduce((p,sample)=>Math.max(p,Math.abs(sample)),0)
  expect(peak).toBeGreaterThan(.35)
  expect(peak).toBeLessThan(1)
})

it('13.1 cat voice tracks the audio clock, breathes intermittently and fades out on touch',async()=>{
  const start = vi.fn(), stop = vi.fn(), disconnect = vi.fn()
  const node = () => ({connect:vi.fn().mockReturnThis(),disconnect})
  const sample = () => ({...node(),start,stop,playbackRate:{value:1},onended:undefined as (()=>void)|undefined})
  const buffers: ReturnType<typeof sample>[] = []
  const ctx = {
    currentTime:4, decodeAudioData:vi.fn(async()=>({duration:2.65})),
    createBufferSource:()=>{const source=sample();buffers.push(source);return source},
    createGain:()=>({...node(),gain:{value:0,setTargetAtTime:vi.fn()}}),
  }
  const fetchClip = vi.fn(async()=>new Response(new Uint8Array(5)))
  vi.stubGlobal('fetch',fetchClip)
  try {
    const voice = new CatVoice(ctx as unknown as AudioContext,{} as AudioNode)
    await vi.waitFor(()=>expect(ctx.decodeAudioData).toHaveBeenCalledOnce())
    const cat = new CatAgent()
    cat.mode = 'watch'
    expect(voice.update(cat,1)).toBe(0)
    expect(start).not.toHaveBeenCalled()
    cat.replyTime = .34
    expect(voice.update(cat,2)).toBe(0)
    expect(start).toHaveBeenCalledWith(4,0,1.1)
    ctx.currentTime += .37
    expect(voice.update(cat,2.1)).toBeCloseTo(meowMouth(.37*buffers[0]!.playbackRate.value),5)
    expect(voice.update(cat,2.3)).toBeGreaterThan(.84)
    ctx.currentTime += .79
    expect(voice.update(cat,2.35)).toBe(0)
    buffers[0]!.onended!()
    expect(disconnect).toHaveBeenCalledTimes(2)
    voice.update(cat,2.4)
    expect(start).toHaveBeenCalledOnce()
    cat.mode = 'sleep'
    cat.elapsed = 3
    for(let i=0;i<180;i++) expect(voice.update(cat,4+i/60)).toBe(0)
    expect(start).toHaveBeenCalledTimes(2)
    expect(start).toHaveBeenLastCalledWith(ctx.currentTime,1.2,1.43)
    cat.onSeat = true
    cat.pet()
    voice.update(cat,7)
    expect(stop).toHaveBeenCalledOnce()
    buffers[1]!.onended!()
    expect(disconnect).toHaveBeenCalledTimes(4)
    for(let i=0;i<160;i++) voice.update(cat,7+i/60)
    expect(start).toHaveBeenCalledTimes(2)
    expect(fetchClip).toHaveBeenCalledOnce()
  } finally { vi.unstubAllGlobals() }
})
