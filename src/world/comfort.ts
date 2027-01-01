// Cosmetic choices follow the device, like graphics settings. They never
// participate in farm transactions, timekeeping or a Creative layout draft.
const defaults = {
  wood:0, fabric:0, curtain:0, sofa:0, quilt:0, rug:0, shade:0, print:0, leaf:0, glaze:0, tank:0,
}
export type Finish = keyof typeof defaults
const key = 'slow-life.cabin.v1'

export function loadFinishes() {
  const style = {...defaults}
  try {
    const stored = JSON.parse(localStorage.getItem(key) ?? '{}')
    for (const id of Object.keys(style) as Finish[]) {
      const n = stored?.[id]
      if (Number.isInteger(n) && n>=0 && n<4) style[id]=n
    }
  } catch { /* Storage may be blocked or damaged. */ }
  return style
}

export class Comfort {
  readonly style = loadFinishes()
  customize(id: Finish, value: number) {
    if (!Object.hasOwn(defaults,id) || !Number.isInteger(value) || value<0 || value>=4) return false
    this.style[id]=value
    try {
      localStorage.setItem(key,JSON.stringify(this.style))
      return true
    } catch { return false }
  }

  curtains = false
  glassOpen = false
  reclined = false
  blanket = false
  draw = 0
  slide = 0
  lean = 0
  cover = 0
  fire = false
  warmth = 0
  embers = 0
  flame = 2
  logs = 0
  stoke() {
    this.logs = Math.min(3,this.logs+1)
    this.fire = true
  }

  protected settleRoom(dt: number) {
    const fade=1-Math.exp(-dt*5)
    this.draw += (Number(this.curtains)-this.draw)*fade
    this.slide += (Number(this.glassOpen)-this.slide)*fade
    this.lean += (Number(this.reclined)-this.lean)*fade
    this.cover += (Number(this.blanket)-this.cover)*fade
    const heat=this.fire ? (.31*this.flame+.21+.072*this.logs) : 0
    this.warmth += (heat-this.warmth)*fade
    this.embers = Math.max(this.warmth,this.embers*Math.exp(-dt*.087))
    if (!this.fire && this.embers<.01) this.logs=0
  }
}
