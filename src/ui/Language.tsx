import { NavIcon } from './cozy/Controls'
import { useEffect } from 'react'
import { cacheTranslations } from './i18n/catalogues'
import { t, display } from './i18n/messages'
import { Picture } from './cozy/Cozy'
import { choice, choose, languages, locale, locales, temporary } from './i18n/locale'
import { picker } from './i18n/picker'

function Globe() {
  return <svg className="globe" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
    <circle cx="16" cy="16" r="15"/><ellipse cx="16" cy="16" rx="6" ry="15"/>
    <path d="M2 11Q16 14 30 11M2 21Q16 18 30 21"/>
  </svg>
}
export function LanguageButton({open,iconOnly=false}:{open:()=>void; iconOnly?:boolean}) {
  const label = picker()[0]+' · '+languages[locale]
  return <button className="language-button" data-return="language" aria-label={label} title={iconOnly ? label : undefined} onClick={open}>
    <Globe/>{!iconOnly && <>{languages[locale]}<NavIcon name="next"/></>}
  </button>
}
export function Language({back}:{back:()=>void}) {
  useEffect(()=>{ void cacheTranslations() },[])
  const [title,auto,done,close,warning] = picker()
  return <>
    <div className="language-head"><Globe/><h2 id="pause-heading">{title}</h2><button aria-label={display(close)} onClick={back}><NavIcon name="close"/></button></div>
    <section>
      {(['auto',...locales] as const).map(code => {
        const selected = choice===code
        return <button key={code} className={selected?'primary':''} aria-pressed={selected} onClick={()=>choose(code)}>
          {code==='auto'? <><Picture name="gear"/>{auto}</> :
            <><small aria-hidden="true">{code.slice(0,2).toUpperCase()}</small><span lang={code}>{languages[code]}</span></>}
          {selected && <NavIcon name="check"/>}
        </button>
      })}
    </section>
    <div className="language-foot">
      {temporary ? <span role="alert">{warning}</span> :
        <div><Picture name="home"/>{t("Tiếp tục")}<Picture name="sprout"/>{t("Chơi mới")}<Picture name="gear"/>{t("Cài đặt")}</div>}
      <button className="primary" onClick={back}>{done} <NavIcon name="check"/></button>
    </div>
    <Picture name="flowers"/>
  </>
}
