import {
  CanvasTexture, DirectionalLight, Group, HemisphereLight, MathUtils, Mesh, MeshBasicMaterial,
  PerspectiveCamera, PlaneGeometry, Quaternion, Scene, Vector2, Vector3, type WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import cameraAsset from './Camera.glb?url'
import { handModels } from './handModel'
import { finishCamera, fromCanvas, paperTexture, pinchTexture } from './instantMaterials'
import { disposeScene } from './graphics'

const width = .09, height = width * 945/960
const fov = 21, span = Math.tan(MathUtils.degToRad(fov/2)) * 2
const ease = (a:number,b:number,v:number) => MathUtils.smoothstep(v,a,b)
const zAxis = new Vector3(0,0,1)
const mix = MathUtils.lerp

type Side = ReturnType<typeof handModels>['left']
function grip(side: Side, trigger = false) {
  const {hand, arm, wrist} = side
  const group = new Group()
  side.curl(.65,1,.2,'wrap',.022)
  hand.rotation.set(.53,.11,.03)
  hand.position.set(.057,-.004,.002)
  arm.position.copy(wrist).applyQuaternion(hand.quaternion).add(hand.position)
  arm.quaternion.setFromUnitVectors(zAxis, new Vector3(.44,-1,.48).normalize())
  side.flex(hand.quaternion.clone().invert().multiply(arm.quaternion))
  group.add(hand, arm)
  const invert = hand.quaternion.clone().invert()
  const centers = [
    [108,-48,18], [103,-40,16], [96,-32,21], [89,-23,31], [82,-15,36],
    [75,-9,38], [69,-5,38], [63,-2,37], [57,2,36], [52,5,36], [49,7,36], [47,8,36], [46,9,36],
  ].map(([x,y,z]) => new Vector3(x,y,z).addScaledVector(hand.position,-1000).applyQuaternion(invert))
  const pad = { centers, outward: new Vector3(.05,.2,1).applyQuaternion(invert) }
  function pose(down:boolean) {
    const bones = [
      new Vector3(1.5,32,1),
      new Vector3(-18,10.5,-1),
      new Vector3(-15,down?-12:-4.5,1),
    ].map(bone => bone.normalize().applyQuaternion(invert))
    side.fitPads(pad, trigger ? {bones,up:zAxis.clone().applyQuaternion(invert)} : undefined)
  }
  pose(false)
  if (trigger) {
    const rest = hand.geometry.clone()
    pose(true)
    hand.geometry.morphAttributes = {position:[hand.geometry.attributes.position!], normal:[hand.geometry.attributes.normal!]}
    hand.geometry.setAttribute('position', rest.attributes.position!)
    hand.geometry.setAttribute('normal', rest.attributes.normal!)
    hand.updateMorphTargets()
  }
  return group
}

export async function createInstantRig(signal: AbortSignal) {
  // This GLB is self-contained. Give each visit its own cancellable request
  // so a second visit never joins a stalled Three.js FileLoader download.
  const response = await fetch(cameraAsset, { signal })
  if (!response.ok) throw new Error('Camera GLB unavailable')
  const {scene:model} = await new GLTFLoader().parseAsync(await response.arrayBuffer(), '')
  const shutter = model.getObjectByName('Shutter')!
  const exit = model.getObjectByName('PhotoExit')!
  const rest = shutter.position.y
  const scene = new Scene(), root = new Group()
  const eye = new PerspectiveCamera(fov,1,.01,3)
  const key = new DirectionalLight('#ffefd7',2.7)
  key.position.set(-2,4,2.8)
  const edge = new DirectionalLight('#fff1d5',2)
  edge.position.set(3,2,-2.5)
  scene.add(root,key,edge,new HemisphereLight('#fff9ed','#ffdbcb',1.8))
  const hands = handModels()
  const right = grip(hands.right,true), left = grip(hands.left)
  left.scale.x = -1
  finishCamera(model)
  model.add(right)
  const sheet = new Group()
  const paper = new Mesh(new PlaneGeometry(width,height),new MeshBasicMaterial({map:paperTexture(),alphaTest:.5,toneMapped:false}))
  const image = new Mesh(new PlaneGeometry(width*.90,width*.675),new MeshBasicMaterial({toneMapped:false,transparent:true}))
  const shadow = new Mesh(new PlaneGeometry(.021,.021), new MeshBasicMaterial({map:pinchTexture(),transparent:true,depthWrite:false}))
  shadow.position.set(-width/2+.0105,-.027,.0002)
  shadow.renderOrder = 1
  sheet.add(paper,image,shadow)
  root.add(model,sheet,left)
  const size = new Vector2(), take = new Vector3()
  const tilt = new Quaternion().setFromAxisAngle(zAxis,Math.PI/36)
  const angle = new Quaternion().setFromAxisAngle(new Vector3(1,0,0),.20)
  const gripPosition = new Vector3(0,-.042,-.36/span)
  const press = hands.right.hand.morphTargetInfluences!
  const viewfinder = new Vector3(.044,-.037,-.05)
  function releasePrint() {
    image.material.map?.dispose()
    image.material.map=null
    if (scene.background instanceof CanvasTexture) scene.background.dispose()
    scene.background=null
  }
  function render(gl:WebGLRenderer,phase:'raise'|'print'|'hold',elapsed:number,photo:HTMLCanvasElement|null,reduced:boolean,background?:HTMLCanvasElement) {
    const aspect = gl.getSize(size).x / size.y
    if (eye.aspect!==aspect) {
      eye.aspect=aspect
      eye.updateProjectionMatrix()
    }
    const raising = phase==='raise'
    const t = raising ? 0 : phase==='hold' ? 2.1 : reduced ? 1.16 : elapsed
    const rise = raising && !reduced ? 1-ease(0,.39,elapsed) : 0
    const closer = !raising && !reduced ? 1-ease(0,.32,t) : 0
    const finder = raising && !reduced ? ease(.52,.85,elapsed) : 0
    const push = ease(0,.10,t) - ease(.18,.35,t)
    const eject = ease(.37,1.12,t)
    const reach = ease(1.14,1.47,t)
    const show = ease(1.45,2.10,t)
    const drop = ease(1.46,1.96,t)
    model.visible=show<1
    model.position.set(.023*closer+.092*drop,-.042-.26*rise+.051*closer-.24*drop,-.36/span+.20*closer)
    if (finder) model.position.lerp(viewfinder, finder)
    model.rotation.set(.20*(1-finder)-.23*closer+.18*rise,-.15*drop,-.12*rise+.18*drop)
    shutter.position.y = rest-.0015*push
    press[0] = push

    // Full sheet stays parallel to the screen and aligned to the caption overlay.
    const frame = width/Math.min(.82,.66*aspect)
    take.set(0,frame*.03,-frame/span)
    sheet.visible = !!photo && !raising && eject>0
    if (!raising && photo) {
      if (image.material.map?.image!==photo) {
        image.material.map?.dispose()
        image.material.map=fromCanvas(photo)
        image.material.needsUpdate=true
      }
      if (background && (!(scene.background instanceof CanvasTexture) || scene.background.image!==background)) {
        if(scene.background instanceof CanvasTexture) scene.background.dispose()
        scene.background=fromCanvas(background)
      }
      sheet.position.copy(exit.position)
      sheet.position.y+=height/2
      sheet.position.applyQuaternion(angle).add(gripPosition).lerp(take,show)
      sheet.quaternion.copy(angle).slerp(tilt,show)
      shadow.visible = reach>.86
      shadow.material.opacity = ease(.86,1,reach)
      paper.scale.y=eject
      paper.position.y=-height*(1-eject)/2
      const opening=MathUtils.clamp((height*(eject-.034))/(width*.675),0,1)
      image.scale.y=opening
      image.position.set(0,height*(eject-.534)-opening*width*.675/2,.00012)
      image.material.map.repeat.y=opening
      image.material.map.offset.y=1-opening
      image.material.opacity=.16+.84*ease(.48,1.45,t)
    }
    take.set(.0005,-.029,-.020).applyQuaternion(sheet.quaternion).add(sheet.position)
    left.position.copy(model.position).lerp(take,reach)
    left.position.x-=.032*Math.sin(reach*Math.PI)
    left.quaternion.copy(model.quaternion).slerp(sheet.quaternion,reach)
    left.scale.set(-1,1,1).multiplyScalar(mix(1,.75,reach))
    const auto=gl.autoClear
    try {
      gl.autoClear=false
      gl.clearDepth()
      gl.render(scene,eye)
    } finally {
      gl.autoClear=auto
    }
  }
  return {render,releasePrint,dispose() {releasePrint();disposeScene(root)}}
}
