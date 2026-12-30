import {
  Group, InstancedBufferAttribute, InstancedMesh, MathUtils, Matrix4, MeshPhongMaterial,
  PointLight, Vector3, Vector4, type BufferGeometry, type Texture,
} from 'three'
import { bodies } from '../world/layout'
import type { Fixtures } from '../world/fixtures'
import type { Level } from './adaptive'
import { foliageShader, type Foliage } from './foliage'
import { distantRustic, lanternModels } from './lanternModels'

type Model = ReturnType<typeof lanternModels>['vintage']

// An instance's channel is the porch switch, dock switch, trail switch or
// the automatic circuit. The hanging assembly and glass use the same pivot.
function finish(model:Model, wood:Texture, glass:boolean, low:boolean, motion:Foliage,
  levels:{value:Vector4}, reduced:{value:number}) {
  const material = new MeshPhongMaterial({
    vertexColors:true, map:glass ? null : wood, transparent:glass, depthWrite:!glass,
    specular:glass ? 0x6e8180 : 0x484037, shininess:glass ? 58 : 29,
  })
  // The defines also keep Three's program cache correct across Auto changes.
  if (glass && low) material.defines = { LOW_LANTERN_GLASS: 1 }
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms,motion,{ levels, reduced, hinge:{value:model.pivot}, lamp:{value:model.glow} })
    shader.vertexShader = foliageShader + `
      attribute float circuit;
      attribute vec3 detail;
      uniform vec4 levels;
      uniform vec3 hinge, lamp;
      uniform float reduced;
      varying vec2 surface;
      varying vec3 relative;
      varying float lit;
    ` + shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      surface = detail.xz;
      relative = position-lamp;
      lit = levels[int(circuit)];
      // Collapse complete fittings, keeping both vintage heads in one batch.
      // The dock (circuit 1) already has a load-bearing post in the deck.
      if ((detail.x==4. && lit<.005) || (circuit==1. && detail.z<0.)) transformed = lamp;
    `).replace('#include <project_vertex>',`
      vec2 swing = vec2(0.);
      // Skip all five oscillators on the posts, vintage lamps and fixed hooks.
      if (detail.y>.5 && reduced<.5) {
        vec2 site = instanceMatrix[3].xz;
        float t = breeze.x + dot(site,vec2(.34,.11));
        if (lit>=.005) {
          float flutter = .6*sin(7.5*t)+.4*sin(11.3*t);
          lit *= 1.+.042*flutter;
          if (detail.x==4.) transformed.xy += vec2(.009,.013)*flutter*detail.z;
        }
        float push = windWave(site,.33,site.x)+.16*sin(3.1*t);
        swing = breeze.yz*push*.106;
      }
      vec4 local = instanceMatrix*vec4(transformed,1.);
      if (detail.y>.5 && reduced<.5) {
        vec3 arm = mat3(instanceMatrix)*(transformed-hinge);
        local.xz -= swing*arm.y;
        local.y += dot(swing,arm.xz)-.5*arm.y*dot(swing,swing);
      }
      vec4 mvPosition = modelViewMatrix*local;
      gl_Position = projectionMatrix*mvPosition;
    `)
    shader.fragmentShader = `
      varying vec2 surface;
      varying vec3 relative;
      varying float lit;
      uniform float damp;
    ` + shader.fragmentShader.replace('#include <map_fragment>',`
      #ifdef USE_MAP
        // Perspective interpolation is not bit-exact even on a flat pane.
        float kind = floor(surface.x+.5);
        if (kind==1.) {
          vec3 grain = texture2D(map,vMapUv).rgb;
          diffuseColor.rgb *= clamp(.13+1.84*grain,.32,1.3);
        }
      #endif
    `).replace('#include <emissivemap_fragment>',`
      vec3 amber = vec3(1.,.435,.113);
      float radius2 = dot(relative,relative);
      #ifndef USE_MAP
        // Glass is a separate, front-facing draw. Exclude the entire opaque
        // shader path here and the glass path on solid hardware.
        float edge = 1.-abs(dot(normal,normalize(vViewPosition)));
        edge *= edge;
        float centre = exp(-44.*radius2);
        float gleam = pow(max(0.,dot(normal,normalize(vec3(-.49,.24,.84)))),18.);
        diffuseColor.a = min(.79,.105+.32*edge+.19*gleam+.12*surface.y+lit*(.17+.36*centre));
        diffuseColor.rgb *= .38;
        totalEmissiveRadiance = vec3(.68,.82,1.)*(edge*.36+gleam*.55)
          + amber*lit*(.31+1.9*centre+surface.y*.71);
      #else
        if (kind==1. || kind==6.) specularStrength *= .06+.21*damp;
        if (kind==4.) {
          totalEmissiveRadiance = lit*mix(vec3(4.,2.4,.69),vec3(2.1,.45,.04),surface.y);
        } else if (kind==3. || kind==2.) {
          totalEmissiveRadiance = amber*lit*(kind==3. ? 6. : 1.8);
        } else {
          float wood = float(kind==1.);
          totalEmissiveRadiance = amber*lit*(diffuseColor.rgb+.009)
            * mix(.047,.36,wood)/(.06+radius2);
          if (kind==0.) {
            float rim = 1.-max(0.,dot(normal,normalize(vViewPosition)));
            totalEmissiveRadiance += vec3(.087,.078,.065)*rim*rim*rim;
          }
        }
      #endif
    `).replace('#include <lights_fragment_begin>',`
      #ifdef LOW_LANTERN_GLASS
        // Keep the sky tint, rim reflection and local glow. No per-pixel
        // point lights or specular loop on overlapping transparent surfaces.
        #if NUM_HEMI_LIGHTS > 0
          reflectedLight.indirectDiffuse = BRDF_Lambert(diffuseColor.rgb)
            * getHemisphereLightIrradiance(hemisphereLights[0],normal);
        #endif
      #else
        #include <lights_fragment_begin>
    `).replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      // The shared fill is inside the lamp. Limit its inverse-square hotspot
      // on the fittings, preserving the wick and the green enamel at night.
      float mask = mix(1.,smoothstep(.016,.15,radius2),min(lit,1.));
      reflectedLight.directDiffuse *= mask;
      reflectedLight.directSpecular *= mask;
      #endif
    `)
  }
  return material
}

