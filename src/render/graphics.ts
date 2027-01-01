import {
  Box3, Frustum, InstancedMesh, Line, Matrix4, Mesh, Points, PerspectiveCamera, SkinnedMesh, Texture, Vector3,
  WebGLRenderTarget, type Camera, type Group, type Material, type Object3D, type Scene, type WebGLRenderer,
} from 'three'
import { isLevel, type Level } from './adaptive'
import type { FarmSession } from '../farm/session'
import { preview } from '../config'
import { mattress } from '../world/cabin'
import { land } from '../world/layout'

const profiles = {
  low: { shadow: 512, width: 384, height: 256, terrain: 1024, crops: 8 },
  medium: { shadow: 1024, width: 768, height: 512, terrain: 1024, crops: 10 },
  high: { shadow: 2048, width: 960, height: 640, terrain: 2048, crops: 12 },
} as const

export function profileFor(level: Level) {
  return { level, dpr: preview.dpr[level], ...profiles[level] }
}

export function graphics(search: string, memory?: number) {
  const option = new URLSearchParams(search).get('quality')?.toLowerCase()
  return profileFor(isLevel(option) ? option : memory !== undefined && memory <= 4 ? 'low' : 'medium')
}

// Inspection pauses the farm, but remains a live, measurable camera view.
export function continuousView(paused: boolean, session: Pick<FarmSession,'viewingTank'|'managingTank'>) {
  return !paused || (session.viewingTank && !session.managingTank)
}

export type Graphics = ReturnType<typeof graphics>

// The water reflection already updated this frame's world transforms.
export function drawScene(gl:WebGLRenderer,scene:Scene,eye:Camera,mirrored:boolean) {
  const auto=scene.matrixWorldAutoUpdate
  try {
    if (mirrored) scene.matrixWorldAutoUpdate=false
    gl.render(scene,eye)
  } finally {
    scene.matrixWorldAutoUpdate=auto
  }
}

export const lakeWidth = 56
export const landscapeLayer = 1

// compile() alone does not exercise skinning on the GPU. Submit just one
// representative to the normal passes, still clipped by the hardware.
export function primeSkin(group: Group) {
  let first: SkinnedMesh | undefined
  group.traverseVisible(object => {
    if (!first && object instanceof SkinnedMesh && object.frustumCulled) first = object
  })
  if (first) first.frustumCulled = false
  return first
}
const half = lakeWidth / 2
// Cover the whole plane, including the buried corners and a margin for waves.
const surface = new Box3(new Vector3(-half, -.2, land.lakeZ-half), new Vector3(half, .2, land.lakeZ+half))

// The mesh is a disk of radius <= 26.82. Reject a corner of the broad
// box only if an entire padded cylinder lies outside one frustum plane.
function missesWater(frustum: Frustum) {
  for (const { normal:n, constant } of frustum.planes) {
    const support = half * Math.sqrt(n.x*n.x + n.z*n.z) + .2 * Math.abs(n.y)
    if (constant + n.z * land.lakeZ + support < 0) return true
  }
  return false
}

// Whole padded disk, including the banks. While turning in place every
// world-space sample remains in this completed reflection, even at the edges.
function coversWater(frustum: Frustum) {
  for (const { normal:n, constant } of frustum.planes) {
    // The mesh is flat at y=0. The foreground clip plane already reserves
    // .2 m vertically and is tangent to the outer padded cylinder.
    const support = half * Math.hypot(n.x,n.z)
    if (constant + n.z * land.lakeZ < support) return false
  }
  return true
}

export class Reflection {
  private readonly frustum = new Frustum()
  private readonly projection = new Matrix4()
  private readonly optics = new Matrix4()
  private readonly forward = new Vector3()
  private readonly clipForeground: boolean
  private readonly low: boolean
  private distant = false
  private wholeLake = false
  private readonly visibility: boolean[] = []
  readonly worldToMirror = new Matrix4()
  readonly camera = new PerspectiveCamera()
  readonly target: WebGLRenderTarget
  dirty = true

  constructor({ width, height, level }: Graphics) {
    this.low = level === 'low'
    this.clipForeground = level !== 'high'
    this.target = new WebGLRenderTarget(width, height)
  }

