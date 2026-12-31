import { useState } from 'react'
import type { Farm } from '../farm/farm'
import {
  bestScene, forms, grades, species, specimenId, times, weather, type FishSpecimen,
} from '../fishing/catalog'
import { Choice } from './cozy/Cozy'
import { Portrait, context, formName, measures, speciesName } from './FishDetails'
import { display, money, number, t } from './i18n/messages'

const places = {
  bag:'Túi',storage:'Kho',tank:'Trong bể',sold:'Đã bán',consumed:'Nấu',pending:'Đang chờ',
  releasedAtCatch:'Thả khi bắt',releasedAfterKeep:'Thả sau khi giữ',
} as const

function clue(index: number) {
  return [display(times[Math.floor(index/10)]),display(weather[Math.floor(index/2)%5]),
    index%2?'≥ 13 m':'< 13 m'].join(' · ')
}
function totals(e: {count:number;kept:number;sold?:number;consumed:number;releasedAfterKeep?:number}, pending:boolean) {
  return <div className="fish-counts">
    {t('Bắt')} {number(e.count)} {t('· Giữ')} {number(e.kept)} {t('· Thả')} {number(e.count-e.kept-Number(pending))}
    <br/>{t('Thả sau khi giữ')} {number(e.releasedAfterKeep ?? 0)} · {t('Bán')} {number(e.sold ?? 0)} {t('· Nấu')} {number(e.consumed)}
  </div>
}

function records(size: FishSpecimen|undefined, weight: FishSpecimen|undefined, cm: number, grams: number) {
  return <b>{t('Kỷ lục ·')} {number(cm)} cm{size && ' #'+specimenId(size)} · {number(grams)} g{weight && ' #'+specimenId(weight)}</b>
}

export function FishPages({ farm }: { farm: Farm }) {
  const [history, setHistory] = useState(false)
  const known = species.filter(s=>farm.journal[s.key])
  const hidden = species.filter(s=>!farm.journal[s.key])
  const discoveries = known.reduce((sum,s)=>sum+Object.keys(farm.journal[s.key]!.byForm ?? {}).length,0)
  return <section className="journal notes fish-book">
    <div className="fish-switch">
      <Choice selected={!history} onClick={()=>setHistory(false)}>{t('Bộ sưu tập')} · {number(discoveries)}/{number(forms.length)}</Choice>
      <Choice selected={history} onClick={()=>setHistory(true)}>{t('Gần đây')} · {number(farm.fishHistory.length)}</Choice>
    </div>
    {history ? <>
      {!farm.fishHistory.length && <p>{t('Chưa có lượt câu mới.')}</p>}
      {farm.fishHistory.map(s=><article key={s.uid}>
        <div className="fish-row"><Portrait form={s.formId}/>
          <div><strong>{speciesName(s)} · #{specimenId(s)}</strong>
            {formName(s)} · {t(places[s.location])}<br/>{measures(s)} · {money(s.coins)}
            <br/>{context(s)}</div>
        </div>
      </article>)}
    </> : <>
      {!known.length && <p>{t('Trang này dành cho cá bạn từng bắt, kể cả những con đã thả về hồ.')}</p>}
      {[...known,...hidden].map(s=>{
        const entry = farm.journal[s.key]
        const seen = entry?.byForm
        const representative = s.forms.find(f=>seen?.[f.formId])
        const hint = clue(bestScene(s.speciesId))
        if(!entry) return <article className="fish-unknown" key={s.key}>
          <strong>#{s.speciesId} · {t('Chưa khám phá')}</strong>{hint}
        </article>
        return <article key={s.key}>
          <div className="fish-row">
            {representative && <Portrait form={representative.formId}/>}
            <div><strong>{display(s.name)}</strong>{hint}
              {totals(entry,farm.pendingCatch?.species===s.key)}
              {records(entry.maxSize,entry.maxWeight,entry.cm,entry.kg*1000)}
            </div>
          </div>
          <details>
            <summary>{t('Biến thể')} · {number(Object.keys(seen ?? {}).length)}/{number(s.forms.length)}</summary>
            <div>{display(s.tank.displayHint)}</div>
            <div>{display(s.pattern.tip)}</div>
            {s.forms.map(f=>{
              const log = seen?.[f.formId]
              if(!log) {
                const chances = s.p.map((p,i)=>p*f.conditionalAtSpecies[i]!)
                return <div className="fish-unknown" key={f.formId}>
                  {t('Chưa khám phá')} · {clue(chances.indexOf(Math.max(...chances)))}
                </div>
              }
              return <div key={f.formId} className="fish-row">
                <Portrait form={f.formId}/>
                <div><strong>{display(f.name)} · {display(grades[f.gradeIndex])}</strong>
                  {totals(log,farm.pendingCatch?.specimen?.formId===f.formId)}
                  {records(log.maxSize,log.maxWeight,log.maxSize.cm,log.maxWeight.grams)}
                </div>
              </div>
            })}
          </details>
        </article>
      })}
    </>}
  </section>
}
