// Noise shared by the sky and the lake. Color ramps are authored in sRGB.
export const noise = `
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
