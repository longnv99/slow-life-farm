import { useLayoutEffect, useState, useSyncExternalStore } from 'react'
import { isPhoneScreen } from '../input/browser'

const compact = matchMedia('(any-pointer: coarse), (pointer: coarse), (max-width: 760px), (max-height: 520px)')
function subscribe(refresh: () => void) {
  compact.addEventListener('change', refresh)
  return () => compact.removeEventListener('change', refresh)
}
export function useCompact() {
  return useSyncExternalStore(subscribe, () => compact.matches)
}

// Viewport size changes layout only. On hybrid devices follow the most
// recent physical pointer, even if the next panel mounts after the gesture.
const coarse = matchMedia('(pointer: coarse)')
export function useTouchInput() {
  const [touch, setTouch] = useState(() => coarse.matches)
  useLayoutEffect(() => {
    const reset = () => setTouch(coarse.matches)
    const detect = (event: PointerEvent) => {
      if (!event.isTrusted || !event.pointerType) return
      if (event.target instanceof Element && event.target.closest('.phone-overlay')) return
      setTouch(event.pointerType !== 'mouse')
    }
    coarse.addEventListener('change', reset)
    window.addEventListener('pointerdown', detect, true)
    return () => {
      coarse.removeEventListener('change', reset)
      window.removeEventListener('pointerdown', detect, true)
    }
  }, [])
  return touch
}

// Safari can move or shrink the visible area independently of the layout
// viewport. Keep native pinch zoom intact. Never sample geometry in the game loop.
export function useViewport() {
  const mobile = useCompact()
  useLayoutEffect(() => {
    if (!mobile) return
    const root = document.documentElement
    const view = window.visualViewport
    root.dataset.compact = ''
    function update() {
      const phone = isPhoneScreen()
      root.toggleAttribute('data-phone', phone)
      // Hold the last playable aspect while the phone is upright, including
      // when the browser bars change size during a turn.
      if (phone && innerWidth > innerHeight && (!view || view.scale === 1)) {
        root.style.setProperty('--play-width', innerWidth + 'px')
        root.style.setProperty('--play-height', (view?.height ?? innerHeight) + 'px')
      }
      if (!view || view.scale !== 1) return
      root.style.setProperty('--view-height', view.height + 'px')
      root.style.setProperty('--view-top', view.offsetTop + 'px')
      const field = document.activeElement
      if (field instanceof HTMLInputElement && (field.inputMode === 'numeric' || field.closest('.cat-panel')))
        field.scrollIntoView({block:'nearest', inline:'nearest'})
    }
    update()
    view?.addEventListener('resize', update)
    view?.addEventListener('scroll', update)
    window.addEventListener('resize', update)
    window.addEventListener('orientationchange', update)
    window.addEventListener('pageshow', update)
    document.addEventListener('fullscreenchange', update)
    return () => {
      delete root.dataset.compact
      delete root.dataset.phone
      root.style.removeProperty('--play-width')
      root.style.removeProperty('--play-height')
      root.style.removeProperty('--view-height')
      root.style.removeProperty('--view-top')
      view?.removeEventListener('resize', update)
      view?.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('orientationchange', update)
      window.removeEventListener('pageshow', update)
      document.removeEventListener('fullscreenchange', update)
    }
  }, [mobile])
  return mobile
}

function phonePortrait() {
  return innerWidth <= innerHeight && isPhoneScreen()
}
function watchPhone(refresh: () => void) {
  const controller = new AbortController()
  const options = { signal: controller.signal }
  coarse.addEventListener('change', refresh, options)
  window.addEventListener('resize', refresh, options)
  window.addEventListener('orientationchange', refresh, options)
  window.addEventListener('pageshow', refresh, options)
  window.visualViewport?.addEventListener('resize', refresh, options)
  return () => controller.abort()
}
export function usePhonePortrait() {
  return useSyncExternalStore(watchPhone, phonePortrait)
}
