import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  BackSide, Group, InstancedMesh, MathUtils, Mesh, MeshBasicMaterial, NoToneMapping,
  PerspectiveCamera, Texture, WebGLRenderTarget,
} from 'three'
import { preview } from '../config'
import { FixedLoop } from '../core/loop'
import { homePose, move } from '../core/preview'
import type { Input } from '../input/input'
import { Deck, deckHeight } from './Deck'
import { createShore } from './shore'
import { skyShader, vertexShader, waterShader } from './sky'

type Props = {
  input: Input
  reset: number
  sensitivity: number
  paused: boolean
  onLost: () => void
}

function Landscape() {
  const shore = useMemo(createShore, [])
  useEffect(() => () => {
    const textures = new Set<Texture>()
    shore.traverse(obj => {
      if (obj instanceof Mesh) {
        if (obj instanceof InstancedMesh) obj.dispose()
        obj.geometry.dispose()
        if (obj.material instanceof MeshBasicMaterial) {
          if (obj.material.map) textures.add(obj.material.map)
          obj.material.dispose()
        }
      }
    })
    textures.forEach(texture => texture.dispose())
  }, [shore])
  return <>
    <mesh>
      <sphereGeometry args={[300, 48, 32]} />
      <shaderMaterial side={BackSide} vertexShader={vertexShader} fragmentShader={skyShader} />
    </mesh>
    <primitive object={shore} />
  </>
}

function View({ input, paused, reset, sensitivity, onLost }: Props) {
  const gl = useThree(state => state.gl)
  const shadowSize = matchMedia('(pointer: coarse)').matches ? 512 : 1024
  const deck = useRef<Group>(null)
  const water = useRef<Mesh>(null)
  const loop = useRef(new FixedLoop())
  const previous = useRef(homePose())
  const pose = useRef(homePose())
  const skip = useRef(true)
  const warned = useRef(false)
  const mirror = useMemo(() => new PerspectiveCamera(), [])
  const target = useMemo(() => new WebGLRenderTarget(768, 512), [])
  const uniforms = useMemo(() => ({ reflection: { value: target.texture }, time: { value: 0 } }), [target])

  useEffect(() => () => target.dispose(), [target])
  useEffect(() => {
    const canvas = gl.domElement
    canvas.addEventListener('webglcontextlost', onLost)
    return () => canvas.removeEventListener('webglcontextlost', onLost)
  }, [gl, onLost])
  useEffect(() => {
    previous.current = pose.current = homePose()
  }, [reset])
  useEffect(() => { skip.current = true }, [paused])

  useFrame(({ camera, scene }, dt) => {
    const { alpha, dropped } = loop.current.advance(paused || skip.current ? 0 : dt, seconds => {
      previous.current = pose.current
      pose.current = move(pose.current, input.sample(), seconds, sensitivity)
      uniforms.time.value += seconds
    })
    skip.current = false
    if (dropped && !warned.current) {
      console.warn('Fixed loop dropped excess steps:', dropped)
      warned.current = true
    }
    const interpolate = (key: keyof typeof pose.current) =>
      MathUtils.lerp(previous.current[key], pose.current[key], alpha)
    camera.position.set(interpolate('x'), preview.eyeHeight + deckHeight, interpolate('z'))
    camera.rotation.set(interpolate('pitch'), interpolate('yaw'), 0, 'YXZ')

    // The shoreline is static. Refresh its reflection only when the view changes.
    if (!water.current || !deck.current || !(camera instanceof PerspectiveCamera)) return
    if (mirror.position.x === camera.position.x && mirror.position.z === camera.position.z &&
        mirror.rotation.x === -camera.rotation.x && mirror.rotation.y === camera.rotation.y &&
        mirror.aspect === camera.aspect && mirror.position.y === -camera.position.y) return
    mirror.copy(camera)
    mirror.position.y *= -1
    mirror.rotation.set(-camera.rotation.x, camera.rotation.y, 0, 'YXZ')
    const original = gl.getRenderTarget()
    water.current.visible = deck.current.visible = false
    gl.setRenderTarget(target)
    gl.render(scene, mirror)
    gl.setRenderTarget(original)
    water.current.visible = deck.current.visible = true
  })

  return <>
    <Landscape />
    <mesh ref={water} rotation-x={-Math.PI/2}>
      <planeGeometry args={[440,440]} />
      <shaderMaterial vertexShader={vertexShader} fragmentShader={waterShader} uniforms={uniforms} />
    </mesh>
    <hemisphereLight args={['#ffe6cf','#968677',1.75]} />
    <directionalLight shadow-mapSize-width={shadowSize} shadow-mapSize-height={shadowSize} castShadow position={[3.5,5,-10]} color="#ffdb98" intensity={3.2}
      shadow-bias={-.0003}
      shadow-camera-left={-6} shadow-camera-right={6}
      shadow-camera-bottom={-6} shadow-camera-top={6} />
    <group ref={deck}><Deck /></group>
  </>
}

export default function Lake(props: Props) {
  const touch = matchMedia('(pointer: coarse)').matches
  return <Canvas shadows="percentage" camera={{ fov: preview.fov, near: .05, far: 400 }}
    gl={{ antialias: true, toneMapping: NoToneMapping }}
    dpr={[1, touch ? preview.dpr.low : preview.dpr.medium]}
    frameloop={props.paused ? 'demand' : 'always'}>
    <View {...props} />
  </Canvas>
}
