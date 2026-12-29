import { useLayoutEffect, useRef } from 'react'
import { Picture } from './cozy/Cozy'
import { t } from './i18n/messages'
import './phone-overlay.css'

// A normal z-index cannot cover an open native menu. Keep its DOM and
// selection in place while a second modal owns the top layer and focus.
export function PhoneOverlay({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    const controller = new AbortController()
    const options = { capture: true, passive: false, signal: controller.signal }
    const block = (event: Event) => {
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    // Includes shortcuts on window and releases from a previously captured finger.
    for (const name of ['keydown','keyup','click','contextmenu','pointerdown','pointermove','pointerup','wheel']) {
      window.addEventListener(name, block, options)
    }
    dialog.showModal()
    // Save recovery can open another modal asynchronously during startup.
    document.addEventListener('focusin', event => {
      if (dialog.open && event.target instanceof Element && !dialog.contains(event.target)) {
        dialog.close()
        dialog.showModal()
      }
    }, options)
    return () => {
      controller.abort()
      dialog.close()
    }
  }, [])

  return <dialog ref={ref} className="phone-overlay" data-reduced={reduced}
    aria-labelledby="rotate-title" aria-describedby="rotate-note" onCancel={event => event.preventDefault()}>
    <section>
      <svg aria-hidden="true" viewBox="0 0 144 116">
        <g transform="translate(144 0) scale(-1 1)" stroke="#856029" strokeWidth="3.5">
          <path d="M24 61a48 48 0 0 1 45-51m-9-6 10 6-8 9M120 55a48 48 0 0 1-45 51m9 6-10-6 8-9"/>
        </g>
        <g className="turn-phone" stroke="none">
          <rect x="49" y="19" width="46" height="78" rx="10" fill="#2e4b36"/>
          <rect x="53" y="23" width="38" height="70" rx="6" fill="#fef6d3"/>
          <g transform="rotate(90 72 58)">
            <circle cx="88" cy="50" r="7" fill="#efa948"/>
            <path d="M37 62Q55 38 75 57T107 55V70Q107 77 100 77H44Q37 77 37 70Z" fill="#a6b880"/>
            <path d="M37 68Q55 76 77 65T107 61V70Q107 77 100 77H44Q37 77 37 70Z" fill="#5a8054"/>
          </g>
          <rect x="65" y="21" width="14" height="5" rx="2.5" fill="#2e4b36"/>
        </g>
      </svg>
      <h2 id="rotate-title">{t('Xoay điện thoại để tiếp tục')}</h2>
      <p id="rotate-note">{t('Một góc nhỏ bình yên đang chờ bạn.')}</p>
      <Picture name="leaves"/>
    </section>
  </dialog>
}
