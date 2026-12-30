import { rod } from '../fishing/config'
import { flightTime } from '../fishing/cast'
import type { Interaction } from '../world/interaction'

export type LineStatus = NonNullable<ReturnType<Interaction['hud']>['fishing']>

// The lake zooms to the actual cast on release. A short cast still has a full
// return journey and a fish running away from the pier moves back to the right.
export function lakePosition(line: LineStatus) {
  switch (line.phase) {
    case 'Charging': return line.distance / rod.max
    case 'Casting': return Math.min(1, line.elapsed / flightTime(line.cast))
    case 'Reeling': return line.distance / line.cast
    case 'Caught': return 0
    default: return 1
  }
}

export function lineCue(line: LineStatus) {
  switch (line.phase) {
    case 'Idle': return line.valid ? 'Giữ để lấy lực · Thả để ném' : 'Đổi hướng hoặc ném gần hơn'
    case 'Charging': return line.valid ? 'Thả để ném' : 'Vướng bờ · Đổi hướng'
    case 'Casting': return 'Đang thả câu'
    case 'Waiting': return 'Chờ cá cắn'
    case 'Bite': return 'Cá cắn! Giật cần'
    case 'Failed': return line.failure
    case 'Caught': return 'Đã bắt được cá'
    case 'Reeling':
      if (line.tension > rod.high) return 'Thả ngay · Dây sắp đứt'
      if (line.tension < rod.low) return 'Kéo ngay · Dây chùng'
      if (line.distance < 3) return 'Sắp vào bờ'
      if (line.surge > .23) return 'Cá vùng vẫy'
      if (line.winding) return 'Đang thu dây'
      return line.tension > 50 ? 'Đang nới dây' : 'Giữ để thu dây'
  }
}
