import { preview } from '../config'
import { Input, movementKeys } from './input'

export function bindInput(area: HTMLElement, knob: HTMLElement, input: Input) {
  const controller = new AbortController()
  const { signal } = controller
  let stickId: number | undefined
  let drag: { id: number; x: number; y: number; distance: number; pour: boolean } | undefined

  function releaseStick() {
    stickId = undefined
    knob.style.transform = ''
    input.stick(0, 0)
  }

  function release(event: PointerEvent) {
    if (event.pointerId === stickId) {
      if (event.type !== 'pointerup') input.stopMotion = true
      releaseStick()
    }
    if (event.pointerId === drag?.id) {
      if (drag.pour && event.type !== 'pointerup') input.abortHold(drag.id)
      else if (drag.pour) input.hold(drag.id, false)
      else if (event.type === 'pointerup' && drag.distance < 5 && event.pointerType === 'mouse')
        input.send('act')
      drag = undefined
    }
  }

  function trackStick(event: PointerEvent) {
    const rect = knob.parentElement!.getBoundingClientRect()
    const x = event.clientX - rect.left - rect.width / 2
    const y = event.clientY - rect.top - rect.height / 2
    const length = Math.max(preview.stickRadius, Math.hypot(x, y))
    input.stick(x / length, -y / length)
    knob.style.transform = `translate(${(x / length) * 30}px, ${(y / length) * 30}px)`
  }

  function handleKey(event: KeyboardEvent) {
    if (!movementKeys.includes(event.code)) return
    if (event.type === 'keydown' && (event.altKey || event.ctrlKey || event.metaKey || event.repeat)) return
    event.preventDefault()
    input.key(event.code, event.type === 'keydown')
  }

  area.addEventListener('contextmenu', (event) => event.preventDefault(), { signal })
  // A second mouse button during a drag does not emit another pointerdown.
  area.addEventListener('mousedown', (e) => {
    if (e.button === 2 && drag) input.send('cancel')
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
        if (pour) input.hold(event.pointerId, true)
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY, distance: 0, pour }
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
        input.look(event.clientX - drag.x, event.clientY - drag.y)
        drag.x = event.clientX
        drag.y = event.clientY
      }
    },
    { signal },
  )
  area.addEventListener('pointercancel', release, { signal })
  area.addEventListener('lostpointercapture', release, { signal })
  area.addEventListener('pointerup', release, { signal })
  window.addEventListener('keydown', handleKey, { signal })
  window.addEventListener('keyup', handleKey, { signal })

  return () => {
    controller.abort()
    releaseStick()
    input.clear()
  }
}
