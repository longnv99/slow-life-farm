import { aquariumAnchor, chimney, diningChairs, dresser, entry, mattress, nightstandTop, picture } from './cabin'

export const land = { half: 75, level: 0.48, lakeZ: -37, radius: 24, dockEnd: -19, trail: 4.8 }
export const player = {
  fov: 70,
  speed: 2.65,
  run: 4.8,
  acceleration: 13.25,
  braking: 15.9,
  runBraking: 24,
  walkStride: 1.12,
  runStride: 1.48,
  maxStep: 0.18,
  maxSlope: 25,
  height: 1.8,
  radius: 0.32,
  eye: 1.65,
  reach: 2.5,
  jump: 3.05,
  gravity: 11,
  pitchLimit: 1.42,
  initialPitch: -0.105,
}
export const tools = ['Bàn tay', 'Cuốc', 'Túi hạt', 'Bình tưới', 'Giỏ tre', 'Cần câu'] as const

export function generator(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export type Point = { x: number; z: number }
export function radius(angle: number) {
  return land.radius + Math.sin(angle * 3) * 1.45 + Math.sin(angle * 5) * 0.83 + Math.sin(angle * 8) * 0.54
}
export function bank(x: number, z: number) {
  const dz = z - land.lakeZ
  return Math.hypot(x, dz) - radius(Math.atan2(x, dz))
}
export function lakeside(angle: number, offset: number): [number, number] {
  const r = radius(angle) + offset
  return [Math.sin(angle) * r, land.lakeZ + Math.cos(angle) * r]
}

export const paths: [number, number][][] = [
  [
    [entry.x, 2],
    [entry.x, 0],
    [0, 0],
    [0, -12],
  ],
  [
    [-18, 4],
    [-18, -4],
    [-12, -5],
    [0, -5],
    [12, -5],
    [25, -4],
    [25, 9],
  ],
  [
    [-18, -3],
    [-25, 0],
    [-29, 6],
    [-29, 26],
  ],
  [
    [-29, 10],
    [-24, 10.6],
    [-23, 12.2],
    [-12, 12.2],
    [-8, 12],
    [-8, -4],
  ],
  [
    [14, -5],
    [14, 13],
  ],
  [
    [14, 6],
    [19, 6],
    [19, 3],
    [25, 3],
  ],
  [
    [6, -5],
    [7, 6],
    [7, 20],
    [19, 20],
    [19, 2],
  ],
  [
    [-12, -5],
    [-14, -12],
  ],
  [
    [14, -5],
    [16, -12],
  ],
]
export const trail = Array.from({ length: 161 }, (_, i) => lakeside((i * Math.PI) / 80, land.trail))

export const sites = [
  { name: 'Hiên nhà', x: 0, z: 0 },
  { name: 'Nhà gỗ', x: 0, z: 6 },
  { name: 'Bến câu', x: 0, z: -17 },
  { name: 'Vườn rau', x: 14, z: 0 },
  { name: 'Nhà kính', x: 14, z: 14 },
  { name: 'Sân gà', x: 25, z: 7 },
  { name: 'Kho dụng cụ', x: -18, z: 5 },
  { name: 'Quầy ven đường', x: -9, z: -3 },
  { name: 'Đồng cỏ', x: -29, z: 20 },
  { name: 'Ghế ven hồ', x: 0, z: -66 },
]

export const buildings = [
  { id: 'cabin', x: 0, z: 6, w: 10, d: 8, h: 3.6, door: entry.width, color: '#a46841', roof: '#365354' },
  { id: 'store', x: -18, z: 6, w: 9, d: 9, h: 4, door: 4, color: '#9f4730', roof: '#41494a' },
  { id: 'glass', x: 14, z: 14, w: 8, d: 8, h: 2.8, door: 2, color: '#647969', roof: '#a5ccc0' },
  { id: 'coop', x: 25, z: 12, w: 6, d: 5, h: 2.55, door: 1.7, color: '#c58a47', roof: '#873f30' },
]

export type Kind =
  | 'animal'
  | 'fixture'
  | 'gate'
  | 'broom'
  | 'wall'
  | 'post'
  | 'lamp'
  | 'fence'
  | 'pine'
  | 'bench'
  | 'bed'
  | 'table'
  | 'counter'
  | 'crate'
  | 'nest'
  | 'stall'
  | 'sign'
  | 'plot'
  | 'trough'
  | 'stone'
  | 'rope'
  | 'planter'
export type Body = Point & {
  id: string
  kind: Kind
  w: number
  d: number
  h: number
  base?: number
  yaw?: number
  label?: string
  note?: string
  aimPart?: Body
}
export const bodies: Body[] = []
function add(
  kind: Kind,
  id: string,
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  label = '',
  note = '',
) {
  bodies.push({ kind, id, x, z, w, d, h, label, note })
}

for (const { id, x, z, w, d, h, door } of buildings) {
  if (id === 'cabin') {
    const { left, right, z: face } = picture
    const jamb = entry.x-entry.width/2, stop = entry.x+entry.width/2
    add('wall', 'cabin-cheek', (-5+left)/2, face, left+5, .2, h)
    add('wall', 'cabin-mullion', (right+jamb)/2, face, jamb-right, .2, h)
    add('wall', 'cabin-return', (5+stop)/2, face, 5-stop, .2, h)
    // One continuous, unlabelled LOS and movement proxy. Only the two
    // spandrels are opaque. The doorway has no floor-level static proxy.
    add('wall', 'cabin-picture', (right+left)/2, face, right-left, .2, h)
    add('wall', 'cabin-back-left', -4.2, 10, 1.6, .2, h)
    add('wall', 'cabin-back-right', 1.6, 10, 6.8, .2, h)
    add('wall', 'cabin-sill', -2.6, 10, 1.6, .2, 1)
    bodies.push({ kind: 'wall', id: 'cabin-lintel', x: -2.6, z: 10, w: 1.6, d: .2, base: 2.3, h: 1.3 })
  } else add('wall', id + '-back', x, z + d / 2, w, 0.2, h)
  for (const s of [-1, 1]) {
    add('wall', id + '-side' + s, x + (s * w) / 2, z, 0.2, d, h)
    if (id !== 'cabin') add('wall', id + '-front' + s, x + (s * (w + door)) / 4, z - d / 2, (w - door) / 2, 0.2, h)
  }
}
for (const s of [-1, 1]) {
  for (const x of [2.1, 4.8]) add('post', 'porch' + s * x, x * s, -1.45, .35, .35, 3.19)
  add('planter', 'flowerpot' + s, 3.61 * s, -1.14, 0.69, 0.69, .72)
  add('fence', 'porch-side' + s, 4.8 * s, 0.22, 0.13, 3.3, 0.9)
  add('fence', 'porch-front' + s, 3.45 * s, -1.45, 2.7, 0.14, 0.9)
  add('rope', 'dock' + s, 1.35 * s, -15.35, 0.34, 6.65, 1)
}
add('lamp', 'porch-light', 1.26, -1.8, 0.38, 0.38, 1.72, 'Đèn hiên')
add('lamp', 'dock-light', -1.35, -18.55, 0.35, 0.35, 1.56, 'Đèn bến')
export const rusticArmX = -.445
const trailPost: Body = {
  kind:'lamp', id:'trail-light', x:1.7, z:-10.5, w:.38, d:.38, h:1.72, label:'Đèn lối mòn',
}
// The .23 m oil tank swings up to .09 m either side of the hook. Keep its
// selection envelope off the floor and out of the movement obstacle list.
trailPost.aimPart = { ...trailPost, x:trailPost.x+rusticArmX, base:.8, h:.46, w:.42, d:.42 }
bodies.push(trailPost)
add(
  'table',
  'tea',
  -3.35,
  0.32,
  1.52,
  0.85,
  0.84,
  'Bàn trà',
  'Từ hiên nhìn thẳng ra bến, con đường đất ôm trọn vòng hồ.',
)
add('bench', 'porch-seat', 3.7, 1.28, 1.76, .74, 1.1, 'Ghế hiên')
add('bench', 'window-seat', (picture.left+picture.right)/2, 2.55, 4.23, .82, .61, 'Ghế cửa sổ')
add('fixture', 'library', -4.16, 2.45, 1.07, .53, 2.98, 'Kệ sách')
add('bench', 'fireside', 1.23, 5, .93, .93, .98, 'Ghế bên lò')
add('bench', 'sofa', 2.56, 6.055, 1.86, .92, .89, 'Sofa')
add('fixture', 'hearth', chimney.x, chimney.z, 1.02, 2.06, 1.72, 'Lò sưởi')
add('table', 'coffee-table', 2.86, 5.06, 1.12, 1, .52, 'Bàn trà')
// C keeps the two original end anchors. The cabinet leaves 84.5 cm beside the sofa.
add('fixture', 'shelf-front', 4.64, 5.66, .46, .54, .94, 'Kệ bên giường')
add('fixture', 'shelf-end', 4.64, 7.7, .46, .54, .94, 'Kệ bên giường')
add('fixture', 'aquarium', aquariumAnchor.x, aquariumAnchor.z, .51, 1.26, 1.32, 'Bể thủy sinh')
add('fixture', 'shelf-side', -2.99, 9.4, 3.6, .5, .94, 'Kệ cửa sổ')
add('table', 'cabinet', dresser.x, dresser.z, 1.65, .76, 1.06)
add('bed', 'bed', mattress.x, mattress.z, mattress.width, mattress.length, .84, 'Giường gỗ', 'Từ gối nhìn ra hồ qua khung kính.')
// The cabinet blocks the ray but only the lamp and its pull operate the light.
const nightstand: Body = {kind:'fixture', id:'nightstand', x:4.23, z:9.43, w:.62, d:.6, h:nightstandTop}
nightstand.aimPart = {...nightstand, base:nightstandTop, w:.44, d:.44, h:1.24-nightstandTop, label:'Đèn đầu giường'}
bodies.push(nightstand)
add('table', 'kitchen', -4.36, 5.36, 1.03, 4.44, .95, 'Bàn bếp', 'Kệ bếp bằng gỗ thông, mặt bàn còn thơm mùi gỗ.')
add('table', 'dining', -1.73, 5.84, 1, 2.14, .78, 'Bàn ăn')
for (const {id,z} of diningChairs) add('bench', id, -2.515, z, .55, .53, 1.055, 'Ghế bàn ăn')
add('bench', 'woven', -.97, 5.84, .48, 1.78, .52, 'Ghế dài')
add('counter', 'bench', -18, 9.5, 4, 1, 2.64, 'Bàn dụng cụ', 'Cuốc để sửa đất, bình tưới để chăm luống rau.')
export const meadowFence = { x:-29, z:14, halfWidth:12, depth:22 }
for (const s of [-1, 1]) {
  add('crate', 'crate' + s, -18 + s * 3, 6, 1.7, 3, 1.55, 'Thùng gỗ', 'Thùng thoáng khí để cất nông sản.')
  add('nest', 'nest' + s, 25 + s * 1.9, 13, 1.5, 1.4, 1.22, 'Ổ rơm', 'Ổ lót rơm khô trong góc kín gió.')
  add('fence', 'yard' + s, 25 + s * 5, 7.3, 0.16, 5.7, 1.03)
  add('fence', 'yardEntry' + s, 25 + s * 3, 4.5, 4, 0.16, 1.03)
  add('fence', 'yardBack' + s, 25 + s * 4, 9.5, 2, 0.16, 1.03)
  const { x, z, halfWidth, depth } = meadowFence
  add('fence', 'meadow' + s, x + s * halfWidth, z + depth/2, 0.2, depth, 1.2)
  add('fence', 'pasture' + s, x + s * 6.7, z, 10.6, 0.2, 1.2)
}
add('fence', 'meadowBack', meadowFence.x, meadowFence.z + meadowFence.depth, 2 * meadowFence.halfWidth, 0.2, 1.2)
add('trough', 'pond', 28, 7, 2.3, 0.92, 0.24, 'Máng nước')
add('trough', 'grain', 22, 7, 2.3, 0.92, 0.24, 'Máng thóc')
add('broom', 'broom', 25, 14.12, 0.72, 0.32, 1.56, 'Chổi rơm')
export function yardGate(open: boolean): Body {
  return { kind: 'gate', id: 'gate', x: open ? 23 : 25, z: 4.5, w: 1.96, d: 0.32, h: 1.12, label: 'Cổng sân' }
}
export const paddocks = { duck: 36, goat: -37, sheep: -29, cow: -21 }
export const glassDoor: Body = {
  kind: 'gate',
  id: 'glass-door',
  label: 'Nhà kính · Mở tại quầy',
  x: 14,
  z: 10,
  w: 2,
  d: 0.16,
  h: 2.58,
}
add('trough', 'valve', 14, 17.48, 0.7, 0.52, 1.16, 'Van tưới nhà kính')
for (const [key, x] of Object.entries(paddocks)) {
  const duck = key === 'duck'
  const z = duck ? 9 : 25
  const height = duck ? 0.22 : key === 'cow' ? 0.56 : 0.38
  add('trough', key + '-food', x - 2.17, z, 2.74, 0.8, height, duck ? 'Máng thóc' : 'Máng cỏ')
  add('trough', key + '-water', x + 2.17, z, 2.74, 0.8, height, 'Máng nước')
  add('broom', key + '-broom', x, z + (duck ? 5 : 9.7), 0.5, 0.35, 1.5, 'Chổi rơm')
  const back = duck ? 14.6 : 35
  add('fence', key + '-back', x, back, 7.6, 0.16, 1.4)
  for (const side of [-1, 1]) {
    add('fence', key + '-rail' + side, x + 3.8 * side, back - 2, 0.15, 4, 1.25)
    if (duck) {
      add('fence', 'ducks' + side, x + 3.8 * side, 6.3, 0.16, 8.6, 0.92)
      add('fence', 'pondFront' + side, x + 2.45 * side, 2, 2.7, 0.16, 0.92)
    }
  }
}
add('nest', 'nest-duck', 33.4, 13.4, 1.4, 1.3, 0.83, 'Ổ trứng vịt')
add(
  'stall',
  'stall',
  -10,
  -2.35,
  3.1,
  1.6,
  2.48,
  'Quầy nông sản',
  'Kho ở phía tây. Đi về phía đông để tới vườn rau.',
)
add('bench', 'north', 0, -68, 2.5, 0.8, 1.1, 'Ghế ven hồ', 'Bên kia mặt nước là hiên nhà.')
add('bench', 'east', 21, -52, 2.5, 0.8, 1.1, 'Ghế rừng thông', 'Từ bờ đông có thể nhìn về dãy núi xa.')
add(
  'sign',
  'garden',
  9,
  -3,
  1.6,
  0.24,
  1.65,
  'Vườn rau',
  'Nhà kính ở sau vườn. Mở thêm đất phía sân gà tại quầy ven đường.',
)
add('sign', 'barn', -25, 12, 1.7, 0.24, 1.65, 'Đồng cỏ', 'Đi qua cổng gỗ phía nam để vào bãi chăn.')
add(
  'sign',
  'lake',
  -2,
  -10.5,
  1.7,
  0.24,
  1.65,
  'Bến câu',
  'Từ đầu bến có hơn 25 m mặt nước trống hướng thẳng ra hồ.',
)
for (let row = 0; row < 4; row++)
  for (let col = 0; col < 6; col++) {
    const n = row * 6 + col + 1
    add(
      'plot',
      'plot-' + n,
      14 + (col - 2.5) * 1.46 + (col < 3 ? -0.72 : 0.72),
      -2 + row * 1.85,
      1.38,
      1.46,
      0.12,
      'Ô đất ' + String(n).padStart(2, '0'),
      'Đất trống',
    )
  }

for (let i = 0; i < 24; i++) {
  const side = i < 12 ? -1 : 1
  add(
    'plot',
    'plot-' + (25 + i),
    25 + side * (1.52 + (i % 3) * 1.46),
    -2.92 + Math.floor((i % 12) / 3) * 1.56,
    1.38,
    1.46,
    0.12,
    'Ô đất ' + (25 + i),
  )
}
for (let i = 0; i < 12; i++) {
  const col = i % 4
  add(
    'plot',
    'glass-' + (i + 1),
    14 + (col - 1.5) * 1.52 + (col < 2 ? -0.6 : 0.6),
    11.6 + Math.floor(i / 4) * 2.24,
    1.38,
    1.46,
    0.12,
    'Nhà kính · Ô ' + (i + 1),
  )
}
const random = generator(249)
function grove(x: number, z: number, size: number) {
  const w = size * 0.042
  add('pine', 'tree-' + bodies.length, x, z, w, w, size)
}
for (let i = 0; i < 520; i++) {
  const x = random() * 150 - 75,
    z = random() * 150 - 75
  if (
    bank(x, z) < 8 ||
    (Math.abs(x) < 42 && z < 22 && z > -19) ||
    (x < 0 && x > -46 && z > 0 && z < 41) ||
    (Math.abs(x) < 6 && z < -60)
  )
    continue
  grove(x, z, 6 + random() * 11)
}
for (const [x, z] of [
  [-6, -7],
  [7, -9],
  [8, 2],
  [20, -7],
  [-14, -8],
  [-12, 3],
  [21, 15],
  [-5, 12],
  [5, 11],
  [31, 0],
]) {
  grove(x!, z!, 9 + random() * 5)
}
for (let i = 0; i < 145; i++) {
  const [x, z] = lakeside(random() * Math.PI * 2, random() * 1.65 + 0.25)
  if (Math.abs(x) < 3 && z > -30) continue
  const w = 0.32 + random() * 1.35
  add('stone', 'rock-' + i, x, z, w, w * 0.83, w * (0.32 + random() * 0.23))
}