  needsPass(camera: PerspectiveCamera, locked: boolean) {
    camera.updateMatrixWorld()
    this.projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    const opticsChanged = !this.optics.equals(camera.projectionMatrix)
    // Keep an explicit lens change conservative while refreshing the cache.
    if (!this.frustum.setFromProjectionMatrix(this.projection).intersectsBox(surface) ||
        ((this.dirty || !opticsChanged) && missesWater(this.frustum))) {
      this.dirty = true
      return false
    }
    const mirror = this.camera
    const p=camera.position
    // Low cabin reflections use the stored world-to-mirror projection.
    // Ignore sub-pixel breathing drift, but honour lens, light, turn and
    // translation changes immediately. Never reuse across the threshold.
    if (this.low && this.wholeLake && !locked && !this.dirty && !opticsChanged && Math.abs(p.x)<5 && p.z>2.3 && p.z<9.8 &&
        mirror.position.x===p.x && mirror.position.z===p.z && Math.abs(mirror.position.y+p.y)<.009 &&
        Math.abs(mirror.rotation.y-camera.rotation.y)+Math.abs(mirror.rotation.x+camera.rotation.x)<.004) return false
    if (this.dirty || opticsChanged || mirror.position.x !== camera.position.x ||
        mirror.position.z !== camera.position.z || mirror.position.y !== -camera.position.y) return true
    const yaw = Math.abs(mirror.rotation.y - camera.rotation.y)
    const pitch = Math.abs(mirror.rotation.x + camera.rotation.x)
    // Bound the drift of screen-space ripples against the last draw, not
    // against the previous frame. Keep fishing's independent aim tolerance.
    if (!locked && this.wholeLake && yaw + pitch < .08) return false
    return yaw > 0 || pitch >= (locked ? .004 : 1e-10)
  }

  draw(gl: WebGLRenderer, scene: Scene, camera: PerspectiveCamera, exclude: Object3D[], warm?: () => void) {
    const mirror = this.camera
    mirror.copy(camera)
    mirror.position.y *= -1
    mirror.rotation.set(-camera.rotation.x, camera.rotation.y, 0, 'YXZ')
    this.optics.copy(camera.projectionMatrix)
    if (this.clipForeground) {
      // Terrain covers the plane beyond the bank (radius <= 26.82 m).
      // Project a padded disk of radius 28 m onto the reflected view axis.
      // The near plane cannot cut any ray beyond its water intersection.
      const d = mirror.getWorldDirection(this.forward)
      const minDepth = land.lakeZ * d.z - mirror.position.dot(d) -
        half * Math.hypot(d.x, d.z) - .2 * Math.abs(d.y)
      // At grazing angles the support point can be far outside the image.
      // Any in-frame ray projects at least distance * cos(half diagonal FOV).
      const distance = Math.hypot(mirror.position.x, mirror.position.z-land.lakeZ) - half
      // Keep the distance hysteresis independent of local occlusion. The
      // sill and sofa hide the near bank at the bed and its side aisles.
      this.distant = this.low && distance > (this.distant ? 19 : 22)
      const atBed = this.low && Math.abs(mirror.position.x-mattress.x) <= mattress.width/2+.85 &&
        mirror.position.z >= mattress.z-mattress.length/2 && mirror.position.z < 10
      if (this.distant || atBed) mirror.layers.set(landscapeLayer)
      const projection = mirror.projectionMatrix.elements
      const diagonal = Math.hypot(1, 1/projection[0], 1/projection[5])
      const near = Math.max(minDepth, distance / diagonal)
      if (near > mirror.near && near < mirror.far) {
        mirror.near = near
        mirror.updateProjectionMatrix()
      }
    }
    const original = gl.getRenderTarget()
    const visible = this.visibility
    this.dirty = true
    try {
      for (let i = 0; i < exclude.length; i++) {
        visible[i] = exclude[i]!.visible
        exclude[i]!.visible = false
      }
      gl.setRenderTarget(this.target)
      warm?.()
      gl.render(scene, mirror)
      // Project using the last completed pass, even during sub-threshold rod motion.
      this.worldToMirror.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
      this.wholeLake = coversWater(this.frustum.setFromProjectionMatrix(this.worldToMirror))
      this.dirty = false
    } finally {
      for (let i = 0; i < exclude.length; i++) exclude[i]!.visible = visible[i]!
      gl.setRenderTarget(original)
    }
  }
}

// Dispose each shared resource once per lifetime. The hand rig detaches
// borrowed props before the room and its clones retire together.
export function disposeScene(...groups: Group[]) {
  const resources = new Set<{ dispose(): void }>()
  for (const group of groups) group.traverse(object => {
    if (!(object instanceof Mesh || object instanceof Line || object instanceof Points)) return
    if (object instanceof InstancedMesh) resources.add(object)
    if (object instanceof SkinnedMesh) resources.add(object.skeleton)
    resources.add(object.geometry)
    const materials: Material[] = Array.isArray(object.material) ? object.material : [object.material]
    for (const material of materials) {
      if (resources.has(material)) continue
      resources.add(material)
      for (const value of Object.values(material)) if (value instanceof Texture) resources.add(value)
    }
  })
  for (const resource of resources) resource.dispose()
}
