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
import { Produce } from './Garden'
import { Dish } from './Kitchen'
import './homestead.css'

export function Cabinet({session,close}:{session:FarmSession;close:()=>void}) {
  return <>
    <h2 id="pause-heading">{session.creative ? 'Creative · Bản nháp' : 'Góc nhỏ của mình'}</h2>
    <p>Chọn một món rồi nhìn vào ô trên kệ. Muốn nhấc lại, hãy nhắm vào món đã đặt.</p>
    <div className="collection">
      {decorations.map(id=>{
        const placed = session.layout.find(p=>p.id===id)
        return <button key={id} disabled={!!placed} onClick={()=>{ if(session.lift(id)) close() }}>
          {names[id]}{placed && <span>Ô {placed.slot.slice(-2)}</span>}
        </button>
      })}
    </div>
    <div className="cabinet-tools">
      <button onClick={()=> session.creative ? session.discardLayout() : session.tryLayout()}>
        {session.creative ? 'Bỏ bản nháp' : 'Thử trong Creative'}
      </button>
      <button onClick={close}>Trở về</button>
    </div>
    <p>Creative tạm dừng nông trại. Bản nháp biến mất khi thoát hoặc tải lại.</p>
  </>
}

const pages = ['Vườn','Đàn','Cá','Bếp'] as const
export function Journal({farm}:{farm:Farm}) {
  const [page,setPage] = useState<typeof pages[number]>('Cá')
  const friends = farm.herd.animals.filter(knownAnimal)
  return <>
    <h2 id="pause-heading">Nhật ký ven hồ</h2>
    <div className="chapters" role="group" aria-label="Trang nhật ký">
      {pages.map(name=><button key={name} aria-pressed={page===name} onClick={()=>setPage(name)}>{name}</button>)}
    </div>
    {page==='Cá' ? <FishPages farm={farm}/> :
      <section className="journal notes">
        {page==='Vườn' && (farm.homestead.crops.length ? farm.homestead.crops.map(id=>
          <article key={id}><Produce id={id}/><strong>{crops[id].name}</strong>
            <div>{crops[id].minutes} phút tới lứa đầu · {crops[id].yield} mỗi lứa</div>
          </article>) : <p>Hương luống rau đầu tiên sẽ ở lại đây sau ngày thu hoạch.</p>)}
        {page==='Đàn' && (friends.length ? friends.map(a=>
          <article key={a.id}><strong>{a.name} · {species[a.species].name}</strong>
            <div>{species[a.species].goods} · Gắn bó {a.bond}</div></article>) :
          <p>Vuốt ve một người bạn hoặc đón lứa sản phẩm đầu tiên để ghi lại kỷ niệm.</p>)}
        {page==='Bếp' && (farm.homestead.recipes.length ? farm.homestead.recipes.map(id=>
          <article key={id}><Dish id={id}/><strong>{meals[id].name}</strong>
            <div>{meals[id].ingredients.map(k=>k==='fish'?'Cá':items.get(k)!.name).join(' · ')}</div>
          </article>) : <p>Khi căn bếp thơm mùi món đầu tiên, công thức sẽ được ghi ở đây.</p>)}
      </section>}
  </>
}
