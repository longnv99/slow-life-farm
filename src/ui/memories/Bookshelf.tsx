import { useEffect, useRef, useState } from 'react'
import { crops, varieties } from '../../farm/config'
import { meals, recipes } from '../../farm/homestead'
import type { FarmSession } from '../../farm/session'
import { patterns } from '../../fishing/catalog'
import { items } from '../../inventory/items'
import { captionGraphemes, readWall, saveWall, type Wall } from '../../memories/store'
import { PanelTitle, Picture } from '../cozy/Cozy'
import { display, number, t } from '../i18n/messages'
import { PhotoImage, stamp } from './photo'
import { limitCaption } from './photoPrint'
import './Bookshelf.css'

const titles = ['Làm vườn','Câu cá','Nấu ăn','Truyện ngắn'] as const
const covers = ['sprout','rod','egg','feather'] as const
type Title = typeof titles[number]
type Actions = { album:()=>void; close:()=>void }

function Pages({ title }:{ title:Title }) {
  switch(title) {
    case 'Làm vườn': return <>
      <p>{t('Xới đất')} › {t('Gieo')} › {t('Tưới và thu')}</p>
      {varieties.map(key=>{
        const crop = crops[key]
        return <div key={key}>
          <Picture name={key}/>
          <span><b>{display(crop.name)}</b><br/>{number(crop.minutes)} {t('phút tới lứa đầu ·')} {number(crop.yield)} {t('mỗi lứa')}</span>
        </div>
      })}
    </>
    case 'Câu cá': return <>
      <p>{t('Thử đến bến câu với cần câu. Nhật ký lưu những điều bạn đã khám phá. Chơi theo nhịp của bạn.')}</p>
      {patterns.map((pattern,i)=><div key={pattern.id}>
        <b>{number(i+1)}</b><span>{display(pattern.tip)}</span>
      </div>)}
    </>
    case 'Nấu ăn': return recipes.map(key=>{
      const dish = meals[key]
      return <div key={key}>
        <span><b>{display(dish.name)}</b><br/>{dish.ingredients.map(item=>item==='fish' ? t('Cá') : display(items.get(item)!.name)).join(' · ')}</span>
      </div>
    })
    case 'Truyện ngắn': return <>
      <h3>{t('Dấu chân bên hồ')}</h3>
      <p>{t('Mỗi tối, bà để một đôi dép ngoài hiên. Sáng ra, một chiếc luôn nằm bên bờ hồ. Bà thức trắng một đêm để tìm thủ phạm. Một chú mèo đen tha chiếc dép xuống bến, cuộn tròn trên đó, chờ người đi câu về.')}</p>
      <h3>{t('Tách trà thứ hai')}</h3>
      <p>{t('Khi dọn về căn nhà gỗ, An tìm thấy hai tách trà trong tủ. Một tách có vết nứt nhỏ như nhánh thông. An gieo vào đó một hạt đậu. Từ ngày hạt nảy mầm, mỗi sáng An đều rót nước cho cả hai.')}</p>
    </>
  }
}

export function Bookshelf({ album,journal,close }:Actions & { journal:()=>void }) {
  const [title,select] = useState<Title>('Làm vườn')
  return <>
    <PanelTitle name="book" title="Kệ sách" back={close}/>
    <div className="book-spread">
      <div className="book-titles">
        {titles.map((name,i)=><button key={name} aria-pressed={title===name} onClick={()=>select(name)}>
          <Picture name={covers[i]!}/>{t(name)}
        </button>)}
        <button onClick={album}><Picture name="album"/>{t('Album')}</button>
        <button data-return="journal" onClick={journal}><Picture name="book"/>{t('Nhật ký')}</button>
      </div>
      <article key={title} tabIndex={0} aria-label={t(title)} className="book-page"><Pages title={title}/></article>
    </div>
  </>
}

const flowers = [['white','Cúc trắng'],['gold','Cúc vàng'],['purple','Thạch thảo']] as const

