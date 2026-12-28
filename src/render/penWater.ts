import { CircleGeometry, Group, Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector4, type Texture, type Color } from 'three'
import { land } from '../world/layout'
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
    uniforms:{
      ground:{value:land.level}, pine:{value:pine}, sky:{value:sky}, clock,
      ring:{value:ring}, halfSize:{value:new Vector2(w/2,d/2)},
    },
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
      uniform float clock, ground;
      uniform vec4 ring;
      varying vec3 at;
      varying vec2 local;
      // Break up the skyline with unequally spaced, overlapping silhouettes.
      float canopy(float bearing,float count,float offset,float elevation){
        // A broken treeline leaves open sky between groups, especially overhead.
        float azimuth=bearing*6.2831853;
        float opening=.5+.5*cos(azimuth*5.+.7*sin(azimuth*9.));
        float u=mod(bearing*count+offset+.29*sin(azimuth*6.),count);
        float seed=fract(sin(floor(u)*73.7+1.3)*834.3);
        float branch=(fract(u)-.5)*(.88+.52*seed)+.5+.22*(seed-.5);
        float height=.54+.35*seed-.24*opening;
        vec2 uv=vec2(branch,elevation/height);
        vec4 crown=texture2D(pine,clamp(uv,0.,1.));
        return crown.a*(1.28-.53*crown.g)*(1.-.55*opening);
      }
      float rail(vec3 ray,vec2 p){
        vec2 hit=(vec2(3.8,4.1)-sign(ray.xz)*p)/max(vec2(.001),abs(ray.xz));
        float distanceToRail=min(hit.x,hit.y);
        vec2 point=p+distanceToRail*ray.xz;
        float along=hit.x<hit.y ? point.y : point.x;
        float height=at.y-ground+ray.y*distanceToRail;
        float planks=min(abs(height-.34),abs(height-.74));
        float post=abs(fract(along/2.15+.5)-.5)*2.15;
        return (1.-smoothstep(.90,1.02,height))*(1.-smoothstep(.042,.12,min(post,planks)));
      }
      void main(){
        vec3 eye=normalize(cameraPosition-at);
        vec2 p=local;
        float t=clock;
        float swell=sin(dot(p,vec2(3.7,6.1))+.64*t);
        vec2 slope=sin(vec2(dot(p,vec2(12.,17.))+t,dot(p,vec2(-7.,23.))-1.3*t)+swell);
        slope+=.51*cos(p.yx*vec2(39.,56.)+slope.yx*2.2-.91*t);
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
          float shade=.36+.64*smoothstep(0.,.077,margin);
          slope*=.009;
        #else
          float rim=length(p/halfSize);
          float depth=1.-smoothstep(.57,.99,rim+.013*slope.x);
          float shade=.56+.44*(1.-smoothstep(.84,1.,rim));
          slope*=.016;
        #endif
        vec3 ray=reflect(-eye,normalize(vec3(slope.x,1.,slope.y)));
        // Finite tree distance gives the near and far ends different parallax.
        vec2 grove=p+ray.xz*10.;
        float bearing=atan(grove.y,grove.x)/6.2831853+.5;
        float trees=canopy(bearing,21.,.30,ray.y);
        #if !LIGHT_PASS
          trees=max(trees,.56*canopy(bearing,31.,.72,ray.y*1.18));
        #endif
        float haze=.5+.5*sin(dot(ray,vec3(17.,31.,9.))+1.6*swell);
        vec3 light=sky*(.48+.13*haze-.18*ray.y);
        light=mix(light,sky*vec3(.055,.105,.072),min(1.,trees)*.91);
        light=mix(light,sky*vec3(.098,.066,.048),.82*rail(ray,p));
        float fresnel=pow(1.-clamp(ray.y,0.,1.),3.);
        #if BASIN
          vec3 body=vec3(.038,.125,.137)*sky;
          float opacity=.55+.32*fresnel;
          float gloss=.235;
        #else
          vec3 body=mix(vec3(.25,.34,.235),vec3(.018,.074,.075),depth)*sky;
          float opacity=.26+.71*depth;
          float gloss=.15+.14*smoothstep(.36,.87,rim);
        #endif
        vec3 color=mix(body,light,clamp(gloss+.39*fresnel+2.15*slope.y+.15*wake*cos(wave*85.),.04,.94));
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
