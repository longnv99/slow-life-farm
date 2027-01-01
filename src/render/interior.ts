import { dyes, softGoods, sunDust } from './comfort'
import type { Fixtures } from '../world/fixtures'
import { cushions, denim } from './windowSeat'
import { receiver } from './radio'
import { parlor } from './parlor'
import { dining } from './dining'
import { Group, Vector4, type Texture, type MeshStandardMaterial } from 'three'
import { packCabin } from './cabinBuffers'
import { chimney, mattress, picture, radioPosition, teacup, windowEye, windowTray } from '../world/cabin'
import { land } from '../world/layout'
import { body, Workshop, brass, dark, dyeId, dyeMask, honey, oak, flax, half, type V } from './workshop'
import { linen } from './upholstery'
import { bedroom, drape } from './bedroom'
function readingNook(a:Workshop) {
  const { board, cloth, paint, random } = a
  const { head } = picture
  const seat = body('window-seat')
  const { x, z, w } = seat
  board(dark,x,.223,z,w,.416,.766)
  board(honey,x,.427,z,w+.03,.055,.812)
  for(let j=0;j<4;j++) {
    const cx = x+w*((j+.5)/4-.5)
    board(oak,cx,.238,z+.39,w/4-.019,.318,.053)
    board('#b77541',cx,.235,z+.417,w/4-.126,.225,.024)
    a.curve(brass,.014,[[cx-.07,.262,z+.433],[cx-.061,.266,z+.48],[cx+.061,.266,z+.48],[cx+.07,.262,z+.433]])
  }
  cushions(cloth)
  // Fold the throw over the left end, clear of the seat.
  function throwAt(u:number,v:number):V {
    const t = Math.min(1,v*1.64)
    return [x-1.68+u*.54+.042*v,.655-.34*Math.max(0,v*2.56-1.56)-.005*t+.008*Math.cos(24*u+v*2),
      z-.31+.737*t+.008*Math.sin(25*u+v)]
  }
  cloth.sheet('#39746b',23,16,.54,1.08,throwAt)
  for(const i of [.04,.1,.32,.66,.81,.89,.94])
    cloth.sheet(flax,1,16,.01,1.08,(u,v)=>{
      const [x,y,z]=throwAt(i+u*.017,v)
      return [x,y+.003,z+.005]
    })
  for(let i=0;i<28;i++){
    const [x,y,z]=throwAt(i/27,1)
    a.rod(flax,x,y-.034,z,.004,.07+random()*.032,.045,.08)
  }

  a.rod(dark,x,head+.105,2.34,.023,w+.56,0,half)
  for(const s of [-1,1]) {
    for(let j=0;j<7;j++) a.ring(brass,x+s*(w/2-.56+j*.105),3.139,2.34,.041,.008,0)
  }
  const rack = body('library')
  board(dark,rack.x,1.5,2.211,rack.w,2.94,.064)
  for(const s of [-1,1]) {
    board(oak,rack.x+s*.503,1.5,2.45,.092,2.94,.483)
    board(honey,rack.x+s*.489,1.5,2.69,.051,2.94,.026)
  }
  board(honey,rack.x,2.944,2.444,1.16,.097,.54)
  const colors = ['#605048','#ae6a37','#844338','#496465','#b58e52','#44493b']
  for(let row=0;row<=6;row++) {
    const y=.147+.46*row
    board(oak,rack.x,y,2.45,1.035,.068,.49)
    if(row===6)break
    let left=rack.x-.447
    for(let i=0;i<12;i++) {
      const thick=.041+.053*random(), h=.21+.163*random()
      if(left+thick>rack.x+(row===2 ? .037 : .437))break
      const cx=left+thick/2, depth=2.54+.035*random()
      const c=colors[Math.floor(random()*colors.length)]!
      a.box(c,cx,y+.034+h/2,depth,thick,h,.192)
      a.box('#edd7ad',cx,y+.034+h,depth-.012,thick*.78,.004,.164)
      for(const v of [.19,.78,.84]) a.box('#e3b674',cx,y+.034+v*h,depth+.098,thick*.77,.009,.004)
      left+=thick+.004
    }
  }
  a.vine(rack.x+.228,2.993,2.462,.77)
  paint.oval(brass,-3.94,1.197,2.508,.116,.094,.109)
}

