import { adjust, type Inventory } from '../inventory/items'
import type { Farm, Result } from '../farm/farm'
import type { Point } from '../world/layout'
import { care, species, residents } from './config'
import { add, pending, type Herd } from './herd'

export function nestFor(i: number) {
  return residents[i]!.nest
}
export const inNest = (h: Herd, id: string) =>
  h.animals.reduce((sum, a, i) => sum + (nestFor(i) === id ? pending(a) : 0), 0)

export function hint(h: Herd, id: string) {
  if (id === 'grain') return 'Thêm thóc · ' + h.food + '/' + h.animals.length
  if (id === 'pond') return 'Châm nước · ' + h.water + '/' + h.animals.length
  if (id === 'broom') return 'Dọn chuồng'
  if (id === 'gate') return h.open ? 'Đóng cổng' : 'Mở cổng'
  if (id === 'nest-1' || id === 'nest1') return 'Nhặt trứng · ' + inNest(h, id)
  const a = h.animals.find((a) => a.id === id)
  return a ? 'Vuốt ve · ' + a.name : ''
}

export function tend(f: Farm, id: string, time: number, eye: Point): Result {
  const h = f.herd
  const deny = (message: string): Result => ({ ok: false, message })
  const done = (herd: Herd, message: string, inventory = f.inventory): Result => ({
    ok: true,
    message,
    farm: { ...f, herd, inventory },
  })
  if (id === 'grain' || id === 'pond') {
    const key = id === 'grain' ? 'food' : 'water'
    if (h[key] === h.animals.length) return deny('Máng đã đầy')
    return done(
      { ...h, [key]: h.animals.length },
      key === 'food' ? 'Đã đổ thóc vào máng' : 'Đã châm nước sạch',
    )
  }
  if (id === 'gate') {
    if (
      h.open &&
      (h.animals.some((a) => a.z < 5) || (Math.abs(eye.z - 4.5) < 0.5 && Math.abs(eye.x - 25) < 1.32))
    )
      return deny('Chờ cả đàn vào sân và lối đi trống')
    return done({ ...h, open: !h.open }, h.open ? 'Đã khép cổng' : 'Đã mở lối ra bãi cỏ')
  }
  if (id === 'broom') {
    const animals = h.animals.map((a) => ({ ...a, comfort: add(a.comfort, care.clean) }))
    return done({ ...h, animals }, 'Rơm mới · Đàn gà thấy dễ chịu hơn')
  }
  if (id === 'nest-1' || id === 'nest1') {
    const products: Inventory = {}
    let count = 0
    const animals = h.animals.map((a, i) => {
      if (nestFor(i) !== id || !pending(a)) return a
      const spec = species[a.species]
      const n = pending(a) * spec.yield
      count += n
      products[spec.product] = (products[spec.product] ?? 0) + n
      return { ...a, collected: a.produced }
    })
    if (!count) return deny('Ổ rơm chưa có trứng')
    const inventory = adjust(f.inventory, products)
    if (!inventory) return deny('Túi đầy · Trứng vẫn còn trong ổ')
    return done({ ...h, animals }, '+' + count + ' trứng gà vào túi', inventory)
  }
  const a = h.animals.find((a) => a.id === id)
  if (!a) return deny('Không tìm thấy vật nuôi')
  const left = a.petAt + care.cooldown - time
  if (left > 0) return deny('Vuốt ve lại sau ' + Math.ceil(left) + ' giây')
  const animals = h.animals.map((b) => (a === b ? { ...a, bond: add(a.bond, care.pet), petAt: time } : b))
  return done({ ...h, animals }, a.name + ' rúc vào tay bạn')
}
