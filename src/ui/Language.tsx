import { Picture } from './cozy/Cozy'
import { choice, choose, languages, locale, locales, temporary } from './i18n/locale'
import { picker } from './i18n/picker'
import './language.css'

function Globe() {
  return <svg className="globe" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
    <circle cx="16" cy="16" r="15"/><ellipse cx="16" cy="16" rx="6" ry="15"/>
    <path d="M2 11Q16 14 30 11M2 21Q16 18 30 21"/>
  </svg>
}
export function LanguageButton({open}:{open:()=>void}) {
  return <button className="language-button" data-return="language" aria-label={picker()[0]+' · '+languages[locale]} onClick={open}>
    <Globe/>{languages[locale]}<b aria-hidden="true">›</b>
  </button>
}
export function Language({back}:{back:()=>void}) {
  const [title,auto,done,close,warning] = picker()
  return <>
    <header><Globe/><h2 id="pause-heading">{title}</h2><button aria-label={close} onClick={back}>×</button></header>
    <section>
      {(['auto',...locales] as const).map(code => {
        const selected = choice===code
        return <button key={code} className={selected?'primary':''} aria-pressed={selected} onClick={()=>choose(code)}>
          {code==='auto'? <><Picture name="gear"/>{auto}</> :
            <><small aria-hidden="true">{code.slice(0,2).toUpperCase()}</small><span lang={code}>{languages[code]}</span></>}
          {selected && <b aria-hidden="true">✓</b>}
        </button>
      })}
    </section>
    <footer>
      {temporary ? <span role="alert">{warning}</span> :
        <div><Picture name="home"/>Tiếp tục<Picture name="sprout"/>Chơi mới<Picture name="gear"/>Cài đặt</div>}
      <button className="primary" onClick={back}>{done} <b aria-hidden="true">✓</b></button>
    </footer>
    <Picture name="flowers"/>
  </>
}
