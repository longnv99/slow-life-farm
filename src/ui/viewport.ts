import { useLayoutEffect, useSyncExternalStore } from 'react'

const compact = matchMedia('(pointer: coarse), (max-width: 760px), (max-height: 520px)')
function subscribe(refresh: () => void) {
  compact.addEventListener('change', refresh)
  return () => compact.removeEventListener('change', refresh)
}
export function useCompact() {
  return useSyncExternalStore(subscribe, () => compact.matches)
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
