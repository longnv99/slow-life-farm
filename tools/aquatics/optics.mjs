import { Buffer } from "node:buffer"

// Linear channels for the tank surfaces. Bake the costly cellular search and
// octave sums offline. All four signals repeat across the edges of the tile.
export function optics() {
  let seed = 8231
  const random = () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296)
  const grid = n => {
    const cells = Array.from({length:n*n},random)
    return (i,j) => cells[(i+n)%n + n*((j+n)%n)]
  }
  const mix = (a,b,t) => a+(b-a)*t
  const ease = x => x*x*(3-2*x)
  const noise = (n,at=grid(n)) => (u,v) => {
    const x=u*n, y=v*n, i=Math.floor(x), j=Math.floor(y)
    const dx=ease(x-i), dy=ease(y-j)
    return mix(mix(at(i,j),at(i+1,j),dx),mix(at(i,j+1),at(i+1,j+1),dx),dy)
  }
  const soft=noise(4), mid=noise(9), fine=noise(20), grit=noise(46)
  const wave=noise(5), eddy=noise(12)
  const n=6, x=grid(n), y=grid(n)
  const tile=Buffer.alloc(128*128*4)
  const byte = v => Math.min(255,Math.max(0,Math.round(255*v)))
  for (let j=0; j<128; j++) for (let i=0; i<128; i++) {
    const u=i/128, v=j/128
    const a=soft(u,v)*.50+mid(u,v)*.26+fine(u,v)*.15+grit(u,v)*.09
    const b=wave(u,v)*.76+eddy(u,v)*.24
    const px=u*n+(b-.5)*1.14, py=v*n+(a-.5)*1.52
    let first=10, second=10
    for(let k=-1;k<=1;k++) for(let l=-1;l<=1;l++) {
      const cx=Math.floor(px)+k, cy=Math.floor(py)+l
      const d=(cx+.1+.8*x(cx,cy)-px)**2+(cy+.1+.8*y(cx,cy)-py)**2
      if (d<first) {second=first; first=d}
      else if (d<second) second=d
    }
    const gap=Math.sqrt(second)-Math.sqrt(first)
    const off=(j*128+i)*4
    tile[off]=byte(random())
    tile[off+1]=byte(a)
    tile[off+2]=byte((.45+.7*mid(v,u))/(1+gap*gap*98))
    tile[off+3]=byte(b)
  }
  return tile
}
