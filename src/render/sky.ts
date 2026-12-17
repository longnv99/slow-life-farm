// Noise shared by the sky and the lake. Color ramps are authored in sRGB.
const noise = `
  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float noise2(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
               mix(hash(i+vec2(0,1)), hash(i+1.), f.x), f.y);
  }
  uniform vec3 sun, horizon;
  uniform vec4 skyState;
  uniform vec2 drift;
`

export const vertexShader = `
  varying vec3 world;
  varying vec4 clip;
  void main() {
    world = (modelMatrix * vec4(position,1.)).xyz;
    clip = projectionMatrix * viewMatrix * vec4(world,1.);
    gl_Position = clip;
  }
`

export const skyShader = noise + `
  varying vec3 world;
  void main() {
    vec3 d = normalize(world-cameraPosition);
    float h = max(0., d.y);
    float r = length(sun-d);
    float day = skyState.x, cover = skyState.y, mist = skyState.z;
    float warm = 4.*day*(1.-day);
    vec3 top = mix(vec3(.055,.09,.20), vec3(.23,.56,.77),day);
    top = mix(top,vec3(.47,.43,.60),warm*.53);
    top = mix(top, mix(vec3(.13,.18,.26),vec3(.57,.65,.71),day),cover*cover);
    vec3 col = mix(horizon,top,smoothstep(.02,.68,h));
    vec2 p = d.xz / (h+.09) * vec2(2.4,5.2) - drift*vec2(.012,.024);
    float cloud = noise2(p)*.5 + noise2(p*2.15)*.27 + noise2(p*4.6)*.14
                + noise2(p*9.6)*.07 + noise2(p*19.)*.04;
    float layer = smoothstep(.56-cover*.34,.78-cover*.29,cloud)*smoothstep(.03,.24,h);
    vec3 tint = mix(vec3(.15,.20,.30),vec3(1.,.95,.89),day);
    tint = mix(tint,vec3(.99,.63,.50),warm*.56);
    tint *= 1.-(.12+cover*.25)*smoothstep(.38,.82,cloud);
    col = mix(col,tint,layer*.91);
    float beam = (1.-smoothstep(.32,1.,cover))*(1.-mist)*(1.-layer*.84);
    vec3 glow = mix(vec3(.49,.66,1.),vec3(1.,.71,.38),day);
    col += glow * beam * (.12+.65*day)*(.6*exp(-r*4.)+.85*exp(-r*17.));
    col = mix(col, mix(vec3(.9,.95,1.),vec3(1.,.99,.91),day),
              beam*(1.-smoothstep(.028,.033,r)));
    // Stable direction-space pinpoints, softened near the horizon and behind clouds.
    vec2 stars = d.xz/(.55+h)*235.;
    float star = smoothstep(.987,1.,hash(floor(stars))) *
                 (1.-smoothstep(.04,.28,length(fract(stars)-.5)));
    col += star*(1.-day)*beam*smoothstep(.08,.46,h)*.7;
    col = mix(col,horizon,.76*mist*(1.-smoothstep(.1,.82,h)));
    col += (hash(gl_FragCoord.xy)-.5)/255.;
    gl_FragColor = sRGBTransferEOTF(vec4(min(col,vec3(1.)),1.));
    #include <colorspace_fragment>
  }
`

export const waterShader = noise + `
  uniform sampler2D reflection;
  uniform vec4 ripple, wake;
  uniform float time;
  varying vec4 clip;
  varying vec3 world;
  void main() {
    vec3 ray = normalize(world-cameraPosition);
    vec2 uv = clip.xy/clip.w * vec2(.5,-.5) + .5;
    vec2 p = world.xz * vec2(1.4,7.);
    float n = noise2(p + vec2(time*.3,time*.67)) - .5;
    float m = noise2(p*2.54 - vec2(time*.42,time*.9)) - .5;
    float wave = (n + m*.47)*(.88+.28*skyState.w);
    vec2 offset = vec2(m*.012, wave*.062) * smoothstep(0.,.18,-ray.y);
    float foam = 0.;
    if (wake.w > 0.) {
      vec2 local = world.xz - wake.xy;
      float r = length(local);
      float crest = length(world.xz-ripple.xy) - ripple.z*1.55;
      float ring = sin(crest*24.) * exp(-abs(crest)*4.) * ripple.w * max(0.,1.-ripple.z*.52);
      float circles = sin(r*36.-time*7.) * exp(-r*3.) * wake.w;
      offset += vec2(.009,.032)*(ring+circles);
      foam = .46*max(0.,ring+circles*.52);
      if (wake.w > 1.2) {
        local.x += .16*sin(local.y*9.+time*6.) - wake.z*.22;
        foam -= .28*(1.-smoothstep(.12,1.,length(local*vec2(6.,2.))));
      }
    }
    vec3 ref = sRGBTransferOETF(texture2D(reflection, clamp(uv+offset,.002,.998))).rgb;
    float depth = smoothstep(.0,.68,-ray.y);
    float day = skyState.x, rain = skyState.w;
    float light = (1.-skyState.y)*(1.-skyState.z);
    vec3 deep = mix(vec3(.05,.115,.18),vec3(.105,.32,.326),day);
    vec3 col = mix(ref*vec3(.87,.94,.96), deep, .15+.64*depth);
    col += wave*vec3(.08,.11,.12) * (.58+.42*day) + foam;
    float along = abs(ray.x - sun.x + wave*.16);
    float glint = exp(-along*27.) * exp(-abs(ray.y+sun.y)*5.);
    col += mix(vec3(.32,.54,.88),vec3(1.,.77,.42),day)*light*glint*(.25+1.6*smoothstep(.14,.26,wave));
    if (rain > .001) {
      vec2 cell = world.xz*1.9;
      float seed = hash(floor(cell));
      float age = fract(seed*17.+time*1.35);
      float radius = length(fract(cell)-.32-.36*vec2(seed,fract(seed*53.)));
      float ring = 1.-smoothstep(.008,.042,abs(radius-age*.31));
      col += .15*rain*ring*(1.-age)*(1.-smoothstep(5.,20.,length(world-cameraPosition)));
    }
    gl_FragColor = sRGBTransferEOTF(vec4(col,1.));
    #include <colorspace_fragment>
  }
`
