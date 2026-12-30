import { DoubleSide, Group, InstancedMesh, Matrix4, PlaneGeometry, ShaderMaterial, Vector2, Vector3 } from 'three'
import { land } from '../../world/layout'
import { noise } from '../sky'
import type { NatureFrame } from './frame'

// Overlapping, fixed directions. The ends recede into the lake instead of
// pivoting towards the eye when walking around the shore. All dimensions in m.
const banks = [
  // x, z from centre, yaw, width, height
  [-2,11.8,.19,24,1.18], [-11,2,-1.28,22,1.31], [6,-7,.58,23,1.26],
  [-2,-14,-.12,22,1.5], [12,3,1.24,23,1.32], [-8,-5,-.38,20,1.57],
  [5,8,-.6,23,1.21], [-13,-4,1.26,19,1.25], [4,-10,-1.23,19,1.11],
  [-9,9,.31,15,1.08], [10,-10,-.47,18,1.27], [-1,2,1.17,24,1.34],
] as const
const layers = { low: 6, medium: 9, high: banks.length }

export function mist() {
  const group = new Group()
  group.position.y = -land.level
  const flow = new Vector2()
  const uniforms = {
    drift: { value: flow }, opacity: { value: 0 },
    warmth: { value: 0 }, detail: { value: false },
  }
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, uniforms,
    vertexShader: `
      uniform vec2 drift;
      varying vec2 q, flowUV;
      void main(){
        vec4 p = modelMatrix*instanceMatrix*vec4(position,1.);
        vec2 axis = normalize(instanceMatrix[0].xz);
        vec2 wind = p.xz-.17*drift;
        flowUV = vec2(dot(wind,axis)*.26, dot(wind,vec2(-axis.y,axis.x))*.12+uv.y);
        q = uv;
        gl_Position = projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader: noise + `
      varying vec2 q, flowUV;
      uniform float opacity, warmth;
      uniform bool detail;
      void main(){
        float mass = noise2(flowUV);
        if(detail) mass += .28*(noise2(flowUV*2.37)-.5);
        float peak = .23+mass*.24;
        float veil = 1.-smoothstep(0.,.32+mass*.21,abs(q.y-peak));
        float edge = smoothstep(0.,.33,min(q.x,1.-q.x))*smoothstep(0.,.23,q.y);
        vec3 tint = mix(vec3(.41,.53,.68),vec3(1.,.826,.71),warmth);
        gl_FragColor = vec4(tint, opacity*edge*veil*(.35+.65*mass));
        #include <colorspace_fragment>
      }`,
  })
  material.forceSinglePass = true
  const mesh = new InstancedMesh(new PlaneGeometry(),material,banks.length)
  mesh.name = 'Dawn lake mist'
  const matrix = new Matrix4(), scale = new Vector3()
  banks.forEach(([x,z,yaw,w,h],i) => {
    matrix.makeRotationY(yaw).scale(scale.set(w,h,1)).setPosition(x,h*.5,land.lakeZ+z)
    mesh.setMatrixAt(i,matrix)
  })
  mesh.computeBoundingSphere()
  group.add(mesh)
  function update({ dt, level, reduced, sky, strength }: NatureFrame) {
    group.visible = strength>0
    if (!group.visible) return
    const { day, cloud, windX, windZ } = sky.value
    if (!reduced) {
      flow.x += windX*dt
      flow.y += windZ*dt
    }
    mesh.count = layers[level]
    uniforms.detail.value = level !== 'low'
    uniforms.opacity.value = strength*(level==='low' ? .46 : level==='medium' ? .36 : .29)
    uniforms.warmth.value = Math.min(1,day*1.32)*(1-cloud*.56)
  }
  return { group, update }
}
