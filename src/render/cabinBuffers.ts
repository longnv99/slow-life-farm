import { DataUtils, Float16BufferAttribute, Int8BufferAttribute, type BufferGeometry } from 'three'

// Only after merging and transforming static pieces. Retain metre positions
// for picking, shadow depth and contact. Linear colours can exceed one.
// WebGL2 expands HALF_FLOAT and normalized BYTE at vertex fetch.
export function packCabin(g: BufferGeometry, textured: boolean) {
  const normals = g.getAttribute('normal')
  g.setAttribute('normal', new Int8BufferAttribute(
    Int8Array.from(normals.array, n => Math.round(n * 127)), 3, true))
  if (!textured) g.deleteAttribute('uv')
  for (const key of ['color','uv']) {
    const attr = g.getAttribute(key)
    if (attr) g.setAttribute(key, new Float16BufferAttribute(
      Uint16Array.from(attr.array, DataUtils.toHalfFloat), attr.itemSize))
  }
}
