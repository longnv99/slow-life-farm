import { captionGraphemes, type Memory } from '../../memories/store'

export function limitCaption(value: string) {
  const [first, ...rest] = value.replace(/\r\n?/g, '\n').split('\n')
  const lines = rest.length ? first + '\n' + rest.join(' ') : value
  return captionGraphemes(lines).slice(0, 60).join('')
}

function paperFont() {
  return getComputedStyle(document.documentElement).getPropertyValue('--game-font') || 'Mali, sans-serif'
}

// Use one layout in both the hand and PNG. Respect manual breaks and balance long notes
// without splitting combining accents or emoji. The numbers here are % of paper width.
export function typeset(text: string, metadata: string) {
  const measure = document.createElement('canvas').getContext('2d')!
  measure.font = '500 100px ' + paperFont()
  const em = (value: string) => measure.measureText(value).width / 100
  let lines = text.split('\n')
  if (lines.length === 1 && em(text) > 16) {
    const letters = captionGraphemes(text)
    const middle = em(text) / 2
    let best = Infinity
    let split = 0
    for (let i = 1; i < letters.length; i++) {
      const left = letters.slice(0, i).join('')
      const score = Math.abs(middle - em(left)) + (/\s$/.test(left) ? 0 : 2)
      if (score < best) { best = score; split = i }
    }
    lines = [letters.slice(0, split).join('').trimEnd(), letters.slice(split).join('')]
  }
  return {
    lines, size: Math.min(5, 79 / Math.max(...lines.map(em))),
    metadata, metaSize: Math.min(2.85, 85 / em(metadata)),
  }
}

export async function downloadPrint(photo: Memory, metadata: string) {
  const image = new Image()
  const source = URL.createObjectURL(photo.image)
  try {
    image.src = source
    await Promise.all([image.decode(), document.fonts.ready])
    const out = document.createElement('canvas')
    const w = out.width = Math.round(image.naturalWidth / .9)
    const h = out.height = Math.round(w * 945 / 960)
    const ctx = out.getContext('2d')!
    const paper = ctx.createLinearGradient(0,0,w,h)
    paper.addColorStop(0, '#fff9ed')
    paper.addColorStop(1, '#f6e2ca')
    ctx.fillStyle = paper
    ctx.fillRect(0,0,w,h)
    ctx.drawImage(image, Math.round((w - image.naturalWidth) / 2), Math.round(h * .034))

    const { lines, size, metaSize } = typeset(photo.caption, metadata)
    const font = paperFont()
    const px = size * w / 100
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.save()
    ctx.translate(w / 2, h * .815)
    ctx.transform(1, 0, -.15, 1, 0, 0)
    ctx.fillStyle = '#4b301f'
    ctx.font = '500 ' + px + 'px ' + font
    lines.forEach((line, i) => ctx.fillText(line, 0, (i - (lines.length - 1) / 2) * px * 1.28, w * .87))
    ctx.restore()
    ctx.font = '500 ' + (metaSize * w / 100) + 'px ' + font
    ctx.fillStyle = '#6b4e37'
    ctx.fillText(metadata, w / 2, h * .93, w * .9)

    const blob = await new Promise<Blob | null>(resolve => out.toBlob(resolve, 'image/png'))
    out.width = out.height = 0
    if (!blob) throw Error('PNG')
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.href = url
    link.download = 'Slow-Life-' + photo.id + '.png'
    document.body.append(link)
    try { link.click() } finally {
      link.remove()
      // A download is handed to the browser asynchronously, including on iOS.
      window.setTimeout(() => URL.revokeObjectURL(url), 15000)
    }
  } finally {
    URL.revokeObjectURL(source)
  }
}
