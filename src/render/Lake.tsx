import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import {
  BackSide,
  InstancedMesh,
  Line,
  Mesh,
  MeshBasicMaterial,
  NoToneMapping,
  PerspectiveCamera,
  Texture,
  WebGLRenderTarget,
  type Group,
  type Object3D,
} from 'three'
import { cameraMotion, preview } from '../config'
import { EyeMotion, guideAim, nearPlane, type CameraOptions } from '../core/camera'
import { FixedLoop } from '../core/loop'
import type { EnvironmentSnapshot } from '../core/environment'
import { homePose, move, stop } from '../core/preview'
import type { Input } from '../input/input'
import { land, player } from '../world/layout'
import { Interaction } from '../world/interaction'
import { displayCase } from './decor'
import { furniture } from './fixtures'
import { kitchen } from './kitchen'
import { focusMark } from './focus'
import { deck, Deck } from './Deck'
import { createShore } from './shore'
import { lighting } from './lighting'
import { skyShader, vertexShader, waterShader } from './sky'
import { Batch, createMaps } from './batch'
import { Surroundings } from '../world/surroundings'
import { traces } from './traces'
import { breeze } from './breeze'
import { terrain } from './terrain'
import { nature } from './nature'
import { structures } from './structures'
import { garden } from './garden'
import { chickens } from './chickens'
import { hands } from './hands'
import { along, fishingSpot } from '../fishing/cast'
import { careRhythm, haptic, presentContacts } from './contact'
import type { FarmSession } from '../farm/session'
import type { FarmAudio } from '../audio/farm'

type Props = CameraOptions & {
  environment: { read(): EnvironmentSnapshot }
  session: FarmSession
  sound: FarmAudio
  input: Input
  reset: number
  paused: boolean
  onReady: (ready: true) => void
  onHud: (hud: ReturnType<Interaction['hud']>) => void
}

function build(low: boolean) {
  const maps = createMaps()
  const b = new Batch(maps)
  structures(b)
  deck(b)
  nature(b, low)
  const flock = chickens(b)
  const air = new Surroundings(low, new URLSearchParams(location.search).get('pb06'))
  const field = terrain(air)
  const world = b.finish(field.moisture)
  const foliage = breeze(world), effects = traces(air)
  world.add(field.mesh, createShore(maps.pine), effects.group)
  return { world, beds: garden(maps), flock, air, field, foliage, effects }
}

function dispose(...groups: Group[]) {
  const textures = new Set<Texture>()
  for (const world of groups) {
    world.traverse((obj) => {
      if (!(obj instanceof Mesh || obj instanceof Line)) return
      if (obj instanceof InstancedMesh) obj.dispose()
      obj.geometry.dispose()
      for (const value of Object.values(obj.material)) if (value instanceof Texture) textures.add(value)
      obj.material.dispose()
    })
  }
  textures.forEach((texture) => texture.dispose())
}

// Only the completed screen pass counts. The mirror renders the same scene first.
function useFirstFrame(onReady: Props['onReady']) {
  const scene = useThree((state) => state.scene)
  useLayoutEffect(() => {
    const previous = scene.onAfterRender
    let frame = 0
    scene.onAfterRender = function (renderer, ...args) {
      previous.call(this, renderer, ...args)
      if (renderer.getRenderTarget() !== null) return
      scene.onAfterRender = previous
      frame = requestAnimationFrame(() => {
        if (!renderer.getContext().isContextLost()) onReady(true)
      })
    }
    return () => {
      scene.onAfterRender = previous
      cancelAnimationFrame(frame)
    }
  }, [scene, onReady])
}

