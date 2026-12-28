import { expect, test } from 'vitest'
import { catalog } from '../../src/inventory/items'
import { detect, locales } from '../../src/ui/i18n/locale'
import { catalogues, translate } from '../../src/ui/i18n/messages'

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
  expect(translate('Đã mua 2 hạt cà rốt','en')).toBe('Bought 2 Carrot seeds')
  expect(translate('Giữ E · Bơ','en')).toBe('Hold E · Bơ')
  expect(translate('Vườn rau','vi')).toBe('Vườn rau')
})
