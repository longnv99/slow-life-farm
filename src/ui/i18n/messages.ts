import { locale, type Locale } from './locale'
import en from './en.json'
import th from './th.json'
import id from './id.json'
import es from './es.json'
import pt from './pt.json'
import fr from './fr.json'
import de from './de.json'
import ja from './ja.json'
import ko from './ko.json'
import zh from './zh.json'

// The Vietnamese source is also the wire format of the existing simulation.
// Translate only at presentation boundaries. Never change inventory IDs or save data.
export const catalogues: Record<Exclude<Locale,'vi'>, typeof en> = {
  en, th, id, es, 'pt-BR':pt, fr, de, ja, ko, 'zh-CN':zh,
}
type Message = keyof typeof en
export function t(source: Message, language = locale) {
  return language==='vi' ? source : catalogues[language][source] || en[source]
}

const singular: Partial<Record<Locale,string>> = {
  en:'coin', es:'moneda', 'pt-BR':'moeda', fr:'pièce', de:'Münze',
}
const plurals = new Map<Locale,Intl.PluralRules>()
export function coinUnit(count:number, language = locale) {
  const one = singular[language]
  if (one) {
    let rules = plurals.get(language)
    if (!rules) {
      rules = new Intl.PluralRules(language)
      plurals.set(language,rules)
    }
    if (rules.select(count)==='one') return one
  }
  return t('xu',language)
}

const formats = new Map<string,Intl.NumberFormat>()
function formatter(unit?: 'minute'|'second'|'day') {
  const key = locale + (unit ?? '')
  let format = formats.get(key)
  if (!format) {
    format = new Intl.NumberFormat(locale,unit ? {style:'unit',unit,unitDisplay:'long'} : {})
    formats.set(key,format)
  }
  return format
}
export const number = (n:number) => formatter().format(n)
export const duration = (value:number,unit:'minute'|'second'|'day') => formatter(unit).format(value)

// Notifications can contain several phrases separated by counts, key bindings
// or animal names. Prefer complete messages over their shorter constituents.
const keys = (Object.keys(en) as Message[]).sort((a,b)=>b.length-a.length)
const phrases = new Map(keys.map(k=>[k.toLowerCase(),k]))
const pattern = new RegExp(String.raw`(?<![\p{L}\p{M}])(?:` +
  keys.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|') +
  String.raw`)(?![\p{L}\p{M}])`, 'giu')

export function translate(source:string, language = locale):string {
  if (!source || language==='vi') return source
  if (Object.hasOwn(en,source)) return t(source as Message,language)
  return source.replace(pattern, phrase => {
    const key = phrases.get(phrase.toLowerCase())
    return key ? t(key,language) : phrase
  })
}
export function display<T>(value:T): Exclude<T,string> | string {
  return typeof value === 'string' ? translate(value) : value as Exclude<T,string>
}