function View(props: Props) {
  useFirstFrame(props.onReady)
  const { input, paused, reset, steady, onHud, session, sound } = props
  const gl = useThree((state) => state.gl)
  const low = matchMedia('(pointer: coarse)').matches
  const shadowSize = low ? 512 : 2048
  const { world, beds, flock, air, field, foliage, effects } = useMemo(() => build(low), [low])
  const light = useMemo(lighting, [])
  const water = useRef<Mesh>(null)
  const highlight = useMemo(focusMark, [])
  const rig = useMemo(hands, [])
  const rhythm = useMemo(careRhythm, [])
  const cabin = useMemo(furniture, [])
  const shelf = useMemo(displayCase, [])
  useEffect(() => () => dispose(shelf.group), [shelf])
  const stove = useMemo(kitchen, [])
  useEffect(() => () => dispose(stove.group), [stove])
  useEffect(() => () => dispose(cabin.group), [cabin])
  const splashTime = useRef(0)
  const loop = useRef(new FixedLoop())
  const environment = props.environment
  const previous = useRef(homePose())
  const pose = useRef(homePose())
  const motion = useMemo(() => new EyeMotion(), [])
  const skip = useRef(true)
  const warned = useRef(false)
  const interaction = useMemo(() => new Interaction(session), [session])
  const hudTime = useRef(0)
  const shadowReady = useRef(false)
  const mirror = useMemo(() => new PerspectiveCamera(), [])
  const target = useMemo(() => new WebGLRenderTarget(low ? 384 : 768, low ? 256 : 512), [low])
  const uniforms = useMemo(
    () => ({
      ...light.uniforms,
      reflection: { value: target.texture },
      time: { value: 0 },
      ripple: { value: rig.ripple },
      wake: { value: rig.wake },
    }),
    [target, rig, light],
  )

  useEffect(() => () => light.sun.shadow.dispose(), [light])
  useEffect(() => () => target.dispose(), [target])
  useEffect(() => () => dispose(world, beds.group), [world, beds])
  useEffect(() => () => dispose(flock.group), [flock])
  useEffect(() => () => dispose(rig.group), [rig])
  useEffect(() => () => dispose(highlight.group), [highlight])
  useEffect(() => {
    interaction.interrupt(pose.current)
    previous.current = pose.current = homePose()
    motion.reset()
    interaction.update(pose.current, 'cancel', 0)
    rig.motion.reset(interaction.slot)
    rig.water.reset()
    air.reset()
    foliage.reset()
    hudTime.current = 0
  }, [reset, interaction, motion, rig, air, foliage])
  useEffect(() => {
    skip.current = true
    if (paused) {
      previous.current = pose.current = stop(pose.current)
      motion.reset()
      session.fishing.interrupt()
      interaction.interrupt(pose.current)
      session.stopPresentation()
    }
  }, [paused, session, interaction, motion])

  useFrame(({ camera, scene, invalidate }, dt) => {
    const line = session.fishing
    let landing = 0
    const hidden = document.hidden
    if (!air.time) {
      air.sky.advance(environment.read(),0)
      air.rain = air.sky.value.rain
      air.wetness = air.sky.wetness
      air.shelter.sync(session.farm.unlocks)
      session.fixtures.automatic = air.sky.value.lamps
    }
    const { alpha, dropped } = loop.current.advance(paused || hidden || skip.current ? 0 : dt, (seconds, _, pulse) => {
      previous.current = pose.current
      const before = line.phase
      input.checkHolds()
      if (input.interrupted) {
        input.interrupted = false
        line.interrupt()
        interaction.interrupt(pose.current)
        session.stopPresentation()
      }
      input.setLocked(line.locked)
      const frame = input.sample(pose.current.grounded, pose.current.velocity < 0)
      if (input.stopMotion) {
        previous.current = pose.current = stop(pose.current)
        motion.reset()
        input.stopMotion = false
      }
      if (line.locked || session.fixtures.rest) {
        frame.right = frame.forward = 0
        frame.jump = false
      }
      pose.current = move(pose.current, frame, seconds, 1, session.obstacles)
      const sample = environment.read()
      const contact = air.tick(pose.current, seconds, session.farm.unlocks, sample)
      session.fixtures.automatic = air.sky.value.lamps
      sound.outdoor(air, contact, foliage.tick(pose.current, seconds, air, steady),
        pose.current, session.fixtures)
      guideAim(pose.current, line)
      session.step(seconds, pulse, sample, pose.current)
      const slot = interaction.slot
      interaction.update(pose.current, frame.command, seconds, input.holding, input.controls.toggleUse,
        input.touchAim, input.controls.toolHelp, frame.aimId, frame.press)
      if (session.fixtures.rest) pose.current = stop(pose.current)
      if (frame.command === 'act' && slot === 0 && interaction.slot !== 0) sound.play('equip')
      if (before !== line.phase) {
        input.setLocked(line.locked)
        if (line.locked) pose.current = stop(pose.current)
        hudTime.current = 0
        if (line.phase !== 'Idle' && line.phase !== 'Charging') sound.play(line.phase)
        if (line.phase === 'Bite' && low && !steady) haptic(55)
      }
      motion.step(previous.current, pose.current, seconds, steady || line.locked)
      landing = Math.max(landing, pose.current.landing)
      if (line.phase === 'Reeling') {
        if (line.surge > 0.23 && session.time >= splashTime.current) {
          sound.play('struggle',along(line.origin,line.distance,line.side))
          splashTime.current = session.time + 0.64
        }
      }
      if (frame.command !== undefined) {
        hudTime.current = 0
        mirror.position.y = 0
      }
      uniforms.time.value += seconds
    })
    skip.current = hidden
    if (dropped && !warned.current) {
      console.warn('Fixed loop dropped excess steps:', dropped)
      warned.current = true
    }
    effects.update(pose.current,steady)
    field.update()
    const eye = motion.frame(previous.current, pose.current, alpha, input, 1, props, line, session.time, paused)
    session.fixtures.view(eye, steady)
    camera.position.set(eye.x, eye.y, eye.z)
    camera.rotation.set(eye.pitch, eye.yaw, 0, 'YXZ')
    const ornament = shelf.update(session)
    const mealGrip = stove.update(paused ? undefined : session.serving, camera, steady, sound)
    const grip = mealGrip ?? cabin.update(session.fixtures, camera, steady)
    if (camera instanceof PerspectiveCamera) {
      const near = nearPlane(eye.fov, camera.aspect)
      if (camera.fov !== eye.fov || camera.near !== near) {
        camera.fov = eye.fov
        camera.near = near
        camera.updateProjectionMatrix()
      }
    }
    input.canFish = line.locked || fishingSpot(pose.current)
    input.rodSelected = interaction.slot === 5
    const care = session.caring
    flock.update(session, pose.current, sound, rig.care.palm)
    if (camera instanceof PerspectiveCamera) {
      // The pending decision pauses simulation. Only the view model lifts the fish.
      const showCatch = line.phase === 'Caught' && !document.hidden
      const quarter = Math.floor(rig.motion.rod.turn * 2 / Math.PI)
      rig.update(camera, pose.current, session, interaction.slot, paused && !showCatch ? 0 : dt, eye.breath, steady, landing,
        interaction.collecting, cabin.flowers, beds.nearest(session.effect, pose.current),
        care && flock.anchor(care.intent.id, care.kind === 'pet'), grip, ornament)
      if (showCatch && rig.catchRig.lifting) invalidate()
      if (!paused && Math.floor(rig.motion.rod.turn * 2 / Math.PI) > quarter) sound.play('Reeling')
      if (!paused && rig.catchRig.cue) sound.play(rig.catchRig.cue === 'keep' ? 'cloth' : 'Waiting')
    }
    // Queue both output variants together, before the first draw waits for a program.
    // Include the offscreen flock and its contact shadows before the first camera turn.
    const warm = !shadowReady.current && gl.extensions.has('KHR_parallel_shader_compile')
    if (warm) {
      gl.compile(world, camera, scene)
      gl.compile(highlight.group, camera, scene)
      // Both trays share the liquid and steam shader variants. Queue them
      // before the first pour, including the normally hidden cup contents.
      gl.compile(cabin.trays[0]!.cup, camera, scene)
      gl.compile(rig.fishing.effects, camera, scene)
      gl.compile(rig.water.stream, camera, scene)
      gl.compile(beds.seed, camera, scene)
      gl.compile(beds.particles, camera, scene)
    }
    // Keep the recoverable in-memory farm, but show the saved plants after a failed pickup.
    if (beds.sync(session.status === 'error' ? session.inspection : session.farm, pose.current, session)) {
      shadowReady.current = false
      mirror.position.y = 0
    }
    beds.animate(session, rig)
    if (warm) {
      gl.compile(flock.group, camera, scene)
      // compile() queues programs but does not upload the signs and contact
      // shadows outside the initial frustum. Upload only the unlocked ones.
      const uploadMap = (object: Object3D) => {
        if (object instanceof Mesh && object.material instanceof MeshBasicMaterial && object.material.map)
          gl.initTexture(object.material.map)
      }
      world.traverseVisible(uploadMap)
      beds.group.traverseVisible(uploadMap)
      flock.group.traverseVisible(uploadMap)
    }
    if (!paused) {
      rhythm(care, session.time, sound)
      presentContacts(session.contacts, session.time, sound, input.touchAim && !steady ? haptic : undefined)
      if (!session.fixtures.drink && !session.serving) sound.stopServing()
      session.careSound = undefined
    }
    const body = paused || session.serving ? undefined : interaction.target
    const id = paused ? '' : interaction.aimId
    hudTime.current -= dt
    if (id !== input.aimId || hudTime.current <= 0) {
      onHud(interaction.hud(pose.current))
      hudTime.current = 0.125
    }
    input.aimId = id
    input.canSweep = body?.kind === 'plot' && (interaction.slot === 4 ||
      (interaction.slot === 2 && interaction.supply !== 'fertilizer'))
    input.canPour = (interaction.slot === 3 && body?.kind === 'plot') ||
      (interaction.slot === 4 && body?.kind === 'animal')
    highlight.update(body, pose.current)

    if (!water.current || !(camera instanceof PerspectiveCamera)) return
    gl.shadowMap.autoUpdate = false
    const refresh = light.update(air, low, session.fixtures)
    if (refresh.shadows || !shadowReady.current) {
      gl.shadowMap.needsUpdate = true
      shadowReady.current = true
    }
    if (
      !refresh.mirror && !refresh.shadows &&
      mirror.position.x === camera.position.x &&
      mirror.position.z === camera.position.z &&
      Math.abs(mirror.rotation.x + camera.rotation.x) < (line.locked ? 0.004 : 1e-10) &&
      mirror.rotation.y === camera.rotation.y &&
      mirror.aspect === camera.aspect &&
      mirror.fov === camera.fov &&
      mirror.near === camera.near &&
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
    highlight.group.visible = false
    gl.setRenderTarget(target)
    if (warm) {
      gl.compile(world, mirror, scene)
      gl.compile(flock.group, mirror, scene)
      gl.compile(cabin.trays[0]!.cup, mirror, scene)
      gl.compile(beds.seed, mirror, scene)
      gl.compile(beds.particles, mirror, scene)
    }
    effects.group.visible = false
    gl.render(scene, mirror)
    effects.group.visible = true
    rig.group.visible = visible
    highlight.group.visible = !!body
    gl.setRenderTarget(original)
    water.current.visible = true
  })

  return (
    <>
      <primitive attach="fog" object={light.fog} />
      <mesh>
        <sphereGeometry args={[300, 48, 32]} />
        <shaderMaterial side={BackSide} vertexShader={vertexShader} fragmentShader={skyShader} uniforms={light.uniforms} />
      </mesh>
      <group position-y={land.level}>
        <primitive object={world} />
        <primitive object={beds.group} />
        <primitive object={flock.group} />
        <primitive object={cabin.group} />
        <primitive object={shelf.group} />
        <primitive object={stove.group} />
        <Deck fixtures={session.fixtures} />
      </group>
      <primitive object={highlight.group} />
      <primitive object={rig.group} />
      <mesh ref={water} position-z={land.lakeZ} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[56, 56]} />
        <shaderMaterial vertexShader={vertexShader} fragmentShader={waterShader} uniforms={uniforms} />
      </mesh>
      <primitive object={light.dome} />
      <primitive object={light.sun}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        castShadow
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
      camera={{ fov: player.fov, near: cameraMotion.near, far: 420 }}
      gl={{ antialias: true, toneMapping: NoToneMapping }}
      dpr={[1, touch ? preview.dpr.low : preview.dpr.medium]}
      frameloop={props.paused ? 'demand' : 'always'}
    >
      {props.session.status !== 'loading' && <View {...props} />}
    </Canvas>
  )
}
