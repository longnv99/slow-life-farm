import { useEffect, useMemo } from 'react'
import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Batch } from './batch'

export function deck(b: Batch) {
  for (let i = 0; i < 25; i++) {
    b.board(i % 3 ? '#dbab80' : '#c39570', 0, -0.051, -18.83 + i * 0.34, 2.6, 0.14, 0.324)
    for (const side of [-1,1])
      b.put('pot',i%4 ? '#664931' : '#806047',side*1.104,.017,-18.83+i*.34,.027,.011,.027)
  }
  for (const x of [-1.35, 1.35]) {
    b.put('plank','#925732',x*.82,-.186,-14.75,.164,.143,8.5)
    for (let j = 0; j < 3; j++) {
      const z = -18.55 + j * 3.1
      // The lantern supplies its own post at the outer left corner.
      if (x > 0 || j > 0) {
        b.put('log', '#cc9767', x, 0, z, .34,2,.34)
        b.put('pot','#535653',x,.956,z,.351,.064,.351)
        b.put('log','#ddb07a',x,.994,z,.316,.038,.316)
      }
      b.put('pot','#504639',x,-.039,z,.36,.122,.36)
      // Narrow, dark hemp keeps the turns legible directly under the bulb.
      const underLamp = x<0 && j===0
      const band = underLamp ? .296 : .4
      for (const y of [0.73, 0.78, 0.83])
        b.put('pot',underLamp ? '#775439' : '#bf9e6e',x,y,z,band,.05,band)
    }
  }
}

// All four spans are fixed, opaque, and use identical shadow/material state.
export function dockRopes() {
  return mergeGeometries([-1.35, 1.35].flatMap(x => [-18.55, -15.45].map(z =>
    new TubeGeometry(new CatmullRomCurve3([
      new Vector3(x, .78, z),
      new Vector3(x, .4, z + 1.55),
      new Vector3(x, .78, z + 3.1),
    ]), 22, .032, 7),
  )))
}

export function Deck() {
  const tube = useMemo(dockRopes, [])
  useEffect(() => () => tube.dispose(), [tube])
  return (
    <mesh castShadow geometry={tube}>
      <meshStandardMaterial color="#b99763" />
    </mesh>
  )
}
