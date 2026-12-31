// Offline bake. Run from the repository root with the approved C study:
// node tools/aquatics/cove.mjs /path/to/ref/tank-empty.glb
// The GLB supplies the cabinet, LED, rim and glass edges only. The underwater
// garden is generated in local metres, Y up, with +Z toward the viewer.
import { Buffer } from 'node:buffer'
import console from 'node:console'
import { readFileSync, writeFileSync } from 'node:fs'
import { argv } from 'node:process'
import { MeshoptSimplifier } from 'meshoptimizer'
import { CatmullRomCurve3, Vector3 } from 'three'
import { optics } from './optics.mjs'

const { sin, cos, PI, exp, abs, min, max, floor, round } = Math
const tau = PI * 2
const clamp = (x, a, b) => min(b, max(a, x))
let seed = 12437
function random(a = 0, b = 1) {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return a + (b - a) * seed / 4294967296
}
const choose = list => list[floor(random(0, list.length))]
const mix = (a, b, t) => a.map((v, i) => v * (1-t) + b[i] * t)
const shade = (rgb, amount) => rgb.map(v => v * amount)

const positions = [], colours = [], materials = []
const frame = [], solid = [], plants = [[], [], []]
function vertex(x, y, z, rgb, material) {
  positions.push(x, y, z)
  colours.push(rgb)
  materials.push(material)
  return materials.length - 1
}
function quad(target, a, b, c, d) {
  if (a !== b) target.push(a, b, c)
  if (c !== d) target.push(c, d, a)
}

function importFrame(data) {
  const length = data.readUInt32LE(12)
  const doc = JSON.parse(data.subarray(20, 20 + length).toString())
  function read(id) {
    const a = doc.accessors[id], b = doc.bufferViews[a.bufferView]
    const Type = { 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType]
    const offset = data.byteOffset + 28 + length + (b.byteOffset ?? 0) + (a.byteOffset ?? 0)
    return new Type(data.buffer, offset, a.count * (a.type === 'VEC3' ? 3 : 1))
  }
  const shared = new Map()
  for (const mesh of doc.meshes) {
    if (!/^(Cabinet|Oak|Thin)/.test(mesh.name)) continue
    for (const primitive of mesh.primitives) {
      const mat = doc.materials[primitive.material]
      const [r, g, b, a] = mat.pbrMetallicRoughness.baseColorFactor
      if (a < .9) continue
      const p = read(primitive.attributes.POSITION), n = read(primitive.attributes.NORMAL)
      const remap = []
      const name = mat.name.slice(7)
      for (let i = 0; i < p.length; i += 3) {
        const [x,y,z] = p.subarray(i,i+3)
        // The original surface glints are flat 0.5 mm bars. Water lighting
        // now comes from the moving surface, so omit all of their vertices.
        if (abs(abs(y - 1.237) - .00025) < .00001) {
          remap.push(-1)
          continue
        }
        const [nx,ny,nz] = n.subarray(i,i+3)
        const kind = y < .801 ? 0 : name === '063545' ? 3 :
          ['A0E0DC','AEEDFF','E1FFF7','E0FFFE'].includes(name) ? 4 : 5
        const key = [x,y,z,nx,ny,nz,kind,primitive.material].join(',')
        if (!shared.has(key)) {
          const light = kind === 0 ? (.75+.26*ny+.16*nz-.1*nx)*(.72+.32*min(y*5,1)) :
            kind === 3 ? .25+1.9*(y-.8) : kind === 4 ? 1.45 : .91+.28*ny+.22*nz
          const rgb = [r,g,b].map(v => 255 * max(0, v * light) ** (1/2.2))
          shared.set(key, vertex(x,y,z,rgb,kind))
        }
        remap.push(shared.get(key))
      }
      const indices = read(primitive.indices)
      for(let i=0;i<indices.length;i+=3) {
        const tri = indices.subarray(i,i+3)
        if (tri.every(j=>remap[j]===-1)) continue
        if (tri.some(j=>remap[j]===-1)) throw Error('Unexpected frame intersection')
        // Protect glass edges and the overhead light silhouette at room LOD.
        const target = mesh.name.startsWith('Thin') ? frame : solid
        for (const j of tri) target.push(remap[j])
      }
    }
  }
  if (!materials.includes(3)) throw Error('Expected the C study in tank-empty.glb')
}
importFrame(readFileSync(argv[2]))

