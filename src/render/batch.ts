import {
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DodecahedronGeometry,
  DoubleSide,
  IcosahedronGeometry,
  Group,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  RepeatWrapping,
  SRGBColorSpace,
  type BufferGeometry,
  type Material,
  Matrix4,
} from 'three'
import { generator } from '../world/layout'
import { pineTexture } from './shore'

function paintWood(canvas: HTMLCanvasElement) {
  const random = generator(547)
  // Thousands of tiny paths followed by a one-time read for WebGL texture upload.
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.fillStyle = '#b07c55'
  ctx.fillRect(0, 0, 1024, 512)
  for (let i = 0; i < 8500; i++) {
    const x = random() * 1260 - 236,
      y = random() * 512
    ctx.strokeStyle = random() > 0.45 ? '#512b1b45' : '#ffe7ac38'
    ctx.lineWidth = random() * 2
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + 72, y + random() * 9, x + random() * 290, y + random() * 4)
    ctx.stroke()
  }
}

function paintSoil(tile: HTMLCanvasElement) {
  const rand = generator(420)
  const c = tile.getContext('2d', { willReadFrequently: true })!
  c.fillStyle = '#67412a'
  c.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 32000; i++) {
    const x = rand() * 512,
      y = rand() * 512,
      size = 1 + rand() ** 4 * 8
    c.fillStyle = rand() > 0.47 ? '#23130d77' : '#a16a3a77'
    c.beginPath()
    c.ellipse(x, y, size, size * (0.43 + rand() * 0.6), rand() * 3, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#f1bb7445'
    c.fillRect(x - size * 0.5, y - size * 0.65, size, 1)
  }
}

// Each map has a fixed seed and sampler. Own one set for the lifetime of the scene.
export function createMaps(pending: Array<() => void>) {
  function tile(width: number, paint: (canvas: HTMLCanvasElement) => void) {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = 512
    const map = new CanvasTexture(canvas)
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 4
    pending.push(() => paint(canvas))
    return map
  }
  const wood = tile(1024, paintWood)
  wood.wrapS = wood.wrapT = RepeatWrapping
  return { wood, pine: pineTexture(), soil: tile(512, paintSoil) }
}

export type Maps = ReturnType<typeof createMaps>

type Instance = { matrix: Matrix4; color: Color; bind?: (mesh: InstancedMesh, index: number) => void }

// A moving prop can share the scenery draws. Upload just its contiguous
// instances when the pivot changes, keeping each part's original local pose.
export class BatchJoint extends Group {
  private parts: { local: Matrix4; mesh: InstancedMesh; index: number }[] = []
  private transform = new Matrix4()

  include(item: Instance) {
    const local = item.matrix.clone()
    this.updateMatrix()
    item.matrix.premultiply(this.matrix)
    item.bind = (mesh, index) => this.parts.push({ local, mesh, index })
  }

  sync() {
    this.updateMatrix()
    for (const { local, mesh, index } of this.parts) {
      mesh.setMatrixAt(index, this.transform.multiplyMatrices(this.matrix, local))
      mesh.instanceMatrix.addUpdateRange(index * 16, 16)
      mesh.instanceMatrix.needsUpdate = true
    }
  }
}
type Shape =
  | 'pool'
  | 'soil'
  | 'plank'
  | 'box'
  | 'log'
  | 'pot'
  | 'rock'
  | 'bush'
  | 'pine'
  | 'pane'
  | 'bloom'
  | 'blade'

export class Batch {
  group = new Group()
  private paint = new Object3D()
  private buckets = new Map<Shape, Instance[]>()
  random = generator(583)

  constructor(private readonly maps: Maps) {}

  put(
    shape: Shape,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
    tint = 1,
  ) {
    this.paint.position.set(x, y, z)
    this.paint.scale.set(w, h, d)
    this.paint.rotation.set(rx, ry, rz, 'YXZ')
    this.paint.updateMatrix()
    if (!this.buckets.has(shape)) this.buckets.set(shape, [])
    const item: Instance = { matrix: this.paint.matrix.clone(), color: new Color(color).multiplyScalar(tint) }
    this.buckets.get(shape)!.push(item)
    return item
  }

  board(color: string, x: number, y: number, z: number, w: number, h: number, d: number, rz = 0, ry = 0) {
    this.put('plank', color, x, y, z, w, h, d, 0, ry, rz, 0.83 + this.random() * 0.26)
  }

