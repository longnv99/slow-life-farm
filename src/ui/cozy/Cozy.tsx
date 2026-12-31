import { NavIcon } from './Controls'
import { t, display } from '../i18n/messages'
import { useCompact } from '../viewport'
import { useLayoutEffect, useRef, type CSSProperties, type ComponentProps, type ReactNode } from 'react'
import type { CropId } from '../../farm/config'
import './theme.css'

const images = import.meta.glob<string>('./*.webp', { eager: true, import: 'default' })
type TouchIcon = 'backGold' | 'cancelGold' | 'closedGold' | 'expandGold' | 'eyeGold' | 'leap' | 'moreGold' | 'pauseGold' | 'playGold' | 'reelIn' | 'resetGold' | 'shrinkGold' | 'sprint'
export type Icon = TouchIcon | 'flowers' | 'home' | 'sprout' | 'hand' | 'hoe' | 'water' | 'basket' | 'rod' | 'inspect' | 'hen' | 'fish' | 'graphics' | 'sound' | 'controls' | 'feather' | 'leaves' | CropId | 'gear' | 'book' | 'album' | 'sun' | 'bag' | 'coin' | 'chest' | 'seed' | 'fertilizer' | 'egg' | 'milk' | 'berries'

export function Picture({ name }: { name: Icon }) {
  return <img className="picture" alt="" draggable={false} src={images['./' + name + '.webp']} />
}

// Keep the native button (and its pointer capture) when the action or viewport changes.
export function ActionButton({ label, icon, badge, desktopIcon, ...props }: Omit<ComponentProps<'button'>, 'children'> & {
  label: string; icon: Icon; badge?: 'cancelGold' | 'backGold'; desktopIcon?: boolean
}) {
  const compact = useCompact()
  return <button {...props} aria-label={display(label)} title={display(compact ? label : undefined)}>
    {compact ? <span className="action-icon" data-badge={badge}>
      <Picture name={icon}/>
      {badge && <Picture name={badge}/>}
    </span> : <>{desktopIcon && <Picture name={icon}/>}{display(label)}</>}
  </button>
}

export function Choice({ selected, ...props }: ComponentProps<'button'> & { selected: boolean }) {
  return <button type="button" aria-pressed={selected} {...props} aria-label={display(props['aria-label'])} aria-description={display(props['aria-description'])} />
}

export function Slider(props: ComponentProps<'input'>) {
  const min = Number(props.min ?? 0)
  const fill = 100 * (Number(props.value) - min) / (Number(props.max ?? 100) - min)
  return <input type="range" style={{ '--fill': fill + '%' } as CSSProperties} {...props} aria-label={display(props['aria-label'])} />
}

export function Toast({ children }: { children: ReactNode }) {
  return <div role="status" className="receipt">{display(children)}</div>
}

export function Warning() {
  return <svg className="warning" viewBox="0 0 24 24" aria-hidden="true" strokeWidth="2">
    <path d="M12 2 1 22H23ZM12 9v5m0 4v.1" />
  </svg>
}

export function SaveAlert({ children, locked }: { children: ReactNode; locked?:boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    ref.current?.showModal()
    // Returning from the bag or recovery must not leave Enter on Reload.
    ref.current?.querySelector<HTMLButtonElement>('[data-recovery]')?.focus()
  }, [])
  return <dialog ref={ref} className="cozy question save-error" aria-label={t("Cảnh báo lưu")}
    onCancel={event => event.preventDefault()}>
    {locked?<Picture name="book"/>:<Warning />}
    <h2>{display(locked?'Chỉ xem':'Đã dừng ghi')}</h2><div role="alert">{display(children)}</div>
  </dialog>
}

export function PauseTitle() {
  if (useCompact()) return <h2 id="pause-heading"><Picture name="pauseGold"/>{t("Tạm dừng")}</h2>
  return <>
    <div className="lake-mark" aria-hidden="true" />
    <h2 id="pause-heading">{t("Tạm dừng")}</h2>
  </>
}

export function PanelTitle({ name, title, back, children, label = 'Quay lại', nested }: {
  children?: ReactNode; name: Icon; title: string; back: () => void; label?: string; nested?: boolean
}) {
  return <div className="panel-title">
    <h2 id="pause-heading"><Picture name={name}/>{display(title)}</h2>
    {display(children)}
    <button className="back" data-dismiss={nested ? '' : undefined} onClick={back}><NavIcon name="back"/>{display(label)}</button>
  </div>
}

export function Continue({ onClick }: { onClick: () => void }) {
  return <button className="primary" onClick={onClick}>
    {useCompact() && <Picture name="playGold"/>}{t("Tiếp tục")}
  </button>
}

// Native Back/cancel can target the dialog itself, bypassing the focused child.
// Only the safe action in the innermost layer opts into dismissal.
export function dismissLayer(dialog: HTMLDialogElement) {
  const cancel = dialog.querySelector<HTMLButtonElement>('button[data-dismiss]')
  if (!cancel) return false
  cancel.click()
  return true
}

export function menuKeys(event: React.KeyboardEvent) {
  if (event.defaultPrevented || event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey) return
  const dialog = (event.target as Element).closest('dialog[open]')
  // Holding Enter must never activate the next layer. App guards Esc at window.
  if (event.repeat && event.key === 'Enter' &&
      (dialog || (event.target as Element).closest('nav'))) {
    event.preventDefault()
    return
  }
  // The non-modal landing panel shares its Tab order with language and dedication.
  if (!dialog || event.key !== 'Tab' || dialog.classList.contains('landing')) return
  // Preserve native navigation inside the panel, including from a receipt
  // with tabindex=-1. At the ends browsers can otherwise focus their toolbar.
  const stops = Array.from(dialog.querySelectorAll<HTMLElement>('button,input,select,textarea,a[href],summary,[tabindex]'))
    .filter(el => el.tabIndex >= 0 && !el.matches(':disabled') && !el.closest('[inert]') &&
      el.getClientRects().length && getComputedStyle(el).visibility === 'visible')
  const first = stops[0], last = stops.at(-1)
  const edge = event.shiftKey ? first : last
  const direction = event.shiftKey ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING
  // A programmatically focused receipt can also sit beyond the last button.
  const active = event.target as Element
  if (!edge || active === dialog || !(active.compareDocumentPosition(edge) & direction)) {
    event.preventDefault()
    const target = event.shiftKey ? last : first
    target?.focus()
  }
}
