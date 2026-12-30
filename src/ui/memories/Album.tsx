import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { albumLimit, albumWarning, readMemory, readSpread, type Memory } from '../../memories/store'
import { number, display } from '../i18n/messages'
import { dateStamp, PhotoIcon, PhotoImage, usePhotoKeys, type PhotoView } from './photo'
import { m } from './messages'
import spread from './Album.webp'
import desk from './Desk.webp'
import leather from './Cover.webp'
import './Album.css'

type AlbumProps = PhotoView & {
  inserted: number | null
  initialSlot: number
  onSelect: (photo: Memory) => void
  onClose: () => void
}

async function spreadAt(profile: string, index: number) {
  const page = await readSpread(profile, index)
  // Deleting the last print can remove one or more trailing spreads.
  if (index > page.last) return { index: page.last, ...await readSpread(profile, page.last) }
  return { index, ...page }
}
type Spread = Awaited<ReturnType<typeof spreadAt>>

function decode(src: string) {
  const image = new Image()
  image.src = src
  // A stalled texture must not prevent access to local photographs.
  return new Promise<void>(resolve => {
    const timeout = window.setTimeout(() => {
      image.removeAttribute('src')
      resolve()
    }, 4000)
    image.decode().catch(() => undefined).then(() => {
      window.clearTimeout(timeout)
      resolve()
    })
  })
}

function newSpread(page: Spread, added: number | null) {
  return page.index > 0 && page.index === page.last && page.photos.length === 1 &&
    added === page.index * 4 && page.photos[0]?.slot === added
}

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
  const [uncovered, setUncovered] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<'spread' | number>()
  const active = useRef(true)
  const swipe = useRef<[number, number] | null>(null)
  const { opening } = target
  const added = !reduced && opening ? inserted : null
  const covering = opening && !reduced && !uncovered && page && !newSpread(page, added)

  useEffect(() => {
    active.current = true
    return () => { active.current = false }
  }, [])

  const showPage = useEffectEvent((next: Spread, previous?: Spread) => {
    // Keep prior thumbnails only while their leaf is actually moving.
    setTurn(reduced || next.index === page?.index ? undefined : opening ? previous : page)
    setPage(next)
  })
  useEffect(() => {
    let stale = false
    async function load() {
      const [next] = await Promise.all([
        spreadAt(profile, target.index),
        opening && decode(spread),
        opening && !reduced && decode(desk),
        opening && !reduced && decode(leather),
      ])
      if (stale) return
      // Filling a hole on a populated spread only needs the paste animation.
      const previous = newSpread(next, added) ? await spreadAt(profile, next.index - 1) : undefined
      if (!stale) showPage(next, previous)
    }
    load().catch(() => { if (!stale) setError('spread') })
      .finally(() => { if (!stale) setLoading(false) })
    return () => { stale = true }
  }, [profile, target, added, opening, reduced])

  async function choose(slot: number) {
    const print = page?.photos.find(item => item.slot === slot)
    if (loading || covering || turn || !print) return
    setError(undefined)
    setLoading(true)
    try {
      const photo = await readMemory(profile, slot, print.id)
      if (active.current) onSelect(photo)
    } catch {
      setError(slot)
      setLoading(false)
    }
  }
  function flip(direction: number | 'first' | 'last') {
    if (!page || covering || turn || loading) return
    const index = direction === 'first' ? 0 : direction === 'last' ? page.last : page.index + direction
    if (index === page.index || index < 0 || index > page.last) return
    setError(undefined)
    setLoading(true)
    setTarget({ index, opening: false })
  }
  usePhotoKeys(event => {
    if (event.code === 'Escape' || event.code === 'KeyX') onClose()
    else if (event.code === 'ArrowLeft') flip(-1)
    else if (event.code === 'ArrowRight') flip(1)
    else if (event.code === 'Home') flip('first')
    else if (event.code === 'End') flip('last')
    else return
    event.preventDefault()
  })

  const front = turn && page && page.index < turn.index ? 'left' : 'right'
  const reverse = front === 'left' ? 'right' : 'left'
  // A slow frame may delay animationend. Start the paste only once the cover is gone.
  const sheet = { added: covering ? null : added, pressTape: () => sound('tape') }
  return <div className="memory-album" data-testid="album" data-animated={!reduced} aria-busy={loading}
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
      data-covering={covering} data-uncovered={uncovered}
      onAnimationStart={e => { if (e.animationName === 'memory-open' || e.animationName === 'memory-uncover') sound('paper') }}>
      {covering && <div className="memory-binding" aria-hidden="true">
        <div className="memory-cover" onAnimationEnd={e => {
          if (e.animationName === 'memory-uncover') setUncovered(true)
        }}>
          <div className="memory-outside"><div className="memory-leather"/></div>
        </div>
      </div>}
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
      <PhotoIcon name="album"/>{m('album')}
      {page && <span data-testid="album-count">{number(page.count)}/{number(albumLimit)}</span>}
      {page && page.count >= albumWarning &&
        <strong data-testid="album-warning" data-full={page.count >= albumLimit}>
          {m(page.count >= albumLimit ? 'full' : 'nearFull')}
        </strong>}
    </div>
    <button className="memory-glass memory-leave" data-testid="album-close" onClick={onClose}>
      <PhotoIcon name="back"/>{m('back')}
    </button>
    {page && (['first','last'] as const).map(end => {
      const left = end === 'first'
      if (page.index === (left ? 0 : page.last)) return null
      const step = left ? 'prev' : 'next'
      return <div key={end} className={'memory-pages memory-' + step}>
        <button className="memory-glass" aria-label={m(step)} title={m(step)} data-testid={'album-' + step}
          onClick={() => flip(left ? -1 : 1)}><PhotoIcon name="turn"/></button>
        <button className="memory-glass" aria-label={m(end)} title={m(end)} data-testid={'album-' + end}
          onClick={() => flip(end)}>
          <PhotoIcon name="jump"/>
        </button>
      </div>
    })}
    {error !== undefined && <div className="memory-error" role="alert">{m('loadError')}
      <button className="memory-glass" onClick={() => {
        if (typeof error === 'number') return void choose(error)
        setLoading(true)
        setError(undefined)
        setTarget({...target})
      }}>{m('retry')}</button>
    </div>}
  </div>
}
