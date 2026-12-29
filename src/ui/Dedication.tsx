import { useRef } from 'react'
import { Picture } from './cozy/Cozy'
import { NavIcon } from './cozy/Controls'
import postmark from './cozy/postmark.svg'
import { locale } from './i18n/locale'
import { t } from './i18n/messages'
import './dedication.css'

// The same pen strokes appear on the menu and the letter, with a short lead-in.
function ink(start: number, duration: number) {
  return { animationDelay: (380 + start) + 'ms', animationDuration: duration + 'ms' }
}

function Signature({ dash = false }: { dash?: boolean }) {
  return <svg viewBox={dash ? '0 0 251 94' : '34 0 217 94'} aria-hidden="true">
    <g strokeWidth="2.55" transform="translate(0 1)">
      {dash && <path pathLength="1" style={ink(0,130)} d="M5 42 Q17 40 31 41" strokeWidth="2"/>}
      <path pathLength="1" style={ink(160,345)} strokeWidth="2.97"
        d="M82 22 C96 10 88 3 70 11 C57 16 45 28 57 34 C68 40 87 41 81 53 C76 64 36 67 40 56 C43 49 64 45 74 45 Q84 45 90 42"/>
      <path pathLength="1" style={ink(500,155)} d="M90 42 Q94 38 96 33 L88 55 C95 42 105 31 108 35 C111 39 95 65 116 43"/>
      <path pathLength="1" style={ink(650,115)} d="M126 35 C118 31 108 55 117 54 C125 53 133 31 126 34 C120 36 126 48 137 39"/>
      <path pathLength="1" style={ink(760,115)} d="M146 35 C139 29 128 54 137 54 C146 54 152 31 146 34 C140 36 147 48 158 38"/>
      <path pathLength="1" style={ink(870,165)}
        d="M159 35 Q154 54 143 79 C149 58 163 29 171 34 C178 38 163 59 157 53 Q156 51 161 52 C170 54 180 43 185 35"/>
      <path pathLength="1" style={ink(1030,227)}
        d="M185 35 C173 64 191 55 201 34 C195 54 183 82 172 82 C162 82 171 65 191 55 C210 46 211 46 220 37"/>
      <path pathLength="1" style={ink(1240,215)} strokeWidth="1.7"
        d="M61 76 Q97 64 143 63 M154 63 Q166 62 178 62 M207 50 Q222 43 231 21 M223 36 Q217 23 222 18 Q229 26 223 36 M229 27 Q230 14 244 10 Q241 21 229 27 M219 42 Q231 29 243 34 Q233 42 219 42"/>
    </g>
  </svg>
}

function Postmark() {
  return <div className="post" aria-hidden="true">
    <div className="stamp"><Picture name="home"/></div>
    <div className="seal">
      <b>ĐÀ LẠT</b>
      <img alt="" src={postmark}/>
      <span>· &nbsp; ♡ &nbsp; ·</span>
    </div>
    <svg viewBox="0 0 90 32" strokeWidth="1.4">
      <path d="M0 8C32 -6 54 22 90 8M0 15C32 1 54 29 90 15M0 22C32 8 54 36 90 22"/>
    </svg>
  </div>
}

export function Dedication() {
  const letter = useRef<HTMLDialogElement>(null)
  function openLetter() {
    const dialog = letter.current!
    dialog.showModal()
    dialog.scrollTop = 0
  }

  return <>
    <button className="dedication" aria-haspopup="dialog" aria-controls="zuly-letter"
      aria-label={'A little world for Zuly — Snoopy. ' + (locale === 'vi' ? 'Mở thư' : t('Mở'))}
      onClick={openLetter}>
      <span lang="en">A little world for Zuly</span>
      <Signature dash/>
    </button>
    <dialog ref={letter} id="zuly-letter" aria-labelledby="zuly-salutation"
      onClick={event => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}>
      <article lang={locale}>
        <button aria-label={locale === 'vi' ? 'Gấp thư' : t('Đóng')} onClick={() => letter.current?.close()}>
          <NavIcon name="close"/>
        </button>
        <Postmark/>
        <h2 id="zuly-salutation" lang="en">Dear Zuly,</h2>
        <p>{t('Giữa một thế giới luôn vội vã, Snoopy muốn tạo ra một nơi mà thời gian có thể trôi chậm lại.')}</p>
        <p>{t('Một căn nhà gỗ, một mặt hồ, những chiều mưa và vài bản nhạc dịu dàng.')}</p>
        <p>{t('Một thế giới nhỏ, dành riêng cho Zuly.')}</p>
        <div className="love" lang="en">With love,</div>
        <div className="signed" role="img" aria-label="Snoopy ♡">
          <Signature/>
          <svg className="heart" aria-hidden="true" viewBox="0 0 32 32" strokeWidth="2">
            <path pathLength="1" style={ink(1410,390)} d="M14 27C7 22 -2 7 6 5Q11 3 15 14C18 1 32 1 28 12C26 19 19 23 13 28"/>
          </svg>
        </div>
        <div className="bloom" aria-hidden="true"><Picture name="leaves"/><Picture name="flowers"/></div>
      </article>
    </dialog>
  </>
}
