import { Vector2, Vector3, Vector4 } from 'three'
import { player } from '../world/layout'

// One set per scene. All positions are relative to land.level, including feet.
// brush.y and tail.y are strengths, independent of clearance during a jump.
export function foliageUniforms() {
  return {
    breeze: { value: new Vector3() },
    brush: { value: new Vector3() },
    tail: { value: new Vector3() },
    feet: { value: new Vector2() },
    front: { value: new Vector2() },
    seasons: { value: new Vector4(0,0,1,0) },
    falling: { value: -1 },
    damp: { value: 0 },
  }
}

export type Foliage = ReturnType<typeof foliageUniforms>

export const foliageShader = `
  uniform vec3 breeze, brush, tail;
  uniform vec2 feet, front;
  uniform float damp;

  // A slow travelling gust with a smaller, delayed flutter. Never reverse
  // the weather vector. Adjacent blades share the front but not their tips.
  float windWave(vec2 site, float lag, float flutter) {
    float phase = breeze.x * 1.17 - dot(site, front) - lag;
    return .49 + .32*sin(phase) + .14*sin(phase*2.31 + flutter);
  }

  // Smooth the force INSIDE the overlapping vertical intervals. Short grass
  // clears the foot before a shrub, hanging stems clear the head from below.
  vec2 overlap(float bottom, float top) {
    vec2 depth = min(top - feet, feet + ${player.height} - bottom);
    return smoothstep(vec2(0.), vec2(.09), depth) * vec2(brush.y, tail.y);
  }

  vec2 pressure(vec2 delta, vec2 trail, float radius) {
    vec2 d2 = vec2(dot(delta,delta),dot(trail,trail));
    return 1. - smoothstep(vec2(.012), vec2(radius*radius), d2);
  }
`