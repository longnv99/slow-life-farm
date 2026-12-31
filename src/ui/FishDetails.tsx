import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { getForm, getSpecies, grades, specimenId, timeKeys, times, weather, weatherKeys, type FishSpecimen } from '../fishing/catalog'
import { fishPortrait } from '../render/aquatics/portraits'
import { decimal, display, money, number, t } from './i18n/messages'
import { Warning } from './cozy/Cozy'
import './specimens.css'

// The journal, bag, tank and catch screen share one atlas rendered from the game meshes.
export function Portrait({ form }: { form: string }) {
  const {src,x,y} = fishPortrait(form)
  const clip = useId()
  return <svg aria-hidden="true" viewBox="0 0 160 144" className="fish-art specimen-art">
    <defs><clipPath id={clip}><rect width="160" height="144"/></clipPath></defs>
    <image clipPath={'url(#'+clip+')'} x={-x} y={-y} width="1600" height="1296" href={src} />
  </svg>
}

export function speciesName(s: FishSpecimen) {
  return display(getSpecies(s.speciesId).name)
}
export function formName(s: FishSpecimen) {
  return display(getForm(s.formId).name)
}
export function quality(s: FishSpecimen) {
  return display(grades[getForm(s.formId).gradeIndex]!)
}
export function measures(s: FishSpecimen) {
  return (s.speciesId === 28 ? t('Ngang đĩa')+' ' : '') + decimal(s.cm) + ' cm · ' + number(s.grams) + ' g'
}
export function context(s: FishSpecimen) {
  return [display(times[timeKeys.indexOf(s.timeSlot)]!), display(weather[weatherKeys.indexOf(s.weatherKey)]!),
    decimal(s.castMeters)+' m'].join(' · ')
}
export function specimenLabel(s: FishSpecimen) {
  return [s.favorite ? '♥' : '', formName(s), measures(s), money(s.coins), '#'+specimenId(s)].filter(Boolean).join(' · ')
}

// A touch device can send two independent clicks even after a fast local
// save. The heart changes direction, but both taps target the same fish.
export function useStockTap() {
  const last = useRef({key:'',at:-Infinity})
  return (key: string, detail = 1) => {
    const now = performance.now()
    if (detail>1 || (detail && last.current.key===key && now-last.current.at<400)) return false
    last.current = {key,at:now}
    return true
  }
}

export function Favorite({fish, busy, toggle}: {fish: FishSpecimen; busy: boolean; toggle: ()=>void}) {
  const label = t(fish.favorite ? 'Bỏ yêu thích' : 'Yêu thích')
  const accept = useStockTap()
  return <button aria-label={label} aria-pressed={fish.favorite} title={label} disabled={busy}
    className="favorite-fish" onClick={e=>{if(e.detail<2 && accept(fish.uid)) toggle()}}>
    <svg aria-hidden="true" viewBox="0 0 24 24" strokeWidth="2">
      <path fill={fish.favorite ? 'currentColor' : 'none'} d="M12 21 3 12C-4 3 8-1 12 7c4-8 16-4 9 5Z"/>
    </svg>
  </button>
}

// Only the confirmation can submit. The native dialog keeps focus and pointer
// events away from the selection underneath, including during a save.
export function ConfirmFish({ action, label, children, disabled, confirm, release }: {
  action: string; release?: boolean; label: ReactNode; children: ReactNode; disabled: boolean; confirm: ()=>void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(()=>{
    if (!open) return
    const node = ref.current!
    node.showModal()
    return ()=>node.close()
  },[open])
  return <>
    <button className={release ? 'release-fish' : 'primary'} disabled={disabled}
      onClick={e=>{if(e.detail<2)setOpen(true)}}>{label}</button>
    {open && <dialog ref={ref} className="cozy question fish-consent" aria-label={action}
      onCancel={e=>{e.preventDefault(); e.stopPropagation(); setOpen(false)}}>
      <Warning/>
      <h2>{action}?</h2>
      <p>{children}</p>
      <div className="pair">
        <button data-dismiss="" onClick={()=>setOpen(false)}>{t('Hủy')}</button>
        <button className="danger" disabled={disabled} onClick={e=>{
          if(e.detail>1) return
          setOpen(false)
          confirm()
        }}>{t('Xác nhận')}</button>
      </div>
    </dialog>}
  </>
}

const legacyNames = new Map([['carp','Chép'],['tilapia','Rô phi'],['grass','Trắm cỏ'],['trout','Hồi vân']])
export function legacyName(key: string, fallback: string) {
  return display(legacyNames.get(key) ?? fallback)
}
