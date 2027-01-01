import type { Lens } from '../memories/lens'
import { mountPhotoLine } from './photoLine'
import { flushSync } from 'react-dom'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  BackSide,
  SRGBColorSpace,
  FileLoader,
  TextureLoader,
  Light,
  Mesh,
  MeshBasicMaterial,
  NoToneMapping,
  PerspectiveCamera,
  type Object3D,
} from 'three'
import { Adaptive, isLevel, type Quality, type Level } from './adaptive'
import { continuousView, disposeScene, drawScene, graphics, profileFor, landscapeLayer, primeSkin, Reflection, type Graphics } from './graphics'
import { aquariumView } from './aquatics/aquarium'
import studioMesh from './aquatics/sculpt.bin?url'
import coveMesh from './aquatics/cove.bin?url'
import fishSkin from './aquatics/scales.webp'
import { cameraMotion } from '../config'
import { EyeMotion, guideAim, nearPlane, type CameraOptions } from '../core/camera'
import { FixedLoop } from '../core/loop'
import type { EnvironmentSnapshot } from '../core/environment'
import { homePose, move, stop } from '../core/preview'
import type { Input } from '../input/input'
import { land, player } from '../world/layout'
import { inCabin } from '../world/cabin'
import { Interaction } from '../world/interaction'
import { displayCase } from './decor'
import { furniture } from './fixtures'
import { kitchen } from './kitchen'
import { focusMark } from './focus'
import { deck, Deck } from './Deck'
import { createShore } from './shore'
import { lighting } from './lighting'
import { skyShader, vertexShader } from './sky'
import { lakeSurface, waterShader, waterVertex } from './water'
import { Batch, createMaps } from './batch'
import { Atmosphere } from '../world/atmosphere'
import { Surroundings } from '../world/surroundings'
import { traces } from './traces'
import { lanterns } from './lanterns'
import { ivyAtlas } from './ivyAtlas'
import { windowIvy } from './windowIvy'
import { plantBeds } from './bloom/beds'
import { breeze } from './breeze'
import { terrain } from './terrain'
import { nature } from './nature'
import { livingNature } from './living'
import type { NatureFrame } from './living/frame'
import { structures } from './structures'
import { garden } from './garden'
import catMesh from './cat/bug.bin?url'
import catCoat from './cat/ginger.webp'
import { companion } from './companion'
import { chickens } from './chickens'
import { hands } from './hands'
import { fishingSpot } from '../fishing/cast'
import { careRhythm, haptic, presentContacts } from './contact'
import type { FarmSession } from '../farm/session'
import type { Wake } from '../world/wake'
import type { RefObject } from 'react'
import type { FarmAudio } from '../audio/farm'

// Start both skins on entry to this lazy chunk, before the first Suspense
// wait for the three binary models. View uses the same loader cache key.
const skins = [catCoat,fishSkin]
if (typeof document !== 'undefined') useLoader.preload(TextureLoader, skins)

type Props = CameraOptions & {
  lens: Lens | null
  environment: { read(): EnvironmentSnapshot }
  haptics: boolean
  reductions: ReturnType<typeof import('../persistence/settings').appliedMotion>
  quality: Quality
  onQuality: (level: string) => void
  session: FarmSession
  sound: FarmAudio
  input: Input
  wake: Wake
  enabled: boolean
  preparing: boolean
  canPresent: RefObject<boolean>
  veil: RefObject<HTMLDivElement | null>
  complete: () => void
  lost: boolean
  reset: number
  reading: boolean
  paused: boolean
  portrait: boolean
  onReady: (ready: true) => void
  onHud: (hud: ReturnType<Interaction['hud']>) => void
}

