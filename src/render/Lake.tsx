import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  BackSide,
  InstancedMesh,
  Line,
  Mesh,
  NoToneMapping,
  PerspectiveCamera,
  Texture,
  WebGLRenderTarget,
  type Group,
} from 'three'
import { preview } from '../config'
import { FixedLoop } from '../core/loop'
import { homePose, move, stop } from '../core/preview'
import type { Input } from '../input/input'
import { glassDoor, land, player } from '../world/layout'
import { Interaction } from '../world/interaction'
import { targetAt } from '../world/navigation'
import { deck, Deck } from './Deck'
import { createShore } from './shore'
import { skyShader, vertexShader, waterShader } from './sky'
import { Batch } from './batch'
import { terrain } from './terrain'
import { nature } from './nature'
import { structures } from './structures'
import { garden } from './garden'
import { chickens } from './chickens'
import { tackle } from './tackle'
import { fishingSpot } from '../fishing/cast'
import type { FarmSession, Effect } from '../farm/session'
import type { FarmAudio } from '../audio/farm'

type Props = {
  session: FarmSession
  sound: FarmAudio
  input: Input
  reset: number
  sensitivity: number
  steady: boolean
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
    if (obj instanceof Mesh || obj instanceof Line) {
      if (obj instanceof InstancedMesh) obj.dispose()
      obj.geometry.dispose()
      for (const value of Object.values(obj.material)) if (value instanceof Texture) textures.add(value)
      obj.material.dispose()
    }
  })
  textures.forEach((texture) => texture.dispose())
}

