import { storage } from '../config'
import { decode } from './save'

type Settings = { sensitivity: number }

function valid(data: unknown): data is Settings {
  return !!data && typeof data === 'object' && 'sensitivity' in data &&
    typeof data.sensitivity === 'number' && data.sensitivity >= 0.5 && data.sensitivity <= 2
}

function read() {
  const raw = localStorage.getItem(storage.settings)
  return raw === null ? null : decode(JSON.parse(raw), valid)
}

export function loadSettings() {
  try {
    return { sensitivity: read()?.data.sensitivity ?? 1, available: true }
  } catch {
    return { sensitivity: 1, available: false }
  }
}

export function saveSettings(sensitivity: number) {
  try {
    const previous = read()
    const snapshot = decode({
      schemaVersion: storage.schemaVersion,
      revision: (previous?.revision ?? 0) + 1,
      savedAt: Date.now(),
      data: { sensitivity },
    }, valid)
    localStorage.setItem(storage.settings, JSON.stringify(snapshot))
    return true
  } catch {
    return false
  }
}
