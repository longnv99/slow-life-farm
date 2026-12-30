import {
  BufferGeometry, DynamicDrawUsage, Float32BufferAttribute, InstancedMesh, MathUtils,
  Matrix4, PlaneGeometry, ShaderMaterial, Sphere, Vector2, Vector3,
} from 'three'
import type { Surroundings } from '../world/surroundings'
import { land, radius, type Point } from '../world/layout'
import type { Graphics } from './graphics'
import type { LakeWaves } from './waves'
import { noise } from './sky'

// The same radial strips and 1:1 bank slope as terrain.ts. Interpolate
// distance in metres to the actual waterline, not the edge of a square.
export function lakeSurface() {
  const geometry = new BufferGeometry()
  const segments = 384
  const positions = [0, 0, land.lakeZ], shore = [land.radius - land.level], indices = []
  for (let i = 0; i < segments; i++) {
    const a = i * 2 * Math.PI / segments
    for (const inset of [8, 0]) {
      const r = radius(a) - inset
      positions.push(Math.sin(a) * r, 0, land.lakeZ + Math.cos(a) * r)
      shore.push(inset - land.level)
    }
    const j = 1 + 2 * i, k = 1 + 2 * ((i + 1) % segments)
    indices.push(0, j, k, j, j + 1, k, k, j + 1, k + 1)
  }
  geometry.setIndex(indices)
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('shore', new Float32BufferAttribute(shore, 1))
  return geometry
}

const varyings = `
  varying vec2 lake;
  varying float bank;
  varying vec4 mirrorClip;
  varying vec3 swell;
`

export const waterVertex = varyings + `
  uniform mat4 worldToMirror;
  attribute vec2 shore;
  uniform vec2 subdivision;
  uniform vec4 trains[4];
  void main() {
    vec4 p = modelMatrix * vec4(position,1.);
    bank = shore.x;
    if (subdivision.y > 0.) {
      // Split a coarse cell without a jump in wave height or phase.
      vec2 cell = (p.xz-vec2(0.,${land.lakeZ}.))/subdivision.x;
      vec2 odd = sign(cell)*mod(floor(abs(cell)+.5),2.);
      p.xz += odd*subdivision.x*subdivision.y;
      bank = mix(shore.x,shore.y,subdivision.y);
    }
    lake = p.xz;
    // The planar reflection stays anchored at mean water level.
    mirrorClip = worldToMirror * p;
    swell = vec3(0.);
    if (trains[0].w > 0.) {
      vec2 local = lake - vec2(0.,${land.lakeZ}.);
      for (int i=0;i<4;i++) {
        vec4 w = trains[i];
        float phase = dot(local,w.xy)+w.z;
        swell += w.w*vec3(-w.xy*cos(phase),sin(phase));
      }
      swell *= smoothstep(.18,2.4,bank);
      p.y += swell.z;
    }
    gl_Position = projectionMatrix * viewMatrix * p;
  }
`

