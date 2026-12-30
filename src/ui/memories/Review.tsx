import { useEffect, useMemo, useRef, useState } from 'react'
import {
  addMemory, AlbumFullError, albumLimit, albumWarning, captionGraphemes,
  countMemories, deleteMemory, pinnedSlots, setPinned, updateCaption, type Memory,
} from '../../memories/store'
import { number } from '../i18n/messages'
import { m } from './messages'
import { PhotoIcon, PhotoImage, stamp, usePhotoKeys, type PhotoView } from './photo'
import { downloadPrint, limitCaption, typeset } from './photoPrint'
import './Review.css'

type ReviewProps = PhotoView & {
  photo: Memory
  stored: boolean
  renderPaper?: boolean
  worldError: boolean
  onStoredEdit: (pending: boolean) => void
  onBack: () => void
  onAdded: (slot: number) => void
}

function Ink({ lines, animate }: { lines: string[], animate: boolean }) {
  let delay = 0
  return <span className="memory-ink" data-writing={animate}>
    {lines.map((line, i) => {
      const duration = Math.min(1400, Math.max(560, captionGraphemes(line).length * 48))
      const style = { animationDuration: duration + 'ms', animationDelay: delay + 'ms' }
      delay += duration
      return <span key={i} style={style}>
        <bdi style={style}>{line}</bdi>
        {animate && <i style={style}><PhotoIcon name="pen"/></i>}
      </span>
    })}
  </span>
}