function build(profile: Graphics, atmosphere: Atmosphere) {
  const low = profile.level === 'low'
  const pending: Array<() => void> = []
  const maps = createMaps(pending)
  const b = new Batch(maps)
  structures(b)
  deck(b)
  const roots = nature(b, low)
  const light = lighting()
  const flock = chickens(b, profile.level, light.fog.color)
  const air = new Surroundings(low, new URLSearchParams(location.search).get('pb06'), atmosphere)
  const field = terrain(air, profile.terrain, pending, roots, light.lanternLevels)
  const world = b.finish(field.moisture, field.contact, light)
  const foliage = breeze(world, low, plantBeds, pending), effects = traces(air,profile.level)
  const shore = createShore(maps.pine, light.highland, low)
  if (low) {
    for (const mesh of world.children) {
      if (['pine', 'log', 'plank', 'box', 'rock', 'bush'].includes(mesh.name)) mesh.layers.enable(landscapeLayer)
    }
    field.mesh.layers.enable(landscapeLayer)
    shore.traverse(mesh => mesh.layers.enable(landscapeLayer))
  }
  const ivy = windowIvy(profile.level,ivyAtlas(),foliage.uniforms,light.uniforms.skyState)
  const lamps = lanterns(profile.level,maps.wood,foliage.uniforms,light.lanternLevels)
  world.add(field.mesh, shore, ivy, lamps.group)
  return { light, world, ivy, lamps, wood: maps.wood, beds: garden(maps, profile.crops, foliage.uniforms), flock, air, field, foliage, effects, pending }
}

// Only the completed screen pass counts. The mirror renders the same scene first.
function useFirstFrame(onReady: () => void, lost: boolean) {
  const ready = useRef(onReady)
  useLayoutEffect(() => { ready.current = onReady })
  const scene = useThree((state) => state.scene)
  useLayoutEffect(() => {
    if (lost) return
    const previous = scene.onAfterRender
    let frame = 0
    scene.onAfterRender = function (renderer, ...args) {
      previous.call(this, renderer, ...args)
      if (renderer.getRenderTarget() !== null || renderer.getContext().isContextLost()) return
      scene.onAfterRender = previous
      frame = requestAnimationFrame(() => {
        if (!renderer.getContext().isContextLost()) flushSync(ready.current)
      })
    }
    return () => {
      scene.onAfterRender = previous
      cancelAnimationFrame(frame)
    }
  }, [scene, lost])
}