export function interior(parent:Group,map:Texture|null) {
  const group = new Group(), a = new Workshop(), textile=linen()
  group.name='cabin interior'
  parent.add(group)
  const drapes=softGoods(group,textile), dust=sunDust(group)
  readingNook(a)
  const {dial,tune}=receiver(a,group)
  dining(a)
  const rug=parlor(a,group)
  // The basket sits on the front lip, left of the grate.
  const basketX=chimney.x-.562, basketZ=chimney.z-.789
  for(let i=0;i<14;i++)a.ring(i%2 ? oak : honey,basketX,.219+i*.019,basketZ,.161+.002*i,.012)
  for(let j=0;j<14;j++){
    const t=j*Math.PI/7
    a.rod(oak,basketX+.172*Math.cos(t),.344,basketZ+.172*Math.sin(t),.01,.257)
  }
  for(let i=-1;i<2;i++){
    const len=.471+i*.074, cx=basketX+.087*i
    a.rod(dark,cx,.221+len/2,basketZ,.054,len,i*.31,-i*.164)
    a.rod(flax,cx+.04*i,.22+len*.975,basketZ+.07*i,.041,.009,i*.31,-i*.164)
  }
  a.vase(chimney.x-.384,1.713,chimney.z-.639,1.13)
  a.vine(chimney.x-.378,1.713,chimney.z+.652,.829)
  const quilt=bedroom(a).sew(group,textile)
  quilt.name="bed quilt"
  const wood=a.wood.build(group,map)
  const sofaMask=dyeMask(a.cloth), paintMask=dyeMask(a.paint)
  const cloth=a.cloth.sew(group,textile)
  const legs=denim(group,linen())
  const paint=a.paint.finish(group)
  cloth.geometry.setAttribute('cabinDye',sofaMask)
  paint.geometry.setAttribute('cabinDye',paintMask)
  const fittings=a.metal.finish(group)
  wood.castShadow=true
  fittings.material.metalness=.29
  fittings.material.roughness=.45
  const radiance={ value:new Vector4() }
  const accent={value:new Vector4()}
  const finishes = {sofa:{value:dyes[0]!}, print:{value:dyes[0]!}, leaf:{value:dyes[0]!}, glaze:{value:dyes[0]!}}
  const fabrics=[cloth,quilt,drapes.curtains,drapes.blanket]
  for (const m of [wood,paint,fittings,rug,legs,...fabrics])
    windowLight(m.material,radiance,accent,finishes,m===cloth ? 'cloth' : m===paint ? 'paint' : 'base')
  const bulb=a.bulbs.finish(group)
  for (const mesh of [wood,cloth,quilt,paint,fittings,bulb,legs])
    packCabin(mesh.geometry,mesh===wood || mesh===cloth || mesh===quilt || mesh===legs)
  bulb.material.onBeforeCompile=shader=>{
    shader.uniforms.shades=accent
    shader.vertexShader='varying float atBed;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\natBed=step(8.,position.z);')
    shader.fragmentShader='varying float atBed; uniform vec4 shades;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=mix(shades.w,shades.x,atBed);')
  }
  function illuminate(f:Fixtures,level:number,distance:number,day:number,sit:number,steady:boolean,low:boolean,
      sky?:{elevation:number;west:number;cloud:number;rain:number;windMps:number;storm:number}) {
    group.visible=distance<29
    if (!group.visible) return
    const {style}=f
    const sun=sky ? day*(1-sky.cloud)*(1-sky.elevation) : 0
    const storm=sky ? Math.max(sky.storm,sky.rain*Math.min(1,sky.windMps/8)) : 0
    const shade=1-.71*f.draw
    radiance.value.set(level,day*shade*(1-.24*storm),f.warmth,sit)
    accent.value.set(f.brightness('nightstand'),sun*(1+.38*(sky?.west ?? 0)),storm,level)
    drapes.update(f,steady)
    dust(steady ? 0 : f.clock,day*(1-f.draw)*(1-(sky?.cloud ?? 0))*(1-(sky?.rain ?? 0)),low)
    wood.material.color.copy(dyes[style.wood]!)
    wood.material.roughness=[.62,.87,.49,.75][style.wood]!
    wood.material.bumpScale=[.007,.012,.003,.009][style.wood]!
    for (const m of fabrics) {
      m.material.roughness=[.95,.72,.58,1][style.fabric]!
      m.material.bumpScale=[.0026,.004,.001,.006][style.fabric]!
    }
    finishes.sofa.value=dyes[style.sofa]!
    finishes.print.value=dyes[style.print]!
    finishes.leaf.value=dyes[style.leaf]!
    finishes.glaze.value=dyes[style.glaze]!
    quilt.material.color.copy(dyes[style.quilt]!)
    rug.material.color.copy(dyes[style.rug]!)
    bulb.material.color.copy(dyes[style.shade]!)
    bulb.material.emissive.copy(dyes[style.shade]!).multiplyScalar(.96)
    bulb.material.emissive.g*=.48
    bulb.material.emissive.b*=.14
    bulb.material.emissiveIntensity=1.32
  }
  return { legs, illuminate, tune, dial, rug, drape: drape(quilt) }
}