type Failure = 'saveError' | 'downloadError' | 'storageFull' | 'loadError' | 'deleteError'
export function Review({ profile, photo, stored, renderPaper, worldError, reduced, sound, onStoredEdit, onBack, onAdded }: ReviewProps) {
  const [caption, setCaption] = useState(photo.caption)
  const [draft, setDraft] = useState<string | null>(null)
  const [written, setWritten] = useState(false)
  const [pins, setPins] = useState<number[] | null>()
  const [count, setCount] = useState<number>()
  const full = count !== undefined && count >= albumLimit
  const confirmation = useRef<HTMLDialogElement>(null)
  const [failure, setFailure] = useState<Failure>()
  const [busy, setBusy] = useState(false)
  const writing = useRef(false)
  const composing = useRef(false)
  const editing = draft !== null
  const meta = stamp(photo)
  const layout = useMemo(() => typeset(caption, meta), [caption, meta])
  const pinned = pins?.includes(photo.slot) ?? false
  const showPaper = stored || renderPaper

  useEffect(() => {
    let stale = false
    // A failed count must never prevent a download or a real save attempt.
    // addMemory checks capacity again inside the write transaction.
    if (!stored) {
      countMemories(profile).then(total => { if (!stale) setCount(total) }, () => {})
      return () => { stale = true }
    }
    pinnedSlots(profile).then(result => {
      if (!stale) setPins(result)
    }, () => { if (!stale) { setPins(null); setFailure('loadError') } })
    return () => { stale = true }
  }, [profile, stored])

  async function commit(task: () => Promise<void>, error: Failure = 'saveError') {
    if (writing.current) return
    writing.current = true
    setBusy(true)
    setFailure(undefined)
    try {
      await task()
    } catch (cause) {
      if (cause instanceof AlbumFullError) setCount(albumLimit)
      else setFailure(cause instanceof DOMException && cause.name === 'QuotaExceededError' ? 'storageFull' : error)
    } finally {
      writing.current = false
      setBusy(false)
    }
  }

  function done() {
    if (draft === null || composing.current) return
    const text = limitCaption(draft.normalize('NFC')).trim()
    void commit(async () => {
      if (stored && text !== caption) await updateCaption(profile, photo.slot, text, photo.id)
      if (stored) onStoredEdit(false)
      setCaption(text)
      setDraft(null)
      setWritten(true)
      if (text) sound('pen')
    })
  }

  function back() {
    if (writing.current) return
    if (!editing) return onBack()
    if (stored) onStoredEdit(false)
    setFailure(undefined)
    setWritten(false)
    setDraft(null)
  }

  usePhotoKeys(event => {
    if (composing.current || confirmation.current?.open) return
    if (event.code === 'Escape' || (!editing && event.code === 'KeyX')) back()
    else if (editing && event.target instanceof HTMLTextAreaElement && event.code === 'Enter' && !event.shiftKey) done()
    else return
    event.preventDefault()
  })

  const download = <button className="memory-glass memory-download" data-testid="photo-download"
    disabled={busy} onClick={() => commit(() => downloadPrint({
      ...photo, caption: editing ? limitCaption(draft).trim() : caption,
    }, meta), 'downloadError')}>
    <PhotoIcon name="download"/>{m('download')}
  </button>

  return <div className="memory-review" data-testid="photo-review" data-editing={editing}
    aria-busy={busy} data-stored={stored}>
    <div className="memory-paper" data-paper={!!showPaper}>
      {showPaper && <PhotoImage blob={photo.image}/>}
      {editing ?
        <textarea data-testid="photo-note" autoFocus value={draft} rows={2} aria-label={m('caption')}
          className="memory-note" readOnly={busy}
          onCompositionStart={() => { composing.current = true }}
          onCompositionEnd={e => {
            composing.current = false
            setDraft(limitCaption(e.currentTarget.value))
          }}
          onChange={e => {
            const value = e.currentTarget.value
            setDraft(composing.current ? value : limitCaption(value))
          }}
        /> :
        <button className="memory-caption" data-testid="photo-caption" aria-label={m('caption')}
          style={{ fontSize: layout.size + 'cqw' }} disabled={busy} onClick={() => {
            if (document.pointerLockElement) document.exitPointerLock()
            setFailure(undefined)
            if (stored) onStoredEdit(true)
            setDraft(caption)
          }}>
          {caption ? <Ink lines={layout.lines} animate={written && !reduced}/> :
            <><PhotoIcon name="pen"/><span>{m('caption')}</span></>}
        </button>}
      <span className="memory-meta" style={{fontSize: layout.metaSize + 'cqw'}}>{meta}</span>
    </div>

    {(!editing || failure || worldError) && download}
    {stored && !editing && <>
      <button className="memory-glass memory-delete" data-testid="photo-delete" disabled={busy}
        onClick={() => confirmation.current?.showModal()}>
        <PhotoIcon name="trash"/>{m('deletePhoto')}
      </button>
      <dialog className="memory-confirm" ref={confirmation} aria-labelledby="delete-prompt">
        <p id="delete-prompt">{m('deletePrompt')}</p>
        <div>
          <button className="memory-glass" data-testid="photo-delete-cancel"
            onClick={() => confirmation.current?.close()}>{m('cancel')}</button>
          <button className="memory-primary" data-testid="photo-delete-confirm" onClick={() => {
            confirmation.current?.close()
            void commit(async () => {
              await deleteMemory(profile, photo.slot, photo.id)
              onBack()
            }, 'deleteError')
          }}><PhotoIcon name="trash"/>{m('deletePhoto')}</button>
        </div>
      </dialog>
    </>}
    {!stored && !editing && count !== undefined && count >= albumWarning &&
      <div className="memory-glass memory-capacity" role="status">
        <span>{number(count)}/{number(albumLimit)}</span>{m(full ? 'full' : 'nearFull')}
      </div>}
    {editing ? <>
      <span className="memory-counter" role="status">{number(captionGraphemes(draft).length)}/{number(60)}</span>
      <button className="memory-glass memory-return" data-testid="photo-cancel" disabled={busy}
        onClick={back}>{m('cancel')}</button>
      <button className="memory-primary memory-action" data-testid="photo-done" disabled={busy}
        onClick={done}><PhotoIcon name="done"/>{m(stored && failure === 'storageFull' ? 'retry' : 'done')}</button>
    </> : <>
      <button className="memory-glass memory-return" data-testid="photo-back" disabled={busy} onClick={back}>
        <PhotoIcon name={stored || worldError ? 'back' : 'camera'}/>{m(worldError ? 'exit' : stored ? 'back' : 'retake')}
      </button>
      {stored ? <button className="memory-primary memory-action" data-testid="photo-pin"
        aria-pressed={pinned} disabled={busy || pins === undefined} onClick={() => commit(async () => {
          if (!pins) { setPins(await pinnedSlots(profile)); return }
          setPins(await setPinned(profile, photo.slot, !pinned, photo.id))
          sound('tape')
        })}>
        <PhotoIcon name="pin"/>{m(pins === null ? 'retry' : pinned ? 'unpin' : pins && pins.length >= 5 ? 'replace' : 'pin')}
      </button> : <button className="memory-primary memory-action" data-testid="photo-add"
        disabled={busy || full} onClick={() => commit(async () => onAdded(await addMemory(profile, {...photo, caption})))}>
        <PhotoIcon name="album"/>{m(worldError && failure && !full ? 'retry' : 'add')}
      </button>}
    </>}
    {(failure || worldError) && <div className="memory-error" role="alert">
      {worldError && m('stopped')}{worldError && failure && ' · '}{failure && m(failure)}
    </div>}
  </div>
}
