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

// Two wind-advected cloud decks. Rotate successive octaves to break up the
// lattice. Only the low-frequency mass casts shade on the sunward sample.
export function skyShader(level: string) {
  const quality = level === 'low' ? 0 : level === 'high' ? 2 : 1
  return noise + `#define SKY_DETAIL ${quality}
  uniform vec2 twilight;
  uniform vec2 celestial, bow;
  uniform vec4 streak;
  varying vec3 world;

  const mat2 turn = mat2(.8,.6,-.6,.8);
  float mass(vec2 p) {
    return .62*noise2(p) + .38*noise2(turn*p*2.13);
  }
  float starlight(vec3 d) {
    // Equal apparent radii within a small patch, including at the pole.
    vec2 grid = d.xz/(1.+max(0.,d.y))*147.;
    vec2 cell = floor(grid);
    vec2 offset = vec2(hash(cell+3.4), hash(cell-8.7))-.5;
    float band = 1.-smoothstep(.03,.46,abs(dot(d,vec3(.4,.68,.59))-.23));
    float mag = smoothstep(.946-.046*band,1.,hash(cell));
    float width = min(.28,length(fwidth(grid))*.53);
    float size = .027+.075*mag*mag;
    float radius = length(fract(grid)-.5-.44*offset);
    return (.28+.62*mag)*mag*(1.-smoothstep(size-width,size+width,radius))
         * min(1.,size/max(width,.001));
  }
  // A circle of constant angular radius in world space. The cone points
  // below the lake horizon, so its feet disappear behind the actual pines.
  vec3 spectrum(vec3 col, vec3 d, float veil) {
    vec3 axis = normalize(vec3(bow.y,-.195,-1.));
    float band = (.742-dot(axis,d)) * 24.;
    if (abs(band) > 1.35) return col;
    vec3 tint = mix(vec3(.66,.47,.98),vec3(.36,.75,1.),smoothstep(-.88,-.38,band));
    tint = mix(tint,vec3(.48,1.,.69),smoothstep(-.42,-.04,band));
    tint = mix(tint,vec3(1.,.94,.49),smoothstep(-.06,.35,band));
    tint = mix(tint,vec3(1.,.47,.34),smoothstep(.29,.82,band));
    float edge = 1.-smoothstep(.34,1.35,abs(band));
    float strength = bow.x*edge*smoothstep(.035,.2,d.y)*(.47-.11*veil);
    return mix(col,tint,strength) + (1.-col)*strength*.25;
  }

  // Perspective coordinates on a distant plane, independent of view rotation.
  // Attenuate the filament inside the existing cloud decks.
  vec3 shootingStar(vec3 col, vec3 d, float transmission) {
    vec2 delta = d.xy / max(.001,-d.z) - streak.xy;
    vec2 along = normalize(vec2(-1.,streak.z));
    float u = -dot(delta,along);
    float v = abs(dot(delta,vec2(-along.y,along.x)));
    float pixel = max(.0008,fwidth(v));
    float tail = 1.-smoothstep(.0,.32,u);
    float width = .0017*tail;
    float core = (1.-smoothstep(width*.4,width+pixel,v))*min(1.,width*1.45/pixel);
    float halo = .23*exp(-v*116.)*tail;
    float light = (core+halo)*tail*smoothstep(-.008,.001,u) + 1.24*exp(-length(delta)*144.);
    return col+vec3(1.,.94,.77)*light*streak.w*transmission;
  }

  void main() {
    vec3 d = normalize(world-cameraPosition);
    float h = max(0., d.y);
    float r = length(sun-d);
    float day = skyState.x, cover = skyState.y, mist = skyState.z;
    float warm = twilight.x, evening = twilight.y;
    float toward = max(0.,dot(d,sun));
    float scatter = warm*(1.-.77*cover);
    vec3 top = mix(vec3(.023,.042,.124), vec3(.15,.42,.716),day);
    top = mix(top,vec3(.21,.265,.495),warm*.8);
    top = mix(top, mix(vec3(.10,.15,.23),vec3(.57,.65,.71),day),cover*cover);
    vec3 blue = mix(vec3(.105,.166,.315),vec3(.37,.66,.85),day);
    vec3 violet = mix(vec3(.61,.55,.72),vec3(.54,.45,.66),evening);
    vec3 peach = mix(vec3(1.,.736,.62),vec3(1.,.59,.29),evening);
    vec3 belt = mix(violet,peach,toward*toward*(1.-smoothstep(.11,.48,h)));
    vec3 mid = mix(blue, belt, scatter);
    vec3 col = mix(horizon, mid, smoothstep(.01,.32,h));
    col = mix(col,top,smoothstep(.19,.82,h));
    col = mix(col,peach,scatter*.48*exp(-4.2*r));
    float light = celestial.x+celestial.y;
    vec3 glow = mix(vec3(.45,.66,1.),vec3(1.,.67,.34),day);
    // Broad forward scattering lies behind both cloud layers and all trees.
    col += (1.-col)*glow*light*(.36+.54*day)*exp(-r*3.4);

    vec2 plane = d.xz/(h+.16);
    vec2 cirrus = (turn*plane-drift*.009)*vec2(1.36,6.8);
    float veil = mass(cirrus);
    #if SKY_DETAIL == 2
      veil += .093*(noise2(turn*cirrus*4.8)-.5);
    #endif
    veil = smoothstep(.44-cover*.24,.82,veil)*smoothstep(.055,.34,h);
    vec3 high = mix(vec3(.19,.26,.37),vec3(.93,.94,1.),day);
    col = mix(col,mix(high,vec3(1.,.73,.68),scatter),veil*.36);

    vec2 p = (plane-drift*.005)*vec2(2.34,3.55);
    float body = mass(p);
    vec2 detail = turn*(turn*p)*4.57;
    float billow = .765*body+.235*noise2(detail);
    #if SKY_DETAIL > 0
      billow += .125*(noise2(turn*detail*2.17)-.5);
    #endif
    #if SKY_DETAIL == 2
      billow += .042*(noise2(detail*4.43)-.5);
    #endif
    float density = smoothstep(.523-cover*.28,.698-cover*.275,billow-.061*mist*(1.-skyState.w));
    float layer = density*smoothstep(.026,.189,h);
    vec2 face = (sun.xz-plane*sun.y)*vec2(.31,.46);
    float edge = clamp(.42+2.8*(body-mass(p+face)),0.,1.);
    float rim = (1.-density*.82)*toward*toward;
    vec3 shade = mix(vec3(.072,.114,.22),vec3(.70,.764,.836),day);
    shade = mix(shade,vec3(.556,.464,.554),scatter*.84);
    vec3 lit = mix(vec3(.296,.40,.576),vec3(1.,.975,.932),day);
    lit = mix(lit,mix(vec3(1.,.765,.71),vec3(1.,.726,.416),evening),scatter);
    vec3 cloud = mix(shade,lit,clamp(edge*.77+rim*.93-.14*density,0.,1.)*(1.-.64*cover));
    col = mix(col,cloud*(1.-.22*cover*cover),layer*.96);
    float transmission = (1.-layer*.93)*(1.-veil*.36);
    // In the morning, diffuse the solar halo through the wet cloud deck.
    float aureole = celestial.x*mist*exp(-r*5.);
    col = mix(col,vec3(1.,.825,.65),aureole*.84);
    transmission += (1.-transmission)*aureole*.78;
    col += (1.-col)*glow*light*transmission*(.46+.62*day)*exp(-r*13.);
    float aa = max(.0006,fwidth(r));
    float disc = 1.-smoothstep(.026-aa,.026+aa,r);
    if (day < .46) {
      col += starlight(d)*celestial.y*transmission*smoothstep(.055,.28,h)*(1.-disc);
      if (r < .04) {
        vec2 uv = vec2(dot(d-sun,vec3(-sun.z,0.,sun.x)),d.y-sun.y)*97.;
        float maria = smoothstep(.28,.68,mass(uv));
        vec3 moon = vec3(.91,.95,1.)*(.81+.17*maria+.035*uv.x);
        col = mix(col,moon,disc*celestial.y*transmission);
      }
    }
    col = mix(col,vec3(1.,.976,.842),disc*celestial.x*transmission);
    if (bow.x > 0.) col = spectrum(col,d,layer);
    // A cached reflection must never hold a stale streak between mirror updates.
    if (streak.w > 0. && cameraPosition.y > 0. && d.z < -.45) col = shootingStar(col,d,transmission);
    col = mix(col,horizon,.38*mist*(1.-smoothstep(.0,.56,h)));
    col += (hash(gl_FragCoord.xy)-.5)/255.;
    gl_FragColor = sRGBTransferEOTF(vec4(min(col,vec3(1.)),1.));
    #include <colorspace_fragment>
  }
`
}
