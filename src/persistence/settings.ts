import { isLevel, type Quality } from '../render/adaptive'
import { defaultMix, validMix, type Mix } from '../audio/mixer'
import { cameraMotion, storage } from '../config'
import { player } from '../world/layout'
import { decode } from './save'
import { defaultControls, upgradeBindings, validControls, type Controls } from '../input/controls'

export type Reduction = 'system' | 'on' | 'off'
type Motion = { reduction: Reduction; cameraStill: boolean; nature: boolean; hearth: boolean; hands: boolean }
const defaultsMotion: Motion = { reduction: 'system', cameraStill: false, nature: true, hearth: true, hands: true }

export function appliedMotion(m: Motion, system: boolean) {
  const global = m.reduction === 'system' ? system : m.reduction === 'on'
  return { global, camera: global || m.cameraStill, nature: global || !m.nature,
    hearth: global || !m.hearth, hands: global || !m.hands }
}

type Settings = Partial<Motion> & { quality?: Quality; wake?: boolean; audio?: Mix; sensitivity: number; assist?: boolean; haptics?: boolean; steady?: boolean; fov?: number; dynamicFov?: boolean; controls?: Controls }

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
    (!('quality' in data) || data.quality === 'auto' || isLevel(data.quality)) &&
    (!('wake' in data) || typeof data.wake === 'boolean') &&
    (!('haptics' in data) || typeof data.haptics === 'boolean') &&
    (!('assist' in data) || typeof data.assist === 'boolean') &&
    (!('reduction' in data) || ['system', 'on', 'off'].includes(String(data.reduction)) && typeof data.reduction === 'string') &&
    (['cameraStill','nature','hearth','hands'] as const).every(k => !(k in data) || typeof (data as Settings)[k] === 'boolean') &&
    (!('steady' in data) || typeof data.steady === 'boolean')
  )
}

function read() {
  const raw = localStorage.getItem(storage.settings)
  if (raw === null) return null
  const snapshot = JSON.parse(raw)
  upgradeBindings(snapshot?.data?.controls)
  return decode(snapshot, valid)
}

export function loadSettings() {
  const defaults = { ...defaultsMotion, quality: 'auto' as Quality, wake: true, audio: defaultMix, sensitivity: 1, assist: false, haptics: true, legacy: false, steady: false, fov: player.fov, dynamicFov: false, controls: defaultControls }
  try {
    const saved = read()
    const data = saved?.data
    // Older releases saved the effective OS preference as steady. Preserve that
    // choice as a global override until the user explicitly chooses System.
    const reduction: Reduction = data?.reduction ?? (data?.steady === undefined ? 'system' : data.steady ? 'on' : 'off')
    return {
      reduction, cameraStill: data?.cameraStill ?? false, nature: data?.nature ?? true,
      hearth: data?.hearth ?? true, hands: data?.hands ?? true,
      quality: data?.quality ?? 'auto' as Quality,
      wake: data?.wake ?? true,
      audio: data?.audio ?? defaultMix,
      sensitivity: data?.sensitivity ?? 1,
      controls: { ...defaultControls, touchSensitivity: data?.sensitivity ?? 1, ...data?.controls },
      haptics: data?.haptics ?? true,
      assist: data?.assist ?? false,
      legacy: data?.reduction === undefined && data?.steady !== undefined,
      steady: data?.steady ?? false,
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
  camera?: Pick<Settings, keyof Motion | 'quality' | 'haptics' | 'wake' | 'fov' | 'dynamicFov' | 'controls' | 'audio'>) {
  try {
    const previous = read()
    if (expected !== undefined && expected !== (previous?.revision ?? 0)) return false
    const snapshot = decode(
      {
        schemaVersion: storage.schemaVersion,
        revision: (previous?.revision ?? 0) + 1,
        savedAt: Date.now(),
        data: { sensitivity, assist, steady,
          haptics: camera?.haptics ?? previous?.data.haptics ?? true,
          reduction: camera?.reduction ?? previous?.data.reduction ?? (steady ? 'on' : 'off'),
          cameraStill: camera?.cameraStill ?? previous?.data.cameraStill ?? false,
          nature: camera?.nature ?? previous?.data.nature ?? true,
          hearth: camera?.hearth ?? previous?.data.hearth ?? true,
          hands: camera?.hands ?? previous?.data.hands ?? true,
          quality: camera?.quality ?? previous?.data.quality ?? 'auto',
          wake: camera?.wake ?? previous?.data.wake ?? true,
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
