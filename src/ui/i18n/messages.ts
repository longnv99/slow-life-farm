import { locale, type Locale } from './locale'
import { catalogues } from './catalogues'

const {en} = catalogues
type Message = keyof typeof en
export function t(source: Message, language = locale) {
  return language==='vi' ? source : catalogues[language]?.[source] || en[source]
}

const singular: Partial<Record<Locale,string>> = {
  en:'coin', es:'moneda', 'pt-BR':'moeda', fr:'pièce', de:'Münze',
}
const plurals = new Map<Locale,Intl.PluralRules>()
function isSingular(count:number, language:Locale) {
  let rules = plurals.get(language)
  if (!rules) {
    rules = new Intl.PluralRules(language)
    plurals.set(language,rules)
  }
  return rules.select(count)==='one'
}
export function coinUnit(count:number, language = locale) {
  const one = singular[language]
  return one && isSingular(count,language) ? one : t('xu',language)
}

const singleEgg: Partial<Record<Locale,[string,string]>> = {
  en:['egg','duck egg'], es:['huevo','huevo de pato'], 'pt-BR':['ovo','ovo de pato'],
  fr:['œuf','œuf de cane'], de:['Ei','Entenei'],
}
export function eggCount(count:number, duck:boolean, language = locale) {
  const one = singleEgg[language]
  const noun = one && isSingular(count,language)
    ? one[duck ? 1 : 0]
    : t(duck ? 'trứng vịt' : 'trứng',language)
  return formatter(language).format(count)+' '+noun
}

// The bag row already names the item. Keep the local counting word
// where one is used instead of repeating the noun.
export function bagEggCount(count:number, language = locale) {
  if (singleEgg[language]) return eggCount(count,false,language)
  const unit = language==='th' ? 'ฟอง' : language==='id' ? 'butir' : t('quả',language)
  return formatter(language).format(count)+' '+unit
}

type Unit = 'minute'|'second'|'day'
const formats = new Map<string,Intl.NumberFormat>()
function formatter(language: Locale, unit?: Unit, digits?:number) {
  const key = language + (unit ?? '') + (digits ?? '')
  let format = formats.get(key)
  if (!format) {
    format = new Intl.NumberFormat(language, {
      ...(unit && {style:'unit',unit,unitDisplay:'long'}),
      ...(digits!==undefined && {minimumFractionDigits:digits,maximumFractionDigits:digits}),
    })
    formats.set(key,format)
  }
  return format
}
export const number = (n:number) => formatter(locale).format(n)
export const decimal = (n:number) => formatter(locale,undefined,1).format(n)
export const duration = (value:number,unit:Unit, language=locale) => formatter(language,unit).format(value)
const clocks = new Map<Locale,Intl.DateTimeFormat>()
export function clock(minutes:number,language=locale) {
  let format = clocks.get(language)
  if (!format) {
    format = new Intl.DateTimeFormat(language,{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'UTC'})
    clocks.set(language,format)
  }
  return format.format(minutes*60000)
}

// Only the catalogue supplies markup. Bindings and animal names are opaque.
type Fields<S extends string> = S extends `${string}{${infer Key}}${infer Rest}` ? Key|Fields<Rest> : never
type Template = Extract<Message,`${string}{${string}`>
export function message<K extends Template>(key:K, args:Record<Fields<K>,string|number>, language=locale) {
  const [start,...parts] = t(key,language).split('{')
  return start + parts.map(part=>{
    const end = part.indexOf('}')
    const value = args[part.slice(0,end) as Fields<K>]
    return (typeof value==='number' ? formatter(language).format(value) : value) + part.slice(end+1)
  }).join('')
}
export function money(count:number,language=locale) {
  return message('{count} {unit}',{count,unit:coinUnit(count,language)},language)
}
export function stacks(count:number,language=locale) {
  const forms:Partial<Record<Locale,string>> = {en:'stack',es:'pila','pt-BR':'pilha',fr:'pile'}
  const one=forms[language]
  const word = one && new Intl.PluralRules(language).select(count)==='one' ? one+' ·' : t('chồng ·',language)
  return formatter(language).format(count)+' '+word
}
const keys = Object.keys(en) as Message[]
const names = new Map(keys.slice().sort((a,b)=>Number(a!==a.toLowerCase())-Number(b!==b.toLowerCase())).map(k=>[k.toLowerCase(),k]))
function label(source:string,language:Locale) {
  const key = Object.hasOwn(en,source) ? source as Message : names.get(source.toLowerCase())
  return key ? t(key,language) : source
}

