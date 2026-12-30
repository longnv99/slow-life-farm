import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { readMemory, readSpread, type Memory } from '../../memories/store'
import { number, display } from '../i18n/messages'
import { dateStamp, PhotoIcon, PhotoImage, usePhotoKeys, type PhotoView } from './photo'
import { m } from './messages'
import cover from './Album.webp'
import './Album.css'

type AlbumProps = PhotoView & {
  inserted: number | null
  initialSlot: number
  onSelect: (photo: Memory) => void
  onClose: () => void
}

async function spreadAt(profile: string, index: number) {
  return { index, ...await readSpread(profile, index) }
}
type Spread = Awaited<ReturnType<typeof spreadAt>>

function Sprig({ lavender = false }) {
  return <svg aria-hidden="true" className={lavender ? 'memory-lavender' : 'memory-fern'} viewBox="0 0 60 122">
    <path d="M29 120Q32 80 29 10" strokeWidth="2.4"/>
    <g fill="currentColor" stroke="none">
      <ellipse cx="29" cy="13" rx="4" ry="13" />
      {[0,1,2,3,4,5].map(i => <g key={i} transform={'translate(30 ' + (i * 13 + 28) + ')'}>
        <ellipse cy="-12" rx="5" ry={i + 12} transform="rotate(-45)"/>
        <ellipse cy="-12" rx="5" ry={i + 12} transform="rotate(43)"/>
      </g>)}
    </g>
  </svg>
}

type PageProps = {
  page: Spread
  side: 'left' | 'right'
  added: number | null
  choose?: (slot: number) => void
  pressTape: () => void
}

function Page({page, side, added, choose, pressTape}: PageProps) {
  const left = side === 'left'
  const first = page.index * 4 + (left ? 0 : 2)
  return <div className={'memory-page ' + side} inert={!choose}>
    {left ? <><Sprig/><Sprig lavender/></> : <>
      <span className="memory-inscription">{display('Đà Lạt')}</span>
      <svg aria-hidden="true" className="memory-flower" viewBox="0 0 60 60" stroke="none">
        {[0,72,144,216,288].map(a =>
          <ellipse key={a} cx="30" cy="15" rx="11" ry="14" fill="#95719b" transform={'rotate('+a+' 30 30)'}/>)}
        <circle cx="30" cy="30" r="8" fill="#f1c987"/>
      </svg>
    </>}
    <span className="memory-folio">{number(first / 2 + 1)}</span>
    {choose && added !== null && added >= first && added < first + 2 &&
      <span className="memory-blank" data-place={added % 4}/>}
    {[first, first + 1].map(slot => {
      const photo = page.photos.find(p => p.slot === slot)
      const props = { 'data-place': slot % 4, 'data-testid': choose ? 'album-slot-' + slot : undefined }
      if (!photo || (!choose && slot === added)) return <span key={slot} className="memory-blank" {...props}/>
      const label = m('photo') + ' ' + number(slot + 1) + ' · ' + (photo.caption || dateStamp(photo.timestamp))
      return <button key={slot} className="memory-print" data-paste={slot === added}
        {...props} aria-label={label} onClick={() => choose?.(slot)}>
        <PhotoImage blob={photo.thumbnail}/>
        <span>{photo.caption}</span>
        <time>{dateStamp(photo.timestamp)}</time>
        <i className="memory-tape" onAnimationStart={pressTape}/>
        {page.pins.includes(slot) && <PhotoIcon name="pin"/>}
      </button>
    })}
  </div>
}

