import src from './portraits.webp?no-inline'
import { tileFor } from './tiles'

export function fishPortrait(formId: string) {
  const tile = tileFor(formId)
  return { src, x: (tile % 10) * 160, y: Math.floor(tile / 10) * 144 }
}
