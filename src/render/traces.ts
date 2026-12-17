import {
  BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, Group, InstancedMesh, LineBasicMaterial,
  LineSegments, MeshBasicMaterial, Object3D, PlaneGeometry, ShaderMaterial, SphereGeometry,
} from 'three'
import { pond } from '../world/ground'
import { generator, type Point } from '../world/layout'
import { limits, type Surroundings } from '../world/surroundings'

// One quad batch for both soft boot impressions and rings clipped to the shallows.
// instanceColor stores lifetime opacity, foot side (zero for a ring), and ring phase.
function decals(size: number) {
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { pondCenter: { value: [pond.x,pond.z] }, pondRadius: { value: [pond.rx,pond.rz] } },
    vertexShader: `
      varying vec2 local, at;
      varying vec3 mark;
      void main() {
        vec4 world = modelMatrix * instanceMatrix * vec4(position,1.);
        at = world.xz;
        local = uv * 2. - 1.;
        mark = instanceColor;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: `
      varying vec2 local, at;
      varying vec3 mark;
      uniform vec2 pondCenter, pondRadius;
      void main() {
        if (mark.y == 0.) {
          float edge = 1.-smoothstep(.84,.94,length((at-pondCenter)/pondRadius));
          float r = length(local);
          float ring = 1.-smoothstep(.012,.066,abs(r-.89));
          float echo = 1.-smoothstep(.01,.048,abs(r-.61));
          gl_FragColor = vec4(.69,.94,.94,edge*mark.x*(ring+.49*echo*mark.z));
        } else {
          vec2 p = local * vec2(mark.y,1.);
          float toe = length((p-vec2(-.03,.34))/vec2(.83,.59));
          float heel = length((p-vec2(.08,-.56))/vec2(.66,.34));
          float tread = .86+.14*smoothstep(-.6,.2,sin(p.y*27.+abs(p.x)*3.));
          float sole = (1.-smoothstep(.73,1.06,min(toe,heel)))*tread;
          gl_FragColor = vec4(.082,.033,.013,sole*mark.x);
        }
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new InstancedMesh(new PlaneGeometry(), material, size)
  mesh.setColorAt(0,new Color())
  mesh.frustumCulled = false
  return mesh
}

export function traces(air: Surroundings) {
  const group = new Group(), b = air.budget, transform = new Object3D()
  const marks = decals(b.prints + b.rings)
  const drops = new InstancedMesh(new SphereGeometry(1,5,4),
    new MeshBasicMaterial({ color: '#d5f4f1', transparent: true, opacity: .72, depthWrite: false }),
    b.rings*b.drops)
  drops.frustumCulled = false
  const random = generator(682)
  const span = 12
  const seeds = Array.from({length:b.rain}, () => ({
    x: random()*span, z: random()*span, phase: random()*8, speed: 6 + random()*2,
  }))
  const lines = new BufferGeometry()
  const points = new BufferAttribute(new Float32Array(b.rain*6),3).setUsage(DynamicDrawUsage)
  lines.setAttribute('position',points)
  const rain = new LineSegments(lines, new LineBasicMaterial({
    transparent:true, depthWrite:false, color:'#e0f2ff',
  }))
  rain.frustumCulled = false
  group.add(marks, drops, rain)
  function shower(p: Point, steady: boolean) {
    rain.visible = air.rain > .015
    if (!rain.visible) return
    rain.material.opacity = air.rain * (steady ? .14 : .37)
    const sky = air.sky
    const lean = steady ? .32 : .76
    const dx = sky.driftX*lean, dz = sky.driftZ*lean
    let count = 0
    // A streak moves with the integrated breeze, not with the camera.
    // Clip the entire segment, including sloped roofs and the outer edge of the eaves.
    for (const seed of seeds) {
      const x = seed.x + dx + span*Math.round((p.x-seed.x-dx)/span)
      const z = seed.z + dz + span*Math.round((p.z-seed.z-dz)/span)
      const y = 8 - (seed.phase + air.time*seed.speed)%8
      const length = (steady ? .09 : .18) * seed.speed/7
      const sx = lean*sky.value.windX/seed.speed, sz = lean*sky.value.windZ/seed.speed
      const pad = length*Math.max(Math.abs(sx),Math.abs(sz)) + .0001
      const roof = air.shelter.height(x,z,pad)
      if (y <= roof) continue
      const fall = Math.min(length,y-roof)
      points.setXYZ(count++,x-sx*fall,y,z-sz*fall)
      points.setXYZ(count++,x,y-fall,z)
    }
    lines.setDrawRange(0,count)
    points.needsUpdate = true
  }
  function update(p: Point, steady: boolean) {
    shower(p,steady)
    marks.count = drops.count = 0
    for (const m of air.prints) {
      const t = m.age/limits.printLife
      if (t >= 1) continue
      transform.position.set(m.x,.006,m.z)
      transform.rotation.set(-Math.PI/2,m.yaw,0,'YXZ')
      transform.scale.set(.151,.292,1)
      transform.updateMatrix()
      marks.setMatrixAt(marks.count, transform.matrix)
      marks.instanceColor!.setXYZ(marks.count++, .51*(1-t*t),m.side,0)
    }
    for (const r of air.rings) {
      const t = r.age/limits.ringLife
      if (t >= 1) continue
      transform.position.set(r.x,pond.height+.006,r.z)
      transform.rotation.set(-Math.PI/2,0,0)
      transform.scale.setScalar(.155+1.29*t)
      transform.updateMatrix()
      marks.setMatrixAt(marks.count,transform.matrix)
      marks.instanceColor!.setXYZ(marks.count++,.78*(1-t)**2,0,t)
      for (let i=0; i<(steady ? 3 : b.drops); i++) {
        const h = r.age * (.92 + i%4*.24 - 4.905*r.age)
        if (h <= 0) continue
        const radius = r.age * (.55 + i%3*.16)
        transform.position.set(r.x+radius*Math.sin(i*2.4),pond.height+h,r.z+radius*Math.cos(i*2.4))
        transform.scale.set(.011,.011,.019)
        transform.updateMatrix()
        drops.setMatrixAt(drops.count++,transform.matrix)
      }
    }
    for (const mesh of group.children) {
      if (!(mesh instanceof InstancedMesh)) continue
      mesh.visible = mesh.count > 0
      if (mesh.visible) mesh.instanceMatrix.needsUpdate = true
    }
    if (marks.visible) marks.instanceColor!.needsUpdate = true
  }
  return { group, update }
}
