import { species } from '../animals/config'
import { pending } from '../animals/herd'
import { bank, sites, tools } from './layout'
import { targetAt, type Pose } from './navigation'
import type { Command, Supply } from '../input/input'
import { balance, crops, varieties } from '../farm/config'
import type { FarmSession } from '../farm/session'
import { hint } from '../animals/actions'
import { behavior } from '../animals/ai'
import { clearCast, fishingSpot } from '../fishing/cast'
import { rod } from '../fishing/config'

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
  if (p.x >= 19 && p.x <= 30 && p.z < 2.5 && p.z >= -3.7) return 'Vườn rau'
  if (p.x >= 31 && p.x < 41 && p.z >= 1 && p.z < 16) return 'Ao vịt'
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
  supply: Supply = 'lettuce'
  private farm: FarmSession | undefined
  private pouring = false
  private gathering?: { id: string; index: number; produced: number; elapsed: number; duration: number }

  interrupt() {
    if (this.gathering) this.farm?.agents[this.gathering.index]?.collect(false)
    delete this.gathering
    this.pouring = false
  }

  constructor(farm?: FarmSession) {
    this.farm = farm
  }
  unlit = new Set<string>()
  private message = ''
  private remaining = 0

  update(pose: Pose, command: Command | undefined, dt: number, held = false, toggleUse = false) {
    if (!this.farm?.inventoryPending) this.remaining -= dt
    const active = toggleUse && (this.pouring || !!this.gathering)
    if (command === 'stopTool' || (active && command === 'act')) {
      this.interrupt()
      this.message = 'Đã dừng'
      this.remaining = 1
      return
    }
    if (active) held = true
    if (!held || command !== undefined) this.pouring = false
    const gathering = this.gathering
    if (gathering && this.farm) {
      if (!held || command !== undefined || targetAt(pose, this.farm.targets())?.id !== gathering.id) {
        this.interrupt()
        this.remaining = 1.1
        this.message = 'Đã dừng · Sản phẩm vẫn còn'
      } else {
        gathering.elapsed += dt
        if (gathering.elapsed + 1e-8 >= gathering.duration) {
          this.message = this.farm.gather(gathering.id, gathering.produced, gathering.duration)
          this.remaining = 2
          this.interrupt()
        }
        return
      }
    }
    const line = this.farm?.fishing
    if (
      line &&
      this.farm &&
      (line.phase !== 'Idle' || (this.slot === 5 && command === 'act' && fishingSpot(pose)))
    ) {
      this.remaining = 0
      if (command === 'cancel') {
        line.cancel()
        return
      }
      if (typeof command === 'number' || typeof command === 'object') {
        if (line.phase === 'Caught' || command === this.slot) return
        line.cancel()
      } else {
        this.farm.angle(pose, dt, command === 'act', held)
        return
      }
    }
    if (command === undefined && !this.pouring) return
    if (command === 'cancel') {
      this.slot = this.remaining = 0
      return
    }
    if (typeof command === 'number' || typeof command === 'object') {
      if (typeof command === 'object') {
        this.supply = command.supply
        this.slot = 2
      } else if (command === 2 && this.slot === 2) {
        const items: Supply[] = [...varieties, 'fertilizer']
        this.supply = items[(items.indexOf(this.supply) + 1) % items.length]!
      } else if (Number.isInteger(command) && tools[command]) this.slot = command
      this.message = this.slot === 2 ? '' : tools[this.slot]!
      this.remaining = 1.1
      return
    }
    const body = targetAt(pose, this.farm?.targets())
    if (command === undefined) {
      const plot = body && this.farm?.farm.plots[body.id]
      if (
        plot?.tilled &&
        plot.moisture < 100 &&
        this.farm &&
        this.farm.time - plot.wateredAt >= balance.cooldown
      ) {
        this.message = this.farm.perform(plot.id, 'water', 'lettuce')
        this.remaining = 0.8
      }
      return
    }
    this.remaining = 2.8
    const index = this.farm?.farm.herd.animals.findIndex((a) => a.id === body?.id) ?? -1
    const animal = this.farm?.farm.herd.animals[index]
    if (this.farm && animal && this.slot === 4 && species[animal.species].hold) {
      const duration = species[animal.species].hold
      if (!pending(animal)) this.message = 'Chưa có sản phẩm'
      else if (this.farm.agents[index]!.mode === 'sleep') this.message = 'Để ' + animal.name + ' ngủ'
      else if ((!held && !toggleUse) || this.farm.status !== 'ready') this.message = 'Giữ ' + duration + ' giây để thu'
      else {
        this.farm.agents[index]!.collect(true)
        this.gathering = { id: animal.id, produced: animal.produced, elapsed: 0, duration, index }
        this.remaining = 0
      }
    } else if (this.farm && body?.id === 'valve') this.message = this.farm.irrigate()
    else if (this.farm && body?.id === 'glass-door') this.message = 'Mở nhà kính tại quầy ven đường'
    else if (body && this.farm && hint(this.farm.farm.herd, body.id)) {
      this.message = this.farm.care(body.id, pose)
      this.remaining = 1.9
    } else if (this.farm && (body?.kind === 'stall' || body?.kind === 'crate')) {
      this.remaining = 0
      this.farm.visit(body.kind === 'stall' ? 'shop' : 'storage')
    } else if (body?.kind === 'lamp') {
      if (!this.unlit.delete(body.id)) this.unlit.add(body.id)
      this.message = this.unlit.has(body.id) ? 'Đã tắt đèn' : 'Đã thắp đèn'
    } else if (body?.kind === 'plot') {
      const action = [null, 'till', this.supply === 'fertilizer' ? 'feed' : 'sow', 'water', 'pick'] as const
      const use = action[this.slot]
      this.pouring = (held || toggleUse) && use === 'water'
      this.remaining = 1.6
      this.message =
        use && this.farm
          ? this.farm.perform(body.id, use, this.supply === 'fertilizer' ? 'lettuce' : this.supply)
          : this.slot === 5
            ? tips[5]!
            : 'Cuốc · Túi hạt · Bình tưới · Giỏ'
    } else {
      this.message = body?.note || tips[this.slot]!
    }
  }

  hud(pose: Pose) {
    const line = this.farm?.fishing
    const ready = this.slot === 5 && fishingSpot(pose)
    const fishing =
      line && (ready || line.phase !== 'Idle')
        ? {
            phase: line.phase,
            distance: line.phase === 'Idle' ? rod.max : line.phase === 'Charging' ? line.cast : line.distance,
            valid:
              line.phase === 'Idle' || line.phase === 'Charging'
                ? clearCast(pose, line.phase === 'Idle' ? rod.max : line.cast)
                : line.valid,
            failure: line.failure,
            tension: line.tension,
            danger: line.danger,
            surge: line.surge,
            winding: line.winding,
            remaining: line.window - line.elapsed,
            locked: line.locked,
            nibble: line.phase === 'Waiting' && line.wait - line.elapsed < 1.4,
          }
        : null
    const receipt = this.farm?.inventoryPending
      ? this.farm.status === 'error'
        ? 'Chưa lưu được túi đồ'
        : 'Đang lưu túi đồ…'
      : this.message
    const body = fishing ? undefined : targetAt(pose, this.farm?.targets())
    const animal =
      body?.kind === 'animal' ? this.farm?.farm.herd.animals.findIndex((a) => a.id === body.id) : undefined
    const activity = animal !== undefined ? this.farm?.agents[animal]?.mode : undefined
    const a = animal === undefined ? undefined : this.farm?.farm.herd.animals[animal]
    const product = a && species[a.species]
    const care =
      body?.id === 'valve'
        ? 'Tưới toàn bộ nhà kính'
        : product?.hold && this.slot === 4
          ? (a?.species === 'sheep' ? 'Xén len' : 'Vắt sữa') + ' · Giữ ' + product.hold + ' giây'
          : body && this.farm
            ? hint(this.farm.farm.herd, body.id)
            : ''
    const plotId = body?.kind === 'plot' ? body.id : ''
    const seed = this.supply === 'fertilizer' ? 'Bón phân' : 'Gieo ' + crops[this.supply].name.toLowerCase()
    const action =
      body?.kind === 'stall'
        ? 'Mua bán'
        : body?.kind === 'crate'
          ? 'Mở kho'
          : body?.kind === 'lamp'
            ? this.unlit.has(body.id)
              ? 'Thắp'
              : 'Tắt'
            : plotId
              ? ['Xem', 'Xới đất', seed, 'Giữ để tưới', 'Thu hoạch', 'Xem'][this.slot]
              : 'Xem'
    return {
      usingTool: !!this.gathering || this.pouring,
      gathering: this.gathering ? this.gathering.elapsed / this.gathering.duration : 0,
      animal: animal ?? -1,
      fishing,
      activity:
        product?.hold && activity === 'eat'
          ? 'Ăn cỏ'
          : product?.hold && activity === 'food'
            ? 'Tìm cỏ'
            : activity
              ? behavior[activity]
              : '',
      plotId,
      supply: this.supply,
      slot: this.slot,
      area: location(pose),
      message: fishing
        ? ''
        : this.remaining > 0
          ? receipt
          : this.slot === 5 && !body
            ? 'Đến đầu bến hoặc đứng sát bờ hồ'
            : '',
      prompt:
        activity === 'sleep'
          ? 'Để ' + body?.label + ' ngủ'
          : care
            ? care
            : plotId && !this.farm?.farm.plots[plotId]
              ? 'Mở rộng tại quầy ven đường'
              : body
                ? action + ' · ' + body.label
                : '',
    }
  }
}
