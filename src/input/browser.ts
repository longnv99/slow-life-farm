import { preview } from '../config'
import { Input } from './input'

export function bindInput(area: HTMLElement, knob: HTMLElement, input: Input) {
  const controller = new AbortController()
  const { signal } = controller
  let stickId: number | undefined
  let drag: { id: number; x: number; y: number; distance: number; pour: boolean; aimId: string } | undefined

  function releaseStick() {
    stickId = undefined
    knob.style.transform = ''
    input.stick(0, 0)
  }

  function release(event: PointerEvent) {
    if (event.pointerId === stickId) {
      if (event.type !== 'pointerup' && !input.walkingKeys) input.stopMotion = true
      releaseStick()
    }
    if (event.pointerId === drag?.id) {
      if (drag.pour && event.type !== 'pointerup') input.abortHold(drag.id)
      else if (drag.pour) input.hold(drag.id, false)
      else if (event.type === 'pointerup' && drag.distance < 5 && event.pointerType === 'mouse' &&
          drag.aimId === input.aimId)
        input.send('act')
      drag = undefined
    }
  }

  function trackStick(event: PointerEvent) {
    const rect = knob.parentElement!.getBoundingClientRect()
    const x = event.clientX - rect.left - rect.width / 2
    const y = event.clientY - rect.top - rect.height / 2
    const radius = input.controls.shortStick ? preview.shortRadius : preview.stickRadius
    const length = Math.max(radius, Math.hypot(x, y))
    input.stick(x / length, -y / length)
    knob.style.transform = `translate(${(x / length) * 30}px, ${(y / length) * 30}px)`
  }

  function handleKey(event: KeyboardEvent) {
    const action = input.action(event.code)
    if (!action || action === 'inventory' || action === 'journal' || action === 'hud') return
    if (event.type === 'keydown' && (event.altKey || event.ctrlKey || event.metaKey)) return
    event.preventDefault()
    if (drag && (action === 'act' || action === 'cancel' || action.startsWith('slot'))) drag.distance = Infinity
    if (!event.repeat) input.key(event.code, event.type === 'keydown')
  }

  window.addEventListener('pointerdown', e => { input.touchAim = e.pointerType === 'touch' },
    { signal, capture: true })
  area.addEventListener('contextmenu', (event) => event.preventDefault(), { signal })
  // A second mouse button during a drag does not emit another pointerdown.
  area.addEventListener('mousedown', (e) => {
    if (e.button === 2 && drag) {
      drag.distance = Infinity // Releasing the primary button must not also interact.
      input.send('cancel')
    }
  }, { signal })
  area.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button === 2) input.send('cancel')
      if (event.button !== 0) return
      if (knob.parentElement!.contains(event.target as Node)) {
        if (stickId !== undefined) return
        stickId = event.pointerId
        trackStick(event)
      } else {
        if (drag) return
        const pour = event.pointerType === 'mouse' && (input.canPour || input.rod)
        const id = event.pointerId
        const captured = () => {
          if (area.hasPointerCapture(id)) return true
          if (drag?.id === id) drag = undefined
          return false
        }
        if (pour) input.hold(id, true, captured)
        drag = { id, x: event.clientX, y: event.clientY, distance: 0, pour, aimId: input.aimId }
        // Looking around starts with the same mouse button. Only arm a row
        // after a stationary hold. Short clicks still use the release path.
        if (event.pointerType === 'mouse' && input.canSweep && !input.holding) {
          const pending = drag
          window.setTimeout(() => {
            if (drag !== pending || pending.distance >= 5 || !input.canSweep ||
                pending.aimId !== input.aimId || input.holding || !captured()) return
            pending.pour = true
            input.hold(id, true, captured)
          }, 160)
        }
      }
      area.setPointerCapture(event.pointerId)
    },
    { signal },
  )
  area.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerId === stickId) trackStick(event)
      if (drag && event.pointerId === drag.id) {
        drag.distance += Math.hypot(event.clientX - drag.x, event.clientY - drag.y)
        input.look(event.clientX - drag.x, event.clientY - drag.y, event.pointerType === 'touch')
        drag.x = event.clientX
        drag.y = event.clientY
      }
    },
    { signal },
  )
  area.addEventListener('pointercancel', release, { signal })
  area.addEventListener('lostpointercapture', release, { signal })
  area.addEventListener('pointerup', release, { signal })
  window.addEventListener('keydown', handleKey, { signal, capture: true })
  window.addEventListener('keyup', handleKey, { signal, capture: true })
  input.onLock = releaseStick
  function reset() {
    for (const id of [stickId, drag?.id]) {
      if (id !== undefined && area.hasPointerCapture(id)) area.releasePointerCapture(id)
    }
    drag = undefined
    releaseStick()
    input.clear()
    input.interrupted = true
  }
  window.addEventListener('orientationchange', reset, { signal })
  screen.orientation?.addEventListener('change', reset, { signal })
  let portrait = innerHeight > innerWidth
  window.addEventListener('resize', () => {
    if (portrait !== (innerHeight > innerWidth)) reset()
    portrait = innerHeight > innerWidth
  }, { signal })

  return () => {
    controller.abort()
    delete input.onLock
    reset()
  }
}
