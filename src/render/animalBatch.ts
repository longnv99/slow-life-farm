import {
  type BufferGeometry,
  Bone,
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

export function animalMaterial() {
  const material = new MeshStandardMaterial({ vertexColors: true })
  // Animal paint packs per-vertex roughness into the otherwise unused UV.
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying float finish;\n' +
      shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n finish = uv.y;')
    shader.fragmentShader =
      'varying float finish;\n' +
      shader.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = finish;')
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
