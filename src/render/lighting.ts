import { Color, DirectionalLight, FogExp2, HemisphereLight, Vector2, Vector3, Vector4 } from 'three'
import type { Fixtures } from '../world/fixtures'
import type { Surroundings } from '../world/surroundings'

const night = new Color('#344967'), clear = new Color('#f9dfba'), haze = new Color('#b7c9ce')
const twilight = new Color('#ffb284'), amber = new Color('#ffaf78'), noon = new Color('#fff1d6')
const moon = new Color('#a5cafa'), diffuse = new Color('#dfecff')

// Reuse the existing sky, water, shadow map and reflection target.
export function lighting() {
  const fog = new FogExp2(clear)
  const sun = new DirectionalLight()
  const dome = new HemisphereLight()
  const uniforms = {
    skyState: { value: new Vector4() },
    sun: { value: new Vector3() },
    horizon: { value: new Color() },
    wind: { value: new Vector2() },
    drift: { value: new Vector2() },
  }
  const shadow = new Vector3()
  let reflected = -1
  const reflectedSky = new Vector4()
  let lamps: Fixtures['light'] | undefined
  const openings = new WeakMap<Fixtures['door'],number>()
  function panelMoved(panel: Fixtures['door']) {
    const step = Math.round(panel.progress*8)
    if (openings.get(panel) === step) return false
    openings.set(panel,step)
    return true
  }
  function update(air: Surroundings, low: boolean, fixtures: Fixtures) {
    const { day, elevation, west, cloud, mist } = air.sky.value
    const warmth = 4*day*(1-day)
    const overcast = Math.max(cloud, .76*air.rain)
    const veil = Math.min(1,overcast*.78 + mist*.51)
    const beam = (1-veil)*(1-mist*.55)
    fog.density = .0115+.004*overcast+.016*mist+.005*air.rain
    fog.color.copy(clear).lerp(twilight,warmth).lerp(haze,veil).lerp(night,1-day)
    uniforms.horizon.value.copyLinearToSRGB(fog.color)
    uniforms.skyState.value.set(day,overcast,mist,air.rain)
    uniforms.wind.value.set(air.sky.value.windX, air.sky.value.windZ)
    uniforms.drift.value.set(air.sky.driftX,air.sky.driftZ)
    const axis = uniforms.sun.value
    axis.set(-west*.55,.12+elevation*.91+(1-day)*.34,-1).normalize()
    sun.position.copy(axis).multiplyScalar(72)
    sun.color.copy(amber).lerp(noon,elevation).lerp(moon,1-day)
    sun.intensity = (.64+day*(2.35+elevation*1.5))*beam
    dome.color.copy(noon).lerp(diffuse,veil).lerp(moon,1-day)
    dome.groundColor.set('#b59d86').lerp(night,1-day)
    dome.intensity = .97+day*(.57+veil*.82)
    // Quantize shadow work by angular displacement, independently of wind and wetness.
    let panelsChanged = panelMoved(fixtures.door)
    if (panelMoved(fixtures.window)) panelsChanged = true
    for (const panel of fixtures.store) if (panelMoved(panel)) panelsChanged = true
    const shadows = panelsChanged || shadow.distanceToSquared(axis) > (low ? .0004 : .000064)
    if (shadows) shadow.copy(axis)
    // Refresh large weather/lighting changes immediately, pace small blends.
    const sky = uniforms.skyState.value
    const mirror = air.time < reflected || air.time-reflected >= (low ? .32 : .16) ||
      lamps !== fixtures.light || Math.abs(sky.x-reflectedSky.x) > .04 ||
      Math.abs(sky.y-reflectedSky.y) > .04 || Math.abs(sky.z-reflectedSky.z) > .04 ||
      Math.abs(sky.w-reflectedSky.w) > .04
    if (mirror) {
      reflected = air.time
      reflectedSky.copy(sky)
      lamps = fixtures.light
    }
    return { shadows, mirror }
  }
  return { fog, sun, dome, uniforms, update }
}
