import type { FarmAudio } from '../audio/farm'
import type { Contacts } from '../world/contact'
import { resident } from '../animals/config'
import { stroke, type Gesture } from '../animals/gesture'

// One soft working sound per squeeze or pass. The finishing sound is
// delivered separately by Contacts, only after a valid domain result.
export function careRhythm() {
  let last: Gesture | undefined
  let beat = -1
  return (g: Gesture | undefined, time: number, audio: Pick<FarmAudio, 'play'>) => {
    if (last !== g) {
      last = g
      beat = -1
    }
    if (!g || g.intent.state !== 'started' || (g.kind !== 'milk' && g.kind !== 'wool')) return
    const phase = Math.floor(stroke(g,time-g.intent.start)-.5)
    if (phase <= beat) return
    beat = phase
    audio.play(g.kind === 'milk' ? 'milk' : 'fleece')
  }
}

// Drain even on silent devices. A frame may contain several accepted contacts,
// but the phone should never buzz once per tick during a catch-up frame.
export function presentContacts(contacts: Contacts, now: number, sound: Pick<FarmAudio, 'play' | 'care'>,
  vibrate?: (ms: number) => void) {
  let pulse = 0
  let contact
  while ((contact = contacts.take(now, true))) {
    const { action, id } = contact.intent
    if (action === 'care') sound.care(id,contact)
    else if (action === 'gather') sound.play(resident(id).species === 'sheep' ? 'fleece' : 'milk',contact)
    else if (action === 'irrigate') {
      sound.play('click',contact)
      sound.play('water',contact)
    }
    else sound.play(action,contact)
    if (action === 'till') pulse = 14
    else if (action === 'pick' || action === 'gather') pulse = Math.max(pulse, 9)
  }
  if (pulse) vibrate?.(pulse)
}

export function haptic(ms: number) {
  try {
    navigator.vibrate?.(ms)
  } catch {
    // Embedded browsers can expose vibration while blocking its use.
  }
}
