// Chest expansion and quiet nasal breaths use the same clock.
export const breathPhase = (time: number) => 3.16*time + .22*Math.sin(.78*time)

// Jaw opening peaks as each pair of pieces is picked up.
export const biteStart = 1.1, biteInterval = .31, bites = 5

// Position of the jaw along the recorded call, from the closed nasal
// onset through the open vowel to the softer, rounded release.
export function meowMouth(seconds: number) {
  if (seconds <= 0 || seconds >= 1.04) return 0
  const x = Math.min(seconds/.26, 1)
  const y = Math.min((1.04-seconds)/.45, 1)
  return x*x*(3-2*x) * y*y*(3-2*y) * (.935+.065*Math.sin(16*seconds))
}
