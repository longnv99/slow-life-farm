import { useCompact } from '../viewport'
import { useLayoutEffect, useRef, type CSSProperties, type ComponentProps, type ReactNode } from 'react'
import type { CropId } from '../../farm/config'
import './theme.css'

const images = import.meta.glob<string>('./*.webp', { eager: true, import: 'default' })
type TouchIcon = 'backGold' | 'cancelGold' | 'closedGold' | 'expandGold' | 'eyeGold' | 'leap' | 'moreGold' | 'pauseGold' | 'playGold' | 'reelIn' | 'resetGold' | 'shrinkGold' | 'sprint'
export type Icon = TouchIcon | 'flowers' | 'home' | 'sprout' | 'hand' | 'hoe' | 'water' | 'basket' | 'rod' | 'inspect' | 'hen' | 'fish' | 'graphics' | 'sound' | 'controls' | 'feather' | 'leaves' | CropId | 'gear' | 'book' | 'sun' | 'bag' | 'coin' | 'chest' | 'seed' | 'fertilizer' | 'egg' | 'milk' | 'berries'

export function Picture({ name }: { name: Icon }) {
  return <img className="picture" alt="" draggable={false} src={images['./' + name + '.webp']} />
}

// Keep the native button (and its pointer capture) when the action or viewport changes.
export function ActionButton({ label, icon, badge, ...props }: Omit<ComponentProps<'button'>, 'children'> & {
  label: string; icon: Icon; badge?: 'cancelGold' | 'backGold'
}) {
  const compact = useCompact()
  return <button {...props} aria-label={label} title={compact ? label : undefined}>
    {compact ? <span className="action-icon" data-badge={badge}>
      <Picture name={icon}/>
      {badge && <Picture name={badge}/>}
    </span> : label}
  </button>
}

export function Choice({ selected, ...props }: ComponentProps<'button'> & { selected: boolean }) {
  return <button type="button" aria-pressed={selected} {...props} />
}

export function Slider(props: ComponentProps<'input'>) {
  const min = Number(props.min ?? 0)
  const fill = 100 * (Number(props.value) - min) / (Number(props.max ?? 100) - min)
  return <input type="range" style={{ '--fill': fill + '%' } as CSSProperties} {...props} />
}

export function Toast({ children }: { children: ReactNode }) {
  return <div role="status" className="receipt">{children}</div>
}

export function Warning() {
  return <svg className="warning" viewBox="0 0 24 24" aria-hidden="true" strokeWidth="2">
    <path d="M12 2 1 22H23ZM12 9v5m0 4v.1" />
  </svg>
}

export function SaveAlert({ children, locked }: { children: ReactNode; locked?:boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => { ref.current?.showModal() }, [])
  return <dialog ref={ref} className="cozy question save-error" aria-label="Cảnh báo lưu"
    onCancel={event => event.preventDefault()}>
    {locked?<Picture name="book"/>:<Warning />}
    <h2>{locked?'Chỉ xem':'Đã dừng ghi'}</h2><div role="alert">{children}</div>
  </dialog>
}

export function PauseTitle() {
  if (useCompact()) return <h2 id="pause-heading"><Picture name="pauseGold"/>Tạm dừng</h2>
  return <>
    <div className="lake-mark" aria-hidden="true" />
    <h2 id="pause-heading">Tạm dừng</h2>
  </>
}

export function PanelTitle({ name, title, back, children, label = 'Quay lại' }: {
  children?: ReactNode; name: Icon; title: string; back: () => void; label?: string
}) {
  return <div className="panel-title">
    <h2 id="pause-heading"><Picture name={name}/>{title}</h2>
    {children}
    <button className="back" onClick={back}>{useCompact() ? <Picture name="backGold"/> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>}{label}</button>
  </div>
}

export function Continue({ onClick }: { onClick: () => void }) {
  return <button className="primary" onClick={onClick}>
    {useCompact() && <Picture name="playGold"/>}Tiếp tục
  </button>
}