export function MemoryWall({ session,album,close }:Actions & { session:FarmSession }) {
  const profile = session.albumId
  const farm = session.journalFarm
  const milestones = [
    ['garden','Mùa gặt đầu tiên',farm.homestead.crops.length],
    ['fish','Con cá đầu tiên',Object.keys(farm.journal).length],
    ['kitchen','Món đầu tiên',farm.homestead.recipes.length],
  ] as const
  const [board,setBoard] = useState<Awaited<ReturnType<typeof readWall>>>()
  const [wall,edit] = useState<Wall>()
  const composing = useRef(false)
  const [error,setError] = useState('')
  const [busy,setBusy] = useState(false)
  const [discard,setDiscard] = useState(false)
  const dirty = !!wall && !!board && (wall.note !== board.wall.note || wall.flower !== board.wall.flower ||
    wall.milestone !== board.wall.milestone)
  useEffect(()=>{
    let stale = false
    readWall(profile).then(state=>{
      if (!stale) {
        setBoard(state)
        edit(state.wall)
      }
    },()=>{ if (!stale) setError('Không tải được ảnh.') })
    return ()=>{ stale = true }
  },[profile])

  async function commit(next:()=>void) {
    if (!wall || !board || busy || composing.current) return
    if (dirty) {
      setBusy(true)
      try { await saveWall(profile,{ ...wall,note:limitCaption(wall.note.normalize('NFC')).trim() },board.wall) }
      catch {
        setBusy(false)
        setError('Không lưu được. Kiểm tra dung lượng hoặc thẻ khác.')
        return
      }
    }
    next()
  }

  return <>
    <PanelTitle name="album" title="Tường kỷ niệm" nested={dirty}
      back={()=>{ if (!busy) { if (dirty) setDiscard(!discard); else close() } }}/>
    <div className="pages wall-editor" aria-busy={busy} inert={discard}>
      {wall && board && <>
        <div>
          <p>{t('Chọn ảnh trong album rồi bấm Treo trong nhà.')}</p>
          <button onClick={()=>commit(album)} disabled={busy}><Picture name="album"/>{t('Album')}</button>
          {board.photos.map(photo=><figure key={photo.id}>
            <PhotoImage blob={photo.thumbnail}/>
            <figcaption><bdi>{photo.caption}</bdi><br/>{stamp(photo)}</figcaption>
          </figure>)}
        </div>
        <div>
          <label>
            {t('Viết ghi chú…')} · {number(captionGraphemes(wall.note).length)}/{number(60)}
            <textarea rows={2} value={wall.note} disabled={busy}
              onCompositionStart={()=>{ composing.current=true }}
              onCompositionEnd={event=>{
                composing.current=false
                edit({...wall,note:limitCaption(event.currentTarget.value)})
              }}
              onChange={event=>edit({...wall,note:composing.current ? event.target.value : limitCaption(event.target.value)})}/>
          </label>
          <strong>{t('Hoa ép')}</strong>
          <div>{flowers.map(([key,label])=>
            <button key={key} data-flower={key} disabled={busy} aria-pressed={wall.flower===key}
              onClick={()=>edit({...wall,flower:wall.flower===key ? null : key})}>{t(label)}</button>)}</div>
          <strong>{t('Cột mốc')}</strong>
          <div>{milestones.map(([key,label,earned])=>
            <button key={key} disabled={busy || (!earned && wall.milestone!==key)} aria-pressed={wall.milestone===key}
              onClick={()=>edit({...wall,milestone:wall.milestone===key ? null : key})}>{t(label)}</button>)}</div>
        </div>
      </>}
    </div>
    <div className="bar">
      {discard ? <>
        <button className="primary" autoFocus onClick={()=>setDiscard(false)}>{t('Hủy')}</button>
        <button className="danger" onClick={close}>{t('Bỏ bản nháp')}</button>
      </> : <>
        <span role="alert">{display(error)}</span>
        <button className="primary" disabled={busy || !wall} onClick={()=>commit(close)}>{t('Xong')}</button>
      </>}
    </div>
  </>
}
