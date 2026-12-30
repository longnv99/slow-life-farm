const sampleRate = 12000
const frames = sampleRate * 3

// One quiet breath cycle. A soft train of throat pulses changes pitch on
// the inhale. A little band-limited air keeps the rumble audible on phones.
export function purrCycle(samples = new Float32Array(frames)) {
  let phase = 0, noise = 0, seed = 107
  for (let i = 0; i < samples.length; i++) {
    const t = i / sampleRate
    const breath = Math.sin(2*Math.PI*t/3)
    const level = Math.abs(breath)**.64 * (breath > 0 ? .87 : .65)
    phase += (25.5 + 1.9*breath + .32*Math.sin(t*15))/sampleRate
    const cycle = phase % 1
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0
    noise += (seed/2147483648 - 1 - noise)*.24
    const throat = Math.sin(2*Math.PI*cycle*4) + .27*Math.sin(2*Math.PI*cycle*7)
    samples[i] = .8*level*(throat*Math.exp(-4*cycle) + noise*(.2 + .48*Math.exp(-6*cycle)))
  }
  return samples
}

export function createPurrBuffer(context: AudioContext) {
  const buffer = context.createBuffer(1,frames,sampleRate)
  purrCycle(buffer.getChannelData(0))
  return buffer
}

// AudioBufferSourceNodes are single-use. Each play gets its own fade and
// disconnects independently, even if another stroke begins during release.
export function purr(context: AudioContext, output: AudioNode, buffer: AudioBuffer) {
  const source = context.createBufferSource(), gain = context.createGain()
  source.buffer = buffer
  source.loop = true
  source.connect(gain).connect(output)
  gain.gain.value = 0
  source.start()
  let level = 0
  return (volume: number) => {
    if (level === volume) return
    level = volume
    gain.gain.setTargetAtTime(volume,context.currentTime,.09)
    if (!volume) {
      source.onended = () => {source.disconnect();gain.disconnect()}
      source.stop(context.currentTime+.45)
    }
  }
}
