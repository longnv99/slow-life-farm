import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  BackSide,
  InstancedMesh,
  MathUtils,
  Mesh,
  NoToneMapping,
  PerspectiveCamera,
  Texture,
  WebGLRenderTarget,
  type Group,
} from 'three'
import { preview } from '../config'
import { FixedLoop } from '../core/loop'
import { homePose, move } from '../core/preview'
import type { Input } from '../input/input'
import { land, player } from '../world/layout'
import { Interaction } from '../world/interaction'
import { targetAt } from '../world/navigation'
import { deck, Deck } from './Deck'
import { createShore } from './shore'
import { skyShader, vertexShader, waterShader } from './sky'
import { Batch } from './batch'
import { terrain } from './terrain'
import { nature } from './nature'
import { structures } from './structures'

type Props = {
  input: Input
  reset: number
  sensitivity: number
  paused: boolean
  onLost: () => void
  onHud: (hud: ReturnType<Interaction['hud']>) => void
}

function build(low: boolean) {
  const b = new Batch()
  structures(b)
  deck(b)
  nature(b, low)
  const world = b.finish()
  world.add(terrain(), createShore())
  return world
}

function dispose(world: Group) {
  const textures = new Set<Texture>()
  world.traverse((obj) => {
    if (obj instanceof Mesh) {
      if (obj instanceof InstancedMesh) obj.dispose()
      obj.geometry.dispose()
      for (const value of Object.values(obj.material)) if (value instanceof Texture) textures.add(value)
      obj.material.dispose()
    }
  })
  textures.forEach((texture) => texture.dispose())
}

function View({ input, paused, reset, sensitivity, onLost, onHud }: Props) {
  const gl = useThree((state) => state.gl)
  const low = matchMedia('(pointer: coarse)').matches
  const shadowSize = low ? 512 : 2048
  const world = useMemo(() => build(low), [low])
  const water = useRef<Mesh>(null)
  const highlight = useRef<Mesh>(null)
  const loop = useRef(new FixedLoop())
  const previous = useRef(homePose())
  const pose = useRef(homePose())
  const skip = useRef(true)
  const warned = useRef(false)
  const interaction = useMemo(() => new Interaction(), [])
  const hudTime = useRef(0)
  const shadowReady = useRef(false)
  const mirror = useMemo(() => new PerspectiveCamera(), [])
  const target = useMemo(() => new WebGLRenderTarget(low ? 384 : 768, low ? 256 : 512), [low])
  const uniforms = useMemo(() => ({ reflection: { value: target.texture }, time: { value: 0 } }), [target])

  useEffect(() => () => target.dispose(), [target])
  useEffect(() => () => dispose(world), [world])
  useEffect(() => {
    const canvas = gl.domElement
    canvas.addEventListener('webglcontextlost', onLost)
    return () => canvas.removeEventListener('webglcontextlost', onLost)
  }, [gl, onLost])
  useEffect(() => {
    previous.current = pose.current = homePose()
    interaction.update(pose.current, 'cancel', 0)
    hudTime.current = 0
  }, [reset, interaction])
  useEffect(() => {
    skip.current = true
  }, [paused])

  useFrame(({ camera, scene }, dt) => {
    const { alpha, dropped } = loop.current.advance(paused || skip.current ? 0 : dt, (seconds) => {
      previous.current = pose.current
      const frame = input.sample()
      pose.current = move(pose.current, frame, seconds, sensitivity)
      interaction.update(pose.current, frame.command, seconds)
      if (frame.command !== undefined) {
        hudTime.current = 0
        mirror.position.y = 0
      }
      uniforms.time.value += seconds
    })
    skip.current = false
    if (dropped && !warned.current) {
      console.warn('Fixed loop dropped excess steps:', dropped)
      warned.current = true
    }
    const interpolate = (key: keyof typeof pose.current) =>
      MathUtils.lerp(previous.current[key], pose.current[key], alpha)
    camera.position.set(interpolate('x'), player.eye + land.level + interpolate('lift'), interpolate('z'))
    camera.rotation.set(interpolate('pitch'), interpolate('yaw'), 0, 'YXZ')
    hudTime.current -= dt
    if (hudTime.current <= 0) {
      onHud(interaction.hud(pose.current))
      hudTime.current = 0.125
    }
    if (highlight.current) {
      const body = targetAt(pose.current)
      highlight.current.visible = body?.kind === 'plot'
      if (body) highlight.current.position.set(body.x, land.level + 0.16, body.z)
    }

    if (!water.current || !(camera instanceof PerspectiveCamera)) return
    gl.shadowMap.autoUpdate = false
    if (!shadowReady.current) {
      gl.shadowMap.needsUpdate = true
      shadowReady.current = true
    }
    if (
      mirror.position.x === camera.position.x &&
      mirror.position.z === camera.position.z &&
      mirror.rotation.x === -camera.rotation.x &&
      mirror.rotation.y === camera.rotation.y &&
      mirror.aspect === camera.aspect &&
      mirror.position.y === -camera.position.y
    )
      return
    mirror.copy(camera)
    mirror.position.y *= -1
    mirror.rotation.set(-camera.rotation.x, camera.rotation.y, 0, 'YXZ')
    const original = gl.getRenderTarget()
    water.current.visible = false
    gl.setRenderTarget(target)
    gl.render(scene, mirror)
    gl.setRenderTarget(original)
    water.current.visible = true
  })

  return (
    <>
      <fogExp2 attach="fog" args={['#f7d6ac', 0.013]} />
      <mesh>
        <sphereGeometry args={[300, 48, 32]} />
        <shaderMaterial side={BackSide} vertexShader={vertexShader} fragmentShader={skyShader} />
      </mesh>
      <group position-y={land.level}>
        <primitive object={world} />
        <Deck interaction={interaction} />
      </group>
      <mesh ref={highlight} rotation-x={-Math.PI / 2} visible={false}>
        <planeGeometry args={[1.38, 1.46]} />
        <meshBasicMaterial transparent opacity={0.28} color="#ffcb62" depthWrite={false} />
      </mesh>
      <mesh ref={water} position-z={land.lakeZ} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[56, 56]} />
        <shaderMaterial vertexShader={vertexShader} fragmentShader={waterShader} uniforms={uniforms} />
      </mesh>
      <hemisphereLight args={['#ffefd9', '#b49a87', 1.65]} />
      <directionalLight
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        castShadow
        position={[24, 46, -53]}
        color="#ffdeac"
        intensity={3.35}
        shadow-bias={-0.00032}
        shadow-normalBias={0.035}
        shadow-camera-far={145}
        shadow-camera-left={-36}
        shadow-camera-right={36}
        shadow-camera-bottom={-36}
        shadow-camera-top={36}
      />
    </>
  )
}

export default function Lake(props: Props) {
  const touch = matchMedia('(pointer: coarse)').matches
  return (
    <Canvas
      shadows="percentage"
      camera={{ fov: player.fov, near: 0.04, far: 420 }}
      gl={{ antialias: true, toneMapping: NoToneMapping }}
      dpr={[1, touch ? preview.dpr.low : preview.dpr.medium]}
      frameloop={props.paused ? 'demand' : 'always'}
    >
      <View {...props} />
    </Canvas>
  )
}
