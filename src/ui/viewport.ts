import { useLayoutEffect, useState, useSyncExternalStore } from 'react'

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
      if (!view || view.scale !== 1) return
      root.style.setProperty('--view-height', view.height + 'px')
      root.style.setProperty('--view-top', view.offsetTop + 'px')
      const field = document.activeElement
      if (field instanceof HTMLInputElement && field.inputMode === 'numeric')
        field.scrollIntoView({block:'nearest', inline:'nearest'})
    }
    update()
    view?.addEventListener('resize', update)
    view?.addEventListener('scroll', update)
    window.addEventListener('resize', update)
    window.addEventListener('orientationchange', update)
    return () => {
      delete root.dataset.compact
      root.style.removeProperty('--view-height')
      root.style.removeProperty('--view-top')
      view?.removeEventListener('resize', update)
      view?.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('orientationchange', update)
    }
  }, [mobile])
  return mobile
}
