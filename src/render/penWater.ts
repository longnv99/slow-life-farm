import { CircleGeometry, Group, Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector4, type Texture, type Color } from 'three'
import { pond } from '../world/ground'
import { floor } from './feed'

type Basin = { x:number; z:number; w:number; d:number }

// The lake mirror is clipped and often idle here. Project the existing pine
// cutout and two rails along a reflected ray instead of another scene pass.
export function penWater(group:Group, pine:Texture, sky:Color, low:boolean, bin?:Basin) {
  const w = bin ? bin.w-.07 : pond.rx*2
  const d = bin ? bin.d-.07 : pond.rz*2
  const geometry = bin ? new PlaneGeometry(w,d) : new CircleGeometry(1,low ? 40 : 72).scale(w/2,d/2,1)
  const clock = {value:0}, ring = new Vector4(0,0,-10,0)
  const material = new ShaderMaterial({
    transparent:true, depthWrite:false,
    defines:{ LIGHT_PASS: Number(low), BASIN: Number(!!bin) },
    uniforms:{pine:{value:pine}, sky:{value:sky}, clock, ring:{value:ring}, halfSize:{value:new Vector2(w/2,d/2)}},
    vertexShader:`
      varying vec3 at;
      varying vec2 local;
      void main(){
        local=position.xy*vec2(1.,-1.);
        at=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
      }`,
    fragmentShader:`
      uniform sampler2D pine;
      uniform vec3 sky;
      uniform vec2 halfSize;
      uniform float clock;
      uniform vec4 ring;
      varying vec3 at;
      varying vec2 local;
      void main(){
        vec3 eye=normalize(cameraPosition-at);
        vec2 p=local;
        float t=clock;
        vec2 slope=vec2(sin(dot(p,vec2(9.,17.))+t),sin(dot(p,vec2(-7.,23.))-1.3*t));
        #if !LIGHT_PASS
          slope+=.56*sin(p.yx*43.+slope.yx*2.+t*.71);
          slope+=.26*cos(p*83.+slope.yx*3.-t);
        #endif
        float age=t-ring.z;
        vec2 delta=p-ring.xy;
        float r=length(delta);
        float wave=r-age*.39;
        float wake=ring.w*(1.-smoothstep(.1,1.65,age))*(1.-smoothstep(.0,.137,abs(wave)));
        slope+=delta/max(r,.001)*cos(wave*85.)*wake*4.;
        #if BASIN
          vec2 edge=halfSize-abs(p);
          float margin=min(edge.x,edge.y);
          float depth=.44;
          float shade=.36+.64*smoothstep(0.,.077,margin);
          slope*=.009;
        #else
          float rim=length(p/halfSize);
          float depth=1.-smoothstep(.48,1.,rim+.014*slope.x);
          float shade=.56+.44*(1.-smoothstep(.84,1.,rim));
          slope*=.016;
        #endif
        vec3 ray=reflect(-eye,normalize(vec3(slope.x,1.,slope.y)));
        float u=atan(ray.z,ray.x)*3.82;
        float v=ray.y*(1.06+.26*sin(floor(u)*23.));
        float tree=texture2D(pine,vec2(fract(u),clamp(v,0.,1.))).a;
        vec3 light=mix(sky*.58,sky*vec3(.085,.155,.1),tree*.86);
        float railY=ray.y*(3.8-sign(ray.x)*p.x)/max(.01,abs(ray.x));
        float railX=p.y+ray.z*(3.8-sign(ray.x)*p.x)/max(.01,abs(ray.x));
        float rails=min(abs(railY-.41),abs(railY-.78));
        float post=abs(fract(railX*.59)-.5);
        float fence=min(smoothstep(.045,.095,rails),max(smoothstep(.035,.065,post),smoothstep(.88,.97,railY)));
        light*=.22+.78*fence;
        float fresnel=pow(1.-clamp(ray.y,0.,1.),3.);
        vec3 body=mix(vec3(.25,.34,.235),vec3(.025,.084,.081),depth)*sky;
        #if BASIN
          body=vec3(.038,.125,.137)*sky;
          float opacity=.56+.36*fresnel;
          float gloss=.26;
        #else
          float opacity=.26+.71*depth;
          float gloss=.245;
        #endif
        vec3 color=mix(body,light,clamp(gloss+.57*fresnel+2.*slope.y+.15*wake*cos(wave*85.),.04,.94));
        gl_FragColor=vec4(color*shade,opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new Mesh(geometry,material)
  mesh.rotation.x = -Math.PI/2
  mesh.position.set(bin?.x ?? pond.x,pond.height,bin?.z ?? pond.z)
  group.add(mesh)
  return {
    update(time:number, reduced:boolean, height=pond.height) {
      mesh.visible = !bin || height>floor
      mesh.position.y=height
      if(reduced || !mesh.visible) ring.w=0
      else clock.value=time
    },
    touch(x:number,z:number) {
      if(!mesh.visible || (clock.value-ring.z<1.25 && ring.w)) return
      ring.set(x-mesh.position.x,z-mesh.position.z,clock.value,1)
    },
  }
}
