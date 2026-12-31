// Pigment helpers used by the offline atlas painter.
const {sin, cos, floor, abs, PI, max, min} = Math
const saturate = t => max(0,min(1,t))
export const mix = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*saturate(t))
export const smooth = (a,b,x) => {const q=saturate((x-a)/(b-a));return q*q*(3-2*q)}
const salt = (u,v) => sin(u*91.67+v*309.11)*42904.3
const fract = a => a-floor(a)
export function noise(u,v) {
  const x=floor(u), y=floor(v), dx=smooth(0,1,u-x), dy=smooth(0,1,v-y)
  const row = j => fract(salt(x,j))*(1-dx)+fract(salt(x+1,j))*dx
  return (1-dy)*row(y) + dy*row(y+1)
}

export const rgb = hex => hex.replace('#','').match(/../g).map(v=>parseInt(v,16))

export function flake(c,x,y,cols=20,rows=8,strength=1) {
  const r=rows*y, h=fract(r)-.5
  const arc=fract(cols*x+.5*(floor(r)%2)+.81*h*h)
  const amount=strength*smooth(.19,.33,x)*(.74+.26*cos(PI*(y-.35)))
  const pearly=smooth(.36,.06,arc)*smooth(.54,.04,abs(h+.12))
  const shade=1-amount*(.28*smooth(.2,.01,arc)+.08*noise(x*125,y*90))
  return mix(c.map(v=>v*shade),[221,252,250],amount*.18*pearly)
}

export function rays(c,x,y,n=12,strength=1) {
  const rib=cos(2*PI*(n*y+.16*x*x))
  const shadow=1+strength*(.115*rib+.04*sin(n*PI*y*6)-.10*(1-x))
  return mix(c.map(v=>v*shadow),[235,251,242],strength*(.15*max(0,rib)**6+.14*x**4))
}