// Two sloping banks recede into the rear corners, leaving the sand channel
// and the foreground swimming lanes clear. Shared edges avoid tiled shading.
function bed(x,z) {
  const t = (.222-z)/.44
  return .847 + .026*t + t**1.4*(.057*exp(-(((x+.37)*8)**2)) + .042*exp(-(((x-.43)*7)**2)))
    + .0028*sin(15*x-23*z) + .0017*sin(31*x+36*z)
}
const ground = materials.length
for (let j = 0; j <= 20; j++) {
  for (let i = 0; i <= 54; i++) {
    const x = (i/54-.5)*1.192, z = .222-.439*j/20
    const tone = .94 + .034*cos(22*x+7*z) + .025*sin(26*z-9*x) + .04*cos(7*x)
    const k = vertex(x,bed(x,z),z,shade([207,184,149],tone),6)
    if (j && i) quad(solid,k-56,k-55,k,k-1)
  }
}
for (const [start,step,n] of [[0,1,54],[0,55,20],[54,55,20]]) {
  let prev
  for (let i = 0; i <= n; i++) {
    const k = ground + start + i*step
    const x = positions[k*3], z = positions[k*3+2]
    const base = vertex(x,.810,z,[57,41,34],6)
    const layer = vertex(x,.827+.002*sin(20*x+14*z),z,[115,79,58],6)
    if (i) {
      quad(solid,prev,base,layer,prev+1)
      quad(solid,prev+1,layer,k,k-step)
    }
    prev = base
  }
}

// Uneven waterworn stones, with a darker submerged foot and a warmer crown.
const footprints = []
function stone(x,z,r,h,n,rows,rgb) {
  if(r>.01) footprints.push([x,z,r])
  const yaw = random(0,tau), lean = random(-.36,.36), depth = random(.64,.91)
  const start = materials.length
  for (let i = 0; i <= rows; i++) {
    const t = i / rows, angle = -.36 + t*(PI/2+.36)
    for (let j = 0; j < (i === rows ? 1 : n); j++) {
      const a = j*tau/n + yaw + .19*t
      const rim = cos(angle)**.8
      const swell = rim * (1+.097*cos(a*3+yaw)+.066*sin(a*5+5*t))
      const u = sin(angle) + .067*sin(a*3+.4)*rim
      const light = .63 + .48*u + .22*rim*sin(a-.48)
      vertex(x+r*(swell*cos(a)+lean*u),bed(x,z)+h*u,z+r*depth*swell*sin(a),shade(rgb,light),8)
    }
    if (i) for (let j = 0; j < n; j++) {
      const a = start+(i-1)*n, b = a+n
      const next = (j+1)%n
      quad(solid,a+j,a+next,i===rows ? b : b+next,i===rows ? b : b+j)
    }
  }
}
const basalt = [[87,100,95],[84,95,98],[100,105,96],[98,105,101],[64,81,81]]
for (const [x,z,r,h] of [
  [-.392,-.075,.125,.176],[-.48,.03,.072,.083],[-.298,.008,.091,.106],
  [-.229,-.106,.085,.088],[.409,-.066,.094,.126],[.317,.032,.089,.103],
  [.476,.05,.074,.072],[.195,.058,.049,.05],[-.24,.094,.055,.04],[-.152,.05,.041,.032],
]) stone(x,z,r,h,12,7,choose(basalt))
for (let i=0;i<25;i++) {
  const r = random(.011,.034)
  stone(choose([-1,1])*random(.145,.535),random(.06,.114),r,r*random(.48,1.1),7,4,choose(basalt))
}
for (let i=0;i<135;i++) {
  const x = choose([-1,1])*(.068+.51*random()**.56)
  const z = random(-.042,.21), r = random(.0025,.009)
  stone(x,z,r,.49*r,5,2,choose([[173,148,105],[198,182,158],[115,104,89],[89,99,93]]))
}