export function Album({profile, inserted, initialSlot, onSelect, onClose, reduced, sound}: AlbumProps) {
  const first = Math.floor((inserted ?? initialSlot) / 4)
  const [target, setTarget] = useState({index: first, opening: true})
  const [page, setPage] = useState<Spread>()
  const [turn, setTurn] = useState<Spread>()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const active = useRef(true)
  const swipe = useRef<[number, number] | null>(null)
  const { opening } = target
  const added = !reduced && opening ? inserted : null

  useEffect(() => {
    active.current = true
    return () => { active.current = false }
  }, [])

  const showPage = useEffectEvent((next: Spread, previous?: Spread) => {
    // Keep prior thumbnails only while their leaf is actually moving.
    setTurn(reduced ? undefined : opening ? previous : page)
    setPage(next)
  })
  useEffect(() => {
    let stale = false
    async function load() {
      // On photo 5, 9, ... keep the full previous spread visible until its leaf turns.
      const turning = added !== null && added > 0 && added % 4 === 0
      const desk = opening ? new Image() : null
      if (desk) desk.src = cover
      const [next, previous] = await Promise.all([
        spreadAt(profile, target.index),
        turning ? spreadAt(profile, target.index - 1) : undefined,
        desk?.decode().catch(() => undefined),
      ])
      if (!stale) showPage(next, previous)
    }
    load().catch(() => { if (!stale) setError(true) })
      .finally(() => { if (!stale) setLoading(false) })
    return () => { stale = true }
  }, [profile, target, added, opening])

  async function choose(slot: number) {
    if (loading || turn) return
    setLoading(true)
    try {
      const photo = await readMemory(profile, slot)
      if (active.current) onSelect(photo)
    } catch {
      setError(true)
      setLoading(false)
    }
  }
  function flip(direction: number) {
    if (!page || turn || loading) return
    const index = page.index + direction
    if (index < 0 || index * 4 >= page.count) return
    setError(false)
    setLoading(true)
    setTarget({ index, opening: false })
  }
  usePhotoKeys(event => {
    if (event.code === 'Escape' || event.code === 'KeyX') onClose()
    else if (event.code === 'ArrowLeft') flip(-1)
    else if (event.code === 'ArrowRight') flip(1)
    else return
    event.preventDefault()
  })

  const front = turn && page && page.index < turn.index ? 'left' : 'right'
  const reverse = front === 'left' ? 'right' : 'left'
  const sheet = { added, pressTape: () => sound('tape') }
  return <div className="memory-album" data-testid="album" aria-busy={loading}
    onTouchStart={e => {
      const point = e.touches[0]
      swipe.current = e.touches.length === 1 && point ? [point.clientX, point.clientY] : null
    }}
    onTouchEnd={e => {
      const point = e.changedTouches[0]
      if (!point || !swipe.current) return
      const dx = point.clientX - swipe.current[0]
      if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(point.clientY - swipe.current[1])) flip(Math.sign(-dx))
      swipe.current = null
    }}>
    {page && <div className="memory-book" data-opening={opening && !reduced}
      onAnimationStart={e => { if (e.animationName === 'memory-open') sound('paper') }}>
      {opening && !reduced && (added === null || added === 0 || added % 4 !== 0) && <div className="memory-cover"><PhotoIcon name="album"/></div>}
      <Page {...sheet} choose={choose} page={page} side="left"/>
      <Page {...sheet} choose={choose} page={page} side="right"/>
      {turn && <>
        <div className="memory-old"><Page {...sheet} page={turn} side={reverse}/></div>
        <div className="memory-leaf" data-front={front}
          onAnimationStart={() => sound('paper')}
          onAnimationEnd={() => setTurn(undefined)}>
          <Page {...sheet} page={turn} side={front}/>
          <Page {...sheet} page={page} side={reverse}/>
        </div>
      </>}
    </div>}
    <div className="memory-glass memory-count" role="status">
      <PhotoIcon name="album"/>{m('album')}{page && ' · ' + number(page.count)}
    </div>
    <button className="memory-glass memory-leave" data-testid="album-close" onClick={onClose}>
      <PhotoIcon name="back"/>{m('back')}
    </button>
    {page && page.index > 0 && <button className="memory-glass memory-prev"
      aria-label={m('prev')} data-testid="album-prev" onClick={() => flip(-1)}><PhotoIcon name="back"/></button>}
    {page && page.count > (page.index + 1) * 4 && <button className="memory-glass memory-next"
      aria-label={m('next')} data-testid="album-next" onClick={() => flip(1)}><PhotoIcon name="next"/></button>}
    {error && <div className="memory-error" role="alert">{m('loadError')}
      <button className="memory-glass" onClick={() => {
        setLoading(true)
        setError(false)
        setTarget({...target})
      }}>{m('retry')}</button>
    </div>}
  </div>
}
