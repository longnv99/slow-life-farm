import { adjust, type Inventory } from '../inventory/items'
import type { Farm, Result } from '../farm/farm'
import type { Point } from '../world/layout'
import { care, species, resident, kinds, type Species } from './config'
import { add, fill, supplies, pending, type Herd } from './herd'

export function station(id: string) {
  const k: Species | undefined = ['grain', 'pond', 'broom'].includes(id)
    ? 'chicken'
    : kinds.find((k) => [k + '-food', k + '-water', k + '-broom'].includes(id))
  if (!k) return
  const key = id.endsWith('broom') ? 'clean' : id === 'pond' || id.endsWith('water') ? 'water' : 'food'
  return { k, key } as const
}
export const inNest = (h: Herd, id: string) =>
  h.animals.reduce((sum, a) => sum + (resident(a.id).nest === id ? pending(a) : 0), 0)

export function collect(f: Farm, id: string, produced: number, held: number): Result {
  const a = f.herd.animals.find((a) => a.id === id)
  if (!a || !pending(a) || a.produced !== produced) return { ok: false, message: 'Chưa có sản phẩm' }
  const spec = species[a.species]
  if (!spec.hold || held < spec.hold) return { ok: false, message: 'Chưa thu xong' }
  const n = pending(a) * spec.yield
  const inventory = adjust(f.inventory, { [spec.product]: n })
  if (!inventory) return { ok: false, message: 'Túi đầy · Sản phẩm vẫn còn' }
  const animals = f.herd.animals.map((b) => (a === b ? { ...a, collected: produced } : b))
  return {
    ok: true,
    farm: { ...f, inventory, herd: { ...f.herd, animals } },
    message: '+' + n + ' ' + spec.goods.toLowerCase() + ' vào túi',
  }
}

export function hint(h: Herd, id: string) {
  const place = station(id)
  if (place) {
    const { k, key } = place
    if (key === 'clean') return 'Dọn chuồng'
    const n = h.animals.filter((a) => a.species === k).length
    return (
      (key === 'water' ? 'Châm nước' : species[k].hold ? 'Thêm cỏ' : 'Thêm thóc') +
      ' · ' +
      supplies(h, k)[key] +
      '/' +
      n
    )
  }
  if (id === 'gate') return h.open ? 'Đóng cổng' : 'Mở cổng'
  if (id === 'nest-1' || id === 'nest1' || id === 'nest-duck') return 'Nhặt trứng · ' + inNest(h, id)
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
  const place = station(id)
  if (place) {
    const { k, key } = place
    const n = h.animals.filter((a) => a.species === k).length
    if (!n) return deny('Đón vật nuôi tại quầy ven đường')
    if (key === 'clean') {
      const animals = h.animals.map((a) =>
        a.species === k ? { ...a, comfort: add(a.comfort, care.clean) } : a,
      )
      return done({ ...h, animals }, 'Rơm mới · Đàn ' + species[k].name.toLowerCase() + ' thấy dễ chịu hơn')
    }
    if (supplies(h, k)[key] === n) return deny('Máng đã đầy')
    return done(
      fill(h, k, key, n),
      key === 'water' ? 'Đã châm nước sạch' : species[k].hold ? 'Đã thêm cỏ khô' : 'Đã đổ thóc vào máng',
    )
  }
  if (id === 'gate') {
    if (
      h.open &&
      (h.animals.some((a) => a.species === 'chicken' && a.z < 5) ||
        (Math.abs(eye.z - 4.5) < 0.5 && Math.abs(eye.x - 25) < 1.32))
    )
      return deny('Chờ cả đàn vào sân và lối đi trống')
    return done({ ...h, open: !h.open }, h.open ? 'Đã khép cổng' : 'Đã mở lối ra bãi cỏ')
  }
  if (id === 'nest-1' || id === 'nest1' || id === 'nest-duck') {
    const products: Inventory = {}
    let count = 0
    const animals = h.animals.map((a) => {
      if (resident(a.id).nest !== id || !pending(a)) return a
      const spec = species[a.species]
      const n = pending(a) * spec.yield
      count += n
      products[spec.product] = (products[spec.product] ?? 0) + n
      return { ...a, collected: a.produced }
    })
    if (!count) return deny('Ổ rơm chưa có trứng')
    const inventory = adjust(f.inventory, products)
    if (!inventory) return deny('Túi đầy · Trứng vẫn còn trong ổ')
    return done(
      { ...h, animals },
      '+' + count + (id === 'nest-duck' ? ' trứng vịt vào túi' : ' trứng gà vào túi'),
      inventory,
    )
  }
  const a = h.animals.find((a) => a.id === id)
  if (!a) return deny('Không tìm thấy vật nuôi')
  const left = a.petAt + care.cooldown - time
  if (left > 0) return deny('Vuốt ve lại sau ' + Math.ceil(left) + ' giây')
  const animals = h.animals.map((b) => (a === b ? { ...a, bond: add(a.bond, care.pet), petAt: time } : b))
  return done({ ...h, animals }, a.name + ' rúc vào tay bạn')
}
