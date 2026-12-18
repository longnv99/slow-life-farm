import {
  BufferGeometry, Color, DoubleSide, Float32BufferAttribute, InstancedMesh,
  MeshLambertMaterial, Vector3,
} from 'three'
import { generator } from '../world/layout'
import type { Batch } from './batch'

const tau = 2 * Math.PI
const radial = (a: number, r: number, y: number) => new Vector3(r*Math.sin(a), y, r*Math.cos(a))

// One indexed shoot per species. The first two components describe the
// leaf blade, the third controls how much of the cultivar tint to apply.
class Shoot {
  points: number[] = []
  colors: number[] = []
  surface: number[] = []
  indices: number[] = []

  vertex(p: Vector3, c: Color, tint = 0, u = 0, v = -1) {
    this.points.push(p.x,p.y,p.z)
    this.colors.push(c.r,c.g,c.b)
    this.surface.push(u,v,tint)
    return this.points.length/3-1
  }

  strip(left: number, right: number, next: number, other: number) {
    this.indices.push(left,right,next,next,right,other)
  }

  stem(nodes: Vector3[], radius: number) {
    for (const [j,p] of nodes.entries()) {
      for (let i = 0; i < 4; i++) {
        const k = this.vertex(radial(i*tau/4,radius*(1-j*.13),0).add(p),
          new Color('#71502b').lerp(new Color('#819747'),j/(nodes.length-1)))
        const l = k + (i === 3 ? -3 : 1)
        if (j) this.strip(k-4,l-4,k,l)
      }
    }
  }

  leaf(root: Vector3, a: number, length: number, width: number, rise: number, hue: string, steps = 7) {
    const side = radial(a+Math.PI/2,1,0)
    const c = new Color(hue)
    for (let j = 0; j <= steps; j++) {
      const t = j/steps
      const w = (.018+.982*Math.sin(Math.PI*t**.8)**.77)*width
      const lift = rise*t + .22*Math.sin(Math.PI*t)
      const mid = radial(a,t*length,lift*length).add(root)
      for (const sign of [-1,0,1]) {
        const p = mid.clone().addScaledVector(side,sign*w)
        p.y += w*(.18*Math.abs(sign) + sign*(t-.31)*.45)
        const k = this.vertex(p,c.clone().multiplyScalar((.49+.62*t)*(sign ? 1 : .82)),0,sign,t)
        if (j && sign > -1) this.strip(k-4,k-1,k-3,k)
      }
    }
  }

  // An irregular cupped corolla on a local tangent plane, with a raised eye.
  flower(p: Vector3, axis: Vector3, r: number, petals: number, angle: number, tone: number, coarse = false) {
    const across = new Vector3().crossVectors(axis,new Vector3(1,0,0)).normalize()
    const along = new Vector3().crossVectors(axis,across)
    const point = (a: number, d: number, h: number) => p.clone()
      .addScaledVector(across,r*d*Math.cos(a)).addScaledVector(along,r*d*Math.sin(a)).addScaledVector(axis,h*r)
    const color = (v: number) => new Color(v*1.04,v,v*1.07).multiplyScalar(tone)
    if (coarse) {
      // Keep one small cup at each floret centre when its petals recede.
      const center = this.vertex(point(0,0,-.26),color(.38),1)
      for (let i = 0; i < 4; i++) {
        const k = this.vertex(point(angle+i*tau/4,1.09,-.1+.08*(i%2)),color(.97-.14*(i%2)),.92)
        this.indices.push(center,k,i===3 ? center+1 : k+1)
      }
      return
    }
    const center = this.vertex(p,color(.38),1)
    for (let i = 0; i < petals; i++) {
      const a = i*tau/petals+angle, w = 2.94/petals
      const h = .24 + .12*Math.cos(5*a)
      const tip = .97+.09*Math.sin(a*9)
      const k = this.vertex(point(a-w,.62,h),color(.87),.94)
      this.vertex(point(a-w*.61,.91*tip,h+.07),color(1.1),.84)
      this.vertex(point(a,tip,h-.05),color(1.24),.7)
      this.vertex(point(a+w*.61,.89*tip,h+.02),color(1.05),.86)
      this.vertex(point(a+w,.61,h),color(.87),.95)
      const fold = this.vertex(point(a,.56,h*.27),color(.81),1)
      this.indices.push(center,k,fold, fold,k,k+1, fold,k+1,k+2, fold,k+2,k+3, fold,k+3,k+4, fold,k+4,center)
    }
    const core = this.vertex(point(0,0,.23),new Color('#fff5b2'))
    for (let i = 0; i < 6; i++) {
      const k = this.vertex(point(i*tau/6,petals===4 ? .108 : .31,.09),new Color(petals===4 ? '#d8ac64' : '#c86c18'))
      this.indices.push(core,k,i===5 ? core+1 : k+1)
    }
  }

  finish() {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position',new Float32BufferAttribute(this.points,3))
    geometry.setAttribute('color',new Float32BufferAttribute(this.colors,3))
    geometry.setAttribute('surface',new Float32BufferAttribute(this.surface,3))
    geometry.setIndex(this.indices)
    geometry.computeVertexNormals()
    return geometry
  }
}

