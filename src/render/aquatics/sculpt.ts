import { BufferAttribute, BufferGeometry, Color } from 'three'
import { tileFor } from './tiles'

// tools/aquatics/studio/sculpt.py writes pairs of detail and mobile meshes.
// Decode only the requested LOD, once per distinct form in the current school.
// No GLTF parser, scene hierarchy, extra materials or shader variants at runtime.
function shape(form: string) {
  if (form === '07.1' || form === '07.2' || form === '07.3') return 0
  if (form === '10.5') return 1
  if (form === '17.8') return 2
  return -1
}

const stride = 18
export function sculpt(data: ArrayBuffer, form: string, coarse: boolean) {
  const model = shape(form)
  if (model < 0) return
  const view = new DataView(data)
  if (view.getUint32(0) !== 0x46494e31) throw new Error('Expected FIN1 fish meshes')
  let offset = 4
  for (let j=0; j<model*2+Number(coarse); j++) {
    offset += 4 + view.getUint16(offset,true)*stride + view.getUint16(offset+2,true)*2
  }
  const count = view.getUint16(offset,true)
  const length = view.getUint16(offset+2,true)
  const tile = tileFor(form), left = tile%10*188, top = Math.floor(tile/10)*112
  const position = new Float32Array(count*3), normal = new Float32Array(count*3)
  const color = new Float32Array(count*3), uv = new Float32Array(count*2), flex = new Float32Array(count*2)
  const rgb = new Color()
  offset += 4
  for (let i=0; i<count; i++,offset+=stride) {
    for (let j=0; j<3; j++) {
      position[3*i+j] = view.getInt16(offset+2*j,true)/30000
      normal[3*i+j] = view.getInt8(offset+6+j)/127
    }
    const hex = view.getUint8(offset+9)*65536 + view.getUint16(offset+10)
    rgb.setHex(hex).toArray(color,i*3)
    const u = view.getUint16(offset+12,true)
    uv[2*i] = u === 65535 ? -1 : (left+u/64)/1880
    uv[2*i+1] = 1-(top+view.getUint16(offset+14,true)/64)/1008
    flex[2*i] = view.getInt8(offset+16)/63
    const ridge = view.getInt8(offset+17)
    flex[2*i+1] = ridge < 0 ? ridge/127 : ridge
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position',new BufferAttribute(position,3))
  geometry.setAttribute('normal',new BufferAttribute(normal,3))
  geometry.setAttribute('color',new BufferAttribute(color,3))
  geometry.setAttribute('uv',new BufferAttribute(uv,2))
  geometry.setAttribute('flex',new BufferAttribute(flex,2))
  geometry.setIndex(new BufferAttribute(new Uint16Array(data,offset,length),1))
  geometry.computeBoundingBox()
  return geometry
}
