import { Color, DirectionalLight, FogExp2, HemisphereLight, MathUtils, Vector2, Vector3, Vector4 } from 'three'
import type { Fixtures } from '../world/fixtures'
import type { Surroundings } from '../world/surroundings'

const night = new Color('#354f79'), clear = new Color('#c6dfec'), haze = new Color('#a8bbc8')
const blush = new Color('#ffceaf'), gold = new Color('#ffac65'), noon = new Color('#fff3dd')
const moon = new Color('#accaff'), diffuse = new Color('#e0edff'), bounce = new Color('#d7bd9f')
const shade = new Color('#9fb3da'), dusk = new Color('#ffad69')
// Reuse the existing sky, water, shadow map and reflection target.
export function lighting() {
  const fog = new FogExp2(clear)
  const sun = new DirectionalLight()
  const dome = new HemisphereLight()
  const uniforms = {
    bow: { value: new Vector2() },
    streak: { value: new Vector4() },
    celestial: { value: new Vector2() },
    twilight: { value: new Vector2() },
    skyState: { value: new Vector4() },
    sun: { value: new Vector3() },
    horizon: { value: new Color() },
    wind: { value: new Vector2() },
    drift: { value: new Vector2() },
  }
  const refresh = { shadows:false, mirror:false }
  // Shared by the stationary timber batches in the main and mirror pass.
  const cabinLight = { value:new Vector4() }
  const glass = { value:new Vector3() }
  const lanternLevels = { value:new Vector4(0,0,0,0) }
  const room = { value: new Vector4() }
  const openingsLight = { value: new Vector3() }
  const highland = new Color()
  const shadow = new Vector3()
  let reflected = -1
  const reflectedSky = new Vector4()
  let porch = -1, trail = -1, dock = -1
  const openings = new WeakMap<Fixtures['door'],number>()
  function panelMoved(panel: Fixtures['door']) {
    // Always render both end stops, even after the last tiny easing step.
    const t = panel.progress
    const step = t === 0 ? -1 : Math.floor(t*t*(3-2*t)*6)
    if (openings.get(panel) === step) return false
    openings.set(panel,step)
    return true
  }
  function update(air: Surroundings, low: boolean, fixtures: Fixtures, pendant = 0) {
    const { day, elevation, west, cloud, mist } = air.sky.value
    // Fade the discs separately at twilight. The light and lake share their
    // direction, including when thick overcast hides both discs.
    const lowSun = 1-MathUtils.smoothstep(elevation,0,.53)
    const daylight = MathUtils.smoothstep(day,0,.68)
    const warmth = lowSun*daylight
    const evening = .5+.5*west
    const overcast = Math.max(cloud, .76*air.rain)
    const veil = Math.min(1,overcast*.74 + mist*.23)
    const beam = (1-veil)*(1-mist*.32)
    const clearSky = (1-MathUtils.smoothstep(overcast,.42,.89))*(1-.36*mist)
    const moonlight = 1-MathUtils.smoothstep(day,.015,.31)
    uniforms.celestial.value.set(clearSky*MathUtils.smoothstep(day,.32,.55),clearSky*moonlight)
    const morning = warmth*(1-evening)
    fog.density = .009+.003*overcast+.0053*mist+.005*air.rain+.002*morning+.0015*(1-day)
    fog.color.copy(clear).lerp(haze,overcast).lerp(night,1-day)
      .lerp(blush,warmth*(1-overcast*.64-mist*.19)).lerp(gold,warmth*evening*.66*(1-veil))
    highland.copy(diffuse).lerp(night,1-day)
    uniforms.horizon.value.copyLinearToSRGB(fog.color)
    uniforms.twilight.value.set(warmth,evening)
    uniforms.skyState.value.set(day,overcast,mist,air.rain)
    uniforms.wind.value.set(air.sky.value.windX, air.sky.value.windZ)
    uniforms.drift.value.set(air.sky.driftX,air.sky.driftZ)
    const axis = uniforms.sun.value
    axis.set(-west*.51,.133+daylight*.048+elevation*1.85+moonlight*.176,-1).normalize()
    sun.position.copy(axis).multiplyScalar(72)
    sun.color.copy(noon).lerp(dusk,lowSun).lerp(moon,1-daylight)
    sun.intensity = (.62+day*1.9+elevation*1.16+warmth*evening*.25)*beam
    dome.color.copy(diffuse).lerp(shade,.48*warmth).lerp(moon,1-day)
    dome.groundColor.copy(bounce).lerp(blush,.6*warmth).lerp(shade,1-day)
    dome.intensity = 1.04+day*(.62+veil*.83)
    sun.shadow.intensity = .82+.16*beam
    // Quantize shadow work by angular displacement, independently of wind and wetness.
    let panelsChanged = panelMoved(fixtures.door)
    if (panelMoved(fixtures.window)) panelsChanged = true
    for (const panel of fixtures.store) if (panelMoved(panel)) panelsChanged = true
    // In diffuse light a moving penumbra is less visible. Accumulate the
    // drift against the last submitted axis, then tighten again in sunlight.
    const tolerance = (low ? .02 : .008)*(2-Math.min(1,sun.intensity))
    const shadows = panelsChanged || shadow.distanceToSquared(axis) > tolerance*tolerance
    if (shadows) shadow.copy(axis)
    // Refresh large weather/lighting changes immediately, pace small blends.
    const sky = uniforms.skyState.value
    // Keep the opening distinct from the diffuse glow through closed linen.
    cabinLight.value.set(fixtures.slide,1-fixtures.draw,fixtures.brightness('nightstand'),pendant)
    room.value.set(pendant, fixtures.warmth, day, fixtures.window.progress)
    openingsLight.value.set(fixtures.door.progress, fixtures.store[0]!.progress, fixtures.store[1]!.progress)
    const porchLevel = fixtures.brightness('porch-light')
    const trailLevel = fixtures.brightness('trail-light')
    const dockLevel = fixtures.brightness('dock-light')
    const mirror = air.time < reflected || air.time-reflected >= (low ? .32 : .16) ||
      Math.max(Math.abs(porch-porchLevel),Math.abs(trail-trailLevel),Math.abs(dock-dockLevel)) > .08 ||
      Math.abs(sky.x-reflectedSky.x) > .04 ||
      Math.abs(sky.y-reflectedSky.y) > .04 || Math.abs(sky.z-reflectedSky.z) > .04 ||
      Math.abs(sky.w-reflectedSky.w) > .04
    if (mirror) {
      reflected = air.time
      reflectedSky.copy(sky)
      porch = porchLevel
      trail = trailLevel
      dock = dockLevel
    }
    refresh.shadows = shadows
    refresh.mirror = mirror
    return refresh
  }
  return { fog, sun, dome, highland, uniforms, cabinLight, glass, room, openingsLight, lanternLevels, update }
}
