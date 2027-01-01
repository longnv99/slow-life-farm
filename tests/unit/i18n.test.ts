import { expect, test, vi } from 'vitest'
import { grades, species, times, weather } from '../../src/fishing/catalog'
import { catalog } from '../../src/inventory/items'
import { detect, locales } from '../../src/ui/i18n/locale'
import {catalogues, type Entries} from '../../src/ui/i18n/catalogues'
import {createFarm} from '../../src/farm/farm'
import {offers} from '../../src/farm/expansion'
import { bagEggCount, eggCount, coinUnit, translate, money, clock, duration, message } from '../../src/ui/i18n/messages'

const files = import.meta.glob<Entries>('../../src/ui/i18n/*.json',{eager:true,import:'default'})
for(const code of locales) {
  if(code!=='vi') catalogues[code]=files['../../src/ui/i18n/'+code.split('-')[0]+'.json']!
}

test('device preferences respect order, regions and English fallback',()=>{
  expect(detect(['it','pt-PT','vi'])).toBe('pt-BR')
  expect(detect(['zh-Hans-CN'])).toBe('zh-CN')
  expect(detect(['vi_VN'])).toBe('vi')
  expect(detect(['it','ru'])).toBe('en')
})
test('every catalogue has the same nonempty entries, including every inventory item',()=>{
  expect(Object.keys(catalogues).sort()).toEqual(locales.filter(l=>l!=='vi').sort())
  for(const entries of Object.values(catalogues)){
    expect(Object.keys(entries).sort()).toEqual(Object.keys(catalogues.en).sort())
    expect(Object.values(entries).every(text=>text.trim() && !text.includes('�'))).toBe(true)
    for (const item of catalog) expect(Object.hasOwn(entries,item.name),item.name).toBe(true)
  }
})
test('dynamic receipts preserve counts, bindings, names and Vietnamese originals',()=>{
  expect(translate('Đã mua 2 hạt cà rốt','en')).toBe('Bought · Carrot seeds ×2')
  expect(translate('Giữ E · Bơ','en')).toBe('Hold E · Bơ')
  expect(translate('Vườn rau','vi')).toBe('Vườn rau')
})

test('currency follows locale plural rules and keeps invariant units',()=>{
  expect(coinUnit(1,'en')).toBe('coin')
  expect(coinUnit(0,'en')).toBe('coins')
  expect(coinUnit(0,'fr')).toBe('pièce')
  expect(coinUnit(2,'fr')).toBe('pièces')
  expect(coinUnit(2,'vi')).toBe(coinUnit(1,'vi'))
})

test('all placeholders survive translation exactly once',()=>{
  const fields = (s:string)=>s.split('{').slice(1).map(part=>part.split('}')[0]).sort()
  for (const entries of Object.values(catalogues)) {
    for (const [key,value] of Object.entries(entries)) {
      expect(fields(value),key).toEqual(fields(key))
      expect(value.split('}').length,key).toBe(value.split('{').length)
    }
  }
})
test('transactions and expansion descriptions are fully localized',()=>{
  for (const language of locales.filter(l=>l!=='vi')) {
    const entries=catalogues[language]!
    for (const item of catalog) {
      for (const verb of ['Đã mua','Đã bán','Đã cất','Đã lấy'] as const) {
        const result=translate(verb+' 2 '+item.name.toLowerCase(),language)
        expect(result).toContain(entries[verb])
        expect(result).toContain(entries[item.name as keyof Entries])
        expect(result).toContain('2')
      }
    }
    for(const offer of offers(createFarm())) {
      expect(translate(offer.detail,language)).not.toMatch(/mỗi|phút|Chọn giỏ|Đã mở|Đồng cỏ|NaN|undefined/)
    }
  }
  expect(translate('Đã mua 2 hạt cà rốt · −1200 xu','de')).toBe('Gekauft · Karottensamen ×2 · −1.200 Münzen')
  expect(translate('Chuồng cừu','fr')).toBe('Bergerie')
  expect(translate('Xới đất','es')).toBe('Labrar')
  expect(translate('Tưới nước','ja')).toBe('水をやる')
})
test('localized parameters respect word order, unit inflection and literal names',()=>{
  expect(translate('Đã gieo cà rốt','ja')).toBe('ニンジンの種をまきました')
  expect(message('Để {name} ngủ',{name:'{name} $&'},'en')).toBe('Let {name} $& sleep')
  expect(money(1,'es')).toBe('1 moneda')
  expect(money(2,'zh-CN')).toBe('2金币')
  expect(duration(1,'minute','en')).toBe('1 minute')
  expect(duration(2,'minute','en')).toBe('2 minutes')
  expect(clock(65,'vi')).toBe('01:05')
  expect(translate('Gieo cà rốt · Ô đất 03','en')).toBe('Sow · Carrot · Plot 03')
})

