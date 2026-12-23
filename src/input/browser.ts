import { preview } from '../config'
import { Input } from './input'
import type { PointerLook } from './pointerLock'

// Touch compatibility events must not switch the aim source back to mouse.
function syntheticMouse(event: MouseEvent & {sourceCapabilities?: {firesTouchEvents:boolean} | null}) {
  return !event.isTrusted || event.sourceCapabilities?.firesTouchEvents
}

export function bindInput(area: HTMLElement, knob: HTMLElement, input: Input, look: PointerLook) {
  const controller = new AbortController()
  const { signal } = controller
  let stickId: number | undefined
  let sweepTimer: number | undefined
  let drag: { relative: boolean; id: number; x: number; y: number; distance: number; pour: boolean; aimId: string } | undefined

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
      if (drag.relative && event.type === 'lostpointercapture') return
      clearTimeout(sweepTimer)
      if (drag.relative && !look.locked) {
        look.release()
        return
      }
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
    if (event.code === 'Escape' && event.type === 'keydown' && !event.repeat && look.release()) {
      event.preventDefault()
      event.stopImmediatePropagation()
      return
    }
    const action = input.action(event.code)
    if (!action || action === 'inventory' || action === 'journal' || action === 'hud') return
    if (event.type === 'keydown' && (event.altKey || event.ctrlKey || event.metaKey)) return
    event.preventDefault()
    if (event.repeat) return
    const pressed = input.key(event.code, event.type === 'keydown')
    if (drag && (pressed === 'act' || pressed === 'cancel' || pressed?.startsWith('slot'))) drag.distance = Infinity
  }

  window.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && syntheticMouse(e)) return
    if (e.pointerType === 'touch') {
      look.release()
      if (drag?.relative === false && !input.touchAim) interrupt()
    }
    input.touchAim = e.pointerType === 'touch'
  }, { signal, capture: true })
  area.addEventListener('contextmenu', (event) => event.preventDefault(), { signal })
  // A second mouse button during a drag does not emit another pointerdown.
  area.addEventListener('mousedown', (e) => {
    if (e.button === 2 && drag && (e.buttons & 1) && !syntheticMouse(e)) {
      drag.distance = Infinity // Releasing the primary button must not also interact.
      input.send('cancel')
    }
  }, { signal })
  area.addEventListener(
    'pointerdown',
    (event) => {
      const mouse = event.pointerType === 'mouse'
      if (mouse && syntheticMouse(event)) return
      const retry = event.target instanceof Element && event.target.hasAttribute('data-retry-look')
      if (retry && !mouse) return
      if (mouse && event.button === 0 && input.controls.mouseLook &&
          (stickId !== undefined || drag || look.consume(event, retry))) {
        event.preventDefault()
        return
      }
      if (event.button === 2) input.send('cancel')
      if (event.button !== 0) return
      if (knob.parentElement!.contains(event.target as Node)) {
        if (stickId !== undefined) return
        stickId = event.pointerId
        trackStick(event)
      } else {
        if (drag) return
        const relative = mouse && look.locked
        const pour = mouse && (input.canPour || input.rod)
        const id = event.pointerId
        const captured = () => {
          if (relative) return look.locked
          if (area.hasPointerCapture(id)) return true
          if (drag?.id === id) drag = undefined
          return false
        }
        if (pour) input.hold(id, true, captured)
        drag = { relative, id, x: event.clientX, y: event.clientY, distance: 0, pour, aimId: input.aimId }
        // In Drag mode looking starts with the same button. Only arm a row
        // after a stationary hold. Short clicks still use the release path.
        if (event.pointerType === 'mouse' && input.canSweep && !input.holding) {
          const pending = drag
          sweepTimer = window.setTimeout(() => {
            if (drag !== pending || pending.distance >= 5 || !input.canSweep ||
                pending.aimId !== input.aimId || input.holding || !captured()) return
            pending.pour = true
            input.hold(id, true, captured)
          }, 160)
        }
      }
      if (!drag?.relative) area.setPointerCapture(event.pointerId)
    },
    { signal },
  )
  area.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'mouse' && look.locked) {
        if (syntheticMouse(event)) return
        input.look(event.movementX, event.movementY)
        return
      }
      if (event.pointerId === stickId) trackStick(event)
      if (drag && !drag.relative && event.pointerId === drag.id) {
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
  function interrupt() {
    clearTimeout(sweepTimer)
    for (const id of [stickId, drag?.relative ? undefined : drag?.id]) {
      if (id !== undefined && area.hasPointerCapture(id)) area.releasePointerCapture(id)
    }
    drag = undefined
    releaseStick()
    input.clear()
    input.interrupted = 'pointer'
  }
  look.interrupt = interrupt
  function reset() {
    if (!look.release()) interrupt()
    input.interrupted = true
  }
  window.addEventListener('blur', reset, { signal })
  window.addEventListener('pagehide', reset, { signal })
  area.addEventListener('webglcontextlost', reset, { signal, capture: true })
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset() }, { signal })
  window.addEventListener('focusin', event => {
    if (event.target instanceof HTMLElement && !area.contains(event.target)) look.release()
  }, { signal })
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
    delete look.interrupt
  }
}
