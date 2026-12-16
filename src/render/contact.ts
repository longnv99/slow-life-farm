import type { FarmAudio } from '../audio/farm'
import type { Contacts } from '../world/contact'

// Drain even on silent devices. A frame may contain several accepted contacts,
// but the phone should never buzz once per tick during a catch-up frame.
export function presentContacts(contacts: Contacts, now: number, sound: Pick<FarmAudio, 'play' | 'care'>,
  vibrate?: (ms: number) => void) {
  let pulse = 0
  let contact
  while ((contact = contacts.take(now, true))) {
    const { action, id } = contact.intent
    if (action === 'care') sound.care(id)
    else if (action === 'gather') sound.care('nest')
    else if (action === 'irrigate') {
      sound.play('click')
      sound.play('water')
    }
    else sound.play(action)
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
