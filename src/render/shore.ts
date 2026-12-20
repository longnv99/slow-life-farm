import {
  BufferGeometry, CanvasTexture, Color, DoubleSide, Float32BufferAttribute,
  Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3,
} from 'three'

import { generator } from '../world/layout'

// A broken, high canopy on the two distant ridgelines. Fixed in world space.
export function pineTexture() {
  const random = generator(87)
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 256
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.fillStyle = '#eee'
  ctx.beginPath()
  ctx.moveTo(60, 256)
  ctx.lineTo(68, 14)
  ctx.lineTo(70, 256)
  ctx.fill()
  for (let j = 0; j < 38; j++) {
    const t = random()
    const y = 38 + t * 127, x = 68 - t * 3
    const dir = j % 2 ? -1 : 1
    const span = dir * (9 + 39 * Math.sqrt(t)) * (.43 + random() * .57)
    const lift = 24 * (1 - t) + 9 * random()
    ctx.fillStyle = ctx.strokeStyle = 'hsl(0 0% ' + (68 + random() * 31) + '%)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + span * .55, y + 3, x + span, y - lift)
    ctx.stroke()
    for (let k = 0; k < 18; k++) {
      const f = .37 + random() * .63
      ctx.beginPath()
      ctx.ellipse(x + span * f + random() * 8 - 4, y - lift*f*f + random()*12-6,
        2 + random()*4, 4 + random()*8, dir*(.2 + random()), 0, Math.PI*2)
      ctx.fill()
    }
  }
  return new CanvasTexture(canvas)
}

// A compressed optical distance keeps the forest belts distinct in dry air.
// Measure from the eye, not the view plane, so turning cannot shift the haze.
// The foot of each slope sits in a denser pocket of valley mist.
function ridgeMaterial(material: MeshBasicMaterial, haze: Color) {
  material.color = haze
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <fog_vertex>', `
      #ifdef USE_FOG
        vec4 ridge = vec4(transformed,1.);
        #ifdef USE_INSTANCING
          ridge = instanceMatrix*ridge;
        #endif
        vFogDepth = length(mvPosition.xyz)*(.445+.35*(1.-smoothstep(0.,24.,ridge.y)));
      #endif`)
  }
  return material
}

export function createShore(texture: CanvasTexture, haze: Color, low: boolean) {
  const group = new Group()
  const random = generator(23)
  const treePlane = new PlaneGeometry(1, 1)
  const forestTint = ridgeMaterial(new MeshBasicMaterial({ map: texture, alphaTest: .42, side: DoubleSide }), haze)
  const rock = ridgeMaterial(new MeshBasicMaterial({ vertexColors: true, side: DoubleSide }), haze)
  const layers = [
    { radius: 188, height: 37, tint: '#737eab', trees: 0 },
    { radius: 146, height: 23, tint: '#525f81', trees: 2.8 },
    { radius: 120, height: 13, tint: '#354f5b', trees: 5.3 },
  ]
  const vertices: number[] = [], colors: number[] = [], faces: number[] = []
  const count = low ? 640 : 840
  // The same texture and light apply to both belts. Submit them together.
  const forest = new InstancedMesh(treePlane, forestTint, count*2)
  const matrix = new Matrix4(), scale = new Vector3(), shade = new Color()
  let index = 0
  for (const [layer, { radius, height, tint, trees }] of layers.entries()) {
    const base = new Color(tint)
    for (let i = 0; i <= count; i++) {
      const a = (i % count) / count * Math.PI*2
      const t = a + layer*1.73
      const valley = .86+.27*Math.sin(a*3+layer*2)+.13*Math.cos(a*7-layer)
      const ridge = .87+.216*Math.sin(5*t+.56*Math.sin(9*t))+.104*Math.sin(14*t)+
        .062*Math.cos(28*t)+.029*Math.sin(51*t)+.012*Math.sin(127*t)+.007*Math.cos(231*t)
      // Keep the two low passes open along the dawn and dusk sightlines.
      const pass = Math.exp(-176*(Math.cos(a)-.89)**2)
      const y = height * ridge * valley * (1-.41*pass)
      const dist = radius * (1+.044*Math.sin(4*t)+.021*Math.cos(11*t))
      const x = Math.sin(a)*dist, z = -Math.cos(a)*dist
      const fold = .87+.24*Math.sin(14*t)+.15*Math.sin(49*t)+.12*Math.cos(21*t)
      const k = vertices.length/3
      vertices.push(x,-.08,z, x,y,z)
      shade.copy(base).multiplyScalar(1.54).toArray(colors,colors.length)
      shade.copy(base).multiplyScalar(fold).toArray(colors,colors.length)
      if (i) faces.push(k-2,k-1,k, k-1,k+1,k)
      if (!trees || i === count) continue
      const size = trees*(.48+random()*.76)*(.89+.21*Math.sin(37*t))
      matrix.makeRotationY(-a).scale(scale.set(size*(.41+random()*.32),size,1))
      matrix.setPosition(x*.998,y+size*.21,z*.998)
      forest.setMatrixAt(index, matrix)
      forest.setColorAt(index++,shade.multiplyScalar(.75+random()*.51))
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setIndex(faces)
  group.add(new Mesh(geometry,rock),forest)
  return group
}
