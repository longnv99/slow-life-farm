import { useState } from 'react'
import type { FarmSession } from '../farm/session'
import type { Pose } from '../world/navigation'
import { catCare, type CatAction } from '../companion/bond'
import { display, number, t } from './i18n/messages'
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
      <div className="cat-badge"><Paw/></div>
      <div>
        <h2 id="pause-heading"><bdi>{cat.name || t('Mèo tam thể')}</bdi></h2>
        <label>{t('Thân thiết')} · {number(cat.bond)}/100
          <progress max="100" value={cat.bond}/>
        </label>
      </div>
      <button type="button" aria-label={t('Đóng')} onClick={close}>×</button>
    </div>
    {error && <div role="alert">{error}</div>}
    {!cat.adopted && (cat.bond < catCare.adoptAt ? <p>{t('Hãy cho ăn và vuốt ve để kết thân')}</p> :
      <form onSubmit={e=>{e.preventDefault();care('adopt')}}>
        <label>{t('Tên mèo')}
          <input type="text" autoComplete="off" value={name} maxLength={catCare.maxName}
            onFocus={e=>e.target.select()} onChange={e=>{setName(e.target.value);setError('')}}/>
        </label>
        <button className="primary" disabled={!name.trim()}>{t('Nhận nuôi')}</button>
      </form>)}
    <div className="pair">
      <button onClick={()=>care('feed')}>{t('Cho ăn')}</button>
      <button onClick={()=>care('pet')}>{t('Vuốt ve')}</button>
    </div>
  </div>
}
