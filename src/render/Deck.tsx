import { useEffect, useMemo, useRef } from 'react'
import { CatmullRomCurve3, Color, CylinderGeometry, MeshStandardMaterial, PointLight, TorusGeometry, TubeGeometry, Vector3 } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { useFrame } from '@react-three/fiber'
import { bodies } from '../world/layout'
import type { Batch } from './batch'
import type { Fixtures } from '../world/fixtures'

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
      for (const y of [0.73, 0.78, 0.83]) b.put('pot', '#bf9e6e', x, y, z, 0.4, 0.05, 0.4)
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

function Ropes() {
  const tube = useMemo(dockRopes, [])
  useEffect(() => () => tube.dispose(), [tube])
  return (
    <mesh castShadow geometry={tube}>
      <meshStandardMaterial color="#b99763" />
    </mesh>
  )
}

const glow = new Color('#ffce83')
// Shape emission in the existing glass draw. The rim stays amber while
// the central diffuser catches more light. No transparent halo or sprite.
const diffuser: MeshStandardMaterial['onBeforeCompile'] = shader => {
  shader.vertexShader = 'varying float lampHeight;\n' + shader.vertexShader.replace(
    '#include <begin_vertex>', '#include <begin_vertex>\nlampHeight = uv.y;')
  shader.fragmentShader = 'varying float lampHeight;\n' + shader.fragmentShader.replace(
    '#include <emissivemap_fragment>', `
      float centre = 1.-smoothstep(.06,.53,abs(lampHeight-.52));
      float facing = max(0.,dot(normal,normalize(vViewPosition)));
      totalEmissiveRadiance *= mix(vec3(.62,.35,.18),vec3(1.,1.22,1.84),centre*facing);
    `)
}
// Keep the post, bulb and point light independent. Only the fixed metal
// parts of a single lantern share both a material and a culling volume.
export function lanternParts() {
  const caps = mergeGeometries([
    new CylinderGeometry(.15, .164, .09, 12).translate(0, .055, 0),
    new CylinderGeometry(.055, .19, .09, 12).translate(0, .375, 0),
    new CylinderGeometry(.05, .061, .09, 12).translate(0, .43, 0),
  ])
  const frame = mergeGeometries([
    new CylinderGeometry(.011, .011, .28, 8).translate(-.132, .22, 0),
    new CylinderGeometry(.011, .011, .28, 8).translate(.132, .22, 0),
    new TorusGeometry(.095, .009, 8, 24, Math.PI).translate(0, .45, 0),
  ])
  return { caps, frame }
}

function Lantern({ id, fixtures }: { id: string; fixtures: Fixtures }) {
  const { caps, frame } = useMemo(lanternParts, [])
  useEffect(() => () => {
    caps.dispose()
    frame.dispose()
  }, [caps, frame])
  const light = useRef<PointLight>(null)
  const material = useRef<MeshStandardMaterial>(null)
  const { x, z, h } = bodies.find((body) => body.id === id)!
  const level = useRef<number | null>(null)
  useFrame((_,dt) => {
    const target = fixtures.brightness(id)
    const previous = level.current ?? target
    const lit = previous + (target-previous)*(1-Math.exp(-dt*9))
    level.current = lit
    if (material.current) material.current.emissiveIntensity = Math.sqrt(lit)*.92
    if (light.current) light.current.intensity = lit*(id === 'porch-light' ? 7 : 9)
  })
  return (
    <group position={[x, h - 0.56, z]}>
      <pointLight ref={light} position-y={0.22} color="#ffc179" distance={id === 'porch-light' ? 3.65 : 5.1} intensity={0} />
      <mesh castShadow position-y={-(h - 0.56) / 2 - 0.27}>
        <cylinderGeometry args={[0.147, 0.175, h - 0.02, 10]} />
        <meshStandardMaterial color="#865431" />
      </mesh>
      <mesh position-y={0.21}>
        <cylinderGeometry args={[0.12, 0.126, 0.28, 12]} />
        <meshStandardMaterial ref={material} onBeforeCompile={diffuser} emissive={glow} color="#534930" />
      </mesh>
      <mesh geometry={caps}>
        <meshStandardMaterial color="#45352b" metalness={0.45} roughness={0.45} />
      </mesh>
      <mesh geometry={frame}>
        <meshStandardMaterial color="#473425" />
      </mesh>
    </group>
  )
}

export function Deck({ fixtures }: { fixtures: Fixtures }) {
  return (
    <>
      <Ropes />
      {bodies
        .filter((b) => b.kind === 'lamp')
        .map((l) => (
          <Lantern key={l.id} id={l.id} fixtures={fixtures} />
        ))}
    </>
  )
}
