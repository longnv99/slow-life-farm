import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Input } from '../../input/input'
import type { FarmAudio } from '../../audio/farm'
import type { WeatherService } from '../../core/weather'
import type { Memory } from '../../memories/store'
import { encode, expose, films, metadata, type Lens } from '../../memories/lens'
import { m } from './messages'
import { Finder } from './Finder'
import { usePhotoKeys } from './photo'
import './finder.css'

import { Album } from './Album'
import { Review } from './Review'

type Rig = Awaited<ReturnType<typeof import('../../render/instantRig').createInstantRig>>
type Stage = 'raise' | 'aim' | 'print' | 'hold' | 'album' | 'detail'
type Props = {
  lens:Lens
  input:Input
  touch:boolean
  profile:string
  area:string
  sound:FarmAudio
  environment:WeatherService
  reduced:boolean
  stillHands:boolean
  worldError:boolean
  onPrint:(pending:boolean)=>void
  onClose:()=>void
}

export default function Memories({lens,input,touch,profile,area,sound,environment,reduced,stillHands,worldError,onPrint,onClose}:Props) {
  const [stage,setStage] = useState<Stage>(lens.entry==='camera' ? 'raise' : 'album')
  const [rig,setRig] = useState<Rig>()
  const [shot,setShot] = useState<ReturnType<typeof expose>>()
  const [photo,setPhoto] = useState<Memory>()
  const [inserted,setInserted] = useState<number|null>(null)
  const [slot,setSlot] = useState(0)
  const [film,setFilm] = useState(0)
  const [zoom,setZoom] = useState(1)
  const [failed,setFailed] = useState(false)
  const busy = useRef(false)
  const inBook = stage==='album' || stage==='detail'
  const effect = useCallback((kind:'paper'|'pen'|'tape')=>sound.play(kind),[sound])
  const common = {profile,reduced,sound:effect}

  useEffect(()=>{
    if (lens.entry==='album' || inBook) return
    const load = new AbortController()
    let model:Rig | undefined
    // Bound both the code split and the GLB request. Once we enter the
    // fallback, a late decode must never replace an in-progress print.
    function fallback() {
      if (load.signal.aborted) return
      load.abort()
      setStage('aim')
    }
    const timer = window.setTimeout(fallback,8000)
    import('../../render/instantRig').then(async mod=>{
      if (load.signal.aborted) return
      const result = await mod.createInstantRig(load.signal)
      if (load.signal.aborted) return result.dispose()
      model = result
      setRig(result)
    }).catch(fallback).finally(()=>window.clearTimeout(timer))
    return ()=>{
      window.clearTimeout(timer)
      load.abort()
      model?.dispose()
    }
  },[lens,inBook])

  useLayoutEffect(()=>{
    const active = stage==='raise' || stage==='print' || stage==='hold'
    const start = performance.now()
    let last = start, elapsed = 0, rolling = false
    lens.configure(zoom, inBook || (!!rig && !!shot && active), active && rig ? gl=>{
      const now = performance.now()
      // Don't jump across the entire ejection on a slow first shader compile.
      elapsed += Math.min(.14,(now-last)/1000)
      last = now
      rig.render(gl,stage,elapsed,shot?.print ?? null,stillHands,shot?.background)
      if (stage==='raise' && elapsed >= (stillHands ? .16 : .85)) setStage('aim')
      if (stage==='print') {
        if (!rolling && elapsed >= (stillHands ? .08 : .37)) {
          rolling=true
          sound.play(stillHands ? 'paper' : 'roller')
        }
        if (elapsed >= (stillHands ? .32 : 2.1)) setStage('hold')
      }
    } : undefined)
    return ()=>lens.configure(1,false)
  },[stage,lens,zoom,rig,inBook,shot,sound,stillHands])

  usePhotoKeys(e=>{
    if ((stage==='aim'||stage==='raise') && (e.code==='Escape'||e.code==='KeyX')) {
      e.preventDefault()
      onClose()
    }
  })

  function retake() {
    onPrint(false)
    rig?.releasePrint()
    setShot(undefined)
    setPhoto(undefined)
    setStage('aim')
    busy.current = false
  }

  async function capture() {
    if (busy.current || stage!=='aim') return
    busy.current = true
    setFailed(false)
    try {
      const info = metadata(area,environment.read(),Date.now(),sound.radio.snapshot())
      const frame = expose(lens,films[film]!)
      sound.play('shutter')
      onPrint(true)
      setShot(frame)
      setStage(rig ? 'print' : 'hold')
      setPhoto(await encode(frame.print,info))
    } catch {
      retake()
      setFailed(true)
    }
  }

  // A failed world save stops the render loop, possibly mid-ejection.
  // Once encoding finishes, the paper is usable without another WebGL frame.
  const reviewing = stage==='hold' || (worldError && stage==='print')
  return <div className="memory-layer" data-stage={stage}>
    {(stage==='raise' || stage==='aim') && <Finder raising={stage==='raise'} input={input} touch={touch} zoom={zoom} setZoom={setZoom}
      film={film} setFilm={setFilm} capture={capture} close={onClose}/>}
    {failed && <div className="memory-error" role="alert">{m('shotError')}</div>}
    {stage==='print' && !reduced && <div className="memory-flash"/>}
    {stage==='album' && <Album {...common} initialSlot={slot} inserted={inserted}
      onClose={onClose} onSelect={value=>{
        setInserted(null)
        setSlot(value.slot)
        setPhoto(value)
        setStage('detail')
      }}/>}
    {(reviewing || stage==='detail') && photo &&
      <Review {...common} photo={photo} stored={stage==='detail'} renderPaper={!rig || worldError} worldError={worldError}
        onStoredEdit={pending => !pending && worldError ? onClose() : onPrint(pending)}
        onBack={worldError ? onClose : reviewing ? retake : ()=>{setPhoto(undefined);setStage('album')}}
        onAdded={index=>{
          if (worldError) return onClose()
          onPrint(false)
          setInserted(index)
          setShot(undefined)
          setPhoto(undefined)
          setRig(undefined)
          setStage('album')
        }}/>}
  </div>
}
