export const defaultKeys = {
  forward: 'KeyW', left: 'KeyA', back: 'KeyS', right: 'KeyD',
  run: 'ShiftLeft', jump: 'Space', act: 'KeyE', cancel: 'KeyX',
  slot1: 'Digit1', slot2: 'Digit2', slot3: 'Digit3', slot4: 'Digit4', slot5: 'Digit5', slot6: 'Digit6',
  inventory: 'KeyI', journal: 'Tab', hud: 'KeyH',
}
export type Action = keyof typeof defaultKeys
export const actions = Object.keys(defaultKeys) as Action[]
export const defaultControls = {
  mouseLook: false, toolHelp: false, touchSensitivity: 1, toggleRun: false, toggleUse: false, leftHanded: false, shortStick: false,
  bindings: defaultKeys,
}
export type Controls = typeof defaultControls

export function normalizeKey(code: string) {
  return code === 'ShiftRight' ? 'ShiftLeft' : code
}

export function keyName(code: string) {
  return code.replace(/^(Key|Digit)/, '').replace('ShiftLeft', 'Shift')
    .replace('ArrowLeft', '←').replace('ArrowRight', '→').replace('ArrowUp', '↑').replace('ArrowDown', '↓')
}

export function allowed(code: string) {
  return /^(Key[A-Z]|Digit\d|Space|ShiftLeft|Arrow(Left|Right|Up|Down)|Tab)$/.test(code)
}

export function validControls(value: unknown): value is Controls {
  if (!value || typeof value !== 'object') return false
  const c = value as Controls
  const keys = c.bindings
  return (!('mouseLook' in c) || typeof c.mouseLook === 'boolean') &&
    (!('toolHelp' in c) || typeof c.toolHelp === 'boolean') &&
    typeof c.touchSensitivity === 'number' && c.touchSensitivity >= .5 && c.touchSensitivity <= 2 &&
    typeof c.toggleRun === 'boolean' && typeof c.toggleUse === 'boolean' &&
    typeof c.leftHanded === 'boolean' && typeof c.shortStick === 'boolean' &&
    !!keys && typeof keys === 'object' && Object.keys(keys).length === actions.length &&
    actions.every(a => typeof keys[a] === 'string' && allowed(keys[a])) &&
    new Set(actions.map(a => keys[a])).size === actions.length
}
