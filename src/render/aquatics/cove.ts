import {
  BufferAttribute, BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh, ShaderMaterial, Vector3,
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
  geometry.setIndex(new BufferAttribute(new Uint16Array(buffer,16+10*n),1))
  const uniforms = {
    clock:{value:0}, day:{value:1}, room:{value:1}, marker:{value:new Vector3(0,-10,0)},
  }
  const cabinet = new Mesh(geometry,new ShaderMaterial({
    side:DoubleSide, uniforms,
    vertexShader:`
      uniform float clock;
      uniform float day;
      uniform float room;
      attribute vec4 paint;
      varying vec3 grain;
      varying vec3 hue;
      void main(){
        vec3 p=position*.00005;
        vec3 rgb=paint.rgb/255.;
        float kind=paint.w;
        hue=rgb*rgb;
        grain=vec3(0.);
        if(kind==0.) {
          hue*=mix(vec3(.43,.34,.29),vec3(1.,.94,.89),room);
          grain=vec3(p.x+p.z,p.y,1.);
        } else if(kind==3.) {
          hue*=mix(vec3(.8,1.45,2.),vec3(1.,1.72,1.43),day);
        } else {
          if(kind==2.) {
            p.x+=max(0.,p.y-.94)*.012*sin(clock*.87+p.x*19.+p.z*7.);
          }
          hue*=mix(vec3(.58,1.02,1.46),vec3(1.,1.16,1.07),day);
          if(kind==4.) hue*=1.34+.25*sin(clock*2.+p.x*33.);
          if(kind==1. || kind==2.) {
            float beam=sin(p.x*36.+p.z*11.+clock*1.3)+sin(p.z*33.+p.y*25.-clock);
            hue+=vec3(.025,.056,.065)*smoothstep(1.23,2.,beam);
          }
        }
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader:`
      varying vec3 hue;
      varying vec3 grain;
      void main(){
        vec3 c=hue;
        if(grain.z>.5) {
          float band=grain.x*520.+sin(grain.y*13.+grain.x*17.)*2.;
          c*=1.+.044*sin(band)+.026*sin(2.3*band);
        }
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
  pane(0,-.6,.81,.225,1.2,0,.45)
  for (const x of [-.6,.6]) pane(0,x,.81,-.225,0,.45,.45)
  pane(1,-.6,1.236,-.225,1.2,0,0,.45)
  pane(2,-.72,.001,-.29,1.44,0,0,.66)
  pane(3,-.022,0,0,.044,0,.028)
  const plain=index.length
  for (let i=0;i<30;i++) {
    const size=.002+i%5*.001
    pane(4+i,(i%2 ? .48 : -.46)+.021*Math.sin(17*i),0,.06,size,0,size)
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
      uniform float clock;
      uniform vec3 marker;
      varying vec2 coord;
      varying float part;
      void main(){
        vec3 p=position;
        if(layer>3.5) {
          p.y+=.89+.34*fract(layer*.618+clock*(.18+.008*mod(layer,7.)));
          p.x+=.008*sin(clock*3.+layer+18.*p.y);
        } else if(layer>2.5) p+=marker;
        coord=uv;
        part=layer;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader:`
      uniform float clock;
      uniform float day;
      varying float part;
      varying vec2 coord;
      void main(){
        vec2 p=coord*2.-1.;
        float corner=max(abs(p.x),abs(p.y));
        vec4 c=vec4(.25,.86,1.,.022+.04*day);
        if(part<.5){
          c.a+=.12*smoothstep(.976,1.,corner);
        } else if(part<1.5){
          c.a=.19+.05*sin(p.y*30.+clock+cos(13.*p.x-clock));
        } else if(part<2.5){
          c=vec4(.045,.022,.012,.65*(1.-smoothstep(.74,1.,corner)));
        } else if(part<3.5){
          if(abs(p.x)>coord.y) discard;
          c=vec4(1.,.8,.25,1.);
        } else {
          float r=length(p);
          if(r>1.) discard;
          c=vec4(.77,1.,1.,r>.64 || length(p-vec2(-.25,.24))<.32 ? .8 : .2);
        }
        gl_FragColor=c;
        #include <colorspace_fragment>
      }
    `,
  }))
  glass.name='Cove • rimless glass'
  glass.frustumCulled=false
  function update(level: number, dt: number, daylight:number, room:number, bubbles:boolean) {
    uniforms.day.value=daylight
    uniforms.room.value=room
    uniforms.clock.value+=dt
    geometry.setDrawRange(level===2 ? full+medium : level===1 ? full : 0,
      level===2 ? far : level===1 ? medium : full)
    panes.setDrawRange(0,bubbles ? index.length : plain)
  }
  function dispose() {
    geometry.dispose()
    panes.dispose()
    cabinet.material.dispose()
    glass.material.dispose()
  }
  return { cabinet, glass, update, marker:uniforms.marker.value, dispose }
}
