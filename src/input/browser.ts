import { preview } from '../config'
import { Input, movementKeys } from './input'

export function bindInput(area: HTMLElement, knob: HTMLElement, input: Input) {
  const controller = new AbortController()
  const { signal } = controller
  let stickId: number | undefined
  let drag: { id: number, x: number, y: number } | undefined

  function releaseStick() {
    stickId = undefined
    knob.style.transform = ''
    input.stick(0, 0)
  }

  function release(event: PointerEvent) {
    if (event.pointerId === stickId) releaseStick()
    if (event.pointerId === drag?.id) drag = undefined
  }

  function trackStick(event: PointerEvent) {
    const rect = knob.parentElement!.getBoundingClientRect()
    const x = event.clientX - rect.left - rect.width / 2
    const y = event.clientY - rect.top - rect.height / 2
    const length = Math.max(preview.stickRadius, Math.hypot(x, y))
    input.stick(x / length, -y / length)
    knob.style.transform = `translate(${x / length * 30}px, ${y / length * 30}px)`
  }

  function handleKey(event: KeyboardEvent) {
    if (!movementKeys.includes(event.code) || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    input.key(event.code, event.type === 'keydown')
  }

  area.addEventListener('pointerdown', event => {
    if (event.button !== 0) return
    if (knob.parentElement!.contains(event.target as Node)) {
      if (stickId !== undefined) return
      stickId = event.pointerId
      trackStick(event)
    } else {
      if (drag) return
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY }
    }
    area.setPointerCapture(event.pointerId)
  }, { signal })
  area.addEventListener('pointermove', event => {
    if (event.pointerId === stickId) trackStick(event)
    if (drag && event.pointerId === drag.id) {
      input.look(event.clientX - drag.x, event.clientY - drag.y)
      drag.x = event.clientX
      drag.y = event.clientY
    }
  }, { signal })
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