const verbs = ['Đã mua','Đã bán','Đã cất','Đã lấy','Tặng'] as const
export function receipt(verb:typeof verbs[number], count:number, item:string, language=locale) {
  return message('{verb} {count} {item}',{verb:t(verb,language),count,item:label(names.get(item.toLowerCase()) ?? item,language)},language)
}

// Decode complete legacy simulation events only at the view boundary. Preserve
// Vietnamese saves, logs and simulation results, including punctuation.
function event(source:string,l:Locale):string {
  const text = (s:string)=>label(s,l)
  const n = (s:string)=>formatter(l).format(Number(s))
  const seconds = (s:string)=>duration(Number(s),'second',l)
  const between = (left:string,right='')=>source.slice(left.length,source.length-right.length)
  if (source.startsWith('Nhặt trứng · ') || source.startsWith('Vuốt ve · ') || source.startsWith('Đặt · Ô ')) {
    const prefix = source.startsWith('Đặt') ? 'Đặt · Ô' : source.startsWith('Nhặt') ? 'Nhặt trứng ·' : 'Vuốt ve ·'
    const [value,...labels] = between(prefix+' ').split(' · ')
    return [t(prefix,l)+' '+value,...labels.map(text)].join(' · ')
  }
  if (source.endsWith(' · Cây ra lứa mới') || source.endsWith(' · Hết hạt') || source.endsWith(' · Cây vẫn trên luống')) {
    const i=source.lastIndexOf(' · ')
    return translate(source.slice(0,i),l)+' '+text(source.slice(i+1))
  }
  if (source.startsWith('Đã thưởng thức · ')) return t('Đã thưởng thức ·',l)+' '+text(between('Đã thưởng thức · '))
  if (source.endsWith(' nông sản vào túi')) return between('',' nông sản vào túi')+' '+t('nông sản vào túi ·',l).slice(0,-2)
  if (source.includes(' · ') && !source.endsWith(' · +1 vào túi') &&
      !['Rơm mới · Đàn ','Đồng cỏ sau kho · ','Túi đầy · Đã thu ','Phía sân gà · Đã mở ','Nhà kính · Ô '].some(start=>source.startsWith(start))) {
    const i=source.indexOf(' · ')
    return translate(source.slice(0,i),l)+' · '+translate(source.slice(i+3),l)
  }
  for (const verb of verbs) {
    if (!source.startsWith(verb+' ')) continue
    const [qty,...item] = between(verb+' ').split(' ')
    if (item.length && Number.isSafeInteger(Number(qty))) return receipt(verb,Number(qty),item.join(' '),l)
  }
  if (source.startsWith('+') && source.endsWith(' vào túi')) {
    const [qty,...rest]=between('+',' vào túi').split(' ')
    if (rest.length) return message('+{count} {item} vào túi',{count:Number(qty),item:text(rest.join(' '))},l)
  }
  if (source.endsWith(' xu')) {
    const value = between('',' xu')
    const sign = value.startsWith('−') || value.startsWith('+') ? value[0]! : ''
    if (Number.isFinite(Number(value.slice(sign.length)))) return sign+money(Number(value.slice(sign.length)),l)
  }
  if (source.startsWith('Đã gieo ')) return message('Đã gieo {item}',{item:text(between('Đã gieo '))},l)
  if (source.startsWith('Gieo ')) return message('Gieo {item}',{item:text(between('Gieo '))},l)
  if (source.startsWith('Đã tưới ') && source.endsWith(' ô nhà kính'))
    return message('Đã tưới {count} ô nhà kính',{count:Number(between('Đã tưới ',' ô nhà kính'))},l)
  if (source.startsWith('Vuốt ve lại sau ') && source.endsWith(' giây'))
    return message('Vuốt ve lại sau {time}',{time:seconds(between('Vuốt ve lại sau ',' giây'))},l)
  if (source.startsWith('Giữ ') && source.endsWith(' giây để thu'))
    return message('Giữ {time} để thu',{time:seconds(between('Giữ ',' giây để thu'))},l)
  if (source.startsWith('Giữ ') && source.endsWith(' giây'))
    return t('Giữ',l)+' '+seconds(between('Giữ ',' giây'))
  if (source.startsWith('Để ') && source.endsWith(' ngủ'))
    return message('Để {name} ngủ',{name:between('Để ',' ngủ')},l)
  if (source.startsWith('Khẽ thôi, ') && source.endsWith(' đang ngủ'))
    return message('Khẽ thôi, {name} đang ngủ',{name:between('Khẽ thôi, ',' đang ngủ')},l)
  if (source.endsWith(' rúc vào tay bạn')) return message('{name} rúc vào tay bạn',{name:between('',' rúc vào tay bạn')},l)
  if (source.startsWith('Rơm mới · Đàn ') && source.endsWith(' thấy dễ chịu hơn'))
    return message('Rơm mới · Đàn {item} thấy dễ chịu hơn',{item:text(between('Rơm mới · Đàn ',' thấy dễ chịu hơn'))},l)
  if (source.startsWith('Đồng cỏ sau kho · Mái trú và chỗ nghỉ cho ') && source.endsWith(' con.'))
    return t('Đồng cỏ sau kho · Mái trú và chỗ nghỉ cho',l)+' '+n(between('Đồng cỏ sau kho · Mái trú và chỗ nghỉ cho ',' con.'))+' '+t('con',l)
  if (source.includes(' ×') && source.includes(' mỗi ') && source.includes(' phút. ')) {
    const [goods,description] = source.split(' phút. ')
    const [product,minutes] = goods!.split(' mỗi ')
    const [item,qty] = product!.split(' ×')
    if (qty && minutes && description) {
      const tail = description.startsWith('Chọn giỏ, giữ ')
        ? message('Chọn giỏ, giữ {time} ở đồng cỏ.',{time:seconds(description.slice('Chọn giỏ, giữ '.length,-' giây ở đồng cỏ.'.length))},l)
        : text(description)
      return message('{item} ×{count} mỗi {time}.',{item:text(item!),count:Number(qty),time:duration(Number(minutes),'minute',l)},l)+' '+tail
    }
  }
  for (const prefix of ['Túi đầy · Đã thu','Phía sân gà · Đã mở','Nhà kính · Ô','Ô đất','Độ ẩm','Cầm','Giữ','Còn thiếu','Vị trí','Cỡ','Đổi phím','Số lượng','Tối đa'] as const) {
    if (source.startsWith(prefix+' ')) {
      const tail=between(prefix+' ')
      if (!tail.includes(' · ')) return t(prefix,l)+' '+text(tail)
    }
  }
  for (const suffix of ['ô vườn','ô'] as const)
    if (source.endsWith(' '+suffix) && !source.includes(' · ')) return between('',' '+suffix)+' '+t(suffix,l)
  if (source.endsWith(' · +1 vào túi')) return text(between('',' · +1 vào túi'))+' '+t('· +1 vào túi',l)
  if (source.includes(' · ')) {
    const parts = source.split(' · ')
    return parts.map(part=>translate(part,l)).join(' · ')
  }
  return text(source)
}
export function translate(source:string, language = locale):string {
  if (!source || language==='vi') return source
  if (Object.hasOwn(en,source)) return t(source as Message,language)
  const trimmed = source.trim()
  if (trimmed!==source) return source.slice(0,source.indexOf(trimmed))+translate(trimmed,language)+source.slice(source.indexOf(trimmed)+trimmed.length)
  return event(source, language)
}
export function display<T>(value:T): Exclude<T,string> | string {
  return typeof value === 'string' ? translate(value) : value as Exclude<T,string>
}