export function waterShader(level: Graphics['level']) {
  return '#define ' + level.toUpperCase() + '_WATER\n' + noise + varyings + `
  uniform sampler2D reflection;
  uniform vec2 wind, twilight, celestial;
  uniform vec4 ripple, wake, trail;
  uniform float time;

  // Two crossing trains of short wind waves, with an independent capillary
  // layer close to the viewer. Advect by integrated wind to avoid phase jumps.
  vec2 slopes(float footprint, float gust) {
    vec2 p = lake - drift*.51;
    vec2 q = mat2(.974,.225,-.225,.974)*(lake-drift*.22);
    float a = noise2(p*vec2(2.7,.94)+vec2(.14,-.08)*time)-.5;
    float b = noise2(q*vec2(1.6,6.2)+vec2(-.11,.29)*time)-.5;
    vec2 n = vec2(a-.6*b,b+.34*a);
    n += wind*dot(n,wind)*.46;
    #ifndef LOW_WATER
      float c = noise2((p+q*.37)*vec2(8.,13.)-vec2(.45,.62)*time)-.5;
      n += vec2(-.42,.56)*c*(1.-smoothstep(.018,.12,footprint));
    #endif
    return n * (.31 + .69*gust) * (1.-.75*smoothstep(.24,1.4,footprint));
  }

  vec3 mirror(vec2 uv, float width) {
    vec3 color = texture2D(reflection,uv).rgb;
    #ifndef LOW_WATER
      vec2 tap = vec2(.46,1.)*width/vec2(textureSize(reflection,0));
      color = .5*color + .25*(texture2D(reflection,uv+tap).rgb + texture2D(reflection,uv-tap).rgb);
      #ifdef HIGH_WATER
        tap = vec2(-tap.y,tap.x);
        color = .7*color + .15*(texture2D(reflection,uv+tap).rgb + texture2D(reflection,uv-tap).rgb);
      #endif
    #endif
    return sRGBTransferOETF(vec4(color,1.)).rgb;
  }

  // A refracted bottom sample. Pebbles are irregular, inset and shaded
  // in world space, so the shallows need no opaque-scene copy.
  float pebbles(vec2 p, float pixel) {
    vec2 id = floor(p);
    float seed = hash(id);
    vec2 q = fract(p)-.5 + .26*(vec2(seed,fract(seed*53.))-.5);
    q.y += (seed-.5)*q.x;
    q.x *= .97+.44*seed;
    float d = length(q) - (.12+.21*fract(seed*19.));
    float aa = clamp(pixel,.025,.22);
    float edge = 1.-smoothstep(-aa,aa,d);
    float pebble = .22*(fract(seed*7.)-.38) - .21*(q.y+.55*q.x);
    return mix(-.10*(1.-smoothstep(.0,.105,d)),pebble,edge);
  }

  void main() {
    vec3 sight = vec3(lake.x,swell.z,lake.y)-cameraPosition;
    vec3 ray = normalize(sight);
    float distanceM = length(sight);
    float footprint = length(fwidth(lake));
    float day = skyState.x, rain = skyState.w;
    float direct = (1.-skyState.y)*(1.-skyState.z);
    float gust = min(1.3,length(wind)+.34*rain);
    vec2 chop = slopes(footprint,gust);
    vec2 slope = chop + swell.xy*4.5;
    float foam = 0.;
    float nearDetail = 1.-smoothstep(.038,.19,footprint);
    float silt = noise2(lake*.57);
    // Two pairs of wet pilings. The third row is on land.
    vec2 post = vec2(abs(lake.x)-1.35,min(abs(lake.y+18.55),abs(lake.y+15.45)));
    float gap = min(bank,length(post)-.17);
    if (gap < 1.35) {
      float fringe = sin(26.*gap+time*2.4+4.*silt)*exp(-3.*max(0.,gap))*nearDetail;
      slope.y += .16*fringe;
      foam += .057*fringe-.068*(1.-smoothstep(.0,.13,gap));
    }
    if (wake.w > 0.) {
      vec2 local = lake - wake.xy;
      float r = length(local);
      float crest = length(lake-ripple.xy) - (1.51-.23*ripple.z)*ripple.z;
      float aa = min(.16,footprint*.28);
      float ring = (1.-smoothstep(.0,.057+aa,abs(crest)))
                 + .52*(1.-smoothstep(.0,.043+aa,abs(crest+.17)));
      ring *= ripple.w*(1.-smoothstep(.0,1.88,ripple.z))*(.7+.43*silt);
      float circles = sin(32.*r-time*5.)*exp(-r*4.)*wake.w;
      float disturbance = ring+circles*.47;
      if (trail.w > 0.) {
        vec2 p = vec2(dot(local,vec2(-trail.y,trail.x)),-dot(local,trail.xy));
        float track = abs(p.x)-.073-.285*p.y;
        float fade = smoothstep(-.08,.12,p.y)*(1.-smoothstep(.1,1.5,p.y))*trail.w;
        disturbance += fade*(1.-smoothstep(.0,.105+aa,abs(track)))*(.43+.24*sin(17.*p.y-time*8.));
        foam -= .11*trail.z*(1.-smoothstep(.05,1.,length(p*vec2(5.,2.))));
      }
      slope += vec2(.15,.38)*disturbance;
      foam += .255*disturbance;
    }

    vec3 normal = normalize(vec3(slope.x*.14,1.,slope.y*.12));
    float facing = clamp(dot(-ray,normal),0.,1.);
    float fresnel = .043+.957*pow(1.-facing,5.);
    vec2 uv = mirrorClip.xy/mirrorClip.w*.5+.5;
    float edge = smoothstep(0.,.045,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
    vec2 offset = slope*vec2(.028,.067)*edge*smoothstep(.0,.14,-ray.y);
    vec3 ref = mirror(uv+offset,.58+rain+.84*smoothstep(6.,35.,distanceM));
    float shelf = 1.-smoothstep(.08,5.,bank);
    vec3 deep = mix(vec3(.07,.137,.19),vec3(.112,.292,.30),day);
    vec3 pale = mix(vec3(.126,.184,.207),vec3(.284,.412,.351),day);
    vec3 water = mix(deep,pale,shelf*(.79+.3*silt));
    if (bank < 3.4 && nearDetail > 0.) {
      float depth = max(0.,bank)*.36;
      vec2 bed = lake+refract(ray,normal,.751).xz*min(.37,depth);
      float sand = noise2(bed*4.5);
      float grain = pebbles(bed*5.7,footprint*3.);
      #ifndef LOW_WATER
        grain += .73*pebbles(bed*13.7+vec2(sand,.34),footprint*6.);
      #endif
      vec3 earth = mix(vec3(.37,.31,.219),vec3(.49,.457,.32),sand)+grain;
      earth *= mix(vec3(.31,.40,.54),vec3(1.,1.,.93),day);
      earth += .072*direct*smoothstep(.22,.6,slope.y+sand-.45);
      float clear = nearDetail*(1.-smoothstep(.0,1.22,depth+.09*silt));
      water = mix(water,earth,clear*(.84-.34*rain));
    }
    float opacity = .74*fresnel+.19+.054*day-.09*rain;
    vec3 color = mix(water,ref*vec3(.94,.968,.965),opacity);
    color += (.027+.052*day)*(slope.y+.47*slope.x) + foam;
    // The windward face stays dark. Only a thin strip on the breaking
    // side of a high crest froths. Low reuses the capillary noise entirely.
    if (swell.z > .036) {
      float face = dot(swell.xy,wind);
      float grain = .5+.37*chop.x+.56*chop.y;
      #ifndef LOW_WATER
        if (footprint < .09) {
          float bubbles = noise2((lake-drift*1.07)*vec2(18.,23.));
          grain += (bubbles-.5)*(1.-smoothstep(.018,.09,footprint));
        }
      #endif
      float crest = smoothstep(.047,.106,swell.z+.012*chop.x);
      float lip = 1.-smoothstep(.024,.144,abs(face-.074+.056*chop.y));
      float foamMask = crest*lip*(.16+.84*smoothstep(.19,.83,grain));
      foamMask *= 1.-smoothstep(.08,.36,footprint);
      color = mix(color,vec3(.78,.89,.88)*(.34+.66*day),foamMask*.86);
    }
    vec3 reflected = reflect(ray,normal);
    float alignment = max(0.,dot(reflected,sun));
    float path = dot(reflected.xz,sun.xz);
    float spread = reflected.x*sun.z-reflected.z*sun.x;
    float ribbon = exp(-spread*spread*156.-abs(reflected.y-sun.y)*4.3)*max(path,0.);
    float glint = pow(alignment,175.)*.19 + pow(alignment,670.)*.29 + .23*ribbon;
    glint *= .77+.42*smoothstep(-.17,.21,slope.y);
    color += .044*nearDetail*smoothstep(.11,.45,slope.y-.37*slope.x)*(.4+.6*day);
    // Compress the brightest ripples against the available colour range.
    // Leave a blue path under the moon and a copper one below the setting sun.
    vec3 beam = mix(vec3(1.,.96,.76),vec3(1.,.593,.245),twilight.x);
    beam = beam*celestial.x + vec3(.395,.615,.928)*celestial.y;
    color += (1.-color)*beam*(glint+.084*ribbon);
    gl_FragColor = sRGBTransferEOTF(vec4(clamp(color,0.,1.),1.));
    #include <colorspace_fragment>
  }
`
}

