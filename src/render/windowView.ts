import { Light, PerspectiveCamera, type Camera, type Object3D, type Scene, type WebGLRenderer } from 'three'
import { cameraMotion } from '../config'
import { picture } from '../world/cabin'
import { land, player } from '../world/layout'

// Split the shot at the glass. The exterior looks down the real lake from
// the left bank of the dock. The near lens stays at the seat for parallax,
// rain, the cup and hands. Only one landscape, sky and reflection are drawn.
const interiorLayer = 2
export class WindowView {
  readonly lake = new PerspectiveCamera()
  readonly room = new PerspectiveCamera()
  private seated = false
  private portrait: number | undefined

  include(scene:Scene,world:Object3D,cabin:Object3D,rig:Object3D) {
    const enable=(o:Object3D)=>o.layers.enable(interiorLayer)
    cabin.traverse(enable)
    rig.traverse(enable)
    for (const mesh of world.children) {
      if (mesh.name==='pane' || mesh.name==='plank') enable(mesh)
    }
    scene.traverse(o=>{if(o instanceof Light) enable(o)})
  }

  // Blend the framing, never the player's look input or seat position.
  // Start a new sit in the current aspect and ease only subsequent resizes.
  frameSeat(eye:{yaw:number;pitch:number;fov:number},amount:number,aspect=1,dt?:number) {
    if (!amount) {
      this.portrait=undefined
      return
    }
    // Keep the full case and saucer in view at 1:2 and narrower.
    const target=Math.max(0,Math.min(1,2*(1-aspect)))
    const previous=this.portrait ?? target
    // Bound a long resize frame so it cannot consume the whole turn.
    const step=dt===undefined ? 1 : Math.min(1/12,dt/.36)
    const t=Math.max(previous-step,Math.min(previous+step,target))
    this.portrait=t
    const narrow=t*t*(3-2*t)
    const tilt=Math.min(1,Math.max(0,(1.3+eye.pitch)/.85))
    eye.yaw-=(.29+.73*narrow)*amount
    eye.pitch-=(.35+.08*narrow)*amount*tilt
    const available=Math.max(0,cameraMotion.maxFov-eye.fov)
    const normal=Math.min(18,available)
    eye.fov+=(normal+(available-normal)*narrow)*amount
  }

  prepare(eye:PerspectiveCamera,seated:boolean) {
    this.seated=seated
    if (!seated) return eye
    const {lake,room}=this
    // Measure width relative to the landscape reference so the dock stays
    // inside the opening when the phone rotates.
    const width=eye.aspect*9/16
    lake.copy(eye,false)
    lake.position.set(-2.3,land.level+1.67,land.lakeZ+land.radius+1.2)
    lake.rotation.set(eye.rotation.x-.055,eye.rotation.y-.08*Math.max(0,1-width),0,'YXZ')
    lake.fov=eye.fov-15
    lake.updateProjectionMatrix()

    room.copy(eye,false)
    // Keep both pieces on the right of the sill on narrower screens.
    const fit=Math.min(1,Math.sqrt(width),1.44*width)
    room.rotation.set(Math.max(-1.48,eye.rotation.x-.38),eye.rotation.y-.46,0,'YXZ')
    room.zoom*=.6*fit
    room.fov=Math.max(player.fov,eye.fov)
    room.updateProjectionMatrix()
    // Shift the principal point rather than the seated head or the props.
    const p=room.projectionMatrix.elements
    p[8]=.86*Math.max(0,fit/width-1)-.34
    p[9]=.265+.31*(1-fit)
    room.layers.set(interiorLayer)
    room.updateMatrixWorld()
    // An oblique far plane just behind the glazing keeps the porch out
    // even during a pan. In clip space w - z is proportional to world Z
    // minus the cut. Keep the normal perspective divide and near clearance.
    const cut=picture.z-.16
    const scale=2*room.near/(room.position.z-cut)
    const m=room.matrixWorld.elements
    p[2]=-scale*m[2]
    p[6]=-scale*m[6]
    p[10]=-1-scale*m[10]
    p[14]=-2*room.near
    room.projectionMatrixInverse.copy(room.projectionMatrix).invert()
    return lake
  }

  draw(gl:WebGLRenderer,scene:Scene,eye:Camera,mirrored=false) {
    const clear=gl.autoClear, auto=scene.matrixWorldAutoUpdate
    // All passes share this frame's transforms. Three updates every object
    // (even invisible ones) on the first pass. Each camera still updates.
    try {
      if (mirrored) scene.matrixWorldAutoUpdate=false
      if (!this.seated) return gl.render(scene,eye)
      gl.render(scene,this.lake)
      scene.matrixWorldAutoUpdate=false
      gl.autoClear=false
      gl.clearDepth()
      gl.render(scene,this.room)
    } finally {
      scene.matrixWorldAutoUpdate=auto
      gl.autoClear=clear
    }
  }
}
