import type { Locale } from './locale'
import en from './en.json'
import de from './de.json?url'
import es from './es.json?url'
import fr from './fr.json?url'
import id from './id.json?url'
import ja from './ja.json?url'
import ko from './ko.json?url'
import pt from './pt.json?url'
import th from './th.json?url'
import zh from './zh.json?url'

export type Entries = typeof en
export const catalogues: Partial<Record<Locale,Entries>> & {en:Entries} = {en}
const urls = {de,es,fr,id,ja,ko,'pt-BR':pt,th,'zh-CN':zh}
const pending = new Map<Locale,Promise<void>>()

// Production URLs contain Vite content hashes. Never reuse a different build's
// copy after a wording change, even if it has exactly the same keys.
async function read(url:string) {
  const response = await fetch(url,{signal:AbortSignal.timeout(8000)})
  if (!response.ok) throw new Error('Catalogue unavailable')
  const data = await response.json() as Entries
  if (Object.keys(en).some(key=>typeof data[key as keyof Entries]!=='string' || !data[key as keyof Entries]))
    throw new Error('Incomplete catalogue')
  return data
}
export function load(language:Locale) {
  if (!(language in urls) || catalogues[language]) return
  if (!pending.has(language)) {
    const task = read(urls[language as keyof typeof urls]).then(entries=>{
      catalogues[language]=entries
    }).finally(()=>pending.delete(language))
    pending.set(language,task)
  }
  return pending.get(language)
}
export async function cacheTranslations() {
  await Promise.allSettled((Object.keys(urls) as Locale[]).map(load))
}