// Parallel-transport frames keep the twisted ridges continuous through bends.
function root(points, sides = 7) {
  const curve = new CatmullRomCurve3(points.map(([x,y,z])=>new Vector3(x,y,z)))
  const count = (points.length-1)*3
  const twist = random(0,tau)
  let normal = new Vector3(0,0,1)
  for (let i=0;i<=count;i++) {
    const t=i/count, center=curve.getPoint(t), tangent=curve.getTangent(t)
    const k = min(floor(i/3),points.length-2)
    if(center.y<bed(center.x,center.z)+.022)
      footprints.push([center.x,center.z,max(.015,points[k+1][3])])
    const radius = .87*(points[k][3]+(points[k+1][3]-points[k][3])*(i/3-k))
    center.addScaledVector(normal, .12*radius*sin(i*1.65+twist))
    const binormal = new Vector3().crossVectors(tangent,normal).normalize()
    normal = new Vector3().crossVectors(binormal,tangent).normalize()
    const start = materials.length
    for(let j=0;j<sides;j++) {
      const a = tau*j/sides, b = a+twist+t*2.5+.19*sin(13*t)
      const axis = normal.clone().multiplyScalar(cos(b)).addScaledVector(binormal,sin(b))
      const ripple = .1*cos(4*a+.8)+.065*sin(5*a+3*t)+.08*cos(2*a+7*t)
      const p = center.clone().addScaledVector(axis,radius*(1+1.34*ripple+random(-.055,.055)))
      const light = .84+.31*axis.y+.105*axis.z-.11*axis.x + 1.54*ripple + .06*t
      vertex(p.x,p.y,p.z,shade(mix([105,58,33],[158,104,57],t),light),7)
    }
    if(i) for(let j=0;j<sides;j++) {
      const a=start+j, b=start+(j+1)%sides
      quad(solid,a-sides,b-sides,b,a)
    }
  }
}
root([[-.401,.859,.014,.055],[-.373,.949,.032,.049],[-.329,1.008,.019,.037],[-.31,1.038,-.01,.034],[-.264,1.07,-.044,.024],[-.192,1.086,-.065,.019],[-.145,1.116,-.075,.012],[-.124,1.147,-.081,.009],[-.046,1.174,-.094,.001]],12)
root([[-.362,.947,.035,.032],[-.309,.97,.083,.027],[-.247,.957,.095,.023],[-.196,.964,.108,.014],[-.151,.943,.115,.01],[-.124,.886,.112,.008],[-.122,.844,.098,.005]],9)
root([[-.198,.963,.095,.014],[-.171,.992,.057,.009],[-.142,1.001,.016,.006],[-.083,1.02,-.069,.001]])
root([[-.318,1.025,-.002,.022],[-.384,1.054,-.012,.018],[-.413,1.112,-.037,.009],[-.459,1.16,-.081,.001]])
root([[-.42,1.12,-.04,.008],[-.409,1.157,-.066,.005],[-.43,1.203,-.082,.001]],5)
root([[-.251,1.074,-.046,.019],[-.217,1.13,-.065,.012],[-.232,1.157,-.076,.007],[-.211,1.207,-.07,.001]])
root([[-.151,1.111,-.075,.011],[-.121,1.1,-.066,.006],[-.074,1.118,-.073,.001]],5)
root([[-.377,.929,.038,.022],[-.417,.899,.081,.018],[-.41,.847,.134,.008]])
root([[.427,.862,-.041,.045],[.415,.938,.005,.038],[.364,.977,.043,.027],[.343,1.014,.023,.02],[.328,1.065,.004,.016],[.273,1.094,-.015,.011],[.228,1.143,-.049,.002]],10)
root([[.37,.979,.041,.02],[.311,.962,.073,.016],[.253,.972,.065,.011],[.211,1.002,.026,.008],[.19,1.068,-.041,.002]])
root([[.34,1.021,.018,.014],[.395,1.07,-.006,.009],[.425,1.111,-.054,.002]])
root([[.391,.961,.012,.026],[.37,.932,.073,.019],[.382,.896,.105,.012],[.434,.834,.112,.007]])
root([[.28,1.091,-.013,.008],[.268,1.138,-.019,.005],[.291,1.161,-.043,.001]],5)

