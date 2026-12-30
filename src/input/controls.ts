export const defaultKeys = {
  forward: 'KeyW', left: 'KeyA', back: 'KeyS', right: 'KeyD',
  run: 'ShiftLeft', jump: 'Space', act: 'KeyE', cancel: 'KeyX',
  slot1: 'Digit1', slot2: 'Digit2', slot3: 'Digit3', slot4: 'Digit4', slot5: 'Digit5', slot6: 'Digit6', slot7: 'Digit7',
  inventory: 'KeyI', journal: 'Tab', hud: 'KeyH',
}
export type Action = keyof typeof defaultKeys
export const actions = Object.keys(defaultKeys) as Action[]
// Positions are relative to each thumb's safe corner, never device pixels.
export const defaultLayout = { stickSize: 0, actionSize: 0, stickPosition: 'corner', actionPosition: 'corner' }

function validLayout(layout: typeof defaultLayout) {
  return !!layout && [layout.stickSize, layout.actionSize].every(n => [-1,0,1].includes(n)) &&
    [layout.stickPosition, layout.actionPosition].every(p => ['corner','high','inset'].includes(p))
}

export const defaultControls = {
  layout: defaultLayout, mouseLook: false, toolHelp: false, touchSensitivity: 1, toggleRun: false, toggleUse: false, leftHanded: false, shortStick: false,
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

// Migrate only the exact six-tool format. Keep every existing binding,
// even if the player assigned Digit7 to another action.
export function upgradeBindings(value: unknown) {
  if (!value || typeof value !== 'object' || !('bindings' in value)) return
  const keys = value.bindings
  if (!keys || typeof keys !== 'object' || 'slot7' in keys || Object.keys(keys).length !== actions.length - 1) return
  const used = new Set(Object.values(keys))
  const candidates = ['Digit7', 'Digit8', 'Digit9', 'Digit0',
    ...Array.from('CPOVBNMZALDKFTUGYQ', c => 'Key' + c)]
  value.bindings = { ...keys, slot7: candidates.find(key => !used.has(key)) }
}

export function validControls(value: unknown): value is Controls {
  if (!value || typeof value !== 'object') return false
  const c = value as Controls
  const keys = c.bindings
  return (!('layout' in c) || validLayout(c.layout)) &&
    (!('mouseLook' in c) || typeof c.mouseLook === 'boolean') &&
    (!('toolHelp' in c) || typeof c.toolHelp === 'boolean') &&
    typeof c.touchSensitivity === 'number' && c.touchSensitivity >= .5 && c.touchSensitivity <= 2 &&
    typeof c.toggleRun === 'boolean' && typeof c.toggleUse === 'boolean' &&
    typeof c.leftHanded === 'boolean' && typeof c.shortStick === 'boolean' &&
    !!keys && typeof keys === 'object' && Object.keys(keys).length === actions.length &&
    actions.every(a => typeof keys[a] === 'string' && allowed(keys[a])) &&
    new Set(actions.map(a => keys[a])).size === actions.length
}
