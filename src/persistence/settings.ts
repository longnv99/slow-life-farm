import { defaultMix, validMix, type Mix } from '../audio/mixer'
import { cameraMotion, storage } from '../config'
import { player } from '../world/layout'
import { decode } from './save'
import { defaultControls, validControls, type Controls } from '../input/controls'

type Settings = { wake?: boolean; audio?: Mix; sensitivity: number; assist?: boolean; steady?: boolean; fov?: number; dynamicFov?: boolean; controls?: Controls }

function valid(data: unknown): data is Settings {
  return (
    !!data &&
    typeof data === 'object' &&
    'sensitivity' in data &&
    typeof data.sensitivity === 'number' &&
    data.sensitivity >= 0.5 &&
    data.sensitivity <= 2 &&
    (!('audio' in data) || validMix(data.audio)) &&
    (!('controls' in data) || validControls(data.controls)) &&
    (!('fov' in data) || (typeof data.fov === 'number' &&
      data.fov >= cameraMotion.minFov && data.fov <= cameraMotion.maxFov)) &&
    (!('dynamicFov' in data) || typeof data.dynamicFov === 'boolean') &&
    (!('wake' in data) || typeof data.wake === 'boolean') &&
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
  const defaults = { wake: true, audio: defaultMix, sensitivity: 1, assist: false, steady, fov: player.fov, dynamicFov: false, controls: defaultControls }
  try {
    const saved = read()
    const data = saved?.data
    return {
      wake: data?.wake ?? true,
      audio: data?.audio ?? defaultMix,
      sensitivity: data?.sensitivity ?? 1,
      controls: { ...defaultControls, touchSensitivity: data?.sensitivity ?? 1, ...data?.controls },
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
  camera?: Pick<Settings, 'wake' | 'fov' | 'dynamicFov' | 'controls' | 'audio'>) {
  try {
    const previous = read()
    if (expected !== undefined && expected !== (previous?.revision ?? 0)) return false
    const snapshot = decode(
      {
        schemaVersion: storage.schemaVersion,
        revision: (previous?.revision ?? 0) + 1,
        savedAt: Date.now(),
        data: { sensitivity, assist, steady, wake: camera?.wake ?? previous?.data.wake ?? true,
          audio: camera?.audio ?? previous?.data.audio ?? defaultMix,
          controls: camera?.controls ?? previous?.data.controls ??
            { ...defaultControls, touchSensitivity: previous?.data.sensitivity ?? sensitivity },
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
