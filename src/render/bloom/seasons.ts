import { MathUtils, Vector4 } from 'three'

// Đà Lạt civil time. Crossfade for the fortnight on either side of a
// boundary, including December → January. Independent of the farm clock.
export function flowering(ms:number, out=new Vector4()) {
  const date=new Date(ms+7*3600000)
  const y=date.getUTCFullYear(), m=date.getUTCMonth()
  const start=Date.UTC(y,m,1)
  const month=m+(date.getTime()-start)/(Date.UTC(y,m+1,1)-start)
  const ramp=(edge:number)=>MathUtils.smoothstep(month,edge-.48,edge+.48)
  const jan=ramp(0)+ramp(12), mar=ramp(2), may=ramp(4), oct=ramp(9)
  return out.set(jan-mar,mar-may,may-oct,1+oct-jan)
}

// A thin petal filters the key light when viewed from the unlit side.
// Scale by the real scene light so petals don't glow at night or in fog.
export const transmission = `
  #if NUM_DIR_LIGHTS > 0
    float back = max(0.,-dot(normal,directionalLights[0].direction));
    outgoingLight += .115*back*petal*diffuseColor.rgb*directionalLights[0].color;
  #endif
  #include <opaque_fragment>
`
