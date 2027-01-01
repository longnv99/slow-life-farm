import type { Group, Object3D } from 'three'
import { readWall, subscribeAlbum } from '../memories/store'
import { disposeScene } from './graphics'

// Rebuild only on changes to keepsakes. An older decode must never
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
    const { photos,wall } = await readWall(profile)
    if (token !== generation) return
    if (!photos.length && !wall.note && !wall.flower && !wall.milestone) return clear()
    const { photoLine } = await import('./photoLineMesh')
    if (token !== generation) return
    const line = await photoLine(photos,wall)
    if (token !== generation) return disposeScene(line)
    clear()
    current = line
    parent.add(line)
  }
  // A missing or unavailable album cannot prevent the cabin loading.
  function refresh() { void rebuild().catch(() => {}) }
  const unsubscribe = subscribeAlbum(profile, change => {
    if (change === 'wall' || change === 'pins' || change === 'delete') refresh()
  })
  refresh()
  return () => {
    unsubscribe()
    ++generation
    clear()
  }
}