export function daisyGeometry() {
  const shoot = new Shoot()
  const mid = new Vector3(.009,.11,.013), bud = new Vector3(.012,.28,.043)
  shoot.stem([new Vector3(),mid,bud],.006)
  shoot.leaf(mid,.6,.095,.026,.58,'#74993f',4)
  shoot.leaf(mid,3.8,.115,.027,.34,'#5c823e',4)
  shoot.flower(bud,new Vector3(0,.86,.51).normalize(),.053,9,.4,1.04)
  return shoot.finish()
}

const crown = new Vector3(0,.74,.27)
export function hydrangeaGeometry(detail: boolean) {
  const shoot = new Shoot()
  if (!detail) {
    const nodes = [new Vector3(),new Vector3(0,.18,.09),new Vector3(.02,.36,.19),
      new Vector3(0,.54,.25),crown]
    shoot.stem(nodes,.014)
    for (let i = 0; i < 3; i++) for (const s of [-1,1]) {
      shoot.leaf(nodes[i+1]!, i*1.31+s*1.57-.73, .39-.023*i, .131-.006*i,
        -.35+.24*i+.12*s, ['#3f663a','#4a803f','#6b9949'][i]!)
    }
    // A shaded inner head covers the gaps between the outer cups.
    for (let j = 0; j <= 4; j++) for (let i = 0; i < 7; i++) {
      const dir = radial(i*tau/7,Math.sin(j*Math.PI/4),Math.cos(j*Math.PI/4))
      const p = dir.clone().multiplyScalar(.157).setY(dir.y*.117)
      const v = .44+.21*dir.y
      const k = shoot.vertex(p.applyAxisAngle(new Vector3(1,0,0),.32).add(crown),new Color(v,v,v),1)
      const l = k+(i===6 ? -6 : 1)
      if (j) shoot.strip(k-7,k,l-7,l)
    }
  }
  const rand = generator(2901)
  for (let i = 0; i < 46; i++) {
    const h = 1-(i+.5)/30
    const normal = radial(i*2.4+.17*rand(),Math.sqrt(1-h*h),h)
    const p = normal.clone().multiplyScalar(.167+.02*rand())
    p.y *= .79
    const side = new Vector3(1,0,0)
    shoot.flower(p.applyAxisAngle(side,.32).add(crown),normal.applyAxisAngle(side,.32),
      .052+.017*rand(),4,rand()*tau,.91+.2*h+.31*rand(),!detail)
  }
  return shoot.finish()
}

export function shrub(b: Batch, x: number, z: number, size: number, base: number, blue: boolean) {
  const rand = generator(Math.round((x+40)*713+z*53))
  const count = 5+Math.floor(rand()*3)
  const twist = rand()*tau
  for (let j = 0; j < count; j++) {
    const a = twist+j*tau/(count-1)+rand()*.27
    const r = j ? .09+.085*rand() : -.24
    const age = rand()
    const shade = age < .1 ? '#b4d4a9' : blue ? age < .7 ? '#74a9e6' : '#979ee5' :
      age < .48 ? '#be8cd4' : '#858dda'
    const w = size*(.8+age*.17+.12*rand())
    const h = size*(j ? .71+rand()*.37 : 1.14)
    b.put('bush',shade,x+Math.sin(a)*size*r,base,z+Math.cos(a)*size*r,w,h,w,0,a)
  }
}

