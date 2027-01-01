import { useEffect, useEffectEvent, useLayoutEffect, useRef } from 'react'
import type { Print } from '../../memories/store'
import { locale } from '../i18n/locale'
import { clock, display } from '../i18n/messages'
import './photo.css'

export type PhotoView = {
  profile: string
  reduced: boolean
  sound: (kind: 'paper' | 'tape' | 'pen') => void
}

export function usePhotoKeys(handler: (event: KeyboardEvent) => void) {
  const handle = useEffectEvent(handler)
  useEffect(() => {
    function listen(event: KeyboardEvent) {
      if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey ||
        event.isComposing || event.keyCode === 229 || event.repeat) return
      handle(event)
    }
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  }, [])
}

export function PhotoImage({ blob }: { blob: Blob }) {
  const ref = useRef<HTMLImageElement>(null)
  useLayoutEffect(() => {
    const url = URL.createObjectURL(blob)
    ref.current!.src = url
    return () => URL.revokeObjectURL(url)
  }, [blob])
  return <img ref={ref} alt="" draggable={false}/>
}

// The snapshot stores the game's wall time. Changing device zone must not move the sun.
const dates = new Map<string, Intl.DateTimeFormat>()
export function dateStamp(timestamp: number) {
  let date = dates.get(locale)
  if (!date) {
    date = new Intl.DateTimeFormat(locale, {
      year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'UTC',
    })
    dates.set(locale, date)
  }
  return date.format(timestamp) + ' · ' + clock(timestamp / 60_000)
}

export function stamp(photo: Print) {
  return [display(photo.area), dateStamp(photo.timestamp), display(photo.weather), photo.song && '♫ ' + photo.song.title].filter(Boolean).join(' · ')
}

const paths = {
  back: 'M10 5l-7 7 7 7M3 12h18',
  turn: 'M15.5 5.5 9 12l6.5 6.5',
  jump: 'M11 5.5 4.5 12 11 18.5M20 5.5 13.5 12 20 18.5',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  download: 'M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5',
  camera: 'M4 6h3l2-3h6l2 3h3q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 2-2ZM17 13a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z',
  album: 'M6 2h14v20H6q-2 0-2-2V4q0-2 2-2Zm2 0v20M2 7h3M2 17h3m6-10h6v6h-6Z',
  pen: 'M2 22l1.5-6L17 2.5q1-1 2.5 0l2 2q1 1 0 2.5L8 20.5ZM4 16l4 4m5-14 5 5M2 22l2-2',
  done: 'M4 12l5 5L20 6',
  pin: 'M12 21C4 15 2 12 2 8a5.2 5.2 0 0 1 10-2 5.2 5.2 0 0 1 10 2c0 4-2 7-10 13Z',
}

export function PhotoIcon({ name }: { name: keyof typeof paths }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" strokeWidth="1.8">
    <path d={paths[name]} fill={name === 'pen' ? '#edbc73' : undefined}/>
  </svg>
}
