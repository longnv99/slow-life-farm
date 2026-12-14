import { useEffect, useMemo } from 'react'
import { CanvasTexture, CatmullRomCurve3, RepeatWrapping, SRGBColorSpace, Vector3 } from 'three'
import { generator } from './shore'

export const deckHeight = .48

function wood() {
  const random = generator(547)
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#b07c55'
  ctx.fillRect(0, 0, 1024, 512)
  for (let i = 0; i < 8500; i++) {
    const x = random() * 1260 - 236, y = random() * 512
    ctx.strokeStyle = random() > .45 ? '#512b1b45' : '#ffe7ac38'
    ctx.lineWidth = random() * 2
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + 72, y + random() * 9, x + random() * 290, y + random() * 4)
    ctx.stroke()
  }
  const texture = new CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function Lantern() {
  return <group position={[-1.35, 1.01, -3.65]}>
    <mesh castShadow position-y={.21}>
      <cylinderGeometry args={[.085, .1, .28, 16]} />
      <meshStandardMaterial emissive="#ffcf77" color="#fff2bb" />
    </mesh>
    {[.055,.375,.43].map((y,i) => <mesh key={y} position-y={y}>
      <cylinderGeometry args={[i === 1 ? .055 : i === 0 ? .12 : .05, i === 1 ? .15 : i === 0 ? .125 : .061, .09, 16]} />
      <meshStandardMaterial color="#45352b" metalness={.45} roughness={.45} />
    </mesh>)}
    {[-1,1].map(side => <mesh key={side} position={[side * .112, .22, 0]}>
      <cylinderGeometry args={[.011,.011,.28,8]} />
      <meshStandardMaterial color="#473425" />
    </mesh>)}
    <mesh position-y={.45}>
      <torusGeometry args={[.095,.009,8,24,Math.PI]} />
      <meshStandardMaterial color="#473425" />
    </mesh>
    <pointLight position={[0,.22,0]} color="#ffac47" intensity={1.2} distance={2} />
  </group>
}

const posts = [-.65, -3.65, -6.65]

export function Deck() {
  const grain = useMemo(wood, [])
  useEffect(() => () => grain.dispose(), [grain])
  return <group position-y={deckHeight}>
    {Array.from({length: 23}, (_,i) => <mesh receiveShadow key={i} position={[0,-.07,1.08-i*.35]}>
      <boxGeometry args={[2.58 + .04 * Math.cos(i*31), .14, .336]} />
      <meshStandardMaterial map={grain} roughness={.46}
        color={i % 3 === 0 ? '#decbb3' : i % 4 === 0 ? '#eed5bd' : '#ffefde'} />
    </mesh>)}
    {[-1.35, 1.35].map(x => <group key={x}>
      {posts.map((z, i) => <group key={z}>
        <mesh castShadow receiveShadow position={[x,0,z]}>
          <cylinderGeometry args={[.157,.168,2.02,14]} />
          <meshStandardMaterial color="#b69678" map={grain} />
        </mesh>
        {[.73,.78,.83].map(y => <mesh key={y} position={[x,y,z]} rotation-x={Math.PI/2}>
          <torusGeometry args={[.16,.027,6,16]} />
          <meshStandardMaterial color="#b99763" />
        </mesh>)}
        {i > 0 && <mesh castShadow>
          <tubeGeometry args={[new CatmullRomCurve3([
            new Vector3(x,.78,z), new Vector3(x,.4,z+1.5), new Vector3(x,.78,z+3),
          ]), 22, .032, 7]} />
          <meshStandardMaterial color="#b99763" />
        </mesh>}
      </group>)}
    </group>)}
    <Lantern />
  </group>
}
