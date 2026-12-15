import { createServer } from 'vite'
import { PerspectiveCamera, Vector3 } from 'three'
import { performance } from 'node:perf_hooks'
import { mkdir, writeFile } from 'node:fs/promises'
// Isolated JS only, not GPU/browser latency. Measure the palm axis from
// the metacarpal centre to the solved wrist, in limb-local coordinates.
await mkdir('test-results', { recursive: true })
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
try {
  const { hands } = await server.ssrLoadModule('/src/render/hands.ts')
  const { homePose } = await server.ssrLoadModule('/src/core/preview.ts')
  const { FarmSession } = await server.ssrLoadModule('/src/farm/session.ts')
  const cam = new PerspectiveCamera(70, 1366 / 768, 0.04, 420)
  cam.position.y = 2.13
  const pose = homePose(),
    session = new FarmSession(
      () => {},
      () => {},
    )
  const t = performance.now(),
    rig = hands(),
    build = performance.now() - t
  const dimensions = (obj) => [obj.geometry.attributes.position.count, obj.geometry.index.count / 3]
  const output = {
    buildMs: build,
    columns: 'vertices, triangles (each)',
    hand: dimensions(rig.right.hand),
    arm: dimensions(rig.right.arm),
    upper: dimensions(rig.right.sleeve),
    tools: rig.tools.slice(0, 4).map(dimensions),
    angle: [],
    ticks: [],
  }
  for (let slot = 0; slot < 6; slot++) {
    rig.motion.reset(slot)
    for (const active of [0, 1]) {
      rig.motion.action = active
      session.effect =
        active && (slot === 1 || slot === 3)
          ? {
              action: slot === 1 ? 'till' : 'water',
              id: 'plot-2',
              crop: 'lettuce',
              phase: 'tilled',
              start: session.time,
            }
          : undefined
      const frames = session.effect ? (slot === 1 ? 30 : 20) : 0
      if (!frames) rig.update(cam, pose, session, slot, 0, 0, false, 0)
      for (let step = 0; step < frames; step++) {
        session.time += 1 / 60
        rig.update(cam, pose, session, slot, 1 / 60, 0, false, 0)
      }
      const { socket, arm, elbow, hand, shoulder } = slot === 4 ? rig.left : rig.right
      const forearm = new Vector3().subVectors(elbow, arm.position)
      const palm = new Vector3(0.033, 0, 0)
        .applyQuaternion(hand.quaternion)
        .applyQuaternion(socket.quaternion)
        .add(socket.position)
      const degrees = 180 / Math.PI
      output.angle.push({
        slot: slot + 1,
        active,
        wrist: arm.position.toArray(),
        elbow: elbow.toArray(),
        elbowAngle: forearm.clone().negate().angleTo(shoulder.clone().sub(elbow)) * degrees,
        bend: forearm.angleTo(arm.position.clone().sub(palm)) * degrees,
      })
    }
  }
  // Full basket includes all eight active visual slots.
  for (const crop of ['lettuce', 'tomato', 'carrot']) {
    rig.basket.update(
      { action: 'pick', crop, phase: 'mature', id: 'plot-2', start: session.time },
      session.time,
    )
    session.time += 1
  }
  pose.vz = -2.65
  for (let slot = 0; slot < 6; slot++) {
    rig.motion.reset(slot)
    const times = []
    for (let j = 0; j < 1200; j++) {
      pose.stride = (((j / 60) * 2.65) / 1.12) % 1
      pose.nextFoot = Math.floor(((j / 60) * 2.65) / 1.12) % 2 ? 'right' : 'left'
      const start = performance.now()
      rig.update(cam, pose, session, slot, 1 / 60, 0, false, 0)
      if (j >= 200) times.push(performance.now() - start)
    }
    times.sort((a, b) => a - b)
    output.ticks.push({ slot: slot + 1, p50: times[499], p95: times[949], max: times.at(-1) })
  }
  await writeFile(
    'test-results/pa04-rig.json',
    JSON.stringify(output, (k, v) => (typeof v === 'number' ? +v.toFixed(5) : v), 2),
  )
} finally {
  await server.close()
}
