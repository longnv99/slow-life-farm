import { Color, DynamicDrawUsage, InstancedMesh, Matrix4, PlaneGeometry, ShaderMaterial } from 'three'
import { chimney } from '../world/cabin'
import { bank, bodies, generator, type Point } from '../world/layout'
import type { Surroundings } from '../world/surroundings'
import type { Graphics } from './graphics'

// Reserve the first slots for litter from nearby trees. The remaining
// world-wrapped seeds share the same draw and change species with the light.
const trees = bodies.filter(b => b.kind === 'pine')
const capacity = { low: 20, medium: 36, high: 52 }
export function ambient(air: Surroundings, level: Graphics['level']) {
  const size = level === "low" || level === "high" ? capacity[level] : capacity.medium
  const material = new ShaderMaterial({
    transparent:true, depthWrite:false,
    vertexShader:`
      varying vec2 q;
      varying vec3 tint;
      varying float opacity;
      void main(){
        q = uv*2.-1.;
        tint = instanceColor;
        opacity = instanceMatrix[2].z;
        vec4 eye = modelViewMatrix*instanceMatrix[3];
        eye.xy += mat2(instanceMatrix)*position.xy;
        gl_Position = projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec2 q;
      varying vec3 tint;
      varying float opacity;
      void main(){
        float alpha = 1.-smoothstep(.07,1.,dot(q,q));
        vec3 rgb = tint;
        if(opacity < 0.){
          float centre = q.y+.16*(1.-q.x*q.x);
          float edge = abs(centre)+q.x*q.x;
          alpha = 1.-smoothstep(.65,1.,edge);
          rgb *= .74+.4*step(0.,centre)+.21*(1.-smoothstep(0.,.15,abs(centre)));
        }
        gl_FragColor = vec4(rgb,abs(opacity)*alpha);
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new InstancedMesh(new PlaneGeometry(),material,size)
  mesh.name = 'litter and insects'
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.setColorAt(0,new Color())
  mesh.instanceColor!.setUsage(DynamicDrawUsage)
  const matrix = new Matrix4()
  const random = generator(9817)
  const seeds = Array.from({length:size},()=>({
    x:random()*14, z:random()*14, phase:random()*24, rate:.7+random()*.6,
  }))
  let cellX = Infinity, cellZ = Infinity
  const nearby: Point[] = []
  function emit(p: Point,x:number,y:number,z:number,w:number,h:number,angle:number,
    opacity:number,r:number,g:number,b:number) {
    const d = (x-p.x)**2+(z-p.z)**2
    const fade = Math.min(1,(49-d)/18,d*.68)
    if (fade <= 0 || Math.abs(opacity)*fade < .015 || air.shelter.height(x,z,.12)) return
    const c = Math.cos(angle), s = Math.sin(angle)
    // Pack 2D orientation and signed opacity into an otherwise unused basis.
    matrix.set(c*w,-s*h,0,x,s*w,c*h,0,y,0,0,opacity*fade,z,0,0,0,1)
    mesh.setMatrixAt(mesh.count,matrix)
    mesh.instanceColor!.setXYZ(mesh.count++,r,g,b)
  }
  function update(p: Point,steady: boolean, heat = 0) {
    mesh.visible = false
    mesh.count = 0
    if (steady && !heat) return
    const { day, cloud, mist, windX, windZ } = air.sky.value
    const dry = 1-air.rain
    const sun = day*(1-cloud)*(1-mist)*dry
    const t = air.time
    // Borrow soft quads from the existing pool. Zero heat releases all
    // slots immediately. The mirror already excludes transient effects.
    const range = Math.hypot(p.x-chimney.x,p.z-chimney.z)
    if (heat>0 && range<32) {
      const n = level==='low' ? 5 : 9
      const strength = heat*Math.min(1,(32-range)/7)
      const grey = .23+.51*day
      for (let i=0;i<n;i++) {
        const age = (t*.29+i/n)%1
        const drift = age*age*1.08
        const x = chimney.x+windX*drift+.21*age*Math.sin(t*2+i)
        const z = chimney.z+windZ*drift+.16*age*Math.cos(t+i)
        const w = .28+age*.96
        const opacity = strength*(1-age)**2*Math.min(1,age*17)*.47
        matrix.set(w,0,0,x,0,w*1.36,0,chimney.outlet+age*2.45,0,0,opacity,z,0,0,0,1)
        mesh.setMatrixAt(mesh.count,matrix)
        mesh.instanceColor!.setXYZ(mesh.count++,grey,grey*.97,grey*.91)
      }
    }
    if (steady) {
      mesh.visible = !!mesh.count
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor!.needsUpdate = true
      return
    }
    const cx = Math.floor(p.x/4), cz = Math.floor(p.z/4)
    if (cx!==cellX || cz!==cellZ) {
      nearby.length = 0
      cellX = cx
      cellZ = cz
      for (const tree of trees)
        if (Math.abs(tree.x-cx*4-2)<16 && Math.abs(tree.z-cz*4-2)<16) nearby.push(tree)
    }
    const litter = Math.min(size,mesh.count+size/4)
    for (let i=0; i<nearby.length && mesh.count<litter; i++) {
      const tree = nearby[i]!
      const seed = tree.x*3.43+tree.z*5.71
      const phase = t*(.082+.019*Math.sin(seed))+seed
      const age = phase-Math.floor(phase)
      if (age>.65) continue
      const sway = seed+t*2.17
      const x = tree.x+Math.sin(seed)*1.72+windX*age*4+.51*Math.sin(sway)
      const z = tree.z+Math.cos(seed)*1.56+windZ*age*4+.43*Math.cos(sway*.84)
      const y = 4.6-6.8*age+.11*Math.cos(sway*2)
      const fade = Math.min(1,age*12,(.65-age)*14)*(.22+.72*day)*(.4+.6*dry)
      emit(p,x,y,z,.129,.022+.037*Math.abs(Math.cos(sway)),sway*.79,-fade,.39,.175,.039)
    }
    for (let i=litter; i<size && dry>.01; i++) {
      const seed = seeds[i]!
      const dust = i%3!==0
      const a = seed.phase+t*seed.rate
      const u = seed.x+(dust ? air.sky.driftX*.26 : Math.sin(a*1.9)*.56)
      const v = seed.z+(dust ? air.sky.driftZ*.26 : Math.cos(a*1.38)*.52)
      const x = u+14*Math.round((p.x-u)/14), z = v+14*Math.round((p.z-v)/14)
      const pulse = .5+.5*Math.sin(a)
      if (dust) {
        emit(p,x,.58+seed.x*.14+.31*Math.sin(a*.69),z,.018,.018,0,sun*pulse*.48,.96,.81,.54)
      } else {
        const shore = bank(x,z)
        if (shore<0 || (shore>6 && !(x>8 && x<31 && z>-5 && z<6))) continue
        const y = .69+.31*Math.sin(a*2.1)+seed.z*.035
        if (day>.45) emit(p,x,y,z,.026,.016,a,day*dry*pulse*.76,.031,.022,.013)
        else if (shore<6) emit(p,x,y,z,.046,.046,0,(1-day)*dry*pulse**4*.82,.87,.91,.23)
      }
    }
    if (mesh.count) {
      mesh.visible = true
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor!.needsUpdate = true
    }
  }
  return { mesh, update }
}
