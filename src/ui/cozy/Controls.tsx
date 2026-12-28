import type { ComponentPropsWithoutRef } from 'react'
import './controls.css'

const paths = {
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  close: 'M6 6l12 12M6 18 18 6',
  check: 'M4 12l5 5L20 6',
}

export function NavIcon({name}: {name:keyof typeof paths}) {
  return <svg className={'nav-icon icon-'+name} viewBox="0 0 24 24" aria-hidden="true">
    <path d={paths[name]}/>
  </svg>
}

// Keep the native combobox, including typeahead, assistive technology and
// top-layer positioning. Escape dismisses the picker before the parent modal.
export function CozySelect(props: ComponentPropsWithoutRef<'select'>) {
  return <select {...props} className="cozy-select" onKeyDown={event=>{
    if (CSS.supports('selector(:open)') && event.currentTarget.matches(':open')) event.stopPropagation()
  }}/>
}
