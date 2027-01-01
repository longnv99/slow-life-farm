import { preview } from '../config'
import { Input } from './input'
import type { PointerLook } from './pointerLock'

// Touch compatibility events must not switch the aim source back to mouse.
function syntheticMouse(event: MouseEvent & {sourceCapabilities?: {firesTouchEvents:boolean} | null}) {
  return !event.isTrusted || event.sourceCapabilities?.firesTouchEvents
}

// Screen dimensions in CSS pixels distinguish a small touch device from a
// narrow desktop window or a tablet in split view.
export function isPhoneScreen() {
  const edge = Math.min(screen.width, screen.height) || Math.min(innerWidth, innerHeight)
  return edge < 600 && (navigator.maxTouchPoints > 0 || matchMedia('(pointer: coarse)').matches)
}

export function bindInput(area: HTMLElement, knob: HTMLElement, input: Input, look: PointerLook) {
  const controller = new AbortController()
  const { signal } = controller
  let stickId: number | undefined
  let sweepTimer: number | undefined
  let drag: { relative: boolean; mouse: boolean; id: number; x: number; y: number; distance: number; pour: boolean; aimId: string; choice: string | undefined } | undefined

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
      else if (input.aimId !== 'relax' && event.type === 'pointerup' && drag.distance < 5 && event.pointerType === 'mouse' &&
          drag.aimId === input.aimId && drag.choice === input.choice?.id && !input.confirmChoice())
        input.send('act')
      drag = undefined
    }
  }

  function cancelDrag() {
    if (!drag) return
    const {id,pour} = drag
    drag = undefined
    clearTimeout(sweepTimer)
    if (pour) input.abortHold(id)
    if (area.hasPointerCapture(id)) area.releasePointerCapture(id)
  }

  // Pending capture may disappear without a lostpointercapture event.
  input.checkSceneCapture = () => {
    if (stickId !== undefined && !area.hasPointerCapture(stickId)) {
      if (!input.walkingKeys) input.stopMotion = true
      releaseStick()
    }
    if (drag && !drag.relative && !area.hasPointerCapture(drag.id)) cancelDrag()
  }

  function trackStick(event: PointerEvent) {
    const rect = knob.parentElement!.getBoundingClientRect()
    const travel = rect.width * .29
    const x = event.clientX - rect.left - rect.width / 2
    const y = event.clientY - rect.top - rect.height / 2
    const radius = input.controls.shortStick ? preview.shortRadius : preview.stickRadius
    const length = Math.max(radius, Math.hypot(x, y))
    input.stick(x / length, -y / length)
    knob.style.transform = `translate(${(x / length) * travel}px, ${(y / length) * travel}px)`
  }

  function handleKey(event: KeyboardEvent) {
    if (event.code === 'Escape' && event.type === 'keydown' && !event.repeat && look.release()) {
      event.preventDefault()
      event.stopImmediatePropagation()
      return
    }
    if(event.type==='keydown' && event.target instanceof Element &&
        (event.target.closest('.dining select') ||
         (event.target.closest('.cabin-tools,.dining') && ['Tab','Space','Enter'].includes(event.code)))) return
    // The window seat owns its shortcuts. Still release keys held on entry.
    if (input.aimId === 'relax' && event.type === 'keydown') return
    const action = input.action(event.code)
    if (!action || action === 'slot7' || action === 'inventory' || action === 'journal' || action === 'hud') return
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
      // A touch taking over a mouse drag must not release other fingers.
      if (drag?.mouse && !drag.relative) cancelDrag()
    }
    input.touchAim = e.pointerType === 'touch'
  }, { signal, capture: true })
  // One owner per notch, including high-resolution trackpads. Keep
  // horizontal touch scrolling, browser zoom and scrolling panels native.
  let accumulated = 0, lastWheel = 0
  window.addEventListener('wheel', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || !event.deltaY ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
    if (!look.locked && !(event.target instanceof Element &&
        (area.contains(event.target) || event.target.closest('.supplies,footer')))) return
    event.preventDefault()
    if (input.aimId === 'relax' || drag || stickId !== undefined) return
    const delta = event.deltaMode ? 48 * Math.sign(event.deltaY) : event.deltaY
    if (event.timeStamp - lastWheel > 180 || delta * accumulated < 0) accumulated = 0
    lastWheel = event.timeStamp
    accumulated += delta
    if (Math.abs(accumulated) >= 36) {
      input.cycle(Math.sign(accumulated))
      accumulated = 0
    }
  }, { signal, passive:false })
  area.addEventListener('contextmenu', (event) => event.preventDefault(), { signal })
  // A second mouse button during a drag does not emit another pointerdown.
  area.addEventListener('mousedown', (e) => {
    if (e.button === 2 && drag && (e.buttons & 1) && !syntheticMouse(e)) {
      drag.distance = Infinity // Releasing the primary button must not also interact.
      if (input.aimId !== 'relax') input.send('cancel')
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
      if (event.button === 2 && input.aimId !== 'relax') input.send('cancel')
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
        drag = { relative, mouse, id, x: event.clientX, y: event.clientY, distance: 0, pour, aimId: input.aimId, choice: input.choice?.id }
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
    const resting = input.aimId === 'relax'
    input.clear()
    if (resting) input.aimId = 'relax'
    input.interrupted = 'pointer'
  }
  look.interrupt = interrupt
  function reset() {
    const resting = input.aimId === 'relax'
    if (!look.release()) interrupt()
    input.interrupted = resting ? 'pointer' : true
  }
  window.addEventListener('blur', reset, { signal })
  window.addEventListener('pagehide', reset, { signal })
  area.addEventListener('webglcontextlost', reset, { signal, capture: true })
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset() }, { signal })
  window.addEventListener('focusin', event => {
    if (event.target instanceof HTMLElement && !area.contains(event.target)) look.release()
  }, { signal })
  // These events may arrive on either side of the viewport resize.
  function rotate() {
    reset()
    if (isPhoneScreen()) input.interrupted = 'rotation'
  }
  window.addEventListener('orientationchange', rotate, { signal })
  screen.orientation?.addEventListener('change', rotate, { signal })
  let portrait = innerHeight > innerWidth
  window.addEventListener('resize', () => {
    if (portrait !== (innerHeight > innerWidth)) rotate()
    portrait = innerHeight > innerWidth
  }, { signal })

  return () => {
    controller.abort()
    delete input.onLock
    delete input.checkSceneCapture
    reset()
    delete look.interrupt
  }
}