type Placement = { matrix:Matrix4; bulb:Vector3; channel:number }
function place(model:Model, channel:number, x:number, z:number, yaw=0, y=0, scale=1) {
  const matrix = new Matrix4().makeRotationY(yaw).scale(new Vector3(1,scale,1)).setPosition(x,y,z)
  return {matrix,channel,bulb:model.glow.clone().applyMatrix4(matrix)}
}

// Repack only on a range crossing. Dynamic matrices stay untouched while
// swinging and flickering, even in a gust or in the water reflection.
function instances(group:Group, sites:Placement[], geometry:BufferGeometry, material:MeshPhongMaterial,
  min:number, max:number) {
  const mesh = new InstancedMesh(geometry,material,sites.length)
  const circuits = new InstancedBufferAttribute(new Float32Array(sites.length),1)
  const previous = new Int16Array(sites.length).fill(-1)
  geometry.setAttribute('circuit',circuits)
  mesh.name = material.transparent ? 'lantern glass' : 'lantern hardware'
  group.add(mesh)
  return (eye:Vector3) => {
    let count = 0, changed = false
    for (let i=0;i<sites.length;i++) {
      const {matrix,channel,bulb} = sites[i]!
      const d2 = (eye.x-bulb.x)**2+(eye.z-bulb.z)**2
      if (d2<min*min || d2>=max*max) continue
      if (previous[count]!==i) {
        mesh.setMatrixAt(count,matrix)
        circuits.setX(count,channel)
        previous[count] = i
        changed = true
      }
      count++
    }
    mesh.visible = count>0
    if (!changed && count===mesh.count) return
    mesh.count = count
    circuits.needsUpdate = mesh.instanceMatrix.needsUpdate = true
    if (count) {
      mesh.computeBoundingSphere()
      mesh.boundingSphere!.radius += .1
    }
  }
}