// Every splash keeps its world-space centre after the streak has been recycled.
// No cell boundaries: two wave fronts can pass through each other.
export function lakeRain(air: Surroundings, waves?: LakeWaves) {
  const capacity = air.budget.rain
  const hits = Array.from({length:capacity},()=>({ x:0, z:0, start:0, size:0 }))
  const mesh = new InstancedMesh(new PlaneGeometry(),new ShaderMaterial({
    transparent:true, depthWrite:false,
    uniforms:{ breeze:{ value:waves?.direction ?? new Vector2() } },
    vertexShader:`
      varying vec2 q;
      varying vec3 wave;
      void main(){
        vec3 centre = instanceMatrix[3].xyz;
        float width = instanceMatrix[0].x;
        // Two unused diagonal entries carry fade and normalized lifetime.
        wave = vec3(instanceMatrix[1].y,instanceMatrix[2].z,dot(centre.xz,vec2(5.7,8.3)));
        q = position.xy*2.;
        vec2 offset = vec2(position.x,-position.y)*width;
        centre.xz += offset;
        centre.y += dot(offset,instanceMatrix[0].yz);
        gl_Position = projectionMatrix*modelViewMatrix*vec4(centre,1.);
      }`,
    fragmentShader:`
      varying vec2 q;
      varying vec3 wave;
      uniform vec2 breeze;
      void main(){
        // Stretch older fronts downwind and break their lee edge into
        // short arcs. Keep the initial tap centred on the drop.
        float t = wave.y;
        vec2 axis = vec2(breeze.x,-breeze.y);
        float along = dot(axis,q);
        float rough = dot(axis,axis)*smoothstep(.01,.57,t);
        float fold = sin(dot(q,vec2(5.,-3.))+wave.z+4.*t);
        vec2 shape = q - axis*(.16*along+.046)*t;
        float r = length(shape)+rough*(.081*fold+.064*along*q.y);
        float pixel = max(.001,fwidth(r));
        float crest = r-.76;
        float w = .046+.53*pixel;
        float rim = 1.-smoothstep(.0,w,abs(crest));
        float trough = 1.-smoothstep(.0,w*1.3,abs(crest+.085));
        float echo = (1.-smoothstep(.0,w,abs(r-.47)))*smoothstep(.07,.31,t);
        float tap = (1.-smoothstep(.0,.41,r))*(1.-smoothstep(.0,.14,t));
        // Vary reflected light around the circle, avoiding an opaque outline.
        float arc = .74+.26*sin(dot(q,vec2(3.,5.))+wave.z+3.*t);
        arc *= 1.-rough*smoothstep(-.43,.52,fold+along)*.95;
        float slope = rim-.60*trough+.46*echo+tap;
        float fade = wave.x*arc*min(1.,.17/pixel)*(1.-smoothstep(.81,1.,r));
        vec3 tint = slope>0. ? vec3(.67,.84,.90) : vec3(.008,.035,.051);
        gl_FragColor = vec4(tint,abs(slope)*fade);
        #include <colorspace_fragment>
      }`,
  }),capacity)
  mesh.name = 'Lake rain rings'
  mesh.count = 0
  mesh.visible = false
  mesh.position.y = .003-land.level
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.boundingSphere = new Sphere(new Vector3(),12)
  const matrix = new Matrix4(), gradient = new Vector2()
  let next = 0, active = 0, previous = 0
  function impact(x:number,z:number,age:number,size:number) {
    const hit = hits[next]!
    hit.x=x
    hit.z=z
    hit.start=air.time-age
    hit.size=size
    next=(next+1)%capacity
    active=Math.min(capacity,active+1)
  }
  function update(p:Point,steady:boolean) {
    mesh.visible=false
    mesh.count=0
    if (steady || air.time<previous || !air.rain) active=next=0
    previous=air.time
    if (!active) return
    const gain = (.16+.28*air.sky.value.day)*MathUtils.smoothstep(air.rain,0,.34)
    mesh.boundingSphere!.center.set(p.x,0,p.z)
    for (let i=0; i<active; i++) {
      const hit=hits[(next+capacity-1-i)%capacity]!
      const age=air.time-hit.start
      if (age>1.1) { active=i; break }
      const t=age/((.73+.37*hit.size)*(1-.28*(waves?.strength ?? 0)))
      if (t<0 || t>=1) continue
      const d=(hit.x-p.x)**2+(hit.z-p.z)**2
      if (d>=121) continue
      const radius=.009+(.20+.17*hit.size)*t*(1.44-.44*t)
      const fade=gain*(.56+.44*hit.size)*(1-MathUtils.smoothstep(t,.015,1))*
        (1-MathUtils.smoothstep(d,49,121))
      if (fade<.003) continue
      const y=waves?.height(hit.x,hit.z,gradient) ?? 0
      matrix.makeScale(radius*2/.76,fade,t).setPosition(hit.x,y,hit.z)
      matrix.elements[1]=gradient.x
      matrix.elements[2]=gradient.y
      mesh.setMatrixAt(mesh.count++,matrix)
    }
    mesh.visible=mesh.count>0
    if (mesh.visible) mesh.instanceMatrix.needsUpdate=true
  }
  return { mesh, impact, update }
}
