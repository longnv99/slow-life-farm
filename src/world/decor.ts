import { entry } from './cabin'
import { decorations, slots, type Placement } from '../farm/homestead'
import { bodies, player, type Body } from './layout'
import { gap, nearby, type Pose } from './navigation'
import { clearPlacement } from './target'

export type Ornament = Placement['id']
export const names: Record<Ornament, string> = {
  vase: 'Bình cúc', planter: 'Sen đá', rug: 'Thảm dệt nhỏ', cushion: 'Gối thêu',
  clock: 'Đồng hồ gỗ', painting: 'Tranh đồi thông', basket: 'Giỏ quýt', books: 'Sách cũ',
  lantern: 'Đèn bão', teapot: 'Ấm men ngọc', wreath: 'Vòng lá', figurine: 'Vịt gỗ',
}
const heights: Record<Ornament, number> = {
  vase: .46, planter: .34, rug: .05, cushion: .18, clock: .36, painting: .33,
  basket: .32, books: .19, lantern: .42, teapot: .26, wreath: .39, figurine: .31,
}
export const shelves = bodies.filter(b => b.id.startsWith('shelf-'))
export const anchors = slots.map((slot,i) => {
  const id = slot === 'snap-01' ? 'shelf-front' : slot === 'snap-05' ? 'shelf-end' : 'shelf-side'
  const shelf = shelves.find(b => b.id === id)!
  return { slot, shelf, x: shelf.x + (id === 'shelf-side' ? .51*(i-5) : 0), z: shelf.z }
})

// A square envelope includes the turn as well as every supported v6 orientation.
export function proxy(p: Placement): Body {
  const a = anchors[slots.indexOf(p.slot)]!
  return { kind:'fixture', id:'decor-'+p.id, label:names[p.id], x:a.x, z:a.z,
    w:.4, d:.4, h:heights[p.id], base:a.shelf.h, yaw:p.rotation*Math.PI/180 }
}

export function fits(b: Body, shelf: Body) {
  return b.z-b.d/2 > entry.z+entry.leaf &&
    Math.abs(b.x-shelf.x)*2+b.w <= shelf.w && Math.abs(b.z-shelf.z)*2+b.d <= shelf.d
}

export class Decor {
  draft?: Placement[]
  held?: Placement
  marked = false
  reason = ''
  private previous?: Placement[]
  targets: Body[] = []
  elapsed = 0
  turn = 0

  layout(saved: Placement[]) {
    const current = this.draft ?? saved
    if (current !== this.previous) {
      this.previous = current
      this.targets = current.map(proxy)
    }
    return current
  }

  lift(id: Ornament, saved: Placement[]) {
    if (this.held || !decorations.includes(id)) return false
    const original = this.layout(saved).find(p => p.id === id)
    this.held = original ? { ...original } : { id, slot:slots[0]!, rotation:0 }
    this.elapsed = 0
    this.turn = 0
    this.marked = false
    this.reason = 'Nhắm vào ô trên kệ'
    return true
  }

  cancel() {
    delete this.held
    this.reason = ''
  }

  aim(pose: Pose, saved: Placement[], obstacles: readonly Body[], rotate = false) {
    const held = this.held
    if (!held) return
    if (rotate) {
      held.rotation = ((held.rotation + 90) % 360) as Placement['rotation']
      this.turn = .2
    }
    // Closest point to the gaze ray, including the upper half of tall objects.
    const y = player.eye + pose.lift
    const dx = -Math.sin(pose.yaw), dz = -Math.cos(pose.yaw)
    const sin = Math.sin(pose.pitch), cos = Math.cos(pose.pitch)
    let best = Infinity
    for (const a of anchors) {
      const x = a.x-pose.x, z = a.z-pose.z
      const ahead = dx*x+dz*z
      if (ahead < 0) continue
      const above = sin*ahead + (y-a.shelf.h)*cos
      const error = Math.hypot(x*dz-z*dx, Math.max(0,-above,above-heights[held.id]*cos))
      if (error < best) {
        held.slot = a.slot
        best = error
      }
    }
    const b = proxy(held)
    const layout = this.layout(saved)
    const support = anchors[slots.indexOf(held.slot)]!.shelf
    const origin = this.targets[layout.findIndex(p => p.id === held.id)]
    const range = Math.hypot(b.x-pose.x,b.z-pose.z,y-support.h-b.h/2)
    const door = dz < 0 && pose.z > 2 && Math.abs(pose.x-entry.x + dx*(entry.z-pose.z)/dz) < 1.35
    this.marked = best <= .31
    this.reason = !this.marked ? door ? 'Chừa lối cửa' : 'Nhắm vào ô trên kệ'
      : !pose.grounded || range > player.reach ? 'Đến gần kệ hơn'
      : !fits(b,support) ? 'Vướng lối đi'
      : layout.some(p => p.slot === held.slot && p.id !== held.id) ? 'Ô này đã có đồ'
      : gap(pose.x,pose.z,b) < player.radius**2 ? 'Lùi khỏi vị trí đặt'
      : !clearPlacement(pose,b,nearby(pose.x,pose.z),[...obstacles,...this.targets],origin ?? b)
        ? 'Có vật che ô này' : ''
    return b
  }

  confirm(pose: Pose, saved: Placement[], obstacles: readonly Body[], putAway = false) {
    const b = this.aim(pose,saved,obstacles)
    if (!this.held || !b || (!putAway && this.reason)) return
    const current = this.layout(saved)
    const next = current.filter(p => p.id !== this.held!.id)
    if (putAway && next.length === current.length) return
    if (!putAway) next.push({ ...this.held })
    this.cancel()
    return next
  }
}
