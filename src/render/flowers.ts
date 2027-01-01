import { transmission } from './bloom/seasons'
import {
  BufferGeometry, Color, DoubleSide, Float32BufferAttribute, InstancedMesh,
  DynamicDrawUsage, MeshLambertMaterial, Vector3,
} from 'three'
import { foliageShader, type Foliage } from './foliage'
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

  leaf(root: Vector3, a: number, length: number, width: number, rise: number, hue: string, steps = 7, teeth = false) {
    const side = radial(a+Math.PI/2,1,0)
    const c = new Color(hue)
    for (let j = 0; j <= steps; j++) {
      const t = j/steps
      const w = (.018+.982*Math.sin(Math.PI*t**.8)**.77)*width*(teeth && j%2 ? .87 : 1)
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
  flower(p: Vector3, axis: Vector3, r: number, petals: number, angle: number, tone: number) {
    const across = new Vector3().crossVectors(axis,new Vector3(1,0,0)).normalize()
    const along = new Vector3().crossVectors(axis,across)
    const point = (a: number, d: number, h: number) => p.clone()
      .addScaledVector(across,r*d*Math.cos(a)).addScaledVector(along,r*d*Math.sin(a)).addScaledVector(axis,h*r)
    const color = (v: number) => new Color(v*1.04,v,v*1.07).multiplyScalar(tone)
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
  shoot.flower(bud,new Vector3(0,.91,.42).normalize(),.049,13,.4,1.04)
  const g=shoot.finish()
  // Share the fine petals' shader layout without another GPU buffer.
  g.setAttribute('floret',g.getAttribute('position'))
  return g
}

const crown = new Vector3(0,.74,.27)

// Each little four-sepal floret sits on its own plane. The large, slightly
// twisted margins surround a much smaller fertile eye.
function lace(shoot:Shoot, at:Vector3, axis:Vector3, r:number, turn:number, value:number, detail:boolean) {
  const u=new Vector3(0,0,1).cross(axis).normalize()
  const v=axis.clone().cross(u)
  function point(a:number,x:number,y:number,h:number,tone:number,tint=1) {
    const c=Math.cos(a), s=Math.sin(a)
    const p=at.clone().addScaledVector(u,r*(c*x-s*y)).addScaledVector(v,r*(s*x+c*y)).addScaledVector(axis,h*r)
    return shoot.vertex(p,new Color(tone*value,tone*value,tone*value*1.02),tint)
  }
  const centre=point(0,0,0,detail ? 0 : -.24,.42)
  for(let i=0;i<4;i++) {
    const a=turn+i*tau/4+.081*Math.sin(turn+i)
    const h=.29+.19*Math.cos(3*a), l=.97+.14*Math.sin(7*a)
    if(!detail) {
      const k=point(a,l*.96,0,.014,.85,.95)
      shoot.indices.push(centre,k,i===3 ? centre+1 : k+1)
      continue
    }
    const k=point(a,.49,-.39,h*.64,.79,.95)
    point(a,.86*l,-.33,h,.97,.94)
    point(a,l,.02,h*.81,1.17,.83)
    point(a,.83*l,.34,h+.09,1.03,.84)
    point(a,.52,.45,h*.47,.85,.97)
    const vein=point(a,.56,0,h*.15,.67)
    for(let j=0;j<4;j++) shoot.indices.push(k+j,k+j+1,vein)
    shoot.indices.push(centre,k,vein,centre,vein,k+4)
  }
  if(!detail) return
  const eye=shoot.vertex(at.clone().addScaledVector(axis,.207*r),new Color(turn>3 ? '#ebcb8a' : '#fdf2be'),.23)
  for(let i=0;i<7;i++) {
    const edge=point(i*tau/7,.112,0,.032,i%2 ? .99 : .46,.67)
    shoot.indices.push(eye,edge,i===6 ? eye+1 : edge+1)
  }
}

export function hydrangeaGeometry(detail: boolean) {
  const shoot = new Shoot()
  if (!detail) {
    const nodes = [new Vector3(),new Vector3(-.026,.16,.058),new Vector3(-.04,.32,.154),
      new Vector3(.012,.46,.204),new Vector3(.023,.58,.254),crown]
    shoot.stem(nodes,.017)
    for(let i=0;i<4;i++) for(const s of [-1,1]) {
      const a=i*1.53+s*1.57-.34
      const base=nodes[i+1]!, tip=base.clone().add(radial(a,.055,.038))
      shoot.stem([base,tip],.005)
      const length=.326-.027*i+.028*s
      shoot.leaf(tip,a,length,length*.383,-.46+i*.24+.13*s,
        ['#355c39','#427448','#518348','#739547'][i]!,10,true)
    }
  }
  const leafIndices=shoot.indices.length
  const rand=generator(2901), side=new Vector3(1,0,0)
  if(!detail) {
    // Shadowed mass of fertile buds under the irregular, open outer florets.
    for(let j=0;j<=5;j++) for(let i=0;i<10;i++) {
      const a=(i+.44*(j%2))*tau/10, t=.03+j*.59
      const p=radial(a,(.155+.012*Math.sin(3*a))*Math.sin(t),.107*Math.cos(t))
      p.x*=1.09
      const light=.39+.15*Math.cos(t)
      const k=shoot.vertex(p.applyAxisAngle(side,.29).add(crown),new Color(light,light,light),1)
      const next=i===9 ? k-9 : k+1
      if(j) shoot.strip(k-10,k,next-10,next)
    }
  }
  const centers:number[]=[]
  // A shallow irregular dome. Vary the internodes and the outer skirt,
  // leaving glimpses of smaller buds through gaps in the larger florets.
  for(let i=0;i<43;i++) {
    const h=1-(i+.4)/29
    const normal=radial(i*2.4+.36*rand(),Math.sqrt(1-h*h),h)
    const p=normal.clone().multiplyScalar(.163+.026*rand())
    p.y*=.73
    p.x*=1.09
    p.applyAxisAngle(side,.29).add(crown)
    normal.y+=.18*rand()
    normal.normalize().applyAxisAngle(side,.29)
    const r=(.05+.024*rand())*(i%9 ? 1 : .64)
    lace(shoot,p,normal,r,rand()*tau,.78+.28*h+.32*rand(),detail)
    if(detail) while(centers.length<shoot.points.length) centers.push(p.x,p.y,p.z)
  }
  const g=shoot.finish()
  if(detail) g.setAttribute('floret',new Float32BufferAttribute(centers,3))
  else {
    g.setAttribute('floret',g.getAttribute('position'))
    g.userData.leafIndices=leafIndices
  }
  return g
}

const blueHeads=['#669bde','#7889d0','#7cb0dd','#959ad9','#b7cebc']
const lilacHeads=['#ab95d8','#d09fc6','#908bd1','#baaddf','#ced3bd']

export function shrub(b: Batch, x: number, z: number, size: number, base: number, blue: boolean) {
  const rand=generator(Math.round((x+40)*713+z*53))
  const count=6+Math.floor(rand()*4), twist=rand()*tau
  for(let j=0;j<count;j++) {
    const a=twist+j*2.4+.47*rand()
    const r=j ? .025+.23*rand() : -.22
    const palette=blue ? blueHeads : lilacHeads
    const shade=palette[Math.floor(rand()**1.4*palette.length)]!
    const w=size*(.74+.39*rand()), h=size*(j ? .62+.47*rand() : 1.16)
    b.put('bush',shade,x+Math.sin(a)*size*r,base,z+Math.cos(a)*size*r,w,h,w*(.81+.31*rand()),0,a)
  }
}

export const daisyReach = (low: boolean) => low ? 11 : 16

export function flowerMaterial(motion: Foliage, range: number, part: 'bush' | 'petals' | 'daisy') {
  const material = new MeshLambertMaterial({vertexColors:true,side:DoubleSide})
  // Per-draw uniforms keep the same program for all three instanced meshes.
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms,motion,{ reach:{value:range}, daisy:{value:part==='daisy'},
      bud:{value:part === 'daisy' ? new Vector3(.012,.28,.043) : crown} })
    shader.vertexShader = foliageShader + `attribute vec3 surface;
      attribute vec3 floret;
      uniform bool daisy;
      varying vec2 vein;
      varying float petal;
      uniform vec4 seasons;
      uniform float reach;
      uniform vec3 bud;
    ` + shader.vertexShader.replace('#include <color_vertex>',`
      #include <color_vertex>
      vColor.rgb = color.rgb * mix(vec3(1.),instanceColor,surface.z);
      vein = surface.xy;
      petal = step(.01,surface.z);
    `).replace('#include <begin_vertex>',`
      vec3 root = instanceMatrix[3].xyz;
      vec3 transformed = position;
      float end = reach * (.96 + .04*clamp(instanceMatrix[0].x,-1.,1.));
      float lod = 1.-smoothstep(.62,1.,distance(root.xz,brush.xz)/max(1.,end));
      if (daisy) {
        transformed *= lod;
      } else {
        if (reach > 0.) transformed = mix(floret,position,lod);
        float age = .5+.5*sin(dot(root.xz,vec2(34.1,77.7)));
        float bloom = smoothstep(.52*age,.48+.52*age,seasons.z);
        if (surface.z>0.) {
          vec3 offset = transformed-bud;
          offset.y *= .74+.39*age;
          offset.y += offset.x*(age-.5)*.58;
          transformed = bud+offset*bloom;
        }
      }
    `).replace('#include <project_vertex>',`
      vec4 mvPosition = instanceMatrix * vec4(transformed,1.);
      vec3 head = (instanceMatrix*vec4(bud,1.)).xyz;
      float size = head.y-root.y;
      float wave = windWave(root.xz, .15+.5*size, 2.4*instanceMatrix[0].x);
      vec2 contact = mix(root.xz,head.xz,.72);
      vec2 delta = contact-brush.xz, trail = contact-tail.xz;
      vec2 force = pressure(delta,trail,.44+.32*bud.y) * overlap(root.y,head.y);
      float flex = smoothstep(0.,bud.y,transformed.y)*min(1.,size*1.6);
      float shelter = root.y > 2. ? .18 : 1.;
      mvPosition.xz += flex*(breeze.yz*wave*(.13-.056*bud.y)*shelter+delta*force.x*.66+trail*force.y*.38);
      mvPosition.y -= flex*(mvPosition.y-root.y)*(.24*force.x+.13*force.y+.025*damp*shelter);
      mvPosition = modelViewMatrix * mvPosition;
      gl_Position = projectionMatrix * mvPosition;`)
    shader.fragmentShader = 'varying float petal; varying vec2 vein; uniform float damp;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>',transmission)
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
// the padded perimeter. Bound the live subset, including wind and contact.
export function closeFlowers(mesh: InstancedMesh, range: number) {
  const matrices = mesh.instanceMatrix.array.slice(), colors = mesh.instanceColor!.array.slice()
  const indices = new Int32Array(mesh.count).fill(-1)
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.instanceColor!.setUsage(DynamicDrawUsage)
  return (x: number, z: number) => {
    let count = 0, first = Infinity, last = -1
    for (let i = 0; i < matrices.length; i+=16) {
      if ((x-matrices[i+12]!)**2+(z-matrices[i+14]!)**2 > (range+.5)**2) continue
      if (indices[count] !== i) {
        indices[count] = i
        mesh.instanceMatrix.array.set(matrices.subarray(i,i+16),count*16)
        const k = i/16*3
        mesh.instanceColor!.array.set(colors.subarray(k,k+3),count*3)
        first = Math.min(first,count)
        last = count
      }
      count++
    }
    const resized = mesh.count !== count
    mesh.visible = count > 0
    mesh.count = count
    if (count && (resized || last >= 0)) {
      mesh.computeBoundingSphere()
      mesh.boundingSphere!.radius += 1
    }
    if (last >= 0) {
      // A culled mesh can accumulate many ticks before its next upload.
      const pending = mesh.instanceMatrix.updateRanges[0]
      if (pending) {
        first = Math.min(first,pending.start/16)
        last = Math.max(last,(pending.start+pending.count)/16-1)
        mesh.instanceMatrix.clearUpdateRanges()
        mesh.instanceColor!.clearUpdateRanges()
      }
      mesh.instanceMatrix.addUpdateRange(first*16,(last-first+1)*16)
      mesh.instanceColor!.addUpdateRange(first*3,(last-first+1)*3)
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