  finish(wetness?: { value: number }) {
    const matte = new MeshStandardMaterial({ roughness: 0.87 })
    const timber = new MeshStandardMaterial({ map: this.maps.wood, roughness: 0.72 })
    const needles = new MeshStandardMaterial({ map: this.maps.pine, alphaTest: 0.48, side: DoubleSide })
    const glass = new MeshStandardMaterial({
      transparent: true,
      opacity: 0.105,
      roughness: 0.23,
      depthWrite: false,
      side: DoubleSide,
    })
    // Only the main world's exposed pier planks and upper greenhouse panes.
    // Reuse the ground's wetness uniform. Interior timber and movable doors stay dry.
    // Share the precompiled timber program with extensions outside the initial view.
    // Otherwise the first turn blocks on separate screen and reflection programs.
    timber.onBeforeCompile = shader => {
      shader.uniforms.damp = wetness ?? { value:0 }
      shader.vertexShader = 'varying float exposed;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', `#include <begin_vertex>
        exposed = step(instanceMatrix[3].z, -10.5) * step(abs(instanceMatrix[3].x),1.5);`)
      shader.fragmentShader = 'varying float exposed; uniform float damp;\n' +
        shader.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
          roughnessFactor -= damp * exposed * .34;
          diffuseColor.rgb *= 1.-damp * exposed * .22;`)
    }
    // Grazing angles catch the sky while plants remain visible straight through the pane.
    glass.onBeforeCompile = (shader) => {
      shader.uniforms.damp = wetness ?? { value:0 }
      shader.vertexShader = 'varying vec3 pane; varying float roofFace;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\npane = (instanceMatrix*vec4(position,1.)).xyz; roofFace = abs(normal.y)*step(.1,abs(instanceMatrix[0].y));')
      shader.fragmentShader = 'varying vec3 pane; varying float roofFace; uniform float damp;\n' + shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        float edge = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 3.0);
        outgoingLight = mix(outgoingLight, vec3(0.68,0.88,1.0), 0.26 + edge*0.42);
        diffuseColor.a += edge * 0.27;
        if (damp > .001 && roofFace > .9) {
          vec2 grid = pane.xz * 17.;
          vec2 cell = floor(grid);
          vec2 seed = fract(vec2(dot(cell,vec2(.381,.547)),dot(cell,vec2(.713,.427))));
          vec2 p = fract(grid)-.25-.5*seed;
          float bead = (1.-smoothstep(.04,.15,length(p))) * seed.x * step(.5,seed.y);
          float fade = 1.-smoothstep(3.,9.,length(vViewPosition));
          diffuseColor.a += damp*bead*fade*.42;
          outgoingLight += vec3(.4,.55,.6)*damp*bead*fade;
        }
        #include <opaque_fragment>
      `,
      )
    }
    const earth = this.maps.soil
    const geometry: Record<Shape, [BufferGeometry, Material]> = {
      pool: [
        new CylinderGeometry(0.5, 0.5, 1, 56),
        new MeshStandardMaterial({ roughness: 0.18, metalness: 0.06 }),
      ],
      soil: [new BoxGeometry(), new MeshStandardMaterial({ map: earth, bumpMap: earth, bumpScale: 0.012 })],
      plank: [new BoxGeometry(), timber],
      box: [new BoxGeometry(), matte],
      log: [new CylinderGeometry(0.46, 0.5, 1, 9), timber],
      pot: [new CylinderGeometry(0.5, 0.35, 1, 12), matte],
      rock: [new DodecahedronGeometry(0.56), matte],
      bush: [new IcosahedronGeometry(0.55), matte],
      pine: [new PlaneGeometry(), needles],
      pane: [new BoxGeometry(), glass],
      bloom: [new IcosahedronGeometry(0.6), matte],
      blade: [new CylinderGeometry(0, 0.5, 1, 3, 1, true), matte],
    }
    const add = (shape: Shape, items: Instance[]) => {
      const [geo, mat] = geometry[shape]
      const mesh = new InstancedMesh(geo, mat, items.length)
      mesh.name = shape
      for (const [i, item] of items.entries()) {
        mesh.setMatrixAt(i, item.matrix)
        mesh.setColorAt(i, item.color)
        item.bind?.(mesh, i)
      }
      mesh.castShadow = !['pane', 'blade', 'bloom'].includes(shape)
      mesh.receiveShadow = shape !== 'pane' && shape !== 'pine'
      this.group.add(mesh)
    }
    for (const [shape, items] of this.buckets) {
      if (shape !== 'blade') {
        add(shape, items)
        continue
      }
      // Split only the dense, static grass. Share one geometry and material.
      const regions = new Map<number, Instance[]>()
      for (const item of items) {
        const m = item.matrix.elements
        // Far bank, western pastures and the central farm. A fine grid
        // costs more submissions than the small clumps it removes.
        const key = m[14] < -16 ? 0 : m[12] < -13 ? 1 : 2
        let region = regions.get(key)
        if (!region) regions.set(key, region = [])
        region.push(item)
      }
      for (const region of regions.values()) add(shape, region)
    }
    return this.group
  }
}
