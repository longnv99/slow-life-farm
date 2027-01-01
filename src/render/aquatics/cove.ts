import {
  BufferAttribute, BufferGeometry, DataTexture, DoubleSide, Float32BufferAttribute,
  LinearFilter, LinearMipmapLinearFilter, Mesh, RepeatWrapping, ShaderMaterial, Vector2, Vector3,
} from 'three'

// One shared vertex pool, with three sets of indices. The quantized colours
// already contain the soft occlusion of branches, basalt and ribbon plants.
// No extra shadow pass, scene lights, render targets or refraction pass.
export function cove(buffer: ArrayBuffer) {
  const header = new Uint32Array(buffer,0,4)
  const n=header[0]!, full=header[1]!, medium=header[2]!, far=header[3]!
  const geometry = new BufferGeometry()
  geometry.setAttribute('position',new BufferAttribute(new Int16Array(buffer,16,n*3),3))
  geometry.setAttribute('paint',new BufferAttribute(new Uint8Array(buffer,16+6*n,4*n),4))
  const indices = full+medium+far
  geometry.setIndex(new BufferAttribute(new Uint16Array(buffer,16+10*n,indices),1))
  // Four linear signals in the same download as the mesh. Little-endian
  // vertex/index views and the texture all share the original ArrayBuffer.
  const tile = new DataTexture(new Uint8Array(buffer,16+10*n+2*indices,128*128*4),128,128)
  tile.wrapS=tile.wrapT=RepeatWrapping
  tile.magFilter=LinearFilter
  tile.minFilter=LinearMipmapLinearFilter
  tile.generateMipmaps=true
  tile.needsUpdate=true
  const uniforms = {
    clock:{value:0}, day:{value:1}, room:{value:1},
    focus:{value:new Vector3()}, halo:{value:new Vector2()},
    optics:{value:tile}, detail:{value:0}, layoutId:{value:0},
    gesture:{value:new Vector2(6,2)},
  }
  const cabinet = new Mesh(geometry,new ShaderMaterial({
    side:DoubleSide, uniforms,
    vertexShader:`
      uniform float clock;
      uniform float detail;
      uniform float day;
      uniform float room;
      attribute vec4 paint;
      uniform float layoutId;
      varying vec3 point;
      varying vec3 hue;
      flat varying float kind;
      void main(){
        vec3 p=position*.00005;
        vec3 rgb=paint.rgb/255.;
        hue=rgb*rgb;
        kind=paint.w;
        // Keep the cabinet, waterline and open swim lanes fixed. Carve
        // contrasting banks out of the shared, baked underwater garden.
        if(layoutId>0. && kind>=6.) {
          if(layoutId==1.) {
            // Keep the gravel and basalt round. Each root is entirely on
            // one bank, so removing the right cluster leaves no torn seams.
            if(kind==7. && p.x>0.) p=vec3(0.,.81,0.);
            // Seat the small plant from the missing branch on the basalt.
            if(kind==8.) {
              float crown=1.-smoothstep(.035,.105,length(p.xz-vec2(.317,.011)));
              p.y+=.48*max(0.,p.y-.875)*crown;
            }
            if(kind>=16.) {
              // Preserve shoots around the stones and let the back bank
              // taper toward the open channel without squashing its tips.
              float shore=smoothstep(-.04,.15,p.x);
              float tall=smoothstep(.90,1.21,p.y);
              p.y-=max(0.,p.y-.88)*shore*(.25+.33*tall);
              hue*=vec3(1.28,1.15,.74);
            } else hue*=kind==8. ? vec3(1.39,1.17,.88) : vec3(1.1,1.,.81);
          } else if(layoutId==2.) {
            // Iwagumi. Sink driftwood, flatten blades into moss and
            // extend the tallest basalt crowns at the rear of the tank.
            if(kind==7.) p=vec3(0.,.81,0.);
            if(kind>=16.) p.y-=max(0.,p.y-.87)*.77;
            if(kind==8.) p.y+=max(0.,p.y-.91)*smoothstep(.0,.09,-p.z)*.66;
            hue*=kind==6. ? vec3(.56,.69,.76) : vec3(.86,1.14,1.17);
          } else {
            // Sunset reeds, with an opening in the middle for schooling.
            p.x=-p.x;
            if(kind==7.) p=vec3(0.,.81,0.);
            if(kind>=16.) {
              p.x*=1.-.31*smoothstep(.0,.17,-p.z);
              hue=mix(hue,vec3(2.25,.64,.39)*hue.g,smoothstep(.9,1.18,p.y));
            }
            if(kind==6.) hue*=vec3(.36,.29,.23);
          }
        }
        if(kind==0.) {
          hue*=mix(vec3(.43,.34,.29),vec3(1.,.94,.89),room);
        } else if(kind>=16.) {
          // A shared current crosses the tank. Each blade bends according to
          // its distance along the stem, including plants rooted on rocks.
          float lift=(kind-16.)/239.;
          float phase=clock*1.15+p.x*8.+p.z*9.;
          float flow=sin(phase)+.38*sin(phase*1.61-p.y*9.);
          float bend=lift*lift*(.004+.026*max(0.,p.y-.86));
          p.x+=bend*flow;
          p.y-=bend*.14*abs(flow);
          if(detail==0.) p.z+=bend*.49*cos(phase*.92+p.y*3.);
          hue*=.89+lift*(.27+.076*flow);
          kind=16.;
        } else if(kind==4.) {
          hue*=p.y>1.30?mix(vec3(.35,.61,.91),vec3(1.18,1.18,1.),day):vec3(.7,.9,1.);
        }
        point=p;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader:`
      uniform sampler2D optics;
      uniform float clock;
      uniform float day;
      uniform float detail;
      varying vec3 point;
      varying vec3 hue;
      flat varying float kind;

      vec3 water(vec3 p) {
        float h=clamp((p.y-.84)*2.53,0.,1.);
        float edge=1.-smoothstep(.24,.61,abs(p.x));
        // Soft shafts diverge from the overhead bar. Only the back pane
        // samples them; no depth texture, volumetric pass or ray marching.
        vec2 uv=vec2(p.x*(1.02+.47*h)+.092*h,h*.12);
        vec4 rays=texture2D(optics,uv+clock*vec2(.009,.006));
        float streak=rays.a*.67+rays.g*.33;
        float pool= (.5+.5*edge)*(.12+.88*h*h);
        float shine=(.23+streak*streak*2.86)*pool;
        vec3 deep=mix(vec3(.002,.009,.028),vec3(.003,.025,.034),day);
        vec3 top=mix(vec3(.012,.092,.26),vec3(.032,.225,.245),day);
        vec3 col=deep+top*shine;
        col+=vec3(.02,.067,.079)*smoothstep(.915,1.,h)*rays.b;
        return col;
      }

      vec3 riverbed(vec3 p) {
        vec3 c=hue;
        float depth=clamp(.5-2.22*p.z,0.,1.);
        float direct=1.-smoothstep(.95,1.26,p.y);
        if(detail<2.) {
          vec2 plane=vec2(p.x+.27*p.y,p.z+.53*p.y);
          if(kind==6.) {
            // Millimetre-scale sand. The same grain continues down the cut edge.
            vec4 gravel=texture2D(optics,vec2(p.x,p.z-p.y)*4.5);
            c*=.58+.53*gravel.r+.32*gravel.g;
            c*=mix(.39,1.,smoothstep(.831,.86,p.y));
            c*=1.-.57*smoothstep(.77,1.,gravel.r);
          } else if(kind==7. || kind==8.) {
            vec2 q=vec2(p.x+.64*p.z,p.y-.32*p.z);
            vec4 rock=texture2D(optics,q*3.5);
            if(kind==7.) {
              float line=texture2D(optics,vec2(q.x*2.,q.y*14.+rock.a*.38)).g;
              c*=.17+line*.98+rock.g*.39+rock.r*.14;
            } else {
              c*=.40+rock.r*.22+rock.g*.87;
              c+=vec3(.055,.066,.046)*smoothstep(.68,.86,rock.a);
            }
          }
          if(kind<16.) {
            vec2 drift=vec2(.016,-.024)*clock;
            vec4 ripple=texture2D(optics,plane*1.92+drift);
            float caustic=ripple.b;
            if(detail==0.) {
              // Refract a second pattern across the first on the near LOD.
              float crossWave=texture2D(optics,plane.yx*2.24-drift*.74+ripple.ag*.09).b;
              caustic=caustic*.52+crossWave*.64+caustic*crossWave*.53;
            }
            c*=1.+(caustic-.23)*(.25+.39*direct);
          }
        }
        float light=1.-.25*depth-.28*smoothstep(.42,.61,abs(p.x));
        c*=mix(vec3(.26,.55,.86),vec3(1.01,1.,.94),day)*light;
        c=mix(c,vec3(.009,.096,.112),depth*depth*.23);
        return c;
      }

      void main(){
        vec3 c=hue;
        if(kind==0. && detail<2.) {
          vec2 oak=vec2(point.x+point.z,point.y);
          vec4 grain=texture2D(optics,oak*vec2(9.,.72));
          c*=.78+.28*grain.g+.11*grain.a+.05*grain.r;
        } else if(kind==3.) c=water(point);
        else if(kind>5.) c=riverbed(point);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }
    `,
  }))
  cabinet.name='Cove • oak, riverbed and LED'
  cabinet.frustumCulled=false

  // Glass, surface gleam, contact shade, selected UID and bubbles share a
  // single depth-tested translucent pass. The Low draw ends before bubbles.
  const pos:number[]=[], uv:number[]=[], layers:number[]=[], index:number[]=[]
  function pane(layer:number,x:number,y:number,z:number,dx:number,dz:number,h:number,depth=0) {
    const n=layers.length
    for (let j=0;j<4;j++) {
      const u=j%2, v=j>>1
      pos.push(x+u*dx,y+v*h,z+u*dz+v*depth)
      layers.push(layer)
      uv.push(u,v)
    }
    index.push(n,n+1,n+2,n+2,n+1,n+3)
  }
  // Two transient gestures in the glass batch. Skip even the vertices
  // whenever no gesture is playing.
  pane(-2,-.135,.89,.226,.27,0,.27)
  for (let i=0;i<18;i++) {
    const size=.009+.001*(i%4)
    pane(-3-i,.23*Math.sin(13*i),1.234,.119+.056*Math.cos(8*i),size,0,size)
  }
  const effects=index.length
  pane(0,-.6,.81,.225,1.2,0,.45)
  for (const x of [-.6,.6]) pane(-1,x,.81,-.225,0,.45,.45)
  pane(1,-.6,1.236,-.225,1.2,0,0,.45)
  pane(2,-.72,.001,-.29,1.44,0,0,.66)
  // A soft pool of light behind the chosen fish, in the glass batch.
  pane(3,-1,-1,0,2,0,2)
  const plain=index.length
  for (let i=0;i<30;i++) {
    const size=.0024+i%5*.0011
    pane(4+i,(i%2 ? .48 : -.46)+.025*Math.sin(17*i),0,.08+.05*Math.sin(i),size,0,size)
  }
  const panes = new BufferGeometry()
  panes.setAttribute('position',new Float32BufferAttribute(pos,3))
  panes.setAttribute('uv',new Float32BufferAttribute(uv,2))
  panes.setAttribute('layer',new Float32BufferAttribute(layers,1))
  panes.setIndex(index)
  const glass = new Mesh(panes,new ShaderMaterial({
    uniforms,side:DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
    vertexShader:`
      attribute float layer;
      uniform vec2 gesture;
      uniform float clock;
      uniform vec3 focus;
      uniform vec2 halo;
      varying vec2 coord;
      varying float part;
      void main(){
        vec3 p=position;
        if(layer<-2.5) {
          float t=clamp((gesture.x-.27*fract(layer*.61))/(3.55+1.35*fract(layer*.36)),0.,1.);
          p.y-=.334*t;
          p.x+=.036*sin(18.*t+layer)*t;
          if(t>=1. || t<=0.) p=vec3(0.);
        } else if(layer< -1.5 && gesture.y>=1.) p=vec3(0.);
        else if(layer>3.5) {
          p.y+=.904+.323*fract(layer*.618+clock*(.152+.016*mod(layer,7.)));
          p.x+=.011*sin(clock*1.7+layer+19.*p.y)+.004*cos(38.*p.y);
        } else if(layer>2.5) p=vec3(p.xy*halo,0.)+focus;
        coord=uv;
        part=layer;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader:`
      uniform float clock;
      uniform float day;
      uniform float detail;
      uniform sampler2D optics;
      varying float part;
      varying vec2 coord;
      uniform vec2 gesture;
      void main(){
        vec2 p=coord*2.-1.;
        float corner=max(abs(p.x),abs(p.y));
        vec4 c;
        if(part< -2.5) {
          float r=dot(p,p);
          if(r>1.) discard;
          c=vec4(vec3(.98,.55,.14)*(.89+.37*p.y-.29*r),.97);
        } else if(part< -1.5) {
          float ring=abs(length(p)-gesture.y);
          c=vec4(.83,.98,1.,(1.-smoothstep(.01,.057,ring))*(1.-gesture.y));
        } else if(part<-.5){
          // The oblique end panes reflect far more light than the front.
          float submerged=1.-smoothstep(.943,.948,coord.y);
          vec3 reflected=mix(vec3(.012,.042,.14),vec3(.01,.125,.148),day);
          vec4 side=texture2D(optics,vec2(p.x*.8+.17*p.y,.21*p.y));
          float stripe=.5+side.g*.72+.4*side.a;
          c=vec4(reflected*stripe*(.17+.87*coord.y*coord.y),.09+submerged*(.81-.22*coord.x));
        } else if(part<.5){
          float edge=smoothstep(.967,1.,corner);
          float line=1.-smoothstep(.001,.024,abs(coord.y-.947));
          float reflection=0.;
          if(detail<2.) {
            // Wide, feathered window streaks. Leave the centre clear for
            // reading the markings and picking even the smallest fish.
            float u=p.x-p.y*.105;
            reflection=.054*(1.-smoothstep(.025,.105,abs(u+.815)))+
              .019*(1.-smoothstep(.015,.055,abs(u+.685)))+
              .028*smoothstep(.64,.96,u);
          }
          c=vec4(.51,.83,.88,.012+.10*edge+.094*line+(.3+.7*day)*reflection);
        } else if(part<1.5){
          vec3 pool=mix(vec3(.012,.078,.17),vec3(.013,.184,.21),day);
          float gleam=.0;
          if(detail<2.) {
            vec2 q=vec2(p.x*1.81,p.y*1.61);
            vec4 swell=texture2D(optics,q+vec2(.016,-.041)*clock);
            float crossing=texture2D(optics,q*.69+vec2(-.032,.023)*clock).a;
            float surface=swell.g*.5+crossing*.5;
            float band=abs(p.y-.22+(crossing-.5)*.98);
            gleam=smoothstep(.616,.694,surface)*.68+
              smoothstep(.7,.94,swell.b)*smoothstep(.39,.68,crossing)*.37;
            gleam+=(1.-smoothstep(.018,.105,band))*(.1+.56*swell.g);
          }
          c=vec4(pool+vec3(.75,.82,.78)*gleam,.71+.24*gleam+.08*smoothstep(.85,1.,corner));
        } else if(part<2.5){
          c=vec4(.045,.022,.012,.65*(1.-smoothstep(.74,1.,corner)));
        } else if(part<3.5){
          float glow=max(0.,1.-dot(p,p));
          c=vec4(1.,.76,.24,.48*glow*glow);
        } else {
          float r=dot(p,p);
          if(r>1.) discard;
          float glint=1.-smoothstep(.04,.23,dot(p+vec2(.28,-.37),p+vec2(.28,-.37)));
          c=vec4(.75,.97,1.,.08+.42*smoothstep(.27,.79,r)+.68*glint);
        }
        gl_FragColor=c;
        #include <colorspace_fragment>
      }
    `,
  }))
  glass.name='Cove • rimless glass'
  glass.frustumCulled=false
  const gesture=uniforms.gesture.value
  function update(level: number, dt: number, daylight:number, room:number, bubbles:boolean,
    layout=0, action?: 'feed'|'tap', reduced=false) {
    gesture.x=reduced ? 6 : action==='feed' ? 0 : Math.min(6,gesture.x+dt)
    gesture.y=reduced ? 2 : action==='tap' ? 0 : Math.min(2,gesture.y+dt)
    uniforms.layoutId.value=layout
    uniforms.detail.value=level
    uniforms.day.value=daylight
    uniforms.room.value=room
    uniforms.clock.value+=dt
    geometry.setDrawRange(level===2 ? full+medium : level===1 ? full : 0,
      level===2 ? far : level===1 ? medium : full)
    const start=gesture.x<5.2 || gesture.y<1 ? 0 : effects
    panes.setDrawRange(start,(bubbles ? index.length : plain)-start)
  }
  function dispose() {
    tile.dispose()
    geometry.dispose()
    panes.dispose()
    cabinet.material.dispose()
    glass.material.dispose()
  }
  return {
    cabinet, glass, update, focus:uniforms.focus.value, halo:uniforms.halo.value, dispose,
    get feed() { return Math.min(1,Math.max(0,(5.2-gesture.x)*.43)) },
    get tap() { return Math.max(0,1-gesture.y) },
  }
}
