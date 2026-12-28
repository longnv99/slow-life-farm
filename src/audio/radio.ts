import { radioPosition } from '../world/cabin'
import { direction } from './soundscape'
import type { Mixer } from './mixer'

type Track = { id:string; title:string; src:string; cover?:string; duration?:number }
const local = (path:unknown): path is string =>
  typeof path === 'string' && /^\/music\/[^/]/.test(path) && !/[\\?#%]/.test(path) && !Array.from(path).some(c=>c<' ') &&
  path.split('/').slice(2).every(part=>!!part.trim() && part!=='.' && part!=='..')

export function playlist(data:unknown) {
  if (!Array.isArray(data)) throw Error('Invalid playlist')
  const tracks:Track[] = []
  const ids = new Set<string>()
  for (const item of data) {
    if (!item || typeof item.id !== 'string' || !item.id.trim() || ids.has(item.id) ||
        typeof item.title !== 'string' || !item.title.trim() || !local(item.src)) continue
    ids.add(item.id)
    const track:Track = {id:item.id,title:item.title.trim(),src:item.src}
    if (local(item.cover)) track.cover = item.cover
    if (Number.isFinite(item.duration) && item.duration>0) track.duration = item.duration
    tracks.push(track)
  }
  if (data.length && !tracks.length) throw Error('No valid entries')
  return tracks
}

type Listener = {x:number; z:number; yaw:number}
export function radioField(eye:Listener, door:number) {
  const x = radioPosition.x-eye.x, z = radioPosition.z-eye.z
  const outside = Math.abs(eye.x)>5 || eye.z<2 || eye.z>10
  const openness = outside ? door : 1
  return {
    pan:.85*direction(eye,x,z),
    gain:(.26+.74*openness)/(1+.16*Math.max(0,Math.hypot(x,z)-1)**2),
    cutoff:950+17050*openness,
  }
}

// One streaming element and one audio graph for the whole session. Keep
// transport and real-time sleep outside React, game ticks and the world save.
const key = 'slow-life.radio'
type State = {
  status:'idle'|'loading'|'ready'|'error'
  tracks:Track[]; index:number; playing:boolean; pending:boolean; failed:boolean
  elapsed:number; duration:number; volume:number; shuffle:boolean
  repeat:'off'|'all'|'one'; timer:number
}
export class Radio {
  private state:State = {status:'idle',tracks:[],index:0,playing:false,pending:false,failed:false,
    elapsed:0,duration:0,volume:65,shuffle:false,repeat:'off',timer:0}
  private listeners = new Set<()=>void>()
  snapshot = () => this.state
  subscribe = (notify:()=>void) => {
    this.listeners.add(notify)
    return () => { this.listeners.delete(notify) }
  }
  private set(change:Partial<State>) {
    this.state = {...this.state,...change}
    this.listeners.forEach(notify=>notify())
  }
  private request?:AbortController
  private audio?:HTMLAudioElement
  private source?:MediaElementAudioSourceNode
  private output?:GainNode
  private distance?:GainNode
  private pan?:StereoPannerNode
  private filter?:BiquadFilterNode
  private timer?:ReturnType<typeof setTimeout>
  private deadline = 0
  private generation = 0
  private resumeTrack = false
  private nextUpdate = 0
  private order:number[] = []
  constructor(private connect:()=>Mixer|undefined) {}

  async load() {
    if (this.state.status==='ready' || this.request) return
    const controller = this.request = new AbortController()
    this.set({status:'loading'})
    const timeout = setTimeout(()=>controller.abort(),10000)
    try {
      const response = await fetch('/music/playlist.json',{signal:controller.signal,redirect:'error'})
      if (!response.ok) throw Error('Playlist unavailable')
      const tracks = playlist(await response.json())
      if (controller!==this.request) return
      let index=0, volume=65
      try {
        const saved = JSON.parse(localStorage.getItem(key) ?? 'null')
        index = Math.max(0,tracks.findIndex(t=>t.id===saved?.id))
        if (Number.isInteger(saved?.volume) && saved.volume>=0 && saved.volume<=100) volume=saved.volume
      } catch { /* Optional local preference */ }
      this.set({status:'ready',tracks,index,volume})
      if (this.state.shuffle) this.newOrder(index)
    } catch {
      if (this.request===controller) this.set({status:'error'})
    } finally {
      clearTimeout(timeout)
      if (this.request===controller) delete this.request
    }
  }

  private save() {
    const {tracks,index,volume}=this.state
    try { localStorage.setItem(key,JSON.stringify({id:tracks[index]?.id,volume})) } catch { /* private storage */ }
  }

  private create(bus:Mixer) {
    const ctx = bus.master.context as AudioContext
    const media = new Audio()
    media.preload='none'
    this.source = ctx.createMediaElementSource(media)
    this.filter = ctx.createBiquadFilter()
    this.filter.type='lowpass'
    this.filter.frequency.value=18000
    this.output=ctx.createGain()
    this.output.gain.value=0
    this.distance=ctx.createGain()
    this.pan=ctx.createStereoPanner()
    this.source.connect(this.filter).connect(this.output).connect(this.distance).connect(this.pan).connect(bus.master)
    this.audio=media
    this.applyVolume()
    media.ontimeupdate=media.ondurationchange=()=>{
      if (Number.isFinite(media.duration)) this.set({elapsed:media.currentTime,duration:media.duration})
    }
    media.onerror=()=>{ if (media.error) this.fail() }
    media.onended=()=>{
      if (!media.ended || !this.state.playing) return
      const {index,tracks,repeat,shuffle}=this.state
      const last = shuffle ? this.order.at(-1)===index : index===tracks.length-1
      if (repeat==='one') this.start(index)
      else if (repeat==='off' && last) this.pause()
      else this.skip(1)
    }
    return media
  }

  spatial(eye:Listener, door:number) {
    if (!this.pan || !this.distance || !this.filter) return
    const t=this.pan.context.currentTime
    if (t<this.nextUpdate) return
    this.nextUpdate=t+.045
    const field=radioField(eye,door)
    this.pan.pan.setTargetAtTime(field.pan,t,.055)
    this.distance.gain.setTargetAtTime(field.gain,t,.08)
    this.filter.frequency.setTargetAtTime(field.cutoff,t,.09)
  }

  private applyVolume() {
    // Mixer master includes +3x trim for the quiet procedural ambience.
    if (this.output) this.output.gain.setTargetAtTime(.29*(this.state.volume/100)**1.5,this.output.context.currentTime,.015)
  }
  volume(value:number) {
    if (!Number.isFinite(value)) return
    this.set({volume:Math.round(Math.min(100,Math.max(0,value)))})
    this.applyVolume()
    this.save()
  }
  // Keep the current track first and shuffle the rest without replacement.
  // Back/forward, pause and resuming a hidden tab all use this same order.
  private newOrder(first:number) {
    const order=this.state.tracks.map((_,i)=>i)
    if (order.length) {
      order[0]=first
      order[first]=0
    }
    for (let i=order.length-1;i>1;i--) {
      const j=1+Math.floor(Math.random()*i)
      const item=order[i]!
      order[i]=order[j]!
      order[j]=item
    }
    this.order=order
  }
  shuffle() {
    if (!this.state.shuffle) this.newOrder(this.state.index)
    else this.order=[]
    this.set({shuffle:!this.state.shuffle})
  }
  repeat() {
    const {repeat}=this.state
    this.set({repeat:repeat==='off'?'all':repeat==='all'?'one':'off'})
  }
  sleep(minutes:0|15|30|60) {
    clearTimeout(this.timer)
    this.deadline=minutes ? Date.now()+minutes*60000 : 0
    this.set({timer:minutes})
    if (minutes) this.timer=setTimeout(()=>this.expire(),minutes*60000)
  }
  private expire() {
    this.sleep(0)
    this.pause()
    this.seek(0)
  }
  seek(time:number) {
    if (!this.audio || !this.state.duration || !Number.isFinite(time)) return
    this.audio.currentTime=Math.max(0,Math.min(time,this.state.duration))
    this.set({elapsed:this.audio.currentTime})
  }
  skip(step:1|-1) {
    const {tracks,index,shuffle}=this.state
    const count=tracks.length
    if (!count) return
    let next=(index+step+count)%count
    if (shuffle && count>1) {
      const position=this.order.indexOf(index)+step
      if (position===count) {
        // Repeat All or an explicit Next starts a fresh pass. Avoid playing
        // the last song twice across the boundary.
        this.newOrder((index+1+Math.floor(Math.random()*(count-1)))%count)
        next=this.order[0]!
      } else next=this.order.at(position)!
    }
    this.start(next)
  }
  toggle() {
    if (this.state.playing || this.state.pending) this.pause()
    else this.play()
  }
  private fail() {
    this.pause()
    this.set({failed:true,elapsed:0,duration:0})
  }
  play(index=this.state.index) {
    if (!this.state.tracks[index]) return
    if (this.state.shuffle && (index!==this.state.index || this.audio?.ended)) this.newOrder(index)
    this.start(index)
  }
  private start(index:number) {
    const track=this.state.tracks[index]!
    const ticket=++this.generation
    try {
      const bus=this.connect()
      if (!bus) return this.fail()
      const media=this.audio ?? this.create(bus)
      if (index!==this.state.index || media.getAttribute('src')!==track.src || media.error) {
        media.pause()
        media.src=track.src
        this.set({elapsed:0,duration:0})
      } else if (media.ended) media.currentTime=0
      this.set({index,pending:true,playing:false,failed:false})
      this.save()
      void media.play().then(()=>{
        if (ticket===this.generation) this.set({playing:true,pending:false})
      },()=>{ if (ticket===this.generation) this.fail() })
    } catch { this.fail() }
  }
  pause() {
    ++this.generation
    this.resumeTrack=false
    this.audio?.pause()
    this.set({playing:false,pending:false})
  }
  suspend() {
    if (!this.state.playing && !this.state.pending) return
    this.pause()
    this.resumeTrack=true
  }
  resume() {
    if (this.deadline && Date.now()>=this.deadline) this.expire()
    if (!this.resumeTrack) return
    this.resumeTrack=false
    this.play()
  }
  dispose() {
    this.request?.abort()
    delete this.request
    clearTimeout(this.timer)
    this.pause()
    if (this.audio) {
      this.audio.onended=this.audio.onerror=this.audio.ontimeupdate=this.audio.ondurationchange=null
      this.audio.removeAttribute('src')
      this.audio.load()
    }
    for (const node of [this.source,this.filter,this.output,this.distance,this.pan]) node?.disconnect()
    delete this.audio
    delete this.source
    delete this.filter
    delete this.output
    delete this.distance
    delete this.pan
    this.listeners.clear()
  }
}
