import type { Group, Object3D } from 'three'
import { readPins, subscribeAlbum } from '../memories/store'
import { disposeScene } from './graphics'

// Rebuild only on changes to the clothesline. An older decode must never
// attach its textures after unpinning, changing quality or leaving the farm.
export function mountPhotoLine(parent: Object3D, profile: string) {
  if (!profile) return () => {}
  let current: Group | undefined
  let generation = 0
  function clear() {
    if (current) {
      current.removeFromParent()
      disposeScene(current)
      current = undefined
    }
  }
  async function rebuild() {
    const token = ++generation
    const pins = await readPins(profile)
    if (token !== generation) return
    if (!pins.length) return clear()
    const { photoLine } = await import('./photoLineMesh')
    if (token !== generation) return
    const line = await photoLine(pins)
    if (token !== generation) return disposeScene(line)
    clear()
    current = line
    parent.add(line)
  }
  // A missing or unavailable album cannot prevent the cabin loading.
  function refresh() { void rebuild().catch(() => {}) }
  const unsubscribe = subscribeAlbum(profile, change => {
    if (change === 'pins' || change === 'delete') refresh()
  })
  refresh()
  return () => {
    unsubscribe()
    ++generation
    clear()
  }
}
