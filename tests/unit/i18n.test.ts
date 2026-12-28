import { expect, test } from 'vitest'
import { catalog } from '../../src/inventory/items'
import { detect, locales } from '../../src/ui/i18n/locale'
import {catalogues, type Entries} from '../../src/ui/i18n/catalogues'
import {createFarm} from '../../src/farm/farm'
import {offers} from '../../src/farm/expansion'
import { coinUnit, translate, money, clock, duration, message } from '../../src/ui/i18n/messages'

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
