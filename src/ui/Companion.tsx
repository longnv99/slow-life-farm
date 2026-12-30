import { useState } from 'react'
import type { FarmSession } from '../farm/session'
import type { Pose } from '../world/navigation'
import { catCare, type CatAction } from '../companion/bond'
import { display, number, t } from './i18n/messages'
import portrait from './ginger-portrait.webp'
import './companion.css'

export function Paw() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="none">
    <ellipse cx="8.6" cy="5.3" rx="2.2" ry="3.2"/><ellipse cx="15.4" cy="5.3" rx="2.2" ry="3.2"/>
    <ellipse cx="3.6" cy="10" rx="2.1" ry="2.9" transform="rotate(-26 3.6 10)"/>
    <ellipse cx="20.4" cy="10" rx="2.1" ry="2.9" transform="rotate(26 20.4 10)"/>
    <path d="M5 16Q12 4 19 16C22 21 17 22 14 21Q12 20 10 21C7 22 2 21 5 16"/>
  </svg>
}

// The normal modal freezes the world after the picker has checked line of sight.
// The action still checks distance and writability before committing a change.
export function Companion({session,eye,close}:{session:FarmSession;eye:Pose;close:()=>void}) {
  const [name,setName] = useState('Bug')
  const [error,setError] = useState('')
  const {cat} = session.farm
  function care(action: CatAction) {
    const agent = session.cat
    if (!agent.canPet || Math.hypot(eye.x-agent.x,eye.z-agent.z) > 2.5)
      return setError(t('Đến gần mèo hơn'))
    const result = session.careForCat(action,name)
    if (!result.ok) return setError(display(result.message))
    if (action==='feed') agent.feed(eye)
    else agent.pet(eye)
    session.catNotice = result.message
    close()
  }
  return <div className="companion">
    <div className="cat-heading">
      <img alt="" src={portrait} draggable={false} width="72" height="72"/>
      <h2 id="pause-heading"><bdi>{cat.name || t('Mèo mướp cam')}</bdi></h2>
      <button type="button" aria-label={t('Đóng')} onClick={close}>
        <svg viewBox="0 0 24 24" aria-hidden="true" strokeWidth="2.3"><path d="m6 6 12 12M6 18 18 6"/></svg>
      </button>
      <div className="cat-bond">
        <svg viewBox="0 0 20 18" aria-hidden="true">
          <path d="M10 17C8 15 1 11 1 6A5 5 0 0 1 10 3 5 5 0 0 1 19 6C19 11 12 15 10 17Z"/>
        </svg>
        {t('Thân thiết')}
        <span>{number(cat.bond)} / {number(100)}</span>
        <progress aria-label={t('Thân thiết')} max="100" value={cat.bond}/>
      </div>
    </div>
    {!cat.adopted && cat.bond < catCare.adoptAt && <p>{t('Hãy cho ăn và vuốt ve để kết thân')}</p>}
    <div className="cat-care">
      <button onClick={()=>care('feed')}>
        <svg viewBox="0 0 28 26" aria-hidden="true" strokeWidth="1.5">
          <path fill="#d78b43" stroke="#7e451f" d="M5 13a4 4 0 0 1 3-6 4 4 0 0 1 7-2 4 4 0 0 1 6 3 3 3 0 0 1 2 5Z"/>
          <path stroke="#884f26" d="m10 10 1-1m6 0 1 1"/>
          <path fill="#4b8275" stroke="#234c40" d="M5 12h18l3 9q-12 4-24 0Z"/>
          <path stroke="#ffe8ac" d="M5 15h18"/>
        </svg>
        {t('Cho ăn')}
      </button>
      <button onClick={()=>care('pet')}><Paw/>{t('Vuốt ve')}</button>
    </div>
    {error && <div role="alert">{error}</div>}
    {!cat.adopted && cat.bond >= catCare.adoptAt &&
      <form onSubmit={e=>{e.preventDefault();care('adopt')}}>
        <label>{t('Tên mèo')}
          <span>
            <input type="text" autoComplete="off" value={name} maxLength={catCare.maxName}
              onFocus={e=>e.target.select()} onChange={e=>{setName(e.target.value);setError('')}}/>
            <svg viewBox="0 0 24 24" aria-hidden="true" strokeWidth="1.8">
              <path d="m4 15 12-12q2-2 5 3L9 19l-6 2Z M14 6l4 4"/>
            </svg>
          </span>
        </label>
        <button className="primary" disabled={!name.trim()}>
          <svg viewBox="0 0 24 24" aria-hidden="true" strokeWidth="1.8">
            <path d="M2 11 12 2l10 9m-18-1v9q0 2 2 2h12q2 0 2-2v-9"/>
            <path fill="currentColor" stroke="none" d="M12 18q-7-5-4-7 2-2 4 0 2-2 4 0 3 2-4 7"/>
          </svg>
          {t('Nhận nuôi')}
        </button>
      </form>}
  </div>
}
