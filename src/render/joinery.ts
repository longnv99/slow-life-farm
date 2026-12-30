import { Mesh, MeshBasicMaterial, DoubleSide, PlaneGeometry, BoxGeometry, CylinderGeometry, Vector2, type MeshStandardMaterial, type Group, type Texture } from 'three'
import { Parts } from './parts'
import { Millwork } from './timber'

const sage = '#b27446', green = '#9c6037', honey = '#ce9159', cream = '#c58953'
const iron = '#414643', patina = '#846049', brass = '#e8a654', polish = '#ffe195'
const quarter = Math.PI/2

function meshWear(material: MeshStandardMaterial, x: number, y: number) {
  material.onBeforeCompile = shader => {
    shader.uniforms.grip = { value: new Vector2(x,y) }
    shader.vertexShader = 'varying vec2 surfaceXY;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nsurfaceXY = position.xy;')
    shader.fragmentShader = 'varying vec2 surfaceXY; uniform vec2 grip;\n' +
      shader.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        vec2 delta = surfaceXY-grip;
        float radius = length(delta*vec2(1.,.73));
        float touch = 1.-smoothstep(.042,.165,radius);
        float scuff = (1.-smoothstep(.02,.15,surfaceXY.y))*step(1.,grip.y);
        roughnessFactor -= touch*.24;
        diffuseColor.rgb += vec3(.091,.064,.032)*(touch+scuff)*sampledDiffuseColor.g;
        diffuseColor.rgb *= .6+.4*smoothstep(.028,.086,radius);`)
  }
}

// All positions below are in the existing proxy's local frame, in metres.
// Keep metal separate from the grain, with just one draw per moving joint.
export function joinery(group: Group, map: Texture | null) {
  const wood = new Millwork(), metal = new Parts()
  function disk(x: number,y: number,z: number,r: number,depth: number,color: string) {
    metal.add(new CylinderGeometry(r,r,1,12),color,x,y,z,1,depth,1,quarter)
  }
  function plate(x: number,y: number,z: number,w: number,h: number,d: number,color: string,angle=0) {
    metal.add(new BoxGeometry(),color,x,y,z,w,h,d,0,0,angle)
  }
  function finish(x: number, y: number, exterior?: 'front' | 'back') {
    const panel = wood.build(group,map,exterior)
    // Polished edges catch the light near the grip, darkening at the
    // seated fitting. One shader shared by all three moving wood joints.
    meshWear(panel.material, x, y)
    const fittings = metal.finish(group)
    fittings.material.metalness = .39
    fittings.material.roughness = .51
    panel.add(fittings)
    return panel
  }

  // Pine stiles, lower tongue-and-groove field and three coloured lights.
  for (let i=-4;i<=4;i++)
    wood.board(i%2 ? sage : '#c18352',i*.16,.664,0,.16,.852,.069)
  for (const s of [-1,1]) wood.board(green,s*.812,1.256,0,.184,2.47,.114)
  for (const [y,h] of [[.13,.218],[1.184,.188],[2.38,.222]] as const)
    wood.board(green,0,y,0,1.44,h,.11)
  for (const x of [-.48,0,.48]) {
    for (const s of [-1,1]) {
      for (const t of [-1,1]) {
        wood.board(cream,x+t*.216,1.773,s*.032,.048,.992,.035)
        wood.board(cream,x,1.773+t*.473,s*.032,.384,.046,.035)
        plate(x,1.773+t*.27,s*.025,.39,.018,.012,patina)
      }
    }
  }
  for (const s of [-1,1]) {
    for (const y of [.258,1.07,1.29,2.255])
      wood.board(honey,0,y,s*.05,1.44,.04,.035)
    for (const t of [-1,1])
      wood.board('#d59c62',t*.699,.664,s*.043,.041,.775,.023)
    wood.board('#b67d46',0,.088,s*.057,1.796,.094,.018)
    for (const y of [.32,2.16]) {
      plate(-.816,y,s*.059,.194,.097,.012,iron)
      disk(-.77,y,s*.068,.016,.01,patina)
      disk(-.77,y,s*.074,.009,.004,brass)
    }
    // Flush escutcheon and a turned brass grip centred on the H01 socket.
    plate(.68,1.17,s*.059,.113,.165,.014,iron)
    for (const y of [1.09,1.25]) {
      disk(.68,y,s*.059,.056,.014,iron)
      disk(.68,y,s*.068,.009,.006,brass)
    }
    disk(.68,1.17,s*.07,.048,.01,patina)
    disk(.68,1.17,s*.078,.036,.01,brass)
    disk(.68,1.17,s*.089,.021,.02,patina)
    metal.oval(brass,.68,1.17,s*.104,.044,.044,.032,0,0,0,16)
    disk(.68,1.17,s*.135,.016,.004,polish)
  }
  for (const y of [.32,2.16]) {
    metal.add(new CylinderGeometry(.023,.023,.23,12),iron,-.92,y,0,1,1,1)
    for (const s of [-1,1]) {
      plate(-.906,y,s*.033,.026,.094,.063,iron)
      metal.add(new CylinderGeometry(.024,.024,.014,12),brass,-.92,y+s*.11,0,1,1,1)
    }
  }
  const door = finish(.68,1.17,'front')
  door.scale.x = -1 // hinge on the right of the lake view
  const pane = new Mesh(new PlaneGeometry(1.42,.99),new MeshBasicMaterial({
    side:DoubleSide, color:'#bbdedf', transparent:true, opacity:.085, depthWrite:false,
  }))
  pane.material.forceSinglePass = true
  pane.material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying float facing;\n'+shader.vertexShader.replace(
      '#include <project_vertex>', '#include <project_vertex>\nfacing=abs(dot(normalize(mvPosition.xyz),normalize(normalMatrix*normal)));')
    shader.fragmentShader = 'varying float facing;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>', 'diffuseColor.a=.043+.29*pow(1.-facing,3.);\n#include <opaque_fragment>')
  }
  pane.position.y = 1.773
  door.add(pane)

  for (let i=0;i<7;i++) wood.board(i%2 ? sage : green,0,.105+i*.181,0,1.34,.181,.067)
  for (const s of [-1,1]) {
    wood.board(honey,s*.736,.65,0,.134,1.294,.11)
    for (const y of [.074,1.226]) {
      wood.board(cream,0,y,s*.043,1.6,.13,.048)
      for (const x of [-.734,.734]) disk(x,y,s*.068,.014,.008,patina)
    }
    for (const y of [.536,.764]) {
      disk(-.67,y,s*.055,.042,.012,iron)
      disk(-.67,y,s*.077,.017,.043,brass)
    }
    metal.add(new CylinderGeometry(.017,.017,.255,12),brass,-.67,.65,s*.099,1,1,1)
  }
  const shutter = finish(-.67,.65,'back')

  wood.board(honey,0,.16,0,1.38,.31,.068)
  wood.board('#945331',0,.025,.3,1.37,.05,.58)
  for (const s of [-1,1]) {
    wood.board(honey,s*.665,.14,.31,.05,.26,.55)
    wood.board('#f3c982',0,.16+s*.116,-.038,1.304,.02,.016)
    wood.board('#f3c982',s*.642,.16,-.038,.02,.218,.016)
    disk(s*.11,.16,-.041,.043,.015,patina)
    disk(s*.11,.16,-.053,.032,.011,brass)
    disk(s*.11,.16,-.08,.016,.05,patina)
  }
  metal.add(new CylinderGeometry(.019,.019,.263,12),brass,0,.16,-.103,1,1,1,0,0,quarter)
  wood.board(honey,0,.15,.575,1.37,.27,.05)
  return { door, pane, shutter, drawer: finish(0,.16) }
}
