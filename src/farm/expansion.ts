import { kinds, residents, species, regions, type Species } from '../animals/config'
import { newcomer } from '../animals/herd'
import { balance as b } from './config'
import { empty, type Farm, type Result } from './farm'

export type Purchase = { kind: 'expand'; id: string }
const barns = ['goat', 'sheep', 'cow'] as const
type Offer = { id: string; name: string; price: number; detail: string; blocked?: string }
export function housed(f: Farm, k: Species) {
  return k === 'chicken' || k === 'duck' || f.unlocks[k]
}
export function offers(f: Farm): Offer[] {
  const u = f.unlocks
  const list: Offer[] = [
    {
      id: 'land',
      name: '+' + b.extension + ' ô vườn',
      price: b.landPrice,
      detail: 'Phía sân gà · Đã mở ' + u.outside + '/' + b.outside,
      blocked: u.outside >= b.outside ? 'Đã mở hết đất' : '',
    },
    {
      id: 'greenhouse',
      name: 'Nhà kính',
      price: b.glassPrice,
      detail: '12 ô sau vườn · Che mưa, giữ ẩm lâu và có van tưới chung.',
      blocked: u.greenhouse ? 'Đã mở nhà kính' : '',
    },
  ]
  for (const k of barns)
    list.push({
      id: 'barn-' + k,
      name: 'Chuồng ' + species[k].name.toLowerCase(),
      price: species[k].barn,
      detail: 'Đồng cỏ sau kho · Mái trú và chỗ nghỉ cho ' + species[k].capacity + ' con.',
      blocked: u[k] ? 'Đã mở chuồng' : '',
    })
  for (const k of kinds) {
    const s = species[k]
    const n = f.herd.animals.filter((a) => a.species === k).length
    const next = residents.find((r) => r.species === k && r.slot === n)
    list.push({
      id: k,
      name: s.name + ' · ' + n + '/' + s.capacity,
      price: s.price,
      detail:
        (next ? next.name + ' · ' : '') +
        s.goods +
        ' ×' +
        s.yield +
        ' mỗi ' +
        s.minutes +
        ' phút. ' +
        (k === 'duck'
          ? 'Ổ rơm bên ao nhỏ cạnh sân gà.'
          : k === 'chicken'
            ? 'Nhặt tại ổ trong nhà gà.'
            : 'Chọn giỏ, giữ ' + s.hold + ' giây ở đồng cỏ.'),
      blocked: !housed(f, k) ? 'Mở chuồng trước' : !next ? 'Đã đủ đàn' : '',
    })
  }
  return list
}
export function purchase(f: Farm, id: string): Result {
  const offer = offers(f).find((o) => o.id === id)
  if (!offer || offer.blocked) return { ok: false, message: offer?.blocked || 'Không có ở quầy' }
  if (offer.price > f.money) return { ok: false, message: 'Chưa đủ tiền' }
  const farm = { ...f, unlocks: { ...f.unlocks }, money: f.money - offer.price }
  const barn = barns.find((k) => 'barn-' + k === id)
  if (barn) farm.unlocks[barn] = true
  else if (id === 'land' || id === 'greenhouse') {
    const glass = id === 'greenhouse'
    farm.plots = { ...f.plots }
    for (let i = 1; i <= (glass ? b.greenhouse : b.extension); i++) {
      const key = glass ? 'glass-' + i : 'plot-' + (f.unlocks.outside + i)
      farm.plots[key] = empty(key)
    }
    if (glass) farm.unlocks.greenhouse = true
    else farm.unlocks.outside += b.extension
  } else {
    const animals = f.herd.animals
    const r = residents.find((r) => r.species === id && !animals.some((a) => a.id === r.id))!
    const yard = regions[r.species]
    const spot = [r, ...yard.roam, ...yard.beds, ...yard.via].find((p) =>
      animals.every(
        (a) => Math.hypot(a.x - p.x, a.z - p.z) > species[a.species].radius + species[r.species].radius,
      ),
    )
    if (!spot) return { ok: false, message: 'Đợi lối vào chuồng trống' }
    farm.herd = { ...f.herd, animals: [...animals, { ...newcomer(r), x: spot.x, z: spot.z }] }
  }
  return { ok: true, farm, message: offer.name + ' · −' + offer.price + ' xu' }
}
