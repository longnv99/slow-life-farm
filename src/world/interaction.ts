import { bank, sites, tools } from './layout'
import { targetAt, type Pose } from './navigation'
import type { Command } from '../input/input'

export function location(p: Pose) {
  let nearest = sites[0]!,
    distance = Infinity
  for (const site of sites) {
    const d = Math.hypot(site.x - p.x, site.z - p.z)
    if (d < distance) {
      nearest = site
      distance = d
    }
  }
  if (Math.abs(p.x) < 5 && p.z >= 2 && p.z < 10) return 'Nhà gỗ'
  if (p.x > 19 && p.x < 31 && p.z >= -1 && p.z < 15) return 'Sân gà'
  if (p.x > -24 && p.x < -13 && p.z >= -6 && p.z < 11) return 'Kho dụng cụ'
  if (p.x >= -13 && p.x <= -7 && p.z >= -6 && p.z < 1) return 'Quầy ven đường'
  if (p.x > 8 && p.x <= 19 && p.z >= -6 && p.z < 7) return 'Vườn rau'
  if (distance < 6 || (p.x > -41 && p.x < -17 && p.z > 14 && p.z < 36)) {
    return distance < 6 ? nearest.name : 'Đồng cỏ'
  }
  if (bank(p.x, p.z) < 8) return 'Đường ven hồ'
  return Math.abs(p.x) < 34 && p.z > -12 && p.z < 22 ? 'Đường làng' : 'Rừng thông'
}

export const tips = [
  'Hướng tâm vào vật ở gần để xem.',
  'Cuốc dùng để xới ô đất trống.',
  'Gieo hạt trên đất đã xới.',
  'Bình tưới dùng để giữ ẩm cho luống.',
  'Giỏ tre đựng rau đến kỳ thu hoạch.',
  'Đứng ở đầu bến, nhìn ra mặt hồ.',
]

export class Interaction {
  slot = 0
  unlit = new Set<string>()
  private message = ''
  private remaining = 0

  update(pose: Pose, command: Command | undefined, dt: number) {
    this.remaining -= dt
    if (command === undefined) return
    if (command === 'cancel') {
      this.slot = this.remaining = 0
      return
    }
    this.remaining = 2.8
    if (typeof command === 'number') {
      if (Number.isInteger(command) && tools[command]) this.slot = command
      this.message = tools[this.slot]!
      this.remaining = 1.1
      return
    }
    const body = targetAt(pose)
    if (body?.kind === 'lamp') {
      if (!this.unlit.delete(body.id)) this.unlit.add(body.id)
      this.message = this.unlit.has(body.id) ? 'Đã tắt đèn' : 'Đã thắp đèn'
    } else if (body?.kind === 'plot') {
      this.message = body.note + (this.slot ? ' · ' + tips[this.slot] : ' · Chưa gieo hạt')
    } else {
      this.message = body?.note || tips[this.slot]!
    }
  }

  hud(pose: Pose) {
    const body = targetAt(pose)
    const action = body?.kind === 'lamp' ? (this.unlit.has(body.id) ? 'Thắp' : 'Tắt') : 'Xem'
    return {
      slot: this.slot,
      area: location(pose),
      message: this.remaining > 0 ? this.message : '',
      prompt: body ? action + ' · ' + body.label : '',
    }
  }
}
