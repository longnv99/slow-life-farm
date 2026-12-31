import { balance, seed, varieties, crops } from '../farm/config'
import type { Farm, Result } from '../farm/farm'
import type { FishId } from '../fishing/config'
import { legacyCount } from '../fishing/specimens'
import { debitFish } from '../fishing/journal'
import { adjust, items } from './items'

export type Order = { kind: 'deposit' | 'withdraw' | 'buy' | 'sell'; id: string; quantity: number; confirmed?: boolean }
const cheapest = Math.min(...varieties.map((id) => crops[id].buy))
const deny = (message: string): Result => ({ ok: false, message })

export function needsSeeds(f: Farm) {
  return (
    f.money < cheapest &&
    !varieties.some((id) => f.inventory[seed(id)] || f.storage[seed(id)]) &&
    !Object.values(f.plots).some((p) => p.cropId)
  )
}

export function relief(f: Farm): Result {
  if (!needsSeeds(f)) return deny('Vẫn còn hạt, cây hoặc đủ tiền mua giống')
  const inventory = adjust(f.inventory, { [seed('lettuce')]: balance.relief })
  if (!inventory) return deny('Túi đầy · Cất bớt đồ để nhận hạt')
  return { ok: true, farm: { ...f, inventory }, message: 'Tặng ' + balance.relief + ' hạt xà lách' }
}

export function trade(f: Farm, { kind, id, quantity, confirmed }: Order): Result {
  const item = items.get(id)
  if (!item || !Number.isSafeInteger(quantity) || quantity < 1)
    return deny('Vật phẩm hoặc số lượng không hợp lệ')
  if (item.category === 'fish') {
    if (kind === 'sell' && !confirmed) return deny('Hãy xác nhận trước')
    if (quantity > legacyCount(f, id, kind === 'withdraw' ? 'storage' : 'bag'))
      return deny('Chọn từng cá thể')
  }
  const name = quantity + ' ' + item.name.toLowerCase()
  if (kind === 'deposit' || kind === 'withdraw') {
    const put = kind === 'deposit'
    if ((put ? f.inventory : f.storage)[id]! < quantity) return deny('Không đủ vật phẩm để chuyển')
    const delta = put ? quantity : -quantity
    const storage = adjust(f.storage, { [id]: delta }, balance.storageSlots)
    const inventory = adjust(f.inventory, { [id]: -delta })
    if (!storage) return deny('Kho đầy · Đồ vẫn ở trong túi')
    if (!inventory) return deny('Túi đầy · Đồ vẫn ở trong kho')
    return { ok: true, farm: { ...f, inventory, storage }, message: (put ? 'Đã cất ' : 'Đã lấy ') + name }
  }
  if (kind !== 'buy' && kind !== 'sell') return deny('Giao dịch không hợp lệ')
  const price = item[kind]
  if (price === null) return deny('Quầy không giao dịch món này')
  const buy = kind === 'buy'
  const amount = price * quantity
  const money = f.money + (buy ? -amount : amount)
  if (!Number.isSafeInteger(amount) || !Number.isSafeInteger(money)) return deny('Vượt giới hạn giao dịch')
  if (money < 0) return deny('Chưa đủ tiền')
  const inventory = adjust(f.inventory, { [id]: buy ? quantity : -quantity })
  if (!inventory) return deny(buy ? 'Túi đầy · Chưa trừ tiền' : 'Trong túi không đủ đồ để bán')
  let journal = f.journal
  if (!buy && item.category === 'fish') {
    const next = debitFish(journal, id as FishId, 'sold', quantity)
    if (!next) return deny('Số cá không khớp với sổ')
    journal = next
  }
  return {
    ok: true,
    farm: { ...f, inventory, money, journal },
    message: (buy ? 'Đã mua ' : 'Đã bán ') + name + ' · ' + (buy ? '−' : '+') + amount + ' xu',
  }
}
