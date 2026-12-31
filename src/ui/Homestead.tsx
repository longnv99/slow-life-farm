import { t, display, number } from './i18n/messages'
import { useLayoutEffect, useRef, useState } from 'react'
import { knownAnimal } from '../animals/herd'
import { species } from '../animals/config'
import { forms, getSpecies, species as fishSpecies } from '../fishing/catalog'
import { crops, varieties } from '../farm/config'
import type { Farm } from '../farm/farm'
import { decorations, meals } from '../farm/homestead'
import type { FarmSession } from '../farm/session'
import { items } from '../inventory/items'
import { names } from '../world/decor'
import { FishPages, type FishPage } from './FishPages'
import { Continue, Picture, PanelTitle } from './cozy/Cozy'
import { Dish } from './Kitchen'
import './homestead.css'

export function Cabinet({session,close}:{session:FarmSession;close:()=>void}) {
  return <>
    <PanelTitle name="flowers" title={session.creative ? 'Creative · Bản nháp' : 'Góc nhỏ của mình'} label="Trở về" back={close}/>
    <div className="pages">
    <p>{t("Đã đặt")} {number(session.layout.length)}/{number(decorations.length)} {t("· Nhắm vào món trên kệ để chuyển hoặc cất.")}</p>
    <div className="collection">
      {decorations.map(id=>{
        const placed = session.layout.find(p=>p.id===id)
        return <button key={id} disabled={!!placed} onClick={()=>{ if(session.lift(id)) close() }}>
          {display(names[id])}{placed && <span>{t("Ô")} {display(placed.slot.slice(-2))} · {placed.rotation}°</span>}
        </button>
      })}
    </div>
    </div><div className="bar">
      <span>{t("Creative tạm dừng nông trại. Bản nháp mất khi thoát hoặc tải lại.")}</span>
      <button className={session.creative?"danger":"primary"} onClick={()=> session.creative ? session.discardLayout() : session.tryLayout()}>
        {display(session.creative ? 'Bỏ bản nháp' : 'Thử trong Creative')}
      </button>
    </div>
  </>
}

const pages = ['Vườn','Đàn','Cá','Bếp'] as const
export function Journal({farm,back,resume}:{farm:Farm;back:()=>void;resume:()=>void}) {
  const [page,setPage] = useState<typeof pages[number]>('Cá')
  const [fishPage, setFishPage] = useState<FishPage>(null)
  const pagesRef = useRef<HTMLDivElement>(null)
  const bookmark = useRef<{page: NonNullable<FishPage>; top: number} | null>(null)
  function visit(next: NonNullable<FishPage>) {
    bookmark.current = {page: next, top: pagesRef.current!.querySelector('.fish-book')!.scrollTop}
    setFishPage(next)
  }
  useLayoutEffect(() => {
    const saved = bookmark.current
    if (!saved) return
    const sheet = pagesRef.current!.closest('dialog')!
    if (fishPage !== null) {
      sheet.querySelector<HTMLButtonElement>('button[data-dismiss]')!.focus()
    } else {
      sheet.querySelector('.fish-book')!.scrollTop = saved.top
      sheet.querySelector<HTMLButtonElement>(`[data-fish-page="${saved.page}"]`)?.focus()
      bookmark.current = null
    }
  }, [fishPage])

  const friends = farm.herd.animals.filter(knownAnimal)
  const discovered = {
    Vườn: [farm.homestead.crops.length, varieties.length],
    Đàn: [friends.length, farm.herd.animals.length],
    Cá: [Object.keys(farm.journal).length, fishSpecies.length],
    Bếp: [farm.homestead.recipes.length, Object.keys(meals).length],
  }
  const nested = fishPage !== null
  const title = fishPage === 'recent' ? 'Gần đây' : nested ? getSpecies(fishPage).name : 'Nhật ký ven hồ'
  return <>
    <PanelTitle name="book" title={title} nested={nested} back={nested ? () => setFishPage(null) : back}/>
    <div className="pages" ref={pagesRef}>
    {!nested && <div className="chapters" role="group" aria-label={t("Trang nhật ký")}>
      {pages.map(name=><button key={name} aria-pressed={page===name} onClick={()=>setPage(name)}>{display(name)}</button>)}
    </div>}
    {page==='Cá' ? <FishPages farm={farm} page={fishPage} visit={visit}/> :
      <section key={page} className="journal notes">
        {page==='Vườn' && (farm.homestead.crops.length ? farm.homestead.crops.map(id=>
          <article key={id}><Picture name={id}/><strong>{display(crops[id].name)}</strong>
            <div>{number(crops[id].minutes)} {t("phút tới lứa đầu ·")} {number(crops[id].yield)} {t("mỗi lứa")}</div>
          </article>) : <p>{t("Hương luống rau đầu tiên sẽ ở lại đây sau ngày thu hoạch.")}</p>)}
        {page==='Đàn' && (friends.length ? friends.map(a=>
          <article key={a.id}><Picture name={a.species==='chicken'?'hen':'basket'}/><strong>{display(a.name)} · {display(species[a.species].name)}</strong>
            <div>{display(species[a.species].goods)} {t("×")}{number(a.collected * species[a.species].yield)} {t("đã thu · Gắn bó")} {number(a.bond)}</div></article>).concat(<article key="herd"><Picture name="egg"/><strong>{t("Đàn vật nuôi")}</strong>{number(farm.herd.animals.length)}{t("/16 con · Đã thu")} {number(farm.herd.animals.reduce((n,a)=>n+a.collected*species[a.species].yield,0))} {t("sản phẩm")}</article>) :
          <p>{t("Vuốt ve một người bạn hoặc đón lứa sản phẩm đầu tiên để ghi lại kỷ niệm.")}</p>)}
        {page==='Bếp' && (farm.homestead.recipes.length ? farm.homestead.recipes.map(id=>
          <article key={id}><Dish id={id}/><strong>{display(meals[id].name)}</strong>
            <div>{display(meals[id].ingredients.map(k=>k==='fish'?'Cá':items.get(k)!.name).join(' · '))}</div>
          </article>) : <p>{t("Khi căn bếp thơm mùi món đầu tiên, công thức sẽ được ghi ở đây.")}</p>)}
      </section>}
    </div>
    <div className="bar">
      <span role="status">{nested
        ? <>{t('Bộ sưu tập')} · {number(Object.values(farm.journal).reduce((sum,e)=>sum+Object.keys(e.byForm ?? {}).length,0))}/{number(forms.length)}</>
        : <>{display(page)} {t("· Đã biết")} {display(discovered[page].join('/'))}</>}</span>
      {page==='Cá' && !nested && farm.fishHistory.length>0 &&
        <button data-fish-page="recent" onClick={()=>visit('recent')}>{t('Gần đây')}</button>}
      <Continue onClick={resume}/>
    </div>
  </>
}
