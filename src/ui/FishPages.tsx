import { useState, type SyntheticEvent } from 'react'
import type { Farm } from '../farm/farm'
import { bestScene, getSpecies, grades, species, specimenId, times, weather, type FishSpecimen } from '../fishing/catalog'
import type { FormEntry, Journal } from '../fishing/journal'
import { Portrait, context, formName, measures, speciesName } from './FishDetails'
import { display, money, number, t } from './i18n/messages'
import './fishBook.css'

export type FishPage = number | 'recent' | null
type Species = typeof species[number]
type Entry = NonNullable<Journal[Species['key']]>

const places = {
  bag:'Túi',storage:'Kho',tank:'Trong bể',sold:'Đã bán',consumed:'Nấu',pending:'Đang chờ',
  releasedAtCatch:'Thả khi bắt',releasedAfterKeep:'Thả sau khi giữ',
} as const

function clue(index: number) {
  return [display(times[Math.floor(index/10)]),display(weather[Math.floor(index/2)%5]),
    index%2?'≥ 13 m':'< 13 m'].join(' · ')
}

function totals(e: Entry | FormEntry, pending: boolean) {
  return <div>
    {t('Bắt')} {number(e.count)} {t('· Giữ')} {number(e.kept)} {t('· Thả')} {number(e.count-e.kept-Number(pending))}
    <br/>{t('Thả sau khi giữ')} {number(e.releasedAfterKeep ?? 0)} · {t('Bán')} {number(e.sold ?? 0)} {t('· Nấu')} {number(e.consumed)}
  </div>
}

function records(size: FishSpecimen|undefined, weight: FishSpecimen|undefined, cm: number, grams: number) {
  return <div>{t('Kỷ lục ·')} {number(cm)} cm{size && ' #'+specimenId(size)} · {number(grams)} g{weight && ' #'+specimenId(weight)}</div>
}

function firstSeen(s: Species, entry: Entry) {
  return s.forms.find(f=>entry.byForm?.[f.formId])
}

// Pre-v7 records identify a species only. Its base portrait is illustrative
// and never counts as a discovered form.
function SpeciesPortrait({fish,form}: {fish: Species; form: Species['forms'][number] | undefined}) {
  return <Portrait form={(form ?? fish.forms[0]!).formId}/>
}

function reveal({currentTarget}: SyntheticEvent<HTMLDetailsElement>) {
  if (currentTarget.open) currentTarget.scrollIntoView({block:'nearest'})
}

function FishProfile({ farm, fish }: { farm: Farm; fish: Species }) {
  const entry = farm.journal[fish.key]!
  const [form,setForm] = useState(()=>firstSeen(fish,entry))
  const log = form && entry.byForm?.[form.formId]
  const chances = form && !log && fish.p.map((p,i)=>p*form.conditionalAtSpecies[i]!)
  const seen = Object.keys(entry.byForm ?? {}).length
  return <section className="journal notes fish-profile">
    <div className="fish-overview">
      <div className="fish-specimen" aria-live="polite">
        {form && !log ? <span aria-hidden="true">?</span> : <SpeciesPortrait fish={fish} form={form}/>}
        <strong>{log && form ? display(form.name) : form ? t('Chưa khám phá') : t('Chưa rõ dạng')}</strong>
        {chances && <div>{clue(chances.indexOf(Math.max(...chances)))}</div>}
      </div>
      <div className="fish-forms">
        <strong>{t('Biến thể')} · {number(seen)}/{number(fish.forms.length)}</strong>
        <div className="fish-swatches">
          {fish.forms.map((f,i)=>{
            const known = entry.byForm?.[f.formId]
            return <button key={f.formId} aria-pressed={form===f} onClick={()=>setForm(f)}
              aria-label={known ? display(f.name) : t('Chưa khám phá')+' '+number(i+1)}>
              {known ? <Portrait form={f.formId}/> : '?'}
            </button>
          })}
        </div>
        <div className="fish-best">{t('Kỷ lục ·')} {number(entry.cm)} cm · {number(entry.kg*1000)} g</div>
      </div>
    </div>
    <details className="fish-stats" onToggle={reveal}>
      <summary>{t('Chi tiết')}</summary>
      <div className="fish-data">
        <div>
          <strong>{display(fish.name)}</strong>
          {records(entry.maxSize,entry.maxWeight,entry.cm,entry.kg*1000)}
          {totals(entry,farm.pendingCatch?.species===fish.key)}
        </div>
        {log && form && <div>
          <strong>{display(form.name)} · {display(grades[form.gradeIndex])}</strong>
          {records(log.maxSize,log.maxWeight,log.maxSize.cm,log.maxWeight.grams)}
          {totals(log,farm.pendingCatch?.specimen?.formId===form.formId)}
        </div>}
      </div>
      <div>{clue(bestScene(fish.speciesId))}</div>
      <div>{display(fish.pattern.tip)}</div>
      <div>{display(fish.tank.displayHint)}</div>
    </details>
  </section>
}

export function FishPages({ farm, page, visit }: {
  farm: Farm; page: FishPage; visit: (next: NonNullable<FishPage>)=>void
}) {
  if (page==='recent') return <section className="journal notes fish-history">
    {farm.fishHistory.map(s=><details key={s.uid} onToggle={reveal}>
      <summary><Portrait form={s.formId}/><span>{speciesName(s)}</span><span>{measures(s)}</span></summary>
      <div>{formName(s)} · #{specimenId(s)} · {t(places[s.location])} · {money(s.coins)}</div>
      <div>{context(s)}</div>
    </details>)}
  </section>
  if (page!==null) return <FishProfile farm={farm} fish={getSpecies(page)}/>
  const known = species.filter(s=>farm.journal[s.key])
  return <section className="journal notes fish-book" aria-label={t('Bộ sưu tập')}>
    {!known.length && <p>{t('Trang này dành cho cá bạn từng bắt, kể cả những con đã thả về hồ.')}</p>}
    {known.map(s=>{
      const form = firstSeen(s,farm.journal[s.key]!)
      return <button key={s.key} className="fish-tile" data-fish-page={s.speciesId} onClick={()=>visit(s.speciesId)}>
        <span><SpeciesPortrait fish={s} form={form}/></span>
        <strong>{display(s.name)}</strong>
      </button>
    })}
    {Array.from({length:species.length-known.length},(_,i)=>
      <div key={i} className="fish-tile fish-unknown" role="img" aria-label={t('Chưa khám phá')}>?</div>)}
  </section>
}
