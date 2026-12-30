import { DynamicDrawUsage, Frustum, Group, InstancedMesh, MathUtils, Matrix4, PlaneGeometry, ShaderMaterial, Sphere } from 'three'
import { generator, lakeside, land } from '../../world/layout'
import type { NatureFrame } from './frame'

const density = { low: 12, medium: 16, high: 20 }
const range = { low: 13, medium: 16, high: 19 }
const interval = { low: 1/24, medium: 1/36, high: 0 }

// Keep each small colony in its own habitat, including when turning or
// walking around the lake. The two coves by the dock have denser sedges.
function colonies(seed: number) {
  const random = generator(seed)
  const sites = [
    lakeside(-.18,.76), lakeside(.17,.54),
    [-3.4,-7.32], [4.2,-6.8], [-4.32,-3.21], [9.3,6.5], [18.8,6.6],
    [-19,-4], [-25.1,19.3], [-36,26.2], [-29,32.8], [3.4,16.2],
    [3.45,-3.8], [7.78,.8], [-6.75,-11.5],
  ] as const
  const patches: Array<{x: number, z: number, phase: number, size: number}> = []
  function patch(x: number, z: number) {
    patches.push({ x, z, phase: random()*32, size: .6+.4*random() })
  }
  for (const [x,z] of sites) patch(x,z)
  for (let a=.41+random()*.17; a<5.96; a+=.21+random()*.36)
    patch(...lakeside(a,.18+random()*1.55))
  return patches
}

export function fireflies() {
  const group = new Group()
  const mesh = new InstancedMesh(new PlaneGeometry(), new ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `
      varying vec2 q;
      varying float glow;
      void main(){
        vec4 eye = modelViewMatrix*instanceMatrix[3];
        eye.xy += position.xy*instanceMatrix[0].x;
        q = uv*2.-1.;
        glow = instanceMatrix[2].z;
        gl_Position = projectionMatrix*eye;
      }`,
    fragmentShader: `
      varying vec2 q;
      varying float glow;
      void main(){
        float r2 = dot(q,q);
        float core = 1.-smoothstep(.004,.045,r2);
        float aura = max(0.,1.-r2);
        float alpha = .95*core + .48*aura*aura/(1.+10.*r2);
        vec3 tint = mix(vec3(.89,.94,.015),vec3(1.,.96,.31),core);
        gl_FragColor = vec4(tint, min(.98,alpha*glow));
        #include <colorspace_fragment>
      }`,
  }), 192)
  mesh.name = 'Fireflies'
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  group.add(mesh)
  group.visible = false
  const frustum = new Frustum(), transform = new Matrix4(), bounds = new Sphere()
  bounds.radius = 3.4
  let patches: ReturnType<typeof colonies> = []
  let seed: number | undefined
  let clock = 0, elapsed = 0, population = 0, far = 0

  function update({ camera, player, level, seed: key, reduced, sky, dt, strength }: NatureFrame) {
    if (!strength) {
      group.visible = false
      mesh.count = 0
      return
    }
    if (seed !== key) {
      patches = colonies(key)
      seed = key
    }
    if (!reduced) clock += dt
    elapsed += dt
    if (group.visible && elapsed < interval[level]) return
    // Ease through Adaptive profile changes instead of popping whole patches.
    const step = group.visible ? elapsed*8 : Infinity
    population += MathUtils.clamp(density[level]-population,-step,step)
    far += MathUtils.clamp(range[level]-far,-step,step)
    elapsed = 0
    mesh.count = 0
    frustum.setFromProjectionMatrix(transform.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    const { windX, windZ } = sky.value
    for (const patch of patches) {
      if ((patch.x-player.x)**2+(patch.z-player.z)**2 > (far+bounds.radius)**2) continue
      bounds.center.set(patch.x,land.level+.73,patch.z)
      if (!frustum.intersectsSphere(bounds)) continue
      const tide = .88+.12*Math.sin(clock*.19+patch.phase)
      const n = population*patch.size
      for (let i=0; i<n && mesh.count<mesh.instanceMatrix.count; i++) {
        const p = patch.phase+i*2.4
        const t = clock*(.62+.21*Math.sin(p*13))+p
        const drift = .27*Math.sin(t*.61)
        const spread = 1.03+.85*Math.sin(2.7*p)
        const x = patch.x+spread*Math.cos(p)+.43*Math.sin(t)+drift*windX
        const z = patch.z+spread*Math.sin(p)+.54*Math.sin(t*.78)+drift*windZ
        const d = Math.hypot(x-player.x,z-player.z)
        if (d>=far || d<.25) continue
        const y = .81+.39*Math.sin(4.3*p)+.2*Math.sin(1.13*t)+.085*Math.cos(2.1*t)
        const pulse = .5+.5*Math.sin(3.1*t+1.27*Math.cos(1.38*t))
        const glow = strength*tide*Math.min(1,n-i)*(.08+.92*pulse)*MathUtils.smoothstep(d,.25,1.5)*
          (1-MathUtils.smoothstep(d,far-5,far))
        if (glow<.015) continue
        const width = .155+.036*d+.03*Math.cos(3.9*p)
        transform.makeScale(width,width,glow).setPosition(x,y,z)
        mesh.setMatrixAt(mesh.count++,transform)
      }
    }
    group.visible = mesh.count>0
    if (group.visible) mesh.instanceMatrix.needsUpdate = true
  }
  return { group, update }
}
