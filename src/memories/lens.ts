import type { WebGLRenderer } from 'three'
import type { EnvironmentSnapshot } from '../core/environment'
import type { Memory } from './store'

// One instance per visit. The DOM and R3F roots share only the lens settings,
// the shutter callback and the foreground pass while the camera is out.
export class Lens {
  constructor(readonly entry: 'camera' | 'album') {}
  zoom = 1
  expose?: () => { source: HTMLCanvasElement; low: boolean }
  foreground?: (gl: WebGLRenderer) => void
  covered?: boolean
  configure(zoom:number, covered:boolean, foreground?: (gl:WebGLRenderer)=>void) {
    this.zoom = zoom
    this.covered = covered
    if (foreground) this.foreground = foreground
    else delete this.foreground
  }
}

export const films = [
  { label:'original', tint:'transparent', saturation:1, contrast:1, brightness:1 },
  { label:'pine', tint:'rgba(255, 166, 39, .105)', saturation:1.24, contrast:1.09, brightness:1.06 },
  { label:'mist', tint:'rgba(169, 216, 255, .14)', saturation:.79, contrast:.91, brightness:1.09 },
] as const
export type Film = typeof films[number]

export function filmFilter(film:Film) {
  return film === films[0] ? 'none' :
    `saturate(${film.saturation}) contrast(${film.contrast}) brightness(${film.brightness})`
}

// Match CSS filter order on browsers without CanvasRenderingContext2D.filter.
function develop(ctx:CanvasRenderingContext2D, film:Film) {
  const pixels = ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height)
  const d = pixels.data
  for (let i=0;i<d.length;i+=4) {
    const luma = d[i]!*.213 + d[i+1]!*.715 + d[i+2]!*.072
    for (let j=i;j<i+3;j++) {
      const value = luma + (d[j]!-luma)*film.saturation
      d[j] = ((value-127.5)*film.contrast + 127.5)*film.brightness
    }
  }
  ctx.putImageData(pixels,0,0)
}

export function crop(width:number,height:number,low:boolean) {
  const w = .94 * Math.min(width,height*4/3)
  const h = w*3/4
  const output = Math.max(4,Math.floor(Math.min(w,low ? 960 : 1600)/4)*4)
  return { x:(width-w)/2, y:(height-h)/2, w,h, width:output,height:output*3/4 }
}

function canvas(width:number,height:number) {
  const surface = document.createElement('canvas')
  surface.width = width
  surface.height = height
  const ctx = surface.getContext('2d',{alpha:false})
  if (!ctx) throw new Error('Canvas unavailable')
  return ctx
}

export function expose(lens:Lens, film:Film) {
  if (!lens.expose) throw new Error('Camera unavailable')
  // Redraw the last presented pose synchronously, before advancing the
  // simulation. The browser can discard the WebGL buffer after this task.
  const {source,low} = lens.expose()
  const {x,y,w,h,width,height} = crop(source.width,source.height,low)
  const print = canvas(width,height)
  const supported = typeof print.filter === 'string'
  if (supported) print.filter = filmFilter(film)
  print.drawImage(source,x,y,w,h,0,0,width,height)
  if (film !== films[0]) {
    if (supported) print.filter = 'none'
    else develop(print,film)
    print.fillStyle = film.tint
    print.fillRect(0,0,width,height)
  }
  const background = canvas(192,Math.round(192*source.height/source.width))
  // Smooth the small static backdrop behind the hands once per exposure.
  background.filter = 'blur(1.25px)'
  background.drawImage(source,-3,-3,background.canvas.width+6,background.canvas.height+6)
  background.filter = 'none'
  background.fillStyle='rgba(23,31,21,.32)'
  background.fillRect(0,0,background.canvas.width,background.canvas.height)
  return { print:print.canvas, background:background.canvas }
}

function compress(surface:HTMLCanvasElement,quality:number) {
  return new Promise<Blob>((resolve,reject)=>surface.toBlob(
    data=>data ? resolve(data) : reject(new Error('Encoding failed')), 'image/webp',quality))
}

// The displayed clock can be pinned, simulated or in a different time zone
// from the device. Preserve its wall time even if the device travels later.
type NowPlaying = { playing:boolean; index:number; tracks:readonly { id:string; title:string }[] }
export function metadata(area:string, env:EnvironmentSnapshot, now=Date.now(), radio?:NowPlaying) {
  const track = radio?.playing && radio.tracks[radio.index]
  const zone = env.timezone || 'Asia/Ho_Chi_Minh'
  const parts = new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric'})
    .formatToParts(new Date(now))
  const part = (name:string) => Number(parts.find(p=>p.type===name)?.value)
  return { area, ...(track && { song: { id:track.id, title:track.title } }),
    timestamp:Date.UTC(part('year'),part('month')-1,part('day'),0,env.localMinute),
    weather: env.rain ? 'Mưa' : env.fog ? 'Sương' : env.hot ? 'Nóng' : 'Khô' }
}

export async function encode(print:HTMLCanvasElement, info:ReturnType<typeof metadata>):Promise<Memory> {
  const small = canvas(320,240)
  small.drawImage(print,0,0,320,240)
  const [image,thumbnail] = await Promise.all([compress(print,.94),compress(small.canvas,.84)])
  const id = Array.from(crypto.getRandomValues(new Uint32Array(4)), n=>n.toString(16).padStart(8,'0')).join('')
  return { id, slot:-1, image, thumbnail, caption:'', ...info }
}
