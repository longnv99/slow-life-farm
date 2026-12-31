import { BufferAttribute, BufferGeometry, Color } from 'three'
import { unzlibSync } from 'three/addons/libs/fflate.module.js'
import { tileFor } from './tiles'

// FIN2 is produced by tools/aquatics/studio/sculpt.py. The pair of offsets
// for each tile points directly to its high and low records. Colourways can
// point to the same record, even if their atlas tiles are far apart.
const stride = 18
const signed = (byte: number) => byte << 24 >> 24

export function sculpt(data: ArrayBuffer, forms: readonly string[], coarse: boolean | readonly boolean[]) {
  const file = new DataView(data)
  if (file.getUint32(0) !== 0x46494e32) throw new Error('Expected FIN2 fish meshes')
  let vertices = 0, elements = 0
  const parts = forms.map((form,i) => {
    const tile = tileFor(form)
    const simple = typeof coarse === 'boolean' ? coarse : coarse[i]!
    const offset = file.getUint32(4 + tile * 8 + Number(simple) * 4, true)
    const count = file.getUint16(offset, true)
    const length = file.getUint16(offset + 2, true)
    const start = vertices, base = elements
    vertices += count
    elements += length
    return { form, tile, offset, count, length, start, base }
  })

  // Allocate the final school directly, without intermediate Three.js meshes.
  const position = new Float32Array(vertices*3), normal = new Float32Array(vertices*3)
  const color = new Float32Array(vertices*3), uv = new Float32Array(vertices*2)
  const flex = new Float32Array(vertices*2), slot = new Uint8Array(vertices)
  const index = vertices > 65535 ? new Uint32Array(elements) : new Uint16Array(elements)
  const first = new Map<number, typeof parts[number]>()
  const rgb = new Color()
  for (const [id, part] of parts.entries()) {
    const {form, tile, offset, count, length, start, base} = part
    slot.fill(id, start, start+count)
    const shared = first.get(offset)
    if (shared) {
      // Clone the first posed vertex range and translate its painted UVs.
      // Preserve negative U for untextured features such as the eyes.
      for (const a of [position,normal,color]) a.copyWithin(start*3,shared.start*3,(shared.start+count)*3)
      flex.copyWithin(start*2,shared.start*2,(shared.start+count)*2)
      const dx = (tile%10 - shared.tile%10)/10
      const dy = (Math.floor(shared.tile/10) - Math.floor(tile/10))/9
      for (let i=0; i<count; i++) {
        const s = (shared.start+i)*2, t = (start+i)*2
        uv[t] = uv[s]! < 0 ? -1 : uv[s]! + dx
        uv[t+1] = uv[s+1]! + dy
      }
      for (let i=0; i<length; i++) index[base+i] = index[shared.base+i]! + start - shared.start
      continue
    }
    first.set(offset,part)
    const compressed = new Uint8Array(data, offset+8, file.getUint32(offset+4,true))
    const bytes = unzlibSync(compressed, {out: new Uint8Array(count*stride + length*2)})
    const left = tile%10*188, top = Math.floor(tile/10)*112
    const bend = form.startsWith('28.') ? 16 : 63 // Rays use 3…7 for wing lift.
    // Each byte plane contains the same field for every vertex.
    for (let i=0; i<count; i++) {
      const p = (start+i)*3, q = (start+i)*2
      for (let j=0; j<3; j++) {
        const b = i+2*j*count
        position[p+j] = (bytes[b]! + signed(bytes[b+count]!)*256)/30000
        normal[p+j] = signed(bytes[i+(6+j)*count]!)/127
      }
      const hex = bytes[i+9*count]!*65536 + bytes[i+10*count]!*256 + bytes[i+11*count]!
      rgb.setHex(hex).toArray(color,p)
      const u = bytes[i+12*count]! + bytes[i+13*count]!*256
      const v = bytes[i+14*count]! + bytes[i+15*count]!*256
      uv[q] = u === 65535 ? -1 : (left+u/64)/1880
      uv[q+1] = 1-(top+v/64)/1008
      flex[q] = signed(bytes[i+16*count]!)/bend
      const ridge = signed(bytes[i+17*count]!)
      flex[q+1] = ridge < 0 ? ridge/127 : ridge
    }
    let prev = start
    for (let i=0; i<length; i++) {
      const p = count*stride+i
      prev += bytes[p]! + signed(bytes[p+length]!)*256
      index[base+i] = prev
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position',new BufferAttribute(position,3))
  geometry.setAttribute('normal',new BufferAttribute(normal,3))
  geometry.setAttribute('color',new BufferAttribute(color,3))
  geometry.setAttribute('uv',new BufferAttribute(uv,2))
  geometry.setAttribute('flex',new BufferAttribute(flex,2))
  geometry.setAttribute('slot',new BufferAttribute(slot,1))
  geometry.setIndex(new BufferAttribute(index,1))
  geometry.computeBoundingBox()
  return geometry
}
