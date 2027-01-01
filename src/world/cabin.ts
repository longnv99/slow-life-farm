// Metres above the cabin floor. Local +Z points from the lake to the pillows.
// The two views of the facade share these cuts, including the sliding glass.
export const entry = { x: 2.18, z: 2.15, width: 2, leaf: 1.84, grip: -.68 }
export const picture = { left: -3.58, right: .82, sill: .56, head: 3.06, z: 2, bars: [-2.89, -1.63, .52], rail: 2.71 }
export function inCabin(p: {x:number; z:number}) {
  return Math.abs(p.x) < 5 && p.z >= 2 && p.z < 10
}

export const roomSwitchRise = .42
export const nightstandTop = .645
export const lampPull = { x: -.112, y: .879, z: -.127 }
export const drape = {
  center: (picture.left + picture.right)/2, rail: 2.245, width: 2.26, hem: .652, height: 2.49,
}
export function curtainScale(y: number, draw: number) {
  const gather = .292 - .155*Math.exp(-((y-1.25)**2)*3.5)
  return gather + (1-gather)*draw
}

// The cloth gathers at the tieback. Test its width at the actual ray height
// so the gaps beside the hems keep giving access to the sliding window.
export class CurtainPanel {
  readonly kind = 'fixture'
  readonly label = 'Rèm cửa'
  readonly id: string
  readonly x: number
  readonly z = 2.2
  readonly w = drape.width
  readonly d = .04
  readonly h = drape.height
  readonly base = drape.hem
  readonly side: number
  draw = 0

  constructor(side: -1 | 1) {
    this.side = side
    this.id = side < 0 ? 'curtain-left' : 'curtain-right'
    this.x = drape.center + side*(drape.rail - drape.width/2)
  }

  covers(x: number, y: number) {
    return drape.rail - this.side*(x - drape.center) <= drape.width*curtainScale(y, this.draw)
  }
}

export const ivyPot = { x:picture.left, z:1.46, radius:.207 }
// The hips follow the long axis (+X) with the knees tucked slightly
// towards the pane. Turn the head another 39.5 degrees towards the water.
export const seatHeading = -79*Math.PI/180
export const windowEye = { x:-2.222, y:1.36, z:2.438, yaw:seatHeading+39.5*Math.PI/180, pitch:-.155 }
export const windowTray = { x:-.70, z:2.55, width:.88, depth:.75 }
export const radioPosition = { x:-.535, z:2.515, yaw:-1.24, base:.704, scale:.84 }
export const teacup = { x:-.999, z:2.512, base:radioPosition.base }
export const sash = { x: -2.6, z: 9.77, travel: 1.64 }
export const dresser = { x: .12, z: 9.5 }
export const chimney = { x: 4.36, z: 4.04, outlet: 6.74 }
export const diningChairs = [
  {id:'spindle-front', z:5.105}, {id:'spindle', z:5.84}, {id:'spindle-back', z:6.575},
]
export const mattress = { x: 2.62, z: 8.64, width: 1.68, length: 2.18, top: .61 }
export const bedside = {
  pillow: { x: mattress.x-.39, z: mattress.z+.71, y: mattress.top+.14 },
  hem: { x: mattress.x-.63, z: mattress.z+.24, y: mattress.top+.166 },
  lying: { x: mattress.x-.39, z: mattress.z+.66, y: 1.14, yaw: .281, pitch: .016 },
  sitting: { x: mattress.x-.67, z: mattress.z-.13, y: 1.38, yaw: .36, pitch: -.105 },
  feet: { x: mattress.x-1.075, z: mattress.z-.13, y: 0 },
  feetRight: { x: mattress.x+1.075, z: mattress.z-.13, y: 0 },
  exits: [-1,1].map(side => ({ x: mattress.x+side*1.27, z: mattress.z-.13 })),
}
export const traySlots = [
  { x:-2.84, z:3.38 }, { x:-1.92, z:3.38 },
  { x:.86, z:3.48 }, { x:-.94, z:7.4 },
]

export const aquariumAnchor = { x: 4.59, z: 6.65, y: .015 } as const