// Soft light from the picture window, fire and shades, evaluated only
// on interior surfaces. No extra light variants for the rest of the farm.
function windowLight(material:MeshStandardMaterial,lights:{value:Vector4},accent:{value:Vector4},
    finishes:Record<string,{value:typeof dyes[number]}>,layer:'base'|'paint'|'cloth') {
  const c = Math.cos(radioPosition.yaw), s = Math.sin(radioPosition.yaw)
  material.customProgramCacheKey=()=>'cabin-'+layer
  material.onBeforeCompile=shader=>{
    shader.uniforms.localLight=lights
    shader.uniforms.accent=accent
    Object.assign(shader.uniforms,finishes)
    const load=layer==='cloth' ? `
      if (position.y>.51 && position.y<.65) {
        vec2 d=position.xz-vec2(${windowEye.x+.12},${windowEye.z+.044});
        float pressure=1.-smoothstep(.24,1.,length(d/vec2(.48,.35)));
        transformed.y-=.049*localLight.w*pressure*smoothstep(.51,.61,position.y);
      }` : ''
    const dye=layer==='cloth' ? `
      if(cabinDye==${dyeId.sofa}.) vColor.rgb*=sofa;`
      : layer==='paint' ? `
      if(cabinDye==${dyeId.print}.) vColor.rgb*=print;
      else if(cabinDye==${dyeId.leaf}.) vColor.rgb*=leaf;
      else if(cabinDye==${dyeId.glaze}.) vColor.rgb*=glaze;` : ''
    if (dye) shader.vertexShader='attribute float cabinDye; uniform vec3 sofa,print,leaf,glaze;\n'+shader.vertexShader.replace(
      '#include <color_vertex>','#include <color_vertex>\n'+dye)
    shader.vertexShader='varying vec3 roomPos; uniform vec4 localLight;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
      ${load}
      roomPos=(modelMatrix*vec4(transformed,1.)).xyz-vec3(0.,${land.level},0.);`)
    shader.fragmentShader=`
      varying vec3 roomPos;
      uniform vec4 localLight,accent;
      float shadeLight(vec3 source,vec3 n) {
        vec3 v=source-roomPos;
        return (.19+.81*max(0.,dot(n,normalize(v))))/(.19+dot(v,v));
      }
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 nRoom=normalize(normal*mat3(viewMatrix));
      vec3 windowRay=normalize(vec3(-1.,2.75,1.75)-roomPos);
      float skylight = max(0.,dot(nRoom,windowRay));
      float mantle = shadeLight(vec3(${chimney.x-.89},.76,${chimney.z}),nRoom);
      float lamp = shadeLight(vec3(-1.73,2.26,5.84),nRoom)
        +1.15*shadeLight(vec3(-4.46,2.11,4.006),nRoom);
      float contact = smoothstep(.01,.42,roomPos.y);
      // Contact under the pillows, ceramics and radio shelf.
      float occlusion = 1.;
      if (nRoom.y>.36 && roomPos.y<.82) {
        vec2 shelfPos=roomPos.xz-vec2(${windowTray.x},${windowTray.z});
        float shelf = length(max(abs(shelfPos)-vec2(${windowTray.width/2-.016},${windowTray.depth/2-.016}),0.));
        float pillows = length(max(abs(roomPos.xz-vec2(-2.718,2.52))-vec2(.364,.211),0.));
        float seat = length((roomPos.xz-vec2(${windowEye.x+.19},${windowEye.z+.044}))/vec2(.43,.275));
        float pot = length(roomPos.xz-vec2(${teacup.x},${teacup.z}));
        vec2 box = roomPos.xz-vec2(${radioPosition.x},${radioPosition.z});
        // Undo the receiver's Y rotation before measuring its footprint.
        vec2 radioLocal = mat2(${c},${s},${-s},${c}) * box;
        float radio = length(max(abs(radioLocal)-vec2(.217,.097),0.));
        occlusion -= .46*(1.-smoothstep(.0,.087,min(radio,pot-.067)))*smoothstep(.68,.701,roomPos.y);
        float touch=max(1.-smoothstep(.0,.094,min(shelf,pillows)),localLight.w*(1.-smoothstep(.6,1.2,seat)));
        occlusion -= .57*touch*(1.-smoothstep(.65,.682,roomPos.y));
        vec2 table = roomPos.xz-vec2(-1.73,5.84);
        float tray = length(max(abs(table)-vec2(.24,.378),0.));
        float china = min(length(table-vec2(0.,.683))-.16,length(table+vec2(0.,.675))-.09);
        occlusion -= .54*(1.-smoothstep(.0,.093,min(tray,china)));
        float linen = length(max(abs(roomPos.xz-vec2(${mattress.x},${mattress.z+.612}))-vec2(.647,.236),0.));
        occlusion -= .58*(1.-smoothstep(.0,.13,linen))*(1.-smoothstep(.635,.753,roomPos.y));
      }
      float edge = pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
      // Sky-facing linen stays lighter. Let the rear and low parts of
      // deep furniture fall away from the window.
      float depth = 1.-.33*smoothstep(2.6,8.8,roomPos.z);
      vec3 fill = localLight.y*depth*(vec3(1.15,1.002,.82)*(skylight+.29*edge)+vec3(.12,.109,.101));
      fill *= vec3(1.+.44*accent.y,.99-.09*accent.y,1.+.23*accent.z-.34*accent.y);
      float bedside = shadeLight(vec3(4.23,1.09,9.43),nRoom)*accent.x;
      fill += vec3(1.,.48,.136)*(.49*(lamp*localLight.x+bedside)+mantle*1.43*localLight.z);
      outgoingLight = (outgoingLight*.69 + diffuseColor.rgb*fill)*(.49+.51*contact)*occlusion;
      #include <opaque_fragment>`)
  }
}
