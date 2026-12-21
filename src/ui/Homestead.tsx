import { useState } from 'react'
import { knownAnimal } from '../animals/herd'
import { species } from '../animals/config'
import { crops } from '../farm/config'
import type { Farm } from '../farm/farm'
import { decorations, meals } from '../farm/homestead'
import type { FarmSession } from '../farm/session'
import { items } from '../inventory/items'
import { names } from '../world/decor'
import { FishPages } from './Fishing'
import { Picture,PanelTitle } from './cozy/Cozy'
import { Dish } from './Kitchen'
import './homestead.css'

export function Cabinet({session,close}:{session:FarmSession;close:()=>void}) {
  return <>
    <PanelTitle name="flowers" title={session.creative ? 'Creative · Bản nháp' : 'Góc nhỏ của mình'} label="Trở về" back={close}/>
    <div className="pages">
    <p>Chọn một món rồi nhìn vào ô trên kệ. Muốn nhấc lại, hãy nhắm vào món đã đặt.</p>
    <div className="collection">
      {decorations.map(id=>{
        const placed = session.layout.find(p=>p.id===id)
        return <button key={id} disabled={!!placed} onClick={()=>{ if(session.lift(id)) close() }}>
          {names[id]}{placed && <span>Ô {placed.slot.slice(-2)}</span>}
        </button>
      })}
    </div>
    </div><div className="bar">
      <span>Creative tạm dừng nông trại. Bản nháp mất khi thoát hoặc tải lại.</span>
      <button className={session.creative?"danger":"primary"} onClick={()=> session.creative ? session.discardLayout() : session.tryLayout()}>
        {session.creative ? 'Bỏ bản nháp' : 'Thử trong Creative'}
      </button>
    </div>
  </>
}

const pages = ['Vườn','Đàn','Cá','Bếp'] as const
export function Journal({farm,back,resume}:{farm:Farm;back:()=>void;resume:()=>void}) {
  const [page,setPage] = useState<typeof pages[number]>('Cá')
  const friends = farm.herd.animals.filter(knownAnimal)
  return <>
    <PanelTitle name="book" title="Nhật ký ven hồ" back={back}/><div className="pages">
    <div className="chapters" role="group" aria-label="Trang nhật ký">
      {pages.map(name=><button key={name} aria-pressed={page===name} onClick={()=>setPage(name)}>{name}</button>)}
    </div>
    {page==='Cá' ? <FishPages farm={farm}/> :
      <section className="journal notes">
        {page==='Vườn' && (farm.homestead.crops.length ? farm.homestead.crops.map(id=>
          <article key={id}><Picture name={id}/><strong>{crops[id].name}</strong>
            <div>{crops[id].minutes} phút tới lứa đầu · {crops[id].yield} mỗi lứa</div>
          </article>) : <p>Hương luống rau đầu tiên sẽ ở lại đây sau ngày thu hoạch.</p>)}
        {page==='Đàn' && (friends.length ? friends.map(a=>
          <article key={a.id}><Picture name={a.species==='chicken'?'hen':'basket'}/><strong>{a.name} · {species[a.species].name}</strong>
            <div>{species[a.species].goods} · Gắn bó {a.bond}</div></article>).concat(<article key="herd"><Picture name="egg"/><strong>Đàn vật nuôi</strong>{farm.herd.animals.length}/16 con · Đã thu {farm.herd.animals.reduce((n,a)=>n+a.collected*species[a.species].yield,0)} sản phẩm</article>) :
          <p>Vuốt ve một người bạn hoặc đón lứa sản phẩm đầu tiên để ghi lại kỷ niệm.</p>)}
        {page==='Bếp' && (farm.homestead.recipes.length ? farm.homestead.recipes.map(id=>
          <article key={id}><Dish id={id}/><strong>{meals[id].name}</strong>
            <div>{meals[id].ingredients.map(k=>k==='fish'?'Cá':items.get(k)!.name).join(' · ')}</div>
          </article>) : <p>Khi căn bếp thơm mùi món đầu tiên, công thức sẽ được ghi ở đây.</p>)}
      </section>}
    </div>
    <div className="bar"><span>Nông trại ven hồ</span><button className="primary" onClick={resume}>Tiếp tục</button></div>
  </>
}
