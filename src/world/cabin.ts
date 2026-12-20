// Metres above the cabin floor. Local +Z points from the lake to the pillows.
// The two views of the facade share these cuts, including the fixed glazing.
export const entry = { x: 2.18, z: 2.15, width: 2, leaf: 1.84, grip: -.68 }
export const picture = { left: -3.58, right: .82, sill: .56, head: 3.06, z: 2 }
export const sash = { x: -2.6, z: 9.77, travel: 1.64 }
export const dresser = { x: .12, z: 9.5 }
export const chimney = { x: 4.36, z: 4.04 }
export const mattress = { x: 2.68, z: 8.64, width: 1.74, length: 2.24, top: .61 }
export const bedside = {
  pillow: { x: mattress.x-.39, z: mattress.z+.71, y: mattress.top+.14 },
  hem: { x: mattress.x-.72, z: mattress.z+.22, y: mattress.top+.1 },
  lying: { x: mattress.x-.39, z: mattress.z+.66, y: 1.07, yaw: .49, pitch: .065 },
  sitting: { x: mattress.x-.67, z: mattress.z-.13, y: 1.38 },
  feet: { x: mattress.x-1.09, z: mattress.z-.13, y: 0 },
  exits: [-1,1].map(side => ({ x: mattress.x+side*1.32, z: mattress.z-.13 })),
}
export const traySlots = [
  { x:-2.84, z:3.38 }, { x:-1.92, z:3.38 },
  { x:.86, z:3.48 }, { x:-.94, z:7.4 },
]