export function lanterns(level:Level, wood:Texture, motion:Foliage, levels:{value:Vector4}) {
  const group = new Group()
  const {vintage,rustic} = lanternModels(level==='low')
  const anchor = (id:string) => bodies.find(b=>b.id===id)!
  const porch = anchor('porch-light'), dock = anchor('dock-light'), trail = anchor('trail-light')
  const sign = anchor('garden'), yard = anchor('yard-1'), pasture = anchor('pasture1')
  const posts = [
    place(vintage,0,porch.x,porch.z,0,.004),
    place(vintage,1,dock.x,dock.z,0,.019,(dock.h-.019)/porch.h),
  ]
  // Flank the garden sign, two fences and the ends of the lakeside benches.
  // Keep the oil bowls clear of the rails, seats and the central fishing lane.
  const garden = [
    place(rustic,2,trail.x,trail.z),
    place(rustic,3,sign.x+sign.w/2+.195,sign.z-.21,Math.PI/2),
    place(rustic,3,yard.x-.26,yard.z-1.8,Math.PI/2),
    place(rustic,3,pasture.x,pasture.z-.26),
    ...['north','east'].map(id => {
      const seat = anchor(id)
      return place(rustic,3,seat.x+seat.w/2+.19,seat.z-.19,Math.PI/2)
    }),
  ]
  const reduced = {value:0}
  const range = {low:10,medium:14,high:18}[level]
  const far = {low:34,medium:48,high:64}[level]
  const updateRange: Array<(eye: Vector3) => void> = []
  for (const [model,sites] of [[vintage,posts],[rustic,garden]] as const) {
    const metal = finish(model,wood,false,level==='low',motion,levels,reduced)
    const glass = finish(model,wood,true,level==='low',motion,levels,reduced)
    const reach = model===vintage ? far : range
    updateRange.push(instances(group,sites,model.solid,metal,0,reach),instances(group,sites,model.glass,glass,0,reach))
    if (model===rustic) updateRange.push(instances(group,sites,distantRustic(),metal,range,far))
  }

  // One unshadowed light for nearby surfaces. All other fixtures use their
  // emissive innards and baked spill. Fade to zero before changing sources.
  const fill = new PointLight('#ffb063',0,3.65,2)
  // Keep the light outside world. Three.compile(world, camera, scene)
  // otherwise counts it twice and warms a second set of shader programs.
  const sites = [...posts,...garden]
  const target = new Vector4()
  let last = -1
  function update(eye:Vector3, fixtures:Fixtures, steady:boolean, environmentTime:number) {
    // Creative freezes farm fixtures while the sky still advances. A paused
    // redraw repeats the same environment time and must keep the current fade.
    const fade = last<0 || environmentTime<last ? 1 : 1-Math.exp(-9*(environmentTime-last))
    last = environmentTime
    target.set(fixtures.brightness(porch.id),fixtures.brightness(dock.id),fixtures.brightness(trail.id),fixtures.automatic)
    levels.value.lerp(target,fade)
    reduced.value = Number(steady)
    for (const sync of updateRange) sync(eye)
    fill.intensity = 0
    for (const {bulb,channel} of sites) {
      const d2 = (bulb.x-eye.x)**2+(bulb.z-eye.z)**2
      if (d2>=16) continue
      fill.position.copy(bulb)
      const flicker = channel<2 || steady ? 1 : 1+.035*Math.sin(7.5*motion.breeze.value.x)
      fill.intensity = levels.value.getComponent(channel)*flicker*3.1*(1-MathUtils.smoothstep(d2,4,16))
      break
    }
  }
  return {group,fill,update}
}