// Every leaf shares its silhouette and motion weights across LODs. A reduced
// ribbon uses fewer cross sections, never a crushed tip or detached triangle.
function strip(steps, at, fine, far, ridge=false) {
  const rows = []
  for (let i=0;i<=steps;i++) {
    const {x,y,z,a,r,rgb,w,fold=0} = at(i/steps)
    function point(side) {
      const u = x+cos(a)*r*side, v=z+sin(a)*r*side
      const brightness = side===0 ? 1.09 : 1 + .105*side - (ridge ? .075 : 0)
      return vertex(clamp(u,-.582,.582),min(1.224,y-abs(side)*fold),
        clamp(v,-.209,.135),shade(rgb,brightness),16+round(239*clamp(w,0,1)))
    }
    const edge = point(-1)
    rows.push([edge,ridge && r ? point(0) : edge,r ? point(1) : edge])
  }
  for (const [level, count] of [steps,fine,far].entries()) {
    for (let i=1;i<=count;i++) {
      const [a,m,b] = rows[round((i-1)*steps/count)]
      const [c,n,d] = rows[round(i*steps/count)]
      const ix = plants[level]
      if (ridge && level===0) {
        quad(ix,a,m,n,c)
        quad(ix,m,b,d,n)
      } else quad(ix,a,b,d,c)
    }
  }
}

// Vallisneria behind the roots. Each clump fans from one runner, arches
// toward the light and slowly twists to expose the underside of each blade.
const greens = [[123,177,55],[47,159,83],[156,198,72],[76,168,71],[43,143,99]]
function fan(x,z,height,count,grass=false) {
  footprints.push([x,z,grass ? .013 : .028])
  const base = bed(x,z)-.004
  const colour = choose(greens)
  for (let i=0;i<count;i++) {
    const a = i*2.4+random(-.3,.3)
    const h = min(1.217-base,height*random(.48,1.12))
    const bend = h*random(.18,grass?1.18:.38)
    const phase = random(0,tau), twist = random(-2.3,2.3)
    const width = grass ? random(.0012,.0033) : random(.004,.01)
    const tip = shade(colour,random(.84,1.18))
    strip(grass?3:10,t=>{
      const arc = bend*t**1.43
      const sway = h*.093*t*sin(phase+8*t)
      return {
        x:x + arc*cos(a)+sway, y:base+h*t-.23*arc*t*t,
        z:z + .59*arc*sin(a)+.4*sway,
        a:a*.5+twist*t, r:t===1 ? 0 : width*(.4+.6*sin(PI*(.08+.92*t))**.38),
        rgb:mix([19,69,45],tip,t**.73), w:t*max(.72,h/.32),
      }
    },grass ? (i%2?2:0) : 5, grass ? 0 : (i%2?3:0))
  }
}
for(let i=0;i<19;i++) {
  const x = -.543 + 1.086*i/18
  const h = .09+.29*min(1,(abs(x)/.41)**1.67)
  fan(i===8 ? -.107 : i===9 ? .087 : x,random(-.185,-.142),h,9)
}
for(const side of [-1,1]) for(let j=0;j<4;j++)
  fan(.539*side,-.098+.059*j,.31-.04*j,8)

// Alternating pairs of rounded Ludwigia and Rotala leaves. New growth
// is shorter and more intensely pigmented than older shaded leaves.
function stalk(x,z,h,red) {
  const base = bed(x,z)-.003
  const phase = random(0,tau)
  const tip = red ? choose([[233,111,67],[213,75,59],[218,96,58]]) : choose(greens)
  const old = red ? [91,44,35] : [29,87,47]
  const stem = t => ({
    x:x+h*.105*sin(phase+4*t)*t, y:base+h*t, z:z+h*.08*cos(phase+4*t)*t,
    a:phase*.13, r:.00195-.00084*t, rgb:mix(old,tip,t*.8), w:t*max(.72,h/.32),
  })
  const pairs = h>.19 ? 11 : 8
  strip(pairs,stem,5,2)
  for (let j=2;j<=pairs;j++) {
    const t = j/pairs, point=stem(t)
    for(let side=0;side<2;side++) {
      const angle = phase+j*1.65+side*PI+random(-.2,.2)
      const length = random(.032,.049)*(1-.48*t**4)
      const width = length*random(.145,.218)
      const growth = shade(mix(old,tip,t),random(.88,1.11))
      strip(4,u=>{
        const along = length*u*(1-.2*t)
        const r = u===0||u===1 ? 0 : width*sin(PI*u)**.62
        return {
          x:point.x+along*cos(angle), y:point.y+u*length*(.42+.48*t*t)+.006*sin(PI*u),
          z:point.z+along*sin(angle), a:angle+PI/2+.77*u, r,
          rgb:shade(growth,.68+.38*u), w:point.w+.045*u,
        }
      },2,red && j%3===0 ? 2 : 0)
    }
  }
}
for (const [x,z,h,n,red] of [
  [-.488,-.097,.258,5],[-.284,-.137,.26,6,true],[-.118,-.16,.143,4],
  [.115,-.164,.169,5],[.302,-.118,.196,6],[.434,-.13,.266,6,true],
  [-.336,.097,.114,4,true],[.173,.017,.122,4,true],[.491,.041,.13,3],
]) for (let i=0;i<n;i++) stalk(x+random(-.046,.046),z+random(-.022,.022),h*random(.7,1.09),red)

