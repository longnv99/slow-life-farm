import { storage } from '../config'
import { decode } from './save'

type Settings = { sensitivity: number; assist?: boolean; steady?: boolean }

function valid(data: unknown): data is Settings {
  return (
    !!data &&
    typeof data === 'object' &&
    'sensitivity' in data &&
    typeof data.sensitivity === 'number' &&
    data.sensitivity >= 0.5 &&
    data.sensitivity <= 2 &&
    (!('assist' in data) || typeof data.assist === 'boolean') &&
    (!('steady' in data) || typeof data.steady === 'boolean')
  )
}

function read() {
  const raw = localStorage.getItem(storage.settings)
  return raw === null ? null : decode(JSON.parse(raw), valid)
}

export function loadSettings() {
  try {
    const saved = read()
    const data = saved?.data
    return {
      sensitivity: data?.sensitivity ?? 1,
      assist: data?.assist ?? false,
      steady: data?.steady ?? false,
      available: true,
      revision: saved?.revision ?? 0,
    }
  } catch {
    return { sensitivity: 1, assist: false, steady: false, available: false, revision: 0 }
  }
}

export function saveSettings(sensitivity: number, assist = false, steady = false, expected?: number) {
  try {
    const previous = read()
    if (expected !== undefined && expected !== (previous?.revision ?? 0)) return false
    const snapshot = decode(
      {
        schemaVersion: storage.schemaVersion,
        revision: (previous?.revision ?? 0) + 1,
        savedAt: Date.now(),
        data: { sensitivity, assist, steady },
      },
      valid,
    )
    localStorage.setItem(storage.settings, JSON.stringify(snapshot))
    return true
  } catch {
    return false
  }
}