function View({ input, paused, reset, sensitivity, steady, onLost, onHud, session, sound }: Props) {
  const gl = useThree((state) => state.gl)
  const low = matchMedia('(pointer: coarse)').matches
  const shadowSize = low ? 512 : 2048
  const world = useMemo(() => build(low), [low])
  const water = useRef<Mesh>(null)
  const highlight = useRef<Group>(null)
  const beds = useMemo(garden, [])
  const flock = useMemo(chickens, [])
  const rig = useMemo(tackle, [])
  const reelTime = useRef(0)
  const splashTime = useRef(0)
  const soundPlayed = useRef<Effect | undefined>(undefined)
  const loop = useRef(new FixedLoop())
  const previous = useRef(homePose())
  const pose = useRef(homePose())
  const skip = useRef(true)
  const warned = useRef(false)
  const interaction = useMemo(() => new Interaction(session), [session])
  const hudTime = useRef(0)
  const shadowReady = useRef(false)
  const mirror = useMemo(() => new PerspectiveCamera(), [])
  const target = useMemo(() => new WebGLRenderTarget(low ? 384 : 768, low ? 256 : 512), [low])
  const uniforms = useMemo(
    () => ({
      reflection: { value: target.texture },
      time: { value: 0 },
      ripple: { value: rig.ripple },
      wake: { value: rig.wake },
    }),
    [target, rig],
  )

  useEffect(() => () => target.dispose(), [target])
  useEffect(() => () => dispose(world), [world])
  useEffect(() => () => dispose(beds.group), [beds])
  useEffect(() => () => dispose(flock.group), [flock])
  useEffect(() => () => dispose(rig.group), [rig])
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
    if (paused) {
      previous.current = pose.current = stop(pose.current)
      session.fishing.interrupt()
      interaction.interrupt()
    }
  }, [paused, session, interaction])

  useFrame(({ camera, scene }, dt) => {
    const line = session.fishing
    const { alpha, dropped } = loop.current.advance(paused || skip.current ? 0 : dt, (seconds, _, pulse) => {
      previous.current = pose.current
      const before = line.phase
      if (input.interrupted) {
        input.interrupted = false
        line.interrupt()
        interaction.interrupt()
      }
      const frame = input.sample()
      if (input.stopMotion) {
        previous.current = pose.current = stop(pose.current)
        input.stopMotion = false
      }
      if (line.locked) {
        frame.right = frame.forward = 0
        frame.jump = false
      }
      pose.current = move(
        pose.current,
        frame,
        seconds,
        sensitivity,
        !session.farm.unlocks.greenhouse && pose.current.x < 19
          ? glassDoor
          : session.farm.herd.open
            ? undefined
            : session.gate,
      )
      const p = pose.current
      if (line.locked && line.phase !== 'Caught') {
        if (line.phase !== 'Charging')
          p.yaw = Math.max(line.origin.yaw - 0.23, Math.min(line.origin.yaw + 0.23, p.yaw))
        const follow = line.phase === 'Charging' ? line.cast : Math.max(3, line.distance)
        const pitch = -Math.atan2(1.87, follow)
        const targetPitch = Math.min(pitch + 0.13, Math.max(pitch - 0.12, p.pitch))
        p.pitch =
          Math.abs(targetPitch - p.pitch) < 0.0005 ? targetPitch : p.pitch + (targetPitch - p.pitch) * 0.16
      }
      session.step(seconds, pulse, 'normal', pose.current)
      interaction.update(pose.current, frame.command, seconds, input.holding)
      if (before !== line.phase) {
        if (line.locked) pose.current = stop(pose.current)
        hudTime.current = 0
        if (line.phase !== 'Idle' && line.phase !== 'Charging') sound.play(line.phase)
        if (line.phase === 'Bite' && low && !steady) navigator.vibrate?.(55)
      }
      if (line.phase === 'Reeling') {
        if (line.winding && session.time >= reelTime.current) {
          sound.play('Reeling')
          reelTime.current = session.time + 0.145
        }
        if (line.surge > 0.23 && session.time >= splashTime.current) {
          sound.play('struggle')
          splashTime.current = session.time + 0.64
        }
      }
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
    // A stationary camera must keep its exact pose at every interpolation fraction.
    const interpolate = (key: 'x' | 'z' | 'lift' | 'yaw' | 'pitch') => {
      const from = previous.current[key]
      return from + (pose.current[key] - from) * alpha
    }
    camera.position.set(interpolate('x'), player.eye + land.level + interpolate('lift'), interpolate('z'))
    const shake = steady
      ? 0
      : line.phase === 'Reeling'
        ? line.surge
        : line.phase === 'Bite'
          ? Math.exp(-line.elapsed * 6)
          : 0
    camera.rotation.set(
      interpolate('pitch') + shake * 0.005 * Math.sin(session.time * 24),
      interpolate('yaw'),
      0,
      'YXZ',
    )
    input.rod = interaction.slot === 5 && (fishingSpot(pose.current) || line.locked)
    rig.update(camera, pose.current, line, interaction.slot === 5, uniforms.time.value, paused ? 0 : dt)
    if (beds.sync(session.farm, pose.current)) {
      shadowReady.current = false
      mirror.position.y = 0
    }
    beds.animate(session, pose.current.yaw)
    flock.update(session, pose.current, sound)
    if (session.careSound && !paused) {
      sound.care(session.careSound)
      session.careSound = undefined
    }
    if (session.effect && soundPlayed.current !== session.effect && !paused) {
      sound.play(session.effect.action)
      soundPlayed.current = session.effect
    }
    hudTime.current -= dt
    if (hudTime.current <= 0) {
      onHud(interaction.hud(pose.current))
      hudTime.current = 0.125
    }
    if (highlight.current) {
      const body = targetAt(pose.current, session.targets())
      highlight.current.visible = body?.kind === 'plot' && !line.locked
      input.canPour =
        (interaction.slot === 3 && highlight.current.visible) ||
        (interaction.slot === 4 && body?.kind === 'animal')
      if (body) highlight.current.position.set(body.x, land.level + 0.18, body.z)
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
      Math.abs(mirror.rotation.x + camera.rotation.x) < (line.locked ? 0.004 : 1e-10) &&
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
    const visible = rig.group.visible
    rig.group.visible = false
    gl.setRenderTarget(target)
    gl.render(scene, mirror)
    rig.group.visible = visible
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
        <primitive object={beds.group} />
        <primitive object={flock.group} />
        <Deck interaction={interaction} />
      </group>
      <group ref={highlight} visible={false}>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position-x={s * 0.68}>
              <boxGeometry args={[0.018, 0.008, 1.46]} />
              <meshBasicMaterial color="#ffe49c" />
            </mesh>
            <mesh position-z={s * 0.72}>
              <boxGeometry args={[1.36, 0.008, 0.018]} />
              <meshBasicMaterial color="#ffe49c" />
            </mesh>
          </group>
        ))}
      </group>
      <primitive object={rig.group} />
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
