import { t } from './i18n/messages'
import { useSyncExternalStore } from 'react'

// Keep the existing HUD cadence. Only subscribers to this bar repaint
// when the active hold is the sole change in a sample.
export class ProgressValue {
  private value = 0
  private listeners = new Set<() => void>()
  read = () => this.value
  subscribe = (notify: () => void) => {
    this.listeners.add(notify)
    return () => { this.listeners.delete(notify) }
  }
  update(value: number) {
    if (value === this.value) return
    this.value = value
    this.listeners.forEach(notify => notify())
  }
}

export function Gathering({ source }: { source: ProgressValue }) {
  const value = useSyncExternalStore(source.subscribe, source.read)
  return value > 0 ? <progress aria-label={t("Đang thu")} max={1} value={value}/> : null
}