// Broad crypts and Anubias tuck into the rock seams. Folded dark edges,
// midribs, alternating leaf heights and age-dependent colour break the fans.
function rosette(x,z,size,raised) {
  if (!raised) footprints.push([x,z,.023])
  const base=raised ?? bed(x,z)-.005
  const colour = choose(greens)
  for (let j=0;j<9;j++) {
    const a = j*2.4+random(-.3,.3)
    const tip = [1,3,6].includes(j) ? [145,189,64] : colour
    const rise = size*random(.35,1.15), length=size*random(.42,.96)
    const radius = length*random(.14,.29)
    strip(6,t=>{
      const r = t===0||t===1 ? 0 : max(.09,sin((t-.2)*PI/.8))*radius
      const u = t*length
      return {
        x:x+cos(a)*u,y:base+rise*t+.27*size*sin(PI*t),z:z+u*sin(a)*.61,
        a:a+PI/2+.36*t,r,fold:r*.28,w:t*max(.72,rise/.32),
        rgb:mix([12,62,42],tip,.84*t),
      }
    },3,j%2===0 ? 2 : 0,true)
  }
}
for (const point of [
  [-.482,.054,.102,.922],[-.344,.06,.078,.986],[-.295,.074,.076],[-.201,.051,.069],
  [-.379,-.03,.079,1.02],[-.136,-.083,.063],[.233,-.034,.078],[.293,.043,.064,.936],
  [.371,.042,.063,.957],[.465,.085,.085],[.511,.098,.09],[.113,-.099,.07],
  [-.406,.087,.084],[-.222,-.071,.079,.957],[.421,-.022,.106,.994],
]) rosette(...point)
for (const side of [-1,1]) for (let i=0;i<28;i++) {
  const x = side*random(.142,.555)
  fan(x,random(.074,.133),random(.034,.073),7,true)
}

// Offshoots hug the roots. Tight green cushions of smaller leaves soften
// the junctions between wood, stone and sand without closing the channel.
for (const point of [
  [-.319,.051,.049,1.016],[-.268,.119,.038,.954],[-.349,.113,.046,.87],
  [-.17,.112,.042,.869],[.348,.048,.04,.989],[.388,.089,.045,.885],
  [.254,.108,.045,.862],[.151,.053,.042,.879],[-.119,-.12,.038],[.059,-.14,.043],
]) rosette(...point)

// Fine lateral twigs and small epiphytes on the ends of the two roots.
root([[.309,1.076,-.003,.011],[.352,1.114,-.01,.005],[.392,1.127,-.032,.001]],5)
root([[.376,.938,.046,.019],[.421,.913,.065,.012],[.445,.87,.087,.004]],6)
root([[-.186,1.09,-.069,.012],[-.167,1.147,-.051,.006],[-.188,1.18,-.048,.001]],6)
root([[-.229,.964,.098,.012],[-.202,.925,.085,.006],[-.177,.90,.082,.002]],5)
rosette(.411,.072,.048,.907)
rosette(.317,.011,.045,1.068)
rosette(-.178,-.056,.039,1.09)
for (const side of [-1,1]) for (let j=0;j<3;j++)
  stalk(side*(.517+.017*j),.061+.015*j,.117+.026*j,j!==1)