export function flowerMaterial(wind: Vector3, brush: Vector3, tail: Vector3, damp: { value: number }, range: number, part: 'bush' | 'petals' | 'daisy') {
  const material = new MeshLambertMaterial({vertexColors:true,side:DoubleSide})
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms,{ breeze:{value:wind}, brush:{value:brush}, tail:{value:tail}, damp,
      reach:{value:range}, pivot:{value:part === 'petals' ? crown : new Vector3()},
      bendHeight:{value:part === 'daisy' ? .28 : .72} })
    shader.vertexShader = `attribute vec3 surface;
      varying vec2 vein;
      uniform vec3 breeze, brush, tail;
      uniform float damp, reach, bendHeight;
      uniform vec3 pivot;
    ` + shader.vertexShader.replace('#include <color_vertex>',`
      #include <color_vertex>
      vColor.rgb = color.rgb * mix(vec3(1.),instanceColor,surface.z);
      vein = surface.xy;
    `).replace('#include <begin_vertex>',`
      vec3 root = instanceMatrix[3].xyz;
      vec3 transformed = position;
      float lod = 1.-smoothstep(.69,1.,distance(root.xz,brush.xz)/max(1.,reach));
      if (reach > 0.) transformed = mix(pivot,position,lod);
    `).replace('#include <project_vertex>',`
      vec4 mvPosition = instanceMatrix * vec4(transformed,1.);
      float phase = dot(root.xz,vec2(.58,.24)) + .53*instanceMatrix[0].x;
      float wave = .54+.31*sin(breeze.x*1.55-phase)+.15*sin(breeze.x*3.11-phase*1.7);
      vec2 delta = root.xz-brush.xz, trail = root.xz-tail.xz;
      float push = (1.-smoothstep(.015,.72,dot(delta,delta)))*brush.y;
      float drag = (1.-smoothstep(.015,.72,dot(trail,trail)))*tail.y;
      float flex = smoothstep(0.,bendHeight,transformed.y);
      float lengthScale = min(1.,bendHeight*instanceMatrix[1].y*1.5);
      mvPosition.xz += flex*lengthScale*(breeze.yz*wave*.086+delta*push*.51+trail*drag*.26);
      mvPosition.y -= flex*(mvPosition.y-root.y)*(.21*push+.11*drag+.025*damp);
      mvPosition = modelViewMatrix * mvPosition;
      gl_Position = projectionMatrix * mvPosition;`)
    shader.fragmentShader = 'varying vec2 vein; uniform float damp;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        diffuseColor.rgb *= 1.-.19*damp;
        if (vein.y >= 0.) {
          float u = abs(vein.x);
          float rib = abs(fract(vein.y*6.-u*(.74+.44*u)+.5)-.5);
          float line = 1.-smoothstep(.0,.063,rib);
          float mid = 1.-smoothstep(.0,.056,u);
          float fade = 1.-smoothstep(.028,.18,fwidth(vein.y));
          diffuseColor.rgb *= 1.+fade*(line*.29 + mid*.64)*(1.-u*.73);
        }`)
  }
  return material
}

// Keep one draw for the foreground. Update only as the player crosses
// the padded perimeter. Full bounds stay valid for any compacted subset.
export function closeFlowers(mesh: InstancedMesh, range: number) {
  const matrices = mesh.instanceMatrix.array.slice(), colors = mesh.instanceColor!.array.slice()
  const indices = new Int32Array(mesh.count).fill(-1)
  return (x: number, z: number) => {
    let count = 0, changed = false
    for (let i = 0; i < matrices.length; i+=16) {
      if ((x-matrices[i+12]!)**2+(z-matrices[i+14]!)**2 > (range+.5)**2) continue
      if (indices[count] !== i) {
        indices[count] = i
        mesh.instanceMatrix.array.set(matrices.subarray(i,i+16),count*16)
        const k = i/16*3
        mesh.instanceColor!.array.set(colors.subarray(k,k+3),count*3)
        changed = true
      }
      count++
    }
    mesh.visible = count > 0
    mesh.count = count
    if (changed) {
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor!.needsUpdate = true
    }
  }
}

// Bake fixed arrangements into their existing joint so previews and
// hand-held copies share the same geometry, pose and draw.
export function arrangement(kind: 'tray' | 'vase' | 'planter' | 'wreath') {
  const shoot = new Shoot()
  if (kind === 'planter') {
    const root = new Vector3(0,.171,0)
    for (let i=0; i<22; i++) {
      shoot.leaf(root,i*2.4,.155-i*.005,.038-i*.0007,.21+i*.064,i<10 ? '#417969' : '#93b554')
    }
  } else if (kind === 'wreath') {
    for (let i=0; i<28; i++) {
      const a = i*tau/28
      const p = new Vector3(.148*Math.sin(a),-.02,.148*Math.cos(a))
      shoot.leaf(p,a+(i%2 ? .95 : 2.14),.055,.021,.34,i%2 ? '#628739' : '#427967')
    }
  } else {
    const tray = kind === 'tray'
    for (let i=tray ? -3 : -1; i<=(tray ? 3 : 1); i++) {
      const base = new Vector3(tray ? i*.096 : 0,tray ? .24 : .226,0)
      const tip = tray ? new Vector3(i*.096,.443+.053*Math.sin(i*4),.063*Math.cos(i*3)) :
        new Vector3(i*.093,.41-.053*Math.abs(i),i*.047)
      const mid = base.clone().lerp(tip,.53)
      shoot.stem([base,mid,tip],.005)
      for (const sign of [-1,1]) shoot.leaf(mid,sign*1.57+i*.63,.069,.018,.47,'#689249',5)
      const first = shoot.points.length/3
      shoot.flower(tip,new Vector3(.36*Math.sin(i*7),tray ? .84 : .37,.8).normalize(),
        tray ? .061 : .049,8+i%2,i*1.8,1)
      const tint = new Color((tray ? i%2 : !i) ? '#ff9661' : '#fff0bd')
      for (let k=first*3; k<shoot.colors.length; k+=3) {
        const strength = shoot.surface[k+2]!
        shoot.colors[k]! *= 1+strength*(tint.r-1)
        shoot.colors[k+1]! *= 1+strength*(tint.g-1)
        shoot.colors[k+2]! *= 1+strength*(tint.b-1)
      }
    }
  }
  const g = shoot.finish()
  // Parts uses single-sided, indexed meshes with UVs. Reuse each blade's
  // vertices for its reverse winding without changing the joint material.
  g.setIndex([...shoot.indices,...shoot.indices.reverse()])
  g.deleteAttribute('surface')
  g.setAttribute('uv',new Float32BufferAttribute(new Float32Array(shoot.points.length/3*2),2))
  return kind === 'wreath' ? g.rotateX(-Math.PI/2).translate(0,.195,0) : g
}