test('Auto survives catalogue failure and recovers on languagechange without writing a preference', async()=>{
  const device = new EventTarget()
  const preferences = {languages:['de-DE']}
  const storage = {getItem:()=>null,setItem:vi.fn(),removeItem:vi.fn()}
  vi.stubGlobal('window',device)
  vi.stubGlobal('navigator',preferences)
  vi.stubGlobal('document',{documentElement:{lang:''}})
  vi.stubGlobal('localStorage',storage)
  try {
    vi.resetModules()
    const state = await import('../../src/ui/i18n/locale')
    await state.initialize(language=>language==='de' ? Promise.reject(new Error('offline')) : undefined)
    expect(state.snapshot()).toBe('auto/en/true')
    expect(document.documentElement.lang).toBe('en')
    preferences.languages=['fr-FR']
    device.dispatchEvent(new Event('languagechange'))
    expect(state.snapshot()).toBe('auto/fr/false')
    expect(document.documentElement.lang).toBe('fr')
    expect(storage.setItem).not.toHaveBeenCalled()
    expect(storage.removeItem).not.toHaveBeenCalled()
  } finally {
    vi.unstubAllGlobals()
  }
})

test('Cabin direct light prompts describe the switch action in every locale',()=>{
  for (const language of locales) {
    for (const lamp of ['Đèn phòng','Đèn đầu giường'] as const) {
      const on = `Bật · ${lamp}` as const
      const off = `Tắt · ${lamp}` as const
      expect(translate(on,language),language).toBe(language==='vi' ? on : catalogues[language]![on])
      expect(translate(off,language),language).toBe(language==='vi' ? off : catalogues[language]![off])
      expect(translate(on,language)).not.toBe(translate(off,language))
    }
  }
  expect(translate('Bật · Đèn phòng','en')).toBe('Turn on room light')
  expect(translate('Tắt · Đèn đầu giường','fr')).toBe('Éteindre la lampe de chevet')
  expect(translate('Tắt','en')).toBe('Off')
})

test('drink HUD localizes the stop command for tea and coffee in every locale',()=>{
  const stop={vi:'Dừng',en:'Stop',th:'หยุด',id:'Berhenti',es:'Parar','pt-BR':'Parar',
    fr:'Arrêter',de:'Stoppen',ja:'中止',ko:'중지','zh-CN':'停止'}
  for (const language of locales) {
    for (const drink of ['Trà nóng','Cà phê'] as const) {
      const name = language==='vi' ? drink : catalogues[language]![drink]
      expect(translate('Dừng · '+drink,language)).toBe(stop[language]+' · '+name)
    }
  }
})

test('nest counts distinguish chicken and duck eggs with locale plural rules',()=>{
  expect(bagEggCount(1,'en')).toBe('1 egg')
  expect(bagEggCount(2,'en')).toBe('2 eggs')
  expect(bagEggCount(2,'vi')).toBe('2 quả')
  expect(bagEggCount(2,'th')).toBe('2 ฟอง')
  expect(bagEggCount(2,'id')).toBe('2 butir')
  expect(eggCount(0,false,'en')).toBe('0 eggs')
  expect(eggCount(1,false,'en')).toBe('1 egg')
  expect(eggCount(2,false,'en')).toBe('2 eggs')
  expect(eggCount(1,true,'en')).toBe('1 duck egg')
  expect(eggCount(2,true,'en')).toBe('2 duck eggs')
  expect(eggCount(0,false,'fr')).toBe('0 œuf')
  expect(eggCount(1,true,'fr')).toBe('1 œuf de cane')
  expect(eggCount(2,true,'fr')).toBe('2 œufs de cane')
  expect(eggCount(1,false,'de')).toBe('1 Ei')
  expect(eggCount(2,true,'de')).toBe('2 Enteneier')
  expect(eggCount(1,true,'es')).toBe('1 huevo de pato')
  expect(eggCount(1,false,'pt-BR')).toBe('1 ovo')
  for (const language of ['vi','th','ja','ko','zh-CN','id'] as const) {
    for (const duck of [true,false]) {
      const key=duck?'trứng vịt':'trứng'
      const noun=language==='vi'?key:catalogues[language]![key]
      for(const n of [1,2]) expect(eggCount(n,duck,language)).toBe(n+' '+noun)
    }
  }
})

test('Fishing Overhaul names, forms, tips and scene labels are available in every locale',()=>{
  const sources = ['Đúng tỉ lệ', 'Cỡ dễ ngắm', 'Bể không đủ điểm', 'Bể chỉ chứa tối đa 20 con',
    ...grades, ...times, ...weather, ...species.flatMap(s=>[
    s.name,s.pattern.tip,s.tank.displayHint,...s.forms.map(f=>f.name),
  ])]
  for(const language of locales.filter(l=>l!=='vi')) {
    const entries=catalogues[language]!
    for(const source of sources) expect(Object.hasOwn(entries,source),language+' '+source).toBe(true)
    const names = species.map(s=>translate(s.name,language))
    expect(new Set(names).size,language).toBe(species.length)
    for(const s of species) {
      const forms=s.forms.map(f=>translate(f.name,language))
      expect(new Set(forms).size,language+' '+s.name).toBe(s.forms.length)
    }
  }
})
