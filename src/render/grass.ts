import { BufferGeometry, DoubleSide, Float32BufferAttribute, MeshLambertMaterial } from 'three'
import { foliageShader, type Foliage } from './foliage'
import { generator } from '../world/layout'

// One rooted fan per instance. Three curved sections per leaf, with the last
// pair of edges meeting at a single point. No alpha cards or shadow pass.
export function grassGeometry() {
  const random = generator(437)
  const anchors: number[] = []
  const pos: number[] = [], normal: number[] = [], edge: number[] = [], colors: number[] = [], indices: number[] = []
  for (let i = 0; i < 8; i++) {
    const angle = i * 2.4 + .64 * random()
    const x = Math.sin(angle), z = Math.cos(angle)
    const root = .72 * random(), length = .57 + .5 * random()
    const arc = .32 + .87 * random(), twist = random() - .5
    const shade = .67 + random() * .6
    const offset = random() * 2 - 1
    const first = pos.length / 3
    for (const t of [0, .4, .75, 1]) {
      const r = root + arc * (.19 * t + .81 * t * t)
      const y = length * t * (1.33 - (.2 + .43 * arc) * t*t)
      const a = angle + twist * t * 2
      const tone = (.25 + t * 1.02) * shade
      for (const side of t === 1 ? [0] : [-1, 1]) {
        pos.push(x * r + .2 * t * t, y, z * r)
        anchors.push(x * root,z * root)
        normal.push(-x * .46 + side * .32 * z, .84, -z * .46 - side * .32 * x)
        edge.push(Math.cos(a) * side, -Math.sin(a) * side, t, offset)
        colors.push(tone * (.75 + .46 * t), tone, tone * (1.1 - .27 * t))
      }
    }
    for (const k of [first, first + 2]) indices.push(k, k+1, k+2, k+2, k+1, k+3)
    indices.push(first+4, first+5, first+6)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(pos, 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(normal, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setAttribute('leaf', new Float32BufferAttribute(edge, 4))
  geometry.setAttribute('anchorXZ', new Float32BufferAttribute(anchors, 2))
  geometry.setIndex(indices)
  return geometry
}

export function grassMaterial(motion: Foliage, range: number) {
  const material = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide })
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, motion, { reach: { value: range } })
    shader.vertexShader = foliageShader + `attribute vec4 leaf;
      attribute vec2 anchorXZ;
      uniform float reach;
      varying float margin;
    ` + shader.vertexShader.replace('#include <begin_vertex>', `
      vec3 base = instanceMatrix[3].xyz;
      float height = instanceMatrix[1].y;
      float distanceXZ = distance(base.xz, brush.xz);
      // Stagger the fade of smaller blades, then merge into the terrain fibres.
      float end = reach * (1. - .145 * (1.+leaf.w));
      float lod = 1. - smoothstep(end * .55, end, distanceXZ);
      vec3 back = vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z);
      if (lod <= 0. || dot(base-cameraPosition,back) > 2.) {
        gl_Position = vec4(2.,2.,2.,1.);
        return;
      }
      float t = leaf.z;
      float living = step(.03,height);
      float broad = living * (1.-smoothstep(.075,.12,height));
      float width = mix(.015, (.049+.014*leaf.w)*(1.-.85*t*t), living) + broad*.18*t*(1.-t)*4.;
      margin = dot(leaf.xy,vec2(.8,.6));
      vec3 transformed = position;
      transformed.xz = mix(anchorXZ,position.xz,lod) * mix(1., .61, broad);
      transformed.xz += (1.-living) * vec2(leaf.w, sin(8.*leaf.w)) * .82;
      // Taper laterally more slowly than vertically at subpixel widths.
      transformed.xz += width * leaf.xy * lod * (1.+.36*(1.-lod));
      transformed.y *= 1. + .29*leaf.w*clamp(3.*instanceMatrix[0].x,-1.,1.);
      transformed.y *= 1. - t*t*(.16*damp + broad*.56);
      transformed.y *= lod;
    `).replace('#include <project_vertex>', `
      vec4 mvPosition = instanceMatrix * vec4(transformed,1.);
      float wave = windWave(base.xz, instanceMatrix[0].x + .3*broad, leaf.w*4.);
      vec2 delta = base.xz - brush.xz, trail = base.xz - tail.xz;
      vec2 force = pressure(delta,trail,.54+.34*height) * overlap(base.y,base.y+height);
      float flex = living * t*t * height * lod;
      mvPosition.xz += flex * (breeze.yz * wave * (.36-.13*broad) + delta*force.x*1.65 + trail*force.y*.95);
      mvPosition.y -= (mvPosition.y-base.y) * t * living * dot(force,vec2(.34,.16));
      mvPosition = modelViewMatrix * mvPosition;
      gl_Position = projectionMatrix * mvPosition;`)
    shader.fragmentShader = 'varying float margin; uniform float damp;\n' + shader.fragmentShader
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal *= faceDirection;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= (1.-.28*damp)*(.87+.18*margin+.23*max(0.,1.-abs(margin)*8.));`)
  }
  return material
}
