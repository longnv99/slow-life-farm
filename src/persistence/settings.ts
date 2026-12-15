import { cameraMotion, storage } from '../config'
import { player } from '../world/layout'
import { decode } from './save'

type Settings = { sensitivity: number; assist?: boolean; steady?: boolean; fov?: number; dynamicFov?: boolean }

function valid(data: unknown): data is Settings {
  return (
    !!data &&
    typeof data === 'object' &&
    'sensitivity' in data &&
    typeof data.sensitivity === 'number' &&
    data.sensitivity >= 0.5 &&
    data.sensitivity <= 2 &&
    (!('fov' in data) || (typeof data.fov === 'number' &&
      data.fov >= cameraMotion.minFov && data.fov <= cameraMotion.maxFov)) &&
    (!('dynamicFov' in data) || typeof data.dynamicFov === 'boolean') &&
    (!('assist' in data) || typeof data.assist === 'boolean') &&
    (!('steady' in data) || typeof data.steady === 'boolean')
  )
}

function read() {
  const raw = localStorage.getItem(storage.settings)
  return raw === null ? null : decode(JSON.parse(raw), valid)
}

export function loadSettings() {
  const steady = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const defaults = { sensitivity: 1, assist: false, steady, fov: player.fov, dynamicFov: false }
  try {
    const saved = read()
    const data = saved?.data
    return {
      sensitivity: data?.sensitivity ?? 1,
      assist: data?.assist ?? false,
      steady: data?.steady ?? steady,
      fov: data?.fov ?? player.fov,
      dynamicFov: data?.dynamicFov ?? false,
      available: true,
      revision: saved?.revision ?? 0,
    }
  } catch {
    return { ...defaults, available: false, revision: 0 }
  }
}

export function saveSettings(sensitivity: number, assist = false, steady = false, expected?: number,
  camera?: Pick<Settings, 'fov' | 'dynamicFov'>) {
  try {
    const previous = read()
    if (expected !== undefined && expected !== (previous?.revision ?? 0)) return false
    const snapshot = decode(
      {
        schemaVersion: storage.schemaVersion,
        revision: (previous?.revision ?? 0) + 1,
        savedAt: Date.now(),
        data: { sensitivity, assist, steady,
          fov: camera?.fov ?? previous?.data.fov ?? player.fov,
          dynamicFov: camera?.dynamicFov ?? previous?.data.dynamicFov ?? false },
      },
      valid,
    )
    localStorage.setItem(storage.settings, JSON.stringify(snapshot))
    return true
  } catch {
    return false
  }
}