function View(props: Props & { profile: Graphics; adapt: (dt:number)=>void }) {
  const { input, wake, paused, reset, steady, onHud, session, sound } = props
  // Resolve binary models and both atlases before constructing the
  // world. A late suspense boundary would discard the expensive room build.
  const [mesh,coveData,models] = useLoader(FileLoader<ArrayBuffer>, [catMesh,coveMesh,studioMesh],
    loader => loader.setResponseType('arraybuffer'))
  const [coat,atlas] = useLoader(TextureLoader, skins)
  const gl = useThree((state) => state.gl)
  const requestDraw = useThree(state => state.invalidate)
  const { profile, reductions, onQuality } = props
  useLayoutEffect(() => onQuality({low:'Thấp',medium:'Vừa',high:'Cao'}[profile.level]!), [profile.level, onQuality])
  const low = profile.level === 'low'
  const atmosphere = useMemo(() => new Atmosphere(), [])
  const waterTime = useMemo(() => ({ value: 0 }), [])
  const { light, world, ivy, lamps, wood, beds, flock, air, field, foliage, effects, pending } =
    useMemo(() => build(profile, atmosphere), [profile, atmosphere])
  const [natureSeed] = useState(() => crypto.getRandomValues(new Uint32Array(1))[0]!)
  const living = useMemo(() => livingNature(natureSeed), [natureSeed])
  useEffect(() => () => disposeScene(living.group), [living])
  const water = useRef<Mesh>(null)
  const surface = useMemo(lakeSurface, [])
  const waves = effects.waves
  useEffect(() => () => waves.dispose(), [waves])
  const skyFragment = useMemo(() => skyShader(profile.level), [profile.level])
  const waterFragment = useMemo(() => waterShader(profile.level), [profile.level])
  useEffect(() => () => surface.dispose(), [surface])
  const highlight = useMemo(focusMark, [])
  const skin = useMemo(() => {
    const map = atlas!.clone()
    map.colorSpace = SRGBColorSpace
    return map
  }, [atlas])
  useEffect(() => () => skin.dispose(), [skin])
  const tank = useMemo(() => aquariumView(coveData!,skin,models!), [coveData,skin,models])
  useEffect(() => () => tank.dispose(), [tank])
  useLayoutEffect(() => {
    session.pickFish = tank.pick
    return () => { delete session.pickFish }
  }, [session,tank])
  const rig = useMemo(() => hands(skin,models), [skin,models])
  const pet = useMemo(() => companion(mesh!, coat!), [mesh, coat])
  useEffect(() => pet.dispose, [pet])
  const rhythm = useMemo(careRhythm, [])
  const cabin = useMemo(() => furniture(wood), [wood])
  const albumId = session.albumId
  useLayoutEffect(() => mountPhotoLine(cabin.legs.parent!,albumId), [cabin,albumId])
  const shelf = useMemo(() => displayCase(wood), [wood])
  const stove = useMemo(kitchen, [])
  const loop = useRef(new FixedLoop())
  const environment = props.environment
  const pose = wake.pose
  const previous = useRef(pose.current)
  const motion = useMemo(() => new EyeMotion(), [])
  const skip = useRef(true)
  const warned = useRef(false)
  const interaction = useMemo(() => new Interaction(session), [session])
  const hudTime = useRef(0)
  const shadowReady = useRef(false)
  const primer = useRef<ReturnType<typeof primeSkin>>(undefined)
  const reflection = useMemo(() => new Reflection(profile), [profile])
  const excluded = useMemo<Object3D[]>(() => [rig.group, highlight.group, effects.group, cabin.legs, living.group, tank.group], [rig, highlight, effects, cabin, living, tank])
  const sceneRoot = useThree(state => state.scene)
  const mirrored = useRef(false)
  const lens = props.lens
  const eyeCamera = useThree(state=>state.camera)
  const natureFrame = useMemo<NatureFrame>(() => ({
    camera: eyeCamera, world, sky: atmosphere, sound, player: eyeCamera.position, level: profile.level,
    foliage: foliage.uniforms, time: 0, dt: 0, reduced: false, strength: 0, seed: natureSeed,
  }), [eyeCamera, world, atmosphere, sound, profile.level, foliage, natureSeed])
  useLayoutEffect(()=>{
    if (!lens || !(eyeCamera instanceof PerspectiveCamera)) return
    rig.group.visible = false
    lens.expose = () => {
      if (gl.getContext().isContextLost()) throw new Error('Context lost')
      highlight.group.visible = false
      drawScene(gl,sceneRoot,eyeCamera,false)
      return {source:gl.domElement, low}
    }
    return () => {
      delete lens.expose
      rig.group.visible = true
      eyeCamera.zoom = 1
      eyeCamera.updateProjectionMatrix()
      reflection.dirty = true
    }
  },[lens,gl,sceneRoot,eyeCamera,low,rig,highlight,reflection])
  // Draw after the deck lights and the reflection have been updated.
  const primeWindow = useRef(true)
  const windowTurn = useMemo(() => [...cabin.windowTurn, rig.right.arm, rig.right.sleeve], [cabin,rig])
  useFrame(({ gl, scene, camera }) => {
    if (props.lost) return
    // The first main pass after context restoration must reach useFirstFrame
    // even when the held picture or an open book is covering the world.
    if (lens?.covered && !primeWindow.current) {
      lens.foreground?.(gl)
      return
    }
    if (primeWindow.current) {
      highlight.primeWindow(windowTurn, () => drawScene(gl,scene,camera,mirrored.current))
      primeWindow.current = false
    } else drawScene(gl,scene,camera,mirrored.current)
    lens?.foreground?.(gl)
  }, 1)
  const prepared = useRef(false)
  function handoff() {
    previous.current = pose.current
    motion.reset()
    rig.motion.reset(0)
    input.clear()
    input.interrupted = false
    input.stopMotion = false
    input.inside = inCabin(pose.current)
    sound.stopBlanket()
    hudTime.current = 0
    onHud(interaction.hud(pose.current))
    props.complete()
  }
  useFirstFrame(() => {
    if (!wake.started) performance.mark('farm:frame')
    // The ready callback is the first safe opportunity for OFF. Verify
    // support again, in case recovery changed the exit during the draw.
    if (prepared.current && props.preparing && !props.enabled && !document.hidden &&
        wake.advance(session, 0, false, steady, true)) handoff()
    props.onReady(true)
  }, props.lost)
  const sky = useRef<Mesh>(null)
  useLayoutEffect(() => {
    if (!low) return
    sky.current!.layers.enable(landscapeLayer)
    // Keep the same light set and full caster list even when the first
    // render that updates the sun's shadow is a distant Low reflection.
    sceneRoot.traverse(object => {
      if (object instanceof Light) object.layers.enable(landscapeLayer)
    })
    light.sun.shadow.camera.layers.enable(landscapeLayer)
  }, [low, light, sceneRoot])
  const uniforms = useMemo(
    () => ({
      ...light.uniforms,
      worldToMirror: { value: reflection.worldToMirror },
      reflection: { value: reflection.target.texture },
      time: waterTime,
      trains: { value: waves.trains },
      subdivision: { value: waves.subdivision },
      ripples: { value: rig.fishing.ripples },
      wake: { value: rig.wake },
      trail: { value: rig.fishing.trail },
      hooked: { value: rig.fishing.hooked },
    }),
    [reflection, rig, light, waterTime, waves],
  )

  useEffect(() => () => light.sun.shadow.dispose(), [light])
  useEffect(() => () => reflection.target.dispose(), [reflection])
  // Detach borrowed meshes during commit, before the next frame attaches
  // replacements and before passive cleanup releases the previous room.
  useLayoutEffect(() => rig.detachRoomProps, [rig, cabin, shelf])
  // The hands, their motion, and the interaction survive a profile change.
  useEffect(() => () => disposeScene(rig.group, highlight.group, stove.group), [rig, highlight, stove])
  useEffect(() => () => disposeScene(world, effects.group, beds.group, flock.group, cabin.group,
    shelf.group), [world, effects, beds, flock, cabin, shelf])
  useLayoutEffect(() => {
    if (wake.reset === reset) return
    wake.reset = reset
    input.clear()
    interaction.interrupt(pose.current)
    previous.current = pose.current = homePose()
    motion.reset()
    interaction.update(pose.current, 'cancel', 0)
    hudTime.current = 0
  }, [reset, interaction, motion, input, wake, pose])
  useEffect(() => {
    rig.motion.reset(interaction.slot)
    rig.water.reset()
  }, [reset, interaction, rig])
  useEffect(() => {
    air.reset()
    foliage.reset()
    reflection.dirty = true
  }, [reset, air, foliage, reflection])
  // The demand loop can draw its only paused frame before passive effects run.
  // Collapse interpolation before that draw, and skip elapsed time on resume.
  useLayoutEffect(() => {
    skip.current = true
    wake.freeze()
    if (paused && wake.done) {
      hudTime.current = 0
      previous.current = pose.current = stop(pose.current)
      motion.reset()
      session.fishing.interrupt()
      interaction.interrupt(session.fixtures.relaxing && props.reading ? undefined : pose.current)
      session.stopPresentation()
      requestDraw()
    }
  }, [paused, session, interaction, motion, requestDraw, pose, wake, props.reading])

  useLayoutEffect(() => {
    if (props.lost) primeWindow.current = true
    else {
      reflection.dirty = true
      shadowReady.current = false
      if (wake.done) cabin.drape(5)
      requestDraw()
    }
  }, [props.lost, reflection, wake, cabin, requestDraw])

  function finishMaps(warm: boolean) {
    for (const paint of pending.splice(0)) paint()
    if (!warm) return
    // compile() queues programs but does not upload the signs and contact
    // shadows outside the initial frustum. Upload only the unlocked ones.
    const uploadMap = (object: Object3D) => {
      if (object instanceof Mesh && (object.material instanceof MeshBasicMaterial || object.name === 'signs') && object.material.map)
        gl.initTexture(object.material.map)
    }
    world.traverseVisible(uploadMap)
    beds.group.traverseVisible(uploadMap)
    flock.group.traverseVisible(uploadMap)
  }

  useFrame(({ camera, scene, invalidate }, dt) => {
    mirrored.current = false
    // A resize can draw even in demand mode. Keep the last camera and all
    // simulation state intact, ignoring elapsed wall time on the first frame back.
    if (props.portrait) {
      skip.current = true
      return
    }
    if (props.lost || (!wake.done && gl.getContext().isContextLost())) {
      props.adapt(0)
      return
    }
    const line = session.fishing
    let landing = 0
    const hidden = document.hidden
    const weather = environment.read()
    foliage.calendar(weather.mode==='creative' || weather.source==='stale' ? Date.now() : weather.sampledAtMs)
    if (!air.time) {
      air.sky.advance(environment.read(),0)
      air.rain = air.sky.value.rain
      air.wetness = air.sky.wetness
      air.shelter.sync(session.farm.unlocks)
      session.fixtures.automatic = air.sky.value.lamps
    }
    const opening = !wake.done
    const unavailable = hidden || wake.suspended || session.status !== 'ready' ||
      session.savingCatch || !!session.farm.pendingCatch
    const blocked = paused || unavailable
    const running = !opening && !unavailable && continuousView(paused, session)
    const renderDt = running && !skip.current ? dt : 0
    props.adapt(lens?.covered || pending.length ? 0 : renderDt)
    if (opening && props.preparing && !hidden) {
      prepared.current = wake.prepare(session, !props.enabled || steady)
    }
    // DOM and R3F have separate roots. A Skip accepted at the first
    // paint may precede the Canvas commit that clears the loading pause.
    const earlySkip = props.preparing && props.canPresent.current && wake.skip &&
      !hidden && !wake.suspended && session.writable
    if (opening && (!blocked || earlySkip)) {
      const before = wake.elapsed
      if (wake.present(session,dt,props.enabled,steady)) {
        // Commit the actual HUD and bind its first key in this frame.
        // A normal queued update can otherwise sit behind another GPU pass.
        flushSync(handoff)
      } else if (wake.started) {
        const delta = wake.elapsed-before
        air.tick(pose.current,delta,session.farm.unlocks,environment.read())
        session.fixtures.automatic = air.sky.value.lamps
        session.fixtures.room(delta,pose.current)
        if (!reductions.nature) uniforms.time.value += delta
        foliage.tick(pose.current,delta,air,reductions.nature)
        sound.outdoor(air,undefined,false,pose.current,session.fixtures)
        if (wake.contact) sound.rustle()
      }
      if (props.veil.current) props.veil.current.style.opacity = String(wake.darkness)
    }
    const beforeNature = living.moments.time
    const { alpha, dropped } = opening ? {alpha:0,dropped:0} : loop.current.advance(blocked || skip.current ? 0 : dt, (seconds, _, pulse) => {
      previous.current = pose.current
      const before = line.phase
      input.checkHolds()
      if (input.interrupted === 'rotation') {
        // Release movement without clearing the camera, seat or held items.
        previous.current = pose.current = stop(pose.current)
        input.stopMotion = input.interrupted = false
        line.suspendCharge()
      } else if (input.interrupted) {
        // Returning the cursor stops holds but keeps the decoration or meal
        // available for the HUD buttons. Leaving gameplay still cancels both.
        interaction.interrupt(input.interrupted === 'pointer' ? undefined : pose.current)
        input.interrupted = false
        line.interrupt()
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
      if (!lens?.covered) living.moments.advance(seconds,sample,atmosphere,reductions.nature)
      session.fixtures.automatic = air.sky.value.lamps
      sound.outdoor(air, contact, foliage.tick(pose.current, seconds, air, reductions.nature),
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
        if (line.phase === 'Bite' && props.haptics && input.touchAim) haptic(55)
      }
      motion.step(previous.current, pose.current, seconds, steady || line.locked)
      landing = Math.max(landing, pose.current.landing)
      if (frame.command !== undefined) {
        hudTime.current = 0
        reflection.dirty = true
      }
      if (!reductions.nature) uniforms.time.value += seconds
    })
    skip.current = !running
    if (dropped && !warned.current) {
      console.warn('Fixed loop dropped excess steps:', dropped)
      warned.current = true
    }
    effects.update(pose.current, reductions.nature, session.fixtures.fire ? session.fixtures.warmth : 0, reductions.hearth, uniforms.time.value)
    if (water.current) water.current.geometry = waves.geometry ?? surface
    rig.fishing.low = low
    rig.fishing.waterHeight = waves.strength ? waves.height : rig.fishing.flat
    field.update(pose.current)
    const eye = opening ? wake.view(props.fov) : motion.frame(previous.current, pose.current, alpha, input, 1, props, line, session.time, paused)
    const sit = opening ? undefined : session.fixtures.view(eye, steady)
    sound.radio.spatial(eye,session.fixtures.door.progress)
    // The inspection camera is cosmetic. Never move the player through the
    // sofa or write this pose to Wake, which restores the exact entry view.
    rig.group.visible = !lens && !session.viewingTank
    if (session.viewingTank && camera instanceof PerspectiveCamera) {
      tank.frame(eye, session, camera.aspect, renderDt, steady)
    }
    // Seed the depth buffer with room surfaces before the expensive
    // landscape materials. Keep the usual ordering on the porch.
    const indoors=low && Math.abs(eye.x)<5 && eye.z>2.2 && eye.z<10
    cabin.legs.parent!.renderOrder=indoors ? -1 : 0
    camera.position.set(eye.x, eye.y, eye.z)
    camera.rotation.set(eye.pitch, eye.yaw, 0, 'YXZ')
    const ornament = shelf.update(session)
    const mealGrip = stove.update(paused ? undefined : session.serving, camera, reductions.hands, sound, reductions.hearth)
    const teaGrip = cabin.update(session.fixtures, camera, reductions.hands, air.sky.value.day, reductions.hearth,
      sound.radio.snapshot().playing, reductions.nature, sit, low, air.sky.value)
    const grip = mealGrip ?? teaGrip
    if (camera instanceof PerspectiveCamera) {
      const near = nearPlane(eye.fov, camera.aspect)
      const zoom = lens?.zoom ?? 1
      if (camera.fov !== eye.fov || camera.near !== near || camera.zoom !== zoom) {
        camera.zoom = zoom
        camera.fov = eye.fov
        camera.near = near
        camera.updateProjectionMatrix()
      }
    }
    input.canFish = line.locked || fishingSpot(pose.current)
    input.rodSelected = interaction.slot === 5
    const care = session.caring
    flock.update(session, pose.current, sound, rig.care.palm, steady, steady || reductions.nature)
    if (camera instanceof PerspectiveCamera) {
      const cat = session.cat
      sound.collar(blocked || opening ? undefined : cat,session.time,eye)
      const bySeat = session.fixtures.relaxing && cat.onSeat
      const distanceSq = (cat.x-eye.x)**2 + (cat.z-eye.z)**2
      const near = bySeat || (cat.mode === 'eat' ? distanceSq <= player.reach**2 : distanceSq < 5)
      const mouth = blocked || opening || !near ? sound.catSound(0) : sound.catSound(
        cat.petTime < 2.6 ? .13 : bySeat && cat.mode === 'sleep' ? .054 : 0, cat, session.time,
        cat.mode === 'eat' ? pet.landing : undefined)
      const meal = pet.update(cat, camera, profile.level, session.time, mouth)
      // The pending decision pauses simulation. Only the view model lifts the fish.
      const showCatch = line.phase === 'Caught' && !document.hidden
      const quarter = Math.floor(rig.motion.rod.turn * 2 / Math.PI)
      if (opening) cabin.drape(wake.time, true)
      else if (session.fixtures.rest?.body.kind === 'bed' && !steady) {
        cabin.drape(2.89-.58*session.fixtures.rest.amount)
      } else cabin.drape(5)
      if (opening && !wake.stationary) {
        rig.uncover(wake.time)
      } else {
        const palm = rig.update(camera, pose.current, session, interaction.slot, opening || (paused && !showCatch) ? 0 : dt, eye.breath, reductions.hands, landing,
          interaction.collecting, cabin.flowers, beds.nearest(session.effect, pose.current),
          care && flock.anchor(care.intent.id, care.kind === 'pet'), grip, ornament, pet.head)
        // The head drives petting. In the other direction the solved hand drives the food.
        meal?.update(cat.elapsed,cat.feedYaw,palm)
      }
      if (showCatch && rig.catchRig.lifting) invalidate()
      // The float can be offset from the logical line end near shore.
      if (!opening && !paused && rig.fishing.struggle) sound.play('struggle', rig.fishing.struggle)
      if (!paused && Math.floor(rig.motion.rod.turn * 2 / Math.PI) > quarter) sound.play('Reeling')
      if (!paused && rig.catchRig.cue) sound.play(rig.catchRig.cue === 'keep' ? 'cloth' : 'Waiting')
    }
    // Queue both output variants together, before the first draw waits for a program.
    // Include the offscreen flock and its contact shadows before the first camera turn.
    if (primer.current) {
      primer.current.frustumCulled = true
      primer.current = undefined
    }
    const warm = !lens?.covered && pending.length > 0 && gl.extensions.has('KHR_parallel_shader_compile')
    if (warm) {
      primer.current = primeSkin(flock.group)
      if (sky.current) gl.compile(sky.current, camera, scene)
      if (water.current) gl.compile(water.current, camera, scene)
      gl.compile(world, camera, scene)
      // compile() traverses even invisible descendants. Keep screen-only
      // effects outside world so the mirror never primes their shaders.
      gl.compile(effects.group, camera, scene)
      gl.compile(highlight.group, camera, scene)
      if (primeWindow.current) for (const mesh of windowTurn) gl.compile(mesh, camera, scene)
      // Both trays share the liquid and steam shader variants. Queue them
      // before the first pour, including the normally hidden cup contents.
      gl.compile(cabin.trays[0]!.cup, camera, scene)
      gl.compile(rig.fishing.effects, camera, scene)
      gl.compile(rig.water.stream, camera, scene)
      gl.compile(beds.seed, camera, scene)
      gl.compile(beds.particles, camera, scene)
    }
    if (line.phase === 'Waiting' && gl.extensions.has('KHR_parallel_shader_compile')) {
      const fish = rig.catchRig.prepare(line.species,line.formId)
      if (fish) gl.compile(fish, camera, scene)
    }
    // Keep the recoverable in-memory farm, but show the saved plants after a failed pickup.
    if (beds.sync(session.status === 'error' ? session.inspection : session.farm, pose.current, session)) {
      shadowReady.current = false
      reflection.dirty = true
    }
    beds.animate(session, rig)
    if (warm) gl.compile(flock.group, camera, scene)
    if (!paused && !opening) {
      rhythm(care, session.time, sound)
      presentContacts(session.contacts, session.time, sound, props.haptics && input.touchAim ? haptic : undefined)
      if (!session.fixtures.drink && !session.serving) sound.stopServing()
      session.careSound = undefined
    }
    const body = opening || paused || session.serving ? undefined : interaction.target
    const id = opening || paused ? '' : interaction.aimId
    hudTime.current -= dt
    const inside = inCabin(pose.current)
    if (!opening && (inside !== input.inside || id !== input.aimId || interaction.slot !== input.slot || interaction.supply !== input.supply || hudTime.current <= 0)) {
      onHud(interaction.hud(pose.current))
      hudTime.current = 0.125
    }
    input.inside = inside
    input.slot = interaction.slot
    input.supply = interaction.supply
    input.aimId = id
    input.canSweep = body?.kind === 'plot' && (interaction.slot === 4 ||
      (interaction.slot === 2 && interaction.supply !== 'fertilizer'))
    input.canPour = (interaction.slot === 3 && body?.kind === 'plot') ||
      (interaction.slot === 4 && body?.kind === 'animal')
    highlight.update(lens ? undefined : body, pose.current)

    // Paint after queuing both variants but before either scene draw.
    // The main pass still needs its maps with no mirror or no extension.
    if (!water.current || !(camera instanceof PerspectiveCamera)) {
      if (pending.length) finishMaps(warm)
      return
    }
    gl.shadowMap.autoUpdate = false
    light.glass.value.set(uniforms.time.value,low || input.touchAim ? 1 : 0,reductions.nature ? 1 : 0)
    ivy.visible = (camera.position.x+3)**2+(camera.position.z-1.7)**2 < (low ? 18 : 32)**2
    lamps.update(camera.position,session.fixtures,reductions.nature,air.time)
    const refresh = light.update(air, low, session.fixtures, cabin.pendant.intensity/24)
    if (refresh.shadows || !shadowReady.current) {
      gl.shadowMap.needsUpdate = true
      shadowReady.current = true
    }
    if (refresh.mirror || refresh.shadows) reflection.dirty = true
    if (lens?.covered) {
      if (pending.length) finishMaps(false)
      return
    }
    const mirror = reflection.needsPass(camera, line.locked)
    if (pending.length && (!warm || !mirror)) finishMaps(warm)
    // needsPass has updated both camera matrices, including the current zoom.
    tank.update(camera, session, renderDt, profile.level, reductions.nature, air.sky.value.day)
    natureFrame.player = pose.current
    natureFrame.time = living.moments.time
    natureFrame.dt = natureFrame.time-beforeNature
    natureFrame.reduced = reductions.nature
    natureFrame.cat = session.creative ? undefined : session.cat
    session.cat.play.beginFrame(reductions.nature, session.cat, natureSeed)
    living.update(natureFrame,light.uniforms)
    if (mirror) excluded[6] = water.current
    if (mirror) reflection.draw(gl, scene, camera, excluded, warm ? () => {
      if (sky.current) gl.compile(sky.current, reflection.camera, scene)
      gl.compile(world, reflection.camera, scene)
      gl.compile(flock.group, reflection.camera, scene)
      // The mirror has a different output colour space. Turning past the
      // door brings the stone and glazing into this pass for the first time.
      if (primeWindow.current) for (const mesh of cabin.windowTurn) gl.compile(mesh, reflection.camera, scene)
      gl.compile(cabin.trays[0]!.cup, reflection.camera, scene)
      gl.compile(beds.seed, reflection.camera, scene)
      gl.compile(beds.particles, reflection.camera, scene)
      // Prime the plain standard material for the reel knob.
      gl.compile(rig.fishing.knob, reflection.camera, scene)
      finishMaps(warm)
    } : undefined)
    mirrored.current = mirror
  })

  return (
    <>
      <primitive attach="fog" object={light.fog} />
      <mesh ref={sky} renderOrder={100}>
        <sphereGeometry args={[300, 48, 32]} />
        <shaderMaterial key={profile.level} side={BackSide} vertexShader={vertexShader} depthWrite={false} fragmentShader={skyFragment} uniforms={light.uniforms} />
      </mesh>
      <group position-y={land.level}>
        <primitive object={world} />
        <primitive object={lamps.fill} />
        <primitive object={effects.group} />
        <primitive object={living.group} />
        <primitive object={beds.group} />
        <primitive object={flock.group} />
        <primitive object={pet.root} />
        <primitive object={cabin.group} />
        <primitive object={shelf.group} />
        <primitive object={tank.group} />
        <primitive object={stove.group} />
        <Deck low={low} />
      </group>
      <primitive object={highlight.group} />
      <primitive object={rig.group} />
      <mesh ref={water} geometry={surface}>
        <shaderMaterial key={profile.level} vertexShader={waterVertex} fragmentShader={waterFragment} uniforms={uniforms} />
      </mesh>
      <primitive object={light.dome} />
      <primitive object={light.sun}
        shadow-mapSize-width={profile.shadow}
        shadow-mapSize-height={profile.shadow}
        castShadow
        shadow-bias={-0.00016}
        shadow-normalBias={low ? .039 : profile.level === 'high' ? .014 : .024}
        shadow-radius={profile.shadow / 1024 + .45}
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
  const [initial] = useState(() => {
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
    const pin = new URLSearchParams(location.search).get('quality')?.toLowerCase()
    return { level: graphics(location.search, memory).level, pinned: isLevel(pin) }
  })
  // A diagnostic URL fixes the launch preset in Auto. Manual always wins.
  const automatic = props.quality === 'auto' && !initial.pinned
  const scheduler = useMemo(() => automatic ? new Adaptive() : null, [automatic])
  const [choice, setChoice] = useState<{ owner:Adaptive; level:Level }>()
  const level = props.quality !== 'auto' ? props.quality :
    choice?.owner === scheduler ? choice.level : initial.level
  const profile = useMemo(() => profileFor(level), [level])
  function adapt(dt: number) {
    if (!scheduler) return
    const next = scheduler.sample(level,dt)
    if (next !== level) setChoice({owner:scheduler,level:next})
  }
  return (
    <Canvas
      style={props.portrait ? {
        width:'var(--play-width,100%)', height:'var(--play-height,100%)', overflow:'visible',
      } : {}}
      shadows="percentage"
      camera={{ fov: player.fov, near: cameraMotion.near, far: 420 }}
      gl={{ antialias: true, toneMapping: NoToneMapping }}
      dpr={[1, profile.dpr]}
      frameloop={!props.portrait && continuousView(props.paused, props.session) ? 'always' : 'demand'}
    >
      {props.session.status !== 'loading' && <View {...props} profile={profile} adapt={adapt} />}
    </Canvas>
  )
}
