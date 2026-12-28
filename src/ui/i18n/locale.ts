export const languages = {
  vi:'Tiếng Việt', en:'English', th:'ภาษาไทย', ja:'日本語', ko:'한국어',
  'zh-CN':'简体中文', id:'Bahasa Indonesia', es:'Español', 'pt-BR':'Português (Brasil)', fr:'Français', de:'Deutsch',
}
export type Locale = keyof typeof languages
export type Choice = Locale | 'auto'
export const locales = Object.keys(languages) as Locale[]
export function detect(preferences: readonly string[]): Locale {
  for (const preference of preferences) {
    const code = preference.toLowerCase().split(/[-_]/)[0]
    const match = locales.find(l => l.split('-')[0] === code)
    if (match) return match
  }
  return 'en'
}

const key = 'slow-life.language'
function read(): Choice {
  try {
    const saved = localStorage.getItem(key)
    if (saved && Object.hasOwn(languages,saved)) return saved as Locale
  } catch { /* Storage is optional in private windows. */ }
  return 'auto'
}
export let choice = read()
export let locale: Locale = 'en'
export let temporary = false
let storageFailed = false
const listeners = new Set<() => void>()
export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
export const snapshot = () => choice + '/' + locale + '/' + temporary
let generation = 0
let loader: (language:Locale)=> Promise<void>|undefined = ()=>undefined
export function initialize(load:typeof loader) {
  loader = load
  window.addEventListener('languagechange', () => { if (choice === 'auto') void apply() })
  return apply()
}
async function apply() {
  const request = ++generation
  let next = choice === 'auto' ? detect(navigator.languages?.length ? navigator.languages : [navigator.language]) : choice
  let loadFailed = false
  try {
    const task = loader(next)
    if (task) await task
  } catch {
    next = 'en'
    loadFailed = true
  }
  if (request!==generation) return
  if (loadFailed && choice !== 'auto') choice = 'en'
  temporary = storageFailed || loadFailed
  locale = next
  document.documentElement.lang = locale
  listeners.forEach(update => update())
}
export function choose(value: Choice) {
  choice = value
  try {
    if (value === 'auto') localStorage.removeItem(key)
    else localStorage.setItem(key,value)
    storageFailed = false
  } catch { storageFailed = true }
  return apply()
}
