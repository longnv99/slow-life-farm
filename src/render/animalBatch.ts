import {
  type BufferGeometry,
  Bone,
  DataTexture,
  RedFormat,
  RepeatWrapping,
  LinearFilter,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Skeleton,
  SkinnedMesh,
  Sphere,
  BufferAttribute,
  Vector3,
  type Object3D,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// One tile for the flock. Short overlapping strokes soften to neutral
// grey in the mip chain. Project in bind space so the grain follows each
// articulated piece and does not crawl as an animal turns.
function coatGrain() {
  const size = 128
  const value = new Float32Array(size * size)
  let state = 4711
  const random = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let i = 0; i < 7200; i++) {
    const x = Math.floor(random() * size),
      y = Math.floor(random() * size)
    const shade = (random() - 0.5) * 132,
      slope = random() * 0.48 - 0.24
    for (let j = -4; j <= 4; j++) {
      const row = y + slope * j
      const at = Math.floor(row)
      const v = shade * (1 - Math.abs(j) / 5)
      const col = (x + j) & 127
      value[(at & 127) * size + col]! += v * (1 - (row - at))
      value[((at + 1) & 127) * size + col]! += v * (row - at)
    }
  }
  const pixels = Uint8Array.from(value, (n) => Math.min(255, Math.max(0, 128 + n)))
  const grain = new DataTexture(pixels, size, size, RedFormat)
  grain.wrapS = grain.wrapT = RepeatWrapping
  grain.generateMipmaps = true
  grain.minFilter = LinearMipmapLinearFilter
  grain.magFilter = LinearFilter
  grain.needsUpdate = true
  return grain
}

export function animalMaterial() {
  const material = new MeshStandardMaterial({ vertexColors: true, map: coatGrain() })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying float finish;\n' +
      shader.vertexShader.replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
        finish = uv.y;
        vMapUv = vec2(position.z + .67 * position.x, position.y + .32 * position.z - .13 * position.x) * vec2(2.7, 3.8);`,
      )
    shader.fragmentShader =
      'varying float finish;\n' +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
          float fibres = (texture2D(map, vMapUv).r - .502) * smoothstep(.80, .90, finish);
          diffuseColor.rgb *= 1.0 + .64 * fibres;`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          'float roughnessFactor = clamp(finish - .12 * fibres, .2, 1.);',
        )
  }
  return material
}

// Per-actor colours and draw ranges remain independent. Share only exact
// matches within this flock, whose resources are retired together.
function same(a: ArrayLike<number>, b: ArrayLike<number>) {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false
  return true
}

// Bind each vertex to one joint, retaining the animated hand anchors.
export function batchAnimal(root: Object3D, material?: MeshStandardMaterial, reference?: BufferGeometry) {
  const parts: Mesh[] = []
  root.traverse((child) => {
    if (child instanceof Mesh && child.material instanceof MeshStandardMaterial) parts.push(child)
  })
  const bones = parts.map((part, index) => {
    const bone = new Bone()
    part.parent!.add(bone)
    const geometry = part.geometry
    const size = geometry.getAttribute('position').count * 4
    const indices = new Uint8Array(size),
      weights = new Uint8Array(size)
    for (let i = 0; i < size; i += 4) {
      indices[i] = index
      weights[i] = 255
    }
    geometry.setAttribute('skinIndex', new BufferAttribute(indices, 4))
    geometry.setAttribute('skinWeight', new BufferAttribute(weights, 4, true))
    return bone
  })
  const geometry = mergeGeometries(parts.map((part) => part.geometry))
  const skin = new SkinnedMesh(geometry, material ?? parts[0]!.material)
  if (material) {
    // Concentric detail ranges share a single vertex buffer, skin and bounds.
    const uv = geometry.getAttribute('uv'),
      index = geometry.index!
    const ordered: number[][] = [[], [], []],
      far: number[] = []
    const collapse = (v: number) => v - (uv.getX(v) >> 2)
    for (let i = 0; i < index.count; i += 3) {
      const a = index.getX(i)
      const detail = uv.getX(a) & 3
      const b = index.getX(i + 1),
        c = index.getX(i + 2)
      ordered[detail]!.push(a, b, c)
      if (detail === 0) {
        const x = collapse(a),
          y = collapse(b),
          z = collapse(c)
        if (x !== y && x !== z && y !== z) far.push(x, y, z)
      }
    }
    geometry.setIndex(ordered.flat().concat(far))
    if (reference) {
      if (same(reference.index!.array, geometry.index!.array)) geometry.setIndex(reference.index)
      for (const name of ['position', 'normal', 'uv', 'skinIndex', 'skinWeight']) {
        const other = reference.getAttribute(name)
        if (same(other.array, geometry.getAttribute(name).array)) geometry.setAttribute(name, other)
      }
    }
    geometry.setDrawRange(0, index.count)
    skin.userData.ranges = [far.length, ordered[0]!.length + ordered[1]!.length, index.count]
  }
  // The original parts are private to this actor and have never been uploaded.
  for (const part of parts) part.removeFromParent()
  skin.bind(
    new Skeleton(
      bones,
      bones.map(() => new Matrix4()),
    ),
    new Matrix4(),
  )
  // Enclose extended legs, head and tail in actor space. Root handles cow scale.
  skin.boundingSphere = new Sphere(new Vector3(0, 0.5, 0), 1.6)
  skin.receiveShadow = true
  root.add(skin)
  return skin
}