// Soften contact with the bed beneath the overhang of each object. This
// narrow occlusion component is independent of the overhead canopy.
for (let i=ground;i<ground+55*21;i++) {
  const x=positions[3*i], z=positions[3*i+2]
  let shadeAtPoint=1
  for (const [cx,cz,r] of footprints) {
    const d=Math.hypot(cx-x,(cz-z)*1.18)
    const shadow=.56+.44*clamp((d-r*.66)/(.032+.32*r),0,1)
    shadeAtPoint=min(shadeAtPoint,shadow)
  }
  colours[i]=shade(colours[i],shadeAtPoint)
}

const verts = materials.length
await MeshoptSimplifier.ready
function level(i,budget) {
  const [mesh] = MeshoptSimplifier.simplify(Uint32Array.from(solid), Float32Array.from(positions),3,
    max(0,3*budget-frame.length-plants[i].length),i===1 ? .012 : .052,['Permissive','Prune'])
  return [...frame,...mesh,...plants[i]]
}
const full = [...frame,...solid,...plants[0]]
const low = level(1,10450), far = level(2,2540)
console.log('vertices',verts,'static',solid.length/3,'plants',plants.map(p=>p.length/3),
  'triangles',full.length/3,low.length/3,far.length/3)
if (verts>65535 || full.length>93000 || low.length>31500 || far.length>7650)
  throw Error('Geometry budget exceeded')

// Bake diffuse occlusion under branches and stones from a disk of directions.
// Canopy shadows use the complete model at every level, so they stay stable
// while the visible ribbon count changes.
const visibility = new Float32Array(verts)
const size = 640
function light(dx,dz) {
  const depth = new Float32Array(size*size)
  const view = materials.map((_,i)=>{
    const [x,y,z] = positions.slice(i*3,i*3+3)
    return [(x+dx*(y-1.05)+.85)*size/1.7,(z+dz*(y-1.05)+.85)*size/1.7,y]
  })
  for (let k=0;k<full.length;k+=3) {
    if(materials[full[k]]<6) continue
    const l=view[full[k]], q=view[full[k+1]], r=view[full[k+2]]
    const det=(q[1]-r[1])*(l[0]-r[0])+(r[0]-q[0])*(l[1]-r[1])
    if(!det) continue
    const x0=floor(min(l[0],q[0],r[0])),x1=max(l[0],q[0],r[0])
    const y0=floor(min(l[1],q[1],r[1])),y1=max(l[1],q[1],r[1])
    for(let x=x0;x<=x1;x++) for(let y=y0;y<=y1;y++) {
      const a=((q[1]-r[1])*(x-r[0])+(r[0]-q[0])*(y-r[1]))/det
      const b=((r[1]-l[1])*(x-r[0])+(l[0]-r[0])*(y-r[1]))/det
      const c=1-a-b
      if(a<0||b<0||c<0) continue
      const h=a*l[2]+b*q[2]+c*r[2]
      const i=x+y*size
      depth[i]=max(h,depth[i])
    }
  }
  for(let i=0;i<verts;i++){
    const [x,y,z]=view[i]
    if(depth[round(x)+round(y)*size]<z+.005) visibility[i]++
  }
}
const samples=52
for(let i=0;i<samples;i++){
  const radius = .77*Math.sqrt((i+.5)/samples)
  light(radius*sin(i*2.4),radius*cos(i*2.4)-.18)
}

const bytes=Buffer.alloc(16+10*verts+2*(full.length+low.length+far.length))
let off=0
for(const n of [verts,full.length,low.length,far.length]) off=bytes.writeUInt32LE(n,off)
for(const value of positions) off=bytes.writeInt16LE(round(20000*value),off)
for(let i=0;i<verts;i++) {
  const kind = materials[i], sun=visibility[i]/samples
  const factor = kind<6 ? 1 : kind>=16 ? .76+.33*sun : kind===6 ? .57+.42*sun : .69+.36*sun
  for(const v of colours[i]) off=bytes.writeUInt8(clamp(round(v*factor),0,255),off)
  off=bytes.writeUInt8(kind,off)
}
for(const group of [full,low,far]) for(const i of group) off=bytes.writeUInt16LE(i,off)
writeFileSync('src/render/aquatics/cove.bin', Buffer.concat([bytes,optics()]))
