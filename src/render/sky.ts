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
  const vec3 sun = normalize(vec3(.205,.203,-1.));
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
    vec3 col = mix(vec3(1.,.70,.46), vec3(.99,.83,.66), smoothstep(.04,.26,h));
    col = mix(col,vec3(.17,.49,.66),smoothstep(.13,.57,h));
    vec2 p = d.xz / (h+.08) * vec2(2.4,5.2);
    float cloud = noise2(p)*.5 + noise2(p*2.15)*.27 + noise2(p*4.6)*.14
                + noise2(p*9.6)*.07 + noise2(p*19.)*.04;
    vec3 tint = mix(vec3(1.,.89,.74),vec3(.82,.72,.72),smoothstep(.56,.81,cloud));
    col = mix(col,tint,.83*smoothstep(.46,.72,cloud)*smoothstep(.07,.28,h));
    col += vec3(1.,.66,.26)*(.38*exp(-r*4.)+.59*exp(-r*18.));
    col = mix(col, vec3(1.,1.,.99), 1.-smoothstep(.035,.038,r));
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
    float wave = n + m*.47;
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
    vec3 col = mix(ref*vec3(.87,.94,.96), vec3(.105,.32,.326), .15+.64*depth);
    col += wave*vec3(.08,.11,.12) + foam;
    float along = abs(ray.x - sun.x + wave*.16);
    float glint = exp(-along*27.) * exp(-abs(ray.y+sun.y)*5.);
    col += vec3(1.,.77,.42)*glint*(.25+1.6*smoothstep(.14,.26,wave));
    gl_FragColor = sRGBTransferEOTF(vec4(col,1.));
    #include <colorspace_fragment>
  }
`
