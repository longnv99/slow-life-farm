import { Cabin } from './Cabin'
import { Lens } from '../memories/lens'
import instantIcon from './memories/camera.svg'
import { Aquarium } from './Aquarium'
import { Companion, Paw } from './Companion'
import { Player, Relax } from './Radio'
import { NavIcon } from './cozy/Controls'
import { eggCount, coinUnit, t, display, number } from './i18n/messages'
import { Language } from './Language'
import { subscribe, snapshot, locale } from './i18n/locale'
import { ContextActions } from './ContextActions'
import { Tutorial } from './Tutorial'
import { CloudPanel } from './CloudPanel'
import { GameMode, Gamepad, useGameMode } from './GameMode'
import { PhoneOverlay } from './PhoneOverlay'
import { usePhonePortrait, useTouchInput, useViewport } from './viewport'
import { names as ornaments } from '../world/decor'
import { lazy, Suspense, useMemo, useCallback, useSyncExternalStore, useEffect, useEffectEvent, useLayoutEffect, useReducer, useRef, useState } from 'react'
import { FarmAudio } from '../audio/farm'
import { WeatherService } from '../core/weather'
import { WeatherHud, WeatherPanel } from './Weather'
import type { PlayRequest } from './play'
import { cycle, pending, slow } from '../animals/herd'
import { balance, crops } from '../farm/config'
import { slots } from '../inventory/items'
import { care, species } from '../animals/config'
import { Inventory } from './Inventory'
import { Dining, Kitchen, MealHud } from './Kitchen'
import { menuKeys, dismissLayer, ActionButton, PauseTitle, Picture, SaveAlert, Warning } from './cozy/Cozy'
import { Gathering, ProgressValue } from './Progress'
import { saveFailure, Saves } from './Saves'
import type { Interaction } from '../world/interaction'
import { activate, PlotActions, Inspector, Supplies } from './Garden'
import { Cabinet, Journal } from './Homestead'
import { LineHud, Result } from './Fishing'
import { tools } from '../world/layout'
import { Input, type Supply } from '../input/input'
import { keyName } from '../input/controls'
import { ControlSettings } from './Controls'
import { Entrance, Loading, SceneBoundary } from './Entrance'
import { Settings, TouchLayout } from './Settings'
import { PointerLook, type LookState } from '../input/pointerLock'
import { bindInput } from '../input/browser'
import { appliedMotion, loadSettings, saveSettings } from '../persistence/settings'

function unavailableShelf() {
  return {default:({close}:{close:()=>void})=><button onClick={close}>{t('Quay lại')}</button>}
}
const Bookshelf = lazy(()=>import('./memories/Bookshelf').then(m=>({default:m.Bookshelf})).catch(unavailableShelf))
const MemoryWall = lazy(()=>import('./memories/Bookshelf').then(m=>({default:m.MemoryWall})).catch(unavailableShelf))
const Memories = lazy(() => import('./memories/Memories').catch(()=>({
  default: ({onClose}:{onClose:()=>void}) => <button className="memory-exit" onClick={onClose}>
    {t('Không tải được ảnh.')} · {t('Quay lại')}
  </button>,
})))
const Lake = lazy(() => import('../render/Lake'))

const icons = {
  pause: 'M9 5v14M15 5v14',
  bag: 'M5 10Q5 4 12 4T19 10L21 19Q21 21 18 21H6Q3 21 3 19ZM9 5V2H15V5M7 20V13H17V20M9 16H15',
  book: 'M12 6Q6 3 2 5v15q5-2 10 1 5-3 10-1V5q-4-2-10 1v15',
  expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  shrink: 'M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5',
  reset: 'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  eye: 'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',
  jump: 'M5 11l7-7 7 7M12 4v13M6 21h12',
  cancel: 'M6 6l12 12M6 18 18 6',
  hand: 'M8 12V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-12 5l-5-7q-1-4 3-2l2 2',
  hoe: 'M4 20 17 3M6 21 19 4M13 4l8 6-2 6-6-4 3-5',
  seeds: 'M6 4h12l2 5-2 12H6L4 9ZM5 8h14M9 17q0-6 6-6 0 6-6 6Z',
  water: 'M7 10h11v10H7ZM8 10C7 0 19 0 18 10m0 1c6-5 6 7 0 6M7 16 2 9l5 3M1 10l3-3',
  basket: 'M2 11h20l-3 9H5ZM7 11c0-10 10-10 10 0M9 14l.6 3m5.4-3-.6 3',
  rod: 'M3 21 16 3q4 0 4 4v9q-1 6-4 2M6 17l4 2M11 16a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
}

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d={icons[name]} strokeWidth={name === 'pause' ? 3.3 : 1.8} />
    </svg>
  )
}

const toolIcons = ['hand', 'hoe', 'seed', 'water', 'basket', 'rod'] as const

function useReducedMotion(follow: boolean) {
  const media = useMemo(() => follow ? matchMedia('(prefers-reduced-motion: reduce)') : null, [follow])
  return useSyncExternalStore(useCallback(notify => {
    media?.addEventListener('change', notify)
    return () => media?.removeEventListener('change', notify)
  }, [media]), () => media?.matches ?? false)
}

export function App({ supported, play }: { supported: boolean; play: PlayRequest }) {
  const portrait = usePhonePortrait()
  const compact = useViewport()
  const mode = useGameMode()
  const touch = useTouchInput()
  useSyncExternalStore(subscribe,snapshot)
  const [input] = useState(() => new Input())
  const [settings, setSettings] = useState(loadSettings)
  const [running, setRunning] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)
  const { controls } = settings
  const keys = controls.bindings
  const toggled = controls.toggleUse
  const [activeLens,setLens] = useState<Lens | null>(null)
  const [pendingPrint,setPendingPrint] = useState(false)
  const [radioOpen,setRadioOpen] = useState(false)
  const [paused, setPaused] = useState(false)
  const [group, setGroup] = useState(0)
  const system = useReducedMotion(settings.reduction === 'system')
  const [tour, setTour] = useState(-1)
  const reduce = appliedMotion(settings, system)
  const overlay = portrait && <PhoneOverlay key="rotate" reduced={reduce.global}/>
  const [quality, setQuality] = useState('')
  const [more,setMore] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [gather] = useState(() => new ProgressValue())
  const [meal] = useState(() => new ProgressValue())
  const [hud, setHud] = useState<ReturnType<Interaction['hud']>>({
    slot: 0,
    fishing: null,
    inside:false, resting:false,
    area: 'Hiên nhà',
    message: '',
    prompt: '',
    plotId: '',
    aimId: '',
    animal: -1,
    placing: false,
    decorating: false,
    choosingDrink: false,
    sipping: false,
    seatCat: false,
    stroking: false,
    manualLamp: false,
    gathering: 0,
    mealProgress: 0,
    usingTool: false,
    activity: '',
    supply: 'lettuce',
  })
  const [, refresh] = useReducer((n) => n + 1, 0)
  const [weather] = useState(() => new WeatherService(refresh, new URLSearchParams(location.search).get('env')))
  type Panel = 'cloud' | 'gameMode' | 'transfer' | 'library' | 'wall' | 'aquarium' | 'cat' | 'language' | 'shop' | 'storage' | 'kitchen' | 'decor' | 'save' | 'weather' | 'settings' | 'layout' | 'keys' | 'journal' | 'return' | 'new' | 'about'
  const [ingredient, setIngredient] = useState('')
  const [panel, setPanel] = useState<Panel | null>(null)
  const journal = panel === 'journal'
  const parents = useRef<(Panel | null)[]>([])
  const focus = useRef<string>('')
  const pauseButton = useRef<HTMLButtonElement>(null)
  const returnToMenu = useRef('')
  const returnToHud = useRef<'storage'|'journal'|'pause'|'gameMode' | null>(null)
  function visit(next: Panel) {
    parents.current.push(panel)
    setPanel(next)
  }
  function back() {
    if (ingredient) {
      setIngredient('')
      return
    }
    if (journal) session.newEntry = false
    if (!parents.current.length) return resume()
    focus.current = '[data-return="' + panel + '"]'
    setPanel(parents.current.pop() ?? null)
  }
  const { session, wake } = play
  const home = !play.entered
  const cloud = play.cloud
  const openCloud = cloud.available ? ()=>visit('cloud') : undefined
  useLayoutEffect(()=>{
    cloud.canPull = panel===null || panel==='cloud' || panel==='gameMode'
    if (home && cloud.canPull && cloud.deferred && !cloud.busy) void cloud.sync()
  },[cloud,home,panel])
  useEffect(()=>cloud.watch(),[cloud,cloud.linked])
  useEffect(()=>{
    if (!home && paused) void cloud.sync(true)
  },[cloud,home,paused])
  // A modal makes the rest of the document inert. Let the player rescue an
  // exposed print before showing world recovery. The farm still stays stopped.
  const worldError = session.status === 'error'
  const showSaveError = worldError && !pendingPrint
  const lens = showSaveError || session.status === 'locked' ? null : activeLens
  const recovering = session.status === 'locked' || session.status === 'error' || !!session.farm.pendingCatch || session.savingCatch
  const [introduceLook, setIntroduceLook] = useState(false)
  const [starting, setStarting] = useState(false)
  const [startError, setStartError] = useState(false)
  const openMenu = (id: 'language'|'new'|'settings'|'about'|'gameMode'|'transfer'|'cloud') => {
    setStartError(false)
    setPanel(id)
    setPaused(true)
  }
  async function start(fresh:boolean) {
    if (play.starting || play.entered) return
    setIntroduceLook(fresh && !session.hasSave && settings.revision === 0)
    setStarting(true)
    setStartError(false)
    sound.unlock()
    if (!fresh) await cloud.beforePlay()
    const ok = await play.start(fresh)
    if (ok) {
      sound.menuMusic.dispose()
      if (fresh) setTour(-2)
    }
    setStarting(false)
    if (play.entered || session.status === 'error' || session.status === 'locked') resume()
    else if (!ok) setStartError(true)
  }
  useLayoutEffect(() => {
    play.refresh = refresh
    play.panel = next => {
      session.viewingTank = next === 'aquarium'
      if (next==='radio') return setRadioOpen(true)
      setPanel(next)
      setPaused(true)
    }
    return () => {
      play.refresh = play.panel = () => {}
      wake.freeze()
    }
  }, [play, wake, session])
  function resume() {
    session.viewingTank = false
    session.selectedFish = ''
    // Escape opens Pause without a focused launcher. The native dialog would
    // otherwise restore focus to body and the next Enter would be lost.
    if (paused && !home && wake.done && !remove) {
      returnToHud.current = panel === 'storage' || panel === 'journal' || panel === 'gameMode' ? panel : !panel ? 'pause' : null
    }
    if (home && panel) {
      returnToMenu.current = panel === 'new' ? '.landing button:nth-child(2)' : panel === 'language' ? '.entrance .language-button' : '.entrance [data-return="' + panel + '"]'
    }
    if (!home && !portrait) sound.unlock()
    if (journal) session.newEntry = false
    setPanel(null)
    setIngredient('')
    parents.current = []
    setRemove('')
    setPaused(false)
  }
  const [sound] = useState(() => new FarmAudio())
  useLayoutEffect(() => sound.configure(settings.audio), [sound, settings.audio])
  const [remove, setRemove] = useState('')
  const farm = session.farm
  const stock = session.journalFarm.inventory
  const used = useMemo(() => slots(stock), [stock])
  const line = hud.fishing
  const [ready, setReady] = useState(false)
  const [lost, setLost] = useState(false)
  const opening = !home && !wake.done
  // Install the offline build only after the player has opened the 3D farm.
  // This keeps the menu lightweight and never masks a failed first scene load.
  useEffect(()=>{
    if (ready && import.meta.env.PROD && 'serviceWorker' in navigator) {
      void navigator.serviceWorker.register('/offline.js').catch(()=>undefined)
    }
  },[ready])
  const playing = ready && !opening && !lost && session.status === 'ready' && !wake.suspended
  // Preserve the committed inspector and failed pickup feedback (PB-02).
  // A boot failure has no previous game HUD to show.
  const inside=hud.inside
  function equip(supply:Supply) {
    input.send({ supply })
    resume()
  }
  const reading=panel==='library' || panel==='wall' || (panel==='journal' && parents.current.includes('library'))
  const openAlbum=()=>{resume();setLens(new Lens('album'))}
  const relaxing = hud.aimId==='relax'
  const canPhotograph = playing && !paused && !radioOpen && !portrait && !session.fishing.locked &&
    !hud.placing && !hud.decorating && !hud.stroking && !hud.sipping && !hud.choosingDrink &&
    !session.serving && !recovering && !session.exchanging
  const openMemories = (entry:Lens['entry']) => {
    if (!canPhotograph || lens) return
    setMore(false)
    setLens(new Lens(entry))
  }
  const cameraKey = useEffectEvent(() => openMemories('camera'))
  const inspecting = (playing && !lens && !relaxing) || (wake.done && showSaveError)
  const canPresent = useRef(false)
  const veil = useRef<HTMLDivElement>(null)
  const stopped =
    home || !ready || lost || wake.suspended || session.status !== 'ready' ||
    paused ||
    !!farm.pendingCatch ||
    session.savingCatch
  useLayoutEffect(() => {
    canPresent.current = opening && !stopped && !portrait
    return () => { canPresent.current = false }
  }, [opening, stopped, portrait])
  useEffect(() => {
    if (supported && !lost) return weather.start()
  }, [weather, supported, lost])
  useEffect(() => {
    weather.setActive(supported && !lost && !stopped && !portrait)
  }, [weather, supported, lost, stopped, portrait])
  function configure(change: Partial<typeof settings>) {
    if (session.status !== 'ready' && !change.audio && change.haptics === undefined) return
    const next = { ...settings, ...change }
    next.available = session.status === 'ready' && saveSettings(next.sensitivity, next.assist, appliedMotion(next,system).global, settings.revision, next)
    setSaveFailed(!next.available)
    if (!next.available) {
      // Silence must remain available even when local storage is blocked.
      if (change.audio || change.haptics !== undefined) setSettings({ ...settings, audio: next.audio, haptics: next.haptics })
      return
    }
    next.revision++
    next.legacy = false
    setSettings(next)
  }
  useEffect(() => {
    session.fishing.assist = settings.assist
  }, [session, settings.assist])
  const plot = session.inspection.plots[hud.plotId]
  const animal = session.inspection.herd.animals[hud.animal]
  const canInspect = playing && !lens && !stopped && !hud.slot && !session.inventoryPending && session.writable && !session.serving
  const canStore = hud.decorating && session.layout.some(p => p.id === session.decor.held?.id)
  function askRemove() {
    if (!plot || input.aimId !== plot.id || !session.writable || session.inventoryPending) return
    setRemove(plot.id)
    setPaused(true)
  }
  const removing = farm.plots[remove]?.cropId
  const [fullscreen, setFullscreen] = useState(false)
  const [reset, setReset] = useState(wake.reset)
  const [screenError, setScreenError] = useState(false)
  const area = useRef<HTMLDivElement>(null)
  const pointer = useRef<PointerLook | null>(null)
  const [lookState, setLookState] = useState<LookState>('unlocked')
  useLayoutEffect(() => {
    if (home || !area.current) return
    const look = new PointerLook(area.current, setLookState)
    pointer.current = look
    return () => {
      look.dispose()
      pointer.current = null
    }
  }, [home])
  const locked = lookState === 'locked' && !stopped && !lens
  const knob = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const navigateBack = useEffectEvent(back)


  useEffect(() => {
    const container = area.current
    const contextLost = (event: Event) => {
      event.preventDefault()
      wake.freeze()
      wake.spaceHeld = false
      input.clear()
      sound.pause()
      setRadioOpen(false)
      setLost(true)
      setReady(false)
    }
    const restored = () => setLost(false)
    container?.addEventListener('webglcontextrestored', restored, true)
    // The canvas can lose its context while IndexedDB is still opening.
    container?.addEventListener('webglcontextlost', contextLost, true)
    return () => {
      container?.removeEventListener('webglcontextlost', contextLost, true)
      container?.removeEventListener('webglcontextrestored', restored, true)
    }
  }, [wake,input,sound,home])

  useEffect(() => {
    if (!supported) return
    void play.load()
    sound.prepare()
    const save = () => {
      wake.suspended = true
      wake.freeze()
      wake.spaceHeld = false
      input.clear()
      sound.pause()
      refresh()
      void session.flush()
    }
    window.addEventListener('pagehide', save)
    const restorePage = (event: PageTransitionEvent) => {
      if (event.persisted) void play.resumePage()
    }
    window.addEventListener('pageshow', restorePage)
    return () => {
      sound.dispose()
      window.removeEventListener('pagehide', save)
      window.removeEventListener('pageshow', restorePage)
    }
  }, [session, sound, supported, play, wake, input])

  useEffect(() => {
    if (home && recovering) sound.menuMusic.pause()
  }, [home, recovering, sound])

  useEffect(() => {
    if (paused || lost || wake.suspended) {
      // Home panels (language, settings, confirmation) are still part of the menu.
      if (!home || lost || wake.suspended) sound.pause()
      void session.flush()
      return
    }
    const unlock = () => sound.unlock()
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [sound, session, paused, lost, wake.suspended, home])

  // Rotation never calls pause()/resume(). Both would change the menu stack,
  // and a normal gameplay Pause also ends the seat and the current cast.
  const rotated = useRef(false)
  useLayoutEffect(() => {
    if (portrait) {
      rotated.current = true
      wake.freeze()
      wake.spaceHeld = false
      input.clear()
      // Replace the hard interruption queued by unbinding the old pointers.
      input.interrupted = 'rotation'
      sound.pause()
    } else if (rotated.current) {
      rotated.current = false
      if (!home && !paused && !lost && !wake.suspended && !document.hidden) sound.unlock()
    }
  }, [portrait, home, paused, lost, wake, wake.suspended, input, sound])

  // Install controls in the same commit as the HUD, including the first key after reload.
  useLayoutEffect(() => {
    input.controls = controls
    input.sensitivity = settings.sensitivity
    input.onRun = setRunning
    return () => { delete input.onRun }
  }, [input, controls, settings.sensitivity])

  useLayoutEffect(() => {
    if (!supported || lost) return
    const pause = () => {
      if (home || (portrait && !document.hidden)) return
      if (lens) {
        input.clear()
        if (document.hidden) sound.pause()
        return
      }
      setRadioOpen(false)
      wake.freeze()
      wake.spaceHeld = false
      session.fishing.interrupt()
      input.clear()
      if (session.status === 'ready' && !session.farm.pendingCatch) setPaused(true)
      sound.pause()
    }
    // Capture precedes bindInput, even across the HUD commit. A release
    // from Skip must not reach an action remapped to Space either.
    const releaseSkip = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || !wake.spaceHeld) return
      if (event.type === 'keyup') wake.spaceHeld = false
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    const toggle = (event: KeyboardEvent) => {
      // Focus can temporarily fall on body as controls are removed or disabled.
      // A repeat still has a native cancel action even outside the React tree.
      if (event.repeat && event.key === 'Escape' && document.querySelector('dialog[open]')) {
        event.preventDefault()
        return
      }
      if (event.defaultPrevented || event.isComposing || (!home && !ready) || event.altKey || event.metaKey || event.ctrlKey || event.repeat) return
      if (event.target instanceof Element && event.target.closest('.dining,.cabin-tools') &&
          (event.key==='Tab' || event.target instanceof HTMLSelectElement)) return
      if (radioOpen || lens) return // Native dialog and picker handle Escape in order.
      // Tab, Shift, arrows and Space belong to the dialog even when remapped.
      // Native Tab between two buttons has not been defaultPrevented by menuKeys.
      const inventoryKey = !event.shiftKey && /^(Key[A-Z]|Digit\d)$/.test(event.code) &&
        input.action(event.code) === 'inventory'
      if (dialog.current?.open) {
        if (dialog.current.querySelector('[aria-busy=true]') || session.exchanging) return
        if ((event.code === 'Escape' && !document.fullscreenElement) ||
          (panel === 'storage' && inventoryKey &&
            !(event.target instanceof HTMLInputElement) && !dialog.current.querySelector('[data-dismiss]'))) {
          event.preventDefault()
          if (!dismissLayer(dialog.current)) navigateBack()
        }
        return
      }
      if (stopped) {
        // The read-only bag is the only shortcut available from SaveAlert.
        if (inventoryKey && event.target instanceof Element && event.target.closest('dialog.save-error[open]')) {
          event.preventDefault()
          setPanel('storage')
          setPaused(true)
        }
        return
      }
      if (session.status !== 'ready' || session.farm.pendingCatch || session.exchanging) return
      if (opening) {
        if (event.code === 'Space') {
          event.preventDefault()
          wake.skip = true
          wake.spaceHeld = true
          sound.stopBlanket()
        } else if (event.code === 'Escape') { event.preventDefault(); pause() }
        return
      }
      if (input.action(event.code) === 'slot7' && !(event.shiftKey && event.code === 'Tab')) {
        event.preventDefault()
        cameraKey()
        return
      }
      if (session.fixtures.relaxing && event.code!=='Escape') return
      if (event.code === 'F1') {
        event.preventDefault()
        setHidden(false)
        setTour(step => step >= 0 ? -1 : 0)
        return
      }
      const action = input.action(event.code)
      if ((session.creative && action === 'inventory')) return
      if (action === 'journal') {
        event.preventDefault()
        setPanel('journal')
        setPaused(true)
      }
      if (action === 'hud') {
        event.preventDefault()
        setHidden((value) => !value)
      }
      if (
        action === 'inventory' || (event.code === 'Escape' && !document.fullscreenElement)
      ) {
        event.preventDefault()
        setPanel(action === 'inventory' ? 'storage' : null)
        setRemove('')
        parents.current = []
        setPaused(true)
      }
    }
    const updateScreen = () => {
      setFullscreen(!!document.fullscreenElement)
      setScreenError(false)
    }
    const visibility = () => {
      if (document.hidden) {
        if (home) sound.menuMusic.pause()
        pause()
        void session.flush()
      } else if (lens && !portrait && !stopped) sound.unlock()
    }
    window.addEventListener('keydown', releaseSkip, true)
    window.addEventListener('keyup', releaseSkip, true)
    window.addEventListener('keydown', toggle)
    window.addEventListener('blur', pause)
    document.addEventListener('visibilitychange', visibility)
    document.addEventListener('fullscreenchange', updateScreen)
    return () => {
      window.removeEventListener('keydown', releaseSkip, true)
      window.removeEventListener('keyup', releaseSkip, true)
      window.removeEventListener('keydown', toggle)
      window.removeEventListener('blur', pause)
      document.removeEventListener('visibilitychange', visibility)
      document.removeEventListener('fullscreenchange', updateScreen)
    }
  }, [supported, lost, session, input, sound, ready, opening, stopped, wake, panel, home, radioOpen, portrait, lens])

  useLayoutEffect(() => {
    if ((!home && (!ready || !area.current)) || lost) return
    if (paused && (!farm.pendingCatch || session.status === 'locked')) dialog.current?.showModal()
    else {
      dialog.current?.close()
      if (returnToMenu.current) {
        document.querySelector<HTMLButtonElement>(returnToMenu.current)?.focus()
        returnToMenu.current = ''
      }
      if (returnToHud.current) {
        const menu = pauseButton.current?.parentElement
        const launcher = menu?.querySelector<HTMLButtonElement>('[data-return="' + returnToHud.current + '"]')
        returnToHud.current = null
        const target = launcher?.getClientRects().length ? launcher : pauseButton.current
        target?.focus({ preventScroll: true })
      }
      if (portrait) return
      if ((radioOpen || lens) && !stopped) {
        // Unbinding releases Mouse Look and all held input. A soft interrupt
        // keeps the current seat/cup while the native dialog owns focus.
        input.interrupted='pointer'
        return
      }
      if (session.fixtures.relaxing) input.aimId='relax'
      if (playing && !stopped && knob.current && area.current && pointer.current)
        return bindInput(area.current, knob.current, input, pointer.current)
    }
  }, [ready, paused, input, lost, reset, stopped, playing, farm.pendingCatch, session.status, home, radioOpen, session, portrait, lens])

  useLayoutEffect(() => {
    const node = dialog.current
    if (!node?.open || !paused) return
    node.scrollTop = 0
    const target = focus.current || (node.querySelector('.resume') ? '.resume' : 'button:enabled')
    focus.current = ''
    node.querySelector<HTMLButtonElement>(target)?.focus()
  }, [panel, paused, journal])

  async function toggleScreen() {
    try {
      setScreenError(false)
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (mode.mobile) await document.documentElement.requestFullscreen({navigationUI:'hide'})
      else await document.documentElement.requestFullscreen()
    } catch {
      setScreenError(true)
    }
  }

  const fallback = (
      <div className="fallback">
        <dialog open className="cozy question missing"><section role="alert"><Picture name="graphics"/>
          <h2>{display(lost ? 'Mất kết nối đồ họa' : 'Cần WebGL 2')}</h2>
          <p>
            {display(lost
              ? 'Cảnh 3D đã dừng. Nếu kết nối không tự phục hồi, hãy tải lại.'
              : 'Hãy bật tăng tốc phần cứng hoặc dùng trình duyệt hỗ trợ WebGL 2.')}
          </p>
          <button autoFocus onClick={() => location.reload()}>{t("Tải lại")}</button>
        </section></dialog>
      </div>
    )
  if (!supported) return <main onKeyDown={menuKeys}>{fallback}{overlay}</main>

  const scene = home ? null : (
    <div className="scene" ref={area}>
      <SceneBoundary><Suspense fallback={null}>
        <Lake
          environment={weather}
          lens={lens}
          wake={wake}
          veil={veil}
          enabled={settings.wake}
          portrait={portrait}
          preparing={!ready && !paused && !lost && !portrait}
          canPresent={canPresent}
          complete={refresh}
          lost={lost}
          onReady={setReady}
          input={input}
          session={session}
          sound={sound}
          onHud={(next) => {
            gather.update(next.gathering)
            meal.update(next.mealProgress)
            setHud((last) =>
              last.inside === next.inside && last.resting === next.resting && last.area === next.area &&
              !last.fishing &&
              !next.fishing &&
              last.slot === next.slot &&
              last.plotId === next.plotId &&
              last.aimId === next.aimId &&
              last.animal === next.animal &&
              last.placing === next.placing &&
              last.decorating === next.decorating &&
              last.choosingDrink === next.choosingDrink &&
              last.sipping === next.sipping &&
              last.seatCat === next.seatCat && last.stroking === next.stroking &&
              last.manualLamp === next.manualLamp &&
              last.usingTool === next.usingTool &&
              last.activity === next.activity &&
              last.supply === next.supply &&
              last.message === next.message &&
              last.prompt === next.prompt
                ? last
                : next,
            )
          }}
          paused={stopped} reading={reading}
          haptics={settings.haptics && !reduce.global}
          steady={reduce.global}
          reductions={reduce}
          quality={settings.quality}
          onQuality={setQuality}
          fov={settings.fov}
          dynamicFov={settings.dynamicFov}
          reset={reset}
        />
      </Suspense>
      {/* Keep the same illustrated cover from chunk load through the first wake frame. */}
      {!lost && (!ready || (opening && session.status === 'ready' && !farm.pendingCatch)) &&
        <Loading veil={veil} ready={ready}/>}
      </SceneBoundary>
      {playing && !lens && !stopped && controls.mouseLook && lookState !== 'releasing' &&
        <div className="look-hint" role="status" data-state={lookState}>
          {lookState === 'locked' ? t('Nhìn tự do · Esc để thả chuột') :
            lookState === 'requesting' ? t('Đang xin quyền điều khiển chuột…') :
            lookState === 'unsupported' ? t('Trình duyệt chưa hỗ trợ nhìn tự do. Hãy kéo để nhìn.') :
            lookState === 'denied' ? <>{t("Chưa khóa được chuột. Hãy kéo để nhìn.")}
              <button data-retry-look="" onClick={e => { if (!e.detail) pointer.current?.retry() }}>{t("Thử lại")}</button></> :
            t('Nhấp vào cảnh để nhìn tự do · Esc để thả chuột')}
        </div>}
      {playing && !lens && !touch && !controls.mouseLook && introduceLook &&
        <div className="look-hint intro" onAnimationEnd={() => setIntroduceLook(false)}>{t("Thử Nhìn tự do trong Cài đặt → Điều khiển.")}</div>}
      {playing && (
        <div className="stick" aria-label={t("Cần di chuyển")}>
          <div ref={knob} />
        </div>
      )}
    </div>
  )
  // Keep the held print, caption and save retry mounted through a context restore.
  function closeMemories() {
    setPendingPrint(false)
    setLens(null)
  }
  const memories = lens && <Suspense fallback={<button className="memory-exit" onClick={closeMemories}>
    {lens.entry==='camera' ? t('Cất máy') : t('Quay lại')}
  </button>}>
        <Memories lens={lens} input={input} sound={sound} touch={touch} area={hud.area} environment={weather}
          profile={session.albumId} reduced={reduce.global} stillHands={reduce.hands}
          worldError={worldError} onPrint={setPendingPrint} onClose={closeMemories}/>
      </Suspense>
  if (!ready && !home) return <main onKeyDown={menuKeys}>{scene}{memories}{lost && fallback}{overlay}</main>

  return (
    <main onKeyDown={menuKeys} data-stick-size={controls.layout.stickSize} data-action-size={controls.layout.actionSize}
      data-stick-position={controls.layout.stickPosition} data-action-position={controls.layout.actionPosition}
      data-cabin={inside && tour<0 && !session.creative} data-memories={!!lens} data-reduced={reduce.global} data-resting={inside && hud.resting} data-relax={relaxing} data-modal={radioOpen || paused || !!farm.pendingCatch || showSaveError || session.status === "locked"} className={[hidden && 'hidden', line?.locked && 'angling', controls.leftHanded && 'swapped'].filter(Boolean).join(' ')}>
      {scene}
      {memories}
      {home && (session.status === 'loading' || (starting && !paused) ? <Loading checking={!starting}/> :
        <Entrance openCloud={()=>openMenu('cloud')} gameMode={mode.mobile ? ()=>openMenu('gameMode') : undefined}
          transfer={mode.standalone && !session.hasSave && session.canReplace ? ()=>openMenu('transfer') : undefined}
          music={sound.menuMusic} muted={settings.audio.muted || !settings.audio.master}
          language={()=>openMenu('language')} play={play} settings={()=>openMenu('settings')} about={()=>openMenu('about')}
          confirm={()=>openMenu('new')} start={start} busy={starting} hidden={paused || recovering}/>)}
      {home && !recovering && startError && !paused && <p role="alert">{t("Không thể mở nông trại. Hãy kiểm tra bản lưu rồi tải lại.")}</p>}
      {opening && !stopped && settings.wake && (
        <button className="wake-skip" onClick={() => {
          wake.skip = true
          sound.stopBlanket()
        }}>{t("Bỏ qua")} <kbd className="keyboard">Space</kbd></button>
      )}
      {inspecting && <header><WeatherHud service={weather}/><b><Picture name="coin"/><span className="amount">{number(session.journalFarm.money)} <span>{coinUnit(session.journalFarm.money)}</span></span>
        <span className="bag-count">{t("Túi")} {number(used)}/{number(balance.slots)} {t("ô")}</span></b></header>}
      {inspecting && (animal ? (
        <aside className="inspector card animal-info">
          <Picture name={animal.species === 'chicken' ? 'hen' : 'basket'}/>
          <strong>
            {display(animal.name)} · {display(hud.activity)}
          </strong>
          <div>
            {t("No")} {number(Math.round(animal.hunger))}{t("% · Nước")} {number(Math.round(animal.thirst))}%
          </div>
          <div>
            {t("Thoải mái")} {number(Math.round(animal.comfort))} {t("· Gắn bó")} {number(animal.bond)}
          </div>
          <progress
            aria-label={display(species[animal.species].hold ? species[animal.species].goods : 'Lứa trứng')}
            max={cycle(animal)}
            value={pending(animal) === care.maxCycles ? cycle(animal) : animal.progress}
          />
          <div>
            {display(species[animal.species].hold
              ? display(species[animal.species].goods) +
                ' ×' +
                pending(animal) * species[animal.species].yield +
                ' '+t('· Giỏ (') + keyName(keys.slot5) + ')'
              : t('Trong ổ ·')+' '+eggCount(pending(animal),animal.species==='duck'))}{' '}
            {display(slow(animal) && ' · ¼ tốc độ')}
          </div>
          {hud.slot===0 && hud.prompt && (locked ?
            <div><kbd>{keyName(keys.act)}</kbd> {display(hud.prompt)}</div> :
            <button onClick={()=>input.send('act')}>{display(hud.prompt)}</button>)}
          <Gathering source={gather}/>
        </aside>
      ) : plot && !(compact && (canInspect || hud.slot === 2)) ? (
        <Inspector
          plot={plot}
          farm={session.inspection}
          hand={!locked && !stopped && session.writable && !session.inventoryPending && !session.serving && hud.slot === 0}
          remove={askRemove}
        />
      ) : null)}
      {locked && !hidden && <ContextActions canStore={canStore} draft={session.creative} key={hud.aimId} input={input} hud={hud}
        plot={canInspect ? plot : undefined} farm={farm} time={session.time} remove={askRemove}/>}
      {plot && canInspect && !locked &&
        <PlotActions key={plot.id} plot={plot} farm={farm} input={input} time={session.time} remove={compact ? askRemove : undefined}/>}
      {session.status === 'locked' && !paused && (
        <SaveAlert locked>
          <p>{t("Thẻ khác đang quản lý nông trại. Đóng thẻ đó rồi tải lại.")}</p>
          <div className="pair">
            <button data-recovery onClick={()=>{setPanel('storage');setPaused(true)}}>{t("Xem túi đồ")}</button>
            <button className="primary" onClick={() => location.reload()}>{t("Tải lại")}</button>
          </div>
        </SaveAlert>
      )}
      {showSaveError && !farm.pendingCatch && !paused && (
        <SaveAlert>
          <p>{display(saveFailure(session))}</p>
          <div className="pair">
            <button onClick={() => location.reload()}>{t("Tải lại")}</button>
            <button data-recovery className="primary" onClick={() => {setPanel('save');setPaused(true)}}>{t("Lưu & khôi phục")}</button>
          </div>
        </SaveAlert>
      )}
      {session.status !== 'locked' && farm.pendingCatch && <Result session={session} />}
      {inspecting && <>
      <div className="place" data-running={running}>
        {display(hud.area)}
        {display(farm.speed !== 1 && ' · ' + number(farm.speed) + '×')}
        {display(running && ' · Chạy')}
      </div>
      {line ? (
        <LineHud caught={farm.pendingCatch?.species} input={input} line={line} assist={settings.assist} />
      ) : (
        <div className={hud.prompt ? 'aim active' : 'aim'} />
      )}
      <div
        className={
          'feedback' + (hud.plotId || animal ? ' farming' : '') + (hud.slot === 2 ? ' choosing' : '') +
          (hud.sipping ? ' sipping' : '')
        }
        aria-live="polite"
      >
        {hud.prompt && !(plot && !hud.slot) && !animal && (
          <span>
            <kbd className="keyboard">{keyName(keys.act)}</kbd>
            {display(toggled ? hud.prompt.replace('Giữ để tưới', 'Tưới').replace('Giữ ', '') : hud.prompt)}
          </span>
        )}
        {hud.message && <span>{display(hud.message)}</span>}
      </div>
      </>}
      {playing && !lens && !relaxing && !stopped && !hidden && tour !== -1 && (!locked || tour >= 0) &&
        !line && !plot && !animal && hud.slot !== 2 && !hud.placing && !hud.decorating &&
        !hud.choosingDrink && !hud.sipping && !hud.manualLamp && !session.serving && !more &&
        <Tutorial touch={touch && !locked} controls={controls} step={tour} change={setTour} locked={locked}/>}
      {playing && inside && !stopped && !relaxing &&
        !session.creative && !session.serving && !hud.placing && !hud.decorating && !hud.choosingDrink && tour<0 &&
        <Cabin hidden={hidden || locked || more || !!lens} f={session.fixtures} sound={sound} aim={hud.aimId}/>}
      {playing && !lens && !stopped && relaxing && <Relax
        read={()=>session.visit('library')} camera={()=>openMemories('camera')} seatCat={hud.seatCat} stroking={hud.stroking} input={input} radio={sound.radio} sipping={hud.sipping}
        dialog={radioOpen || portrait} open={()=>setRadioOpen(true)}/>}
      {playing && !stopped && radioOpen && <Player radio={sound.radio} low={quality==='Thấp' || compact}
        close={()=>setRadioOpen(false)}/>}
      {playing && !lens && !relaxing && <>
      <nav data-more={more && !hidden} onPointerUp={e => {
        // Non-primary fingers do not receive a compatibility click.
        if (e.pointerType !== 'touch' || e.isPrimary) return
        const button = (e.target as Element).closest('button')
        if (button?.contains(document.elementFromPoint(e.clientX,e.clientY))) button.click()
      }}>
        <button className="utilities" aria-expanded={more} aria-label={t("Tiện ích")} onClick={()=>setMore(!more)}><Picture name="moreGold"/></button>
        <button
          data-hud={hidden?'show':'hide'} aria-label={display(hidden ? 'Hiện giao diện' : 'Ẩn giao diện')}
          title={display(t('Giao diện')+' (' + keyName(keys.hud) + ')')}
          onClick={() => setHidden((value) => !value)}
        >
          {compact ? <Picture name={hidden ? 'closedGold' : 'eyeGold'}/> : <Icon name="eye" />}
        </button>
        <button
          disabled={session.creative}
          data-return="storage" aria-label={t("Mở túi đồ")}
          title={display(t('Túi & kho nhà')+' (' + keyName(keys.inventory) + ')')}
          onClick={() => {
            setPanel('storage')
            setPaused(true)
          }}
        >
          <Picture name="bag"/>
        </button>
        <button
          data-return="journal" aria-label={t("Nhật ký ven hồ")}
          aria-description={display(session.newEntry ? 'Nhật ký nông trại có trang mới' : 'Nhật ký vườn, đàn, cá và bếp')}
          className={session.newEntry ? 'new-entry' : ''}
          title={display(t('Nhật ký ven hồ')+' (' + keyName(keys.journal) + ')')}
          onClick={() => {
            setPanel('journal')
            setPaused(true)
          }}
        >
          <Picture name="book"/>
        </button>
        <button data-testid="open-album" aria-label={t('Album')} title={t('Album')}
          disabled={!canPhotograph} onClick={()=>openMemories('album')}>
          <Picture name="album"/>
        </button>
        <button
          data-reset="" title={t("Về hiên nhà")}
          aria-label={t("Đặt lại góc nhìn")} aria-description={t("Đưa nhân vật về hiên nhà")}
          disabled={line?.locked}
          onClick={() => setReset((n) => n + 1)}
        >
          {compact ? <Picture name={'resetGold'}/> : <Icon name="reset" />}
        </button>
        <button ref={pauseButton} data-pause="" aria-label={t("Tạm dừng")} title={t("Tạm dừng (Esc)")} onClick={() => setPaused(true)}>
          {compact ? <Picture name={'pauseGold'}/> : <Icon name="pause" />}
        </button>
        {document.fullscreenEnabled && (
          <button data-expand="" aria-label={display(fullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình')} onClick={toggleScreen}>
            {compact ? <Picture name={fullscreen ? 'shrinkGold' : 'expandGold'}/> : <Icon name={fullscreen ? 'shrink' : 'expand'} />}
          </button>
        )}
        {mode.mobile && !document.fullscreenEnabled &&
          <button data-expand="" data-return="gameMode" aria-label={t('Chế độ chơi game')} onClick={()=>openMenu('gameMode')}>
            <Gamepad/>
          </button>}
      </nav>
      {!inside && hud.slot === 2 && <Supplies touch={touch && !locked} input={input} supply={hud.supply} farm={session.inspection} />}
      {screenError && <p role="status">{t("Trình duyệt chặn toàn màn hình.")}</p>}
      <footer aria-label={t("Dụng cụ")} inert={!!line && line.phase !== 'Idle'}>
        {!inside && tools.map((name, index) => (
          <button
            key={name} data-tool=""
            title={display(name)}
            aria-label={display(name)}
            disabled={line?.locked}
            aria-pressed={index === hud.slot}
            {...activate(() => input.send(index))}
          >
            <small>{keyName(keys[`slot${index + 1}` as keyof typeof keys])}</small>
            <Picture name={toolIcons[index]!} />
          </button>
        ))}
        <button data-testid="camera-tool" title={t('Máy ảnh')} aria-label={t('Máy ảnh')}
          disabled={!canPhotograph} aria-pressed={false} {...activate(()=>openMemories('camera'))}>
          <small>{keyName(keys.slot7)}</small>
          <img className="picture" alt="" src={instantIcon}/>
        </button>
      </footer>
      {session.serving && !stopped && (
        <MealHud serving={session.serving} source={meal} locked={locked} input={input}
          cancel={() => input.send('cancel')}
          enjoy={() => {
            const served = session.serving
            if (served?.phase !== 'served') return
            session.startMeal(farm, { kind: 'enjoy', id: served.order.id })
          }} />
      )}
      {!stopped && !locked && !session.serving && session.diningSeat && <Dining session={session}/>}
      {hud.choosingDrink && !locked && (
        <div className="drinks card" role="group" aria-label={t("Pha đồ uống")}>
          <Picture name="home"/><strong>{t("Pha đồ uống")}</strong>
          <div>{t("Chọn đồ uống tại bàn.")}</div><div className="options">
          <button {...activate(() => input.send('tea'))}><kbd className="keyboard">{keyName(keys.slot1)}</kbd>{t("Trà nóng")}</button>
          <button {...activate(() => input.send('coffee'))}><kbd className="keyboard">{keyName(keys.slot2)}</kbd>{t("Cà phê")}</button>
          <button {...activate(() => input.send('cancel'))}>{t("Thôi")}</button></div>
        </div>
      )}
      {hud.manualLamp && !locked && (
        <button className="stop-tool" {...activate(() => input.send('autoLight'))}>{t("Đèn tự động")}</button>
      )}
      {(hud.decorating || session.creative) && !stopped && !locked && (
        <div className="arrange card">
          {session.creative && hud.decorating && <b>{t("Creative · Bản nháp ·")} </b>}
          <Picture name="flowers"/><strong>{display(session.decor.held ? ornaments[session.decor.held.id] : 'Creative')}</strong>
          <div>{display(hud.decorating ? hud.prompt : 'Chọn ô trống trên kệ.')}</div><div className="options">
          {hud.decorating && <>
            <button {...activate(()=>input.send('rotate'))}>{t("Xoay 90°")}</button>
            {canStore &&
              <button {...activate(()=>input.send('putAway'))}>{t("Cất")}</button>}
            <button {...activate(()=>input.send('cancel'))}>{t("Dừng thao tác")}</button>
          </>}
          {session.creative && <button onClick={()=>session.discardLayout()}>{t("Thoát Creative")}</button>}</div>
        </div>
      )}
      {hud.placing && !locked && (
        <button className="stop-tool" {...activate(() => input.send('rotate'))}>{t("Xoay 90°")}</button>
      )}
      {toggled && hud.usingTool && (
        <button className="stop-tool" {...activate(() => input.send('stopTool'))}>{t("Dừng thao tác")}</button>
      )}
      <div className="actions">
        <button className="run" aria-label={t("Chạy")} aria-pressed={running}
          onPointerDown={e => {
            if (e.button !== 0) return
            const { currentTarget, pointerId } = e
            currentTarget.setPointerCapture(pointerId)
            input.run(pointerId, true, false, () => currentTarget.hasPointerCapture(pointerId))
          }}
          onPointerUp={e => input.run(e.pointerId, false)}
          onPointerCancel={e => input.run(e.pointerId, false, true)}
          onLostPointerCapture={e => input.run(e.pointerId, false, true)}
          onClick={e => {
            if (!e.detail) {
              input.run(-1, !running || controls.toggleRun)
              if (controls.toggleRun) input.run(-1, false)
            }
          }}>
          <Picture name="sprint"/>
        </button>
        <button
          hidden={inside && !hud.placing}
          aria-label={display(line?.locked ? 'Hủy câu' : 'Bỏ dụng cụ')}
          {...activate(() => input.send('cancel'))}
        >
          <Picture name="cancelGold"/>
        </button>
        <button aria-label={t("Nhảy")} {...activate(() => input.jump())}>
          <Picture name="leap"/>
        </button>
        <button
          className="action"
          aria-label={
            display(line ? (line.phase === 'Bite' || line.phase === 'Reeling' ? 'Kéo cá' : 'Quăng cần') : 'Tương tác')
          }
          onPointerDown={(e) => {
            if (e.button !== 0) return
            const { currentTarget, pointerId } = e
            currentTarget.setPointerCapture(pointerId)
            input.hold(pointerId, true, () => currentTarget.hasPointerCapture(pointerId))
          }}
          onLostPointerCapture={(e) => input.abortHold(e.pointerId)}
          onPointerUp={(e) => input.hold(e.pointerId, false)}
          onPointerCancel={(e) => input.abortHold(e.pointerId)}
          onClick={(e) => {
            if (e.detail === 0) input.send('act')
          }}
        >
          <Picture name={line
            ? line.phase === 'Bite' || line.phase === 'Reeling' ? 'reelIn' : 'rod'
            : hud.plotId ? toolIcons[hud.slot]! : 'hand'} />
        </button>
      </div>
      </>}
      <dialog
        ref={dialog}
        className={panel==='library' || panel==='wall' ? 'cozy sheet keepsakes' : panel === 'aquarium' ? 'cozy aquarium' : panel === 'cat' ? 'cozy cat-panel' : panel === 'language' ? 'cozy languages' : panel === 'settings' || panel === 'layout' ? 'cozy sheet settings' :
          panel === 'keys' ? 'cozy sheet keys' :
          panel === 'return' || panel === 'new' || panel === 'about' || (opening && session.status === 'ready') ? 'cozy question' :
          journal ? 'cozy sheet ledger journal-open' : panel === 'decor' ? 'cozy sheet shelf' : panel === 'kitchen' ? (ingredient ? 'cozy market' : 'cozy sheet cook') :
          panel === 'weather' ? 'cozy sheet sky' : panel === 'gameMode' ? 'cozy game-mode' : panel==='cloud' ? 'cozy game-mode cloud-sheet' :
          panel === 'save' || panel === 'transfer' ? 'cozy records' : session.creative ? 'cozy question' :
          panel ? 'cozy market' : removing ? 'cozy confirm' : 'cozy pause'}
        aria-labelledby="pause-heading"
        onCancel={event => {
          event.preventDefault()
          if (!play.starting && !session.exchanging && !event.currentTarget.querySelector('[aria-busy=true]') &&
            !dismissLayer(event.currentTarget)) back()
        }}
      >
        {!paused ? null : opening && session.status === 'ready' ? <>
          <b className="pause-symbol"><Icon name="pause"/></b>
          <h2 id="pause-heading">{t("Tạm dừng")}</h2>
          <p>{t("Tiếp tục từ cảnh đang xem.")}</p>
          <button className="primary resume" onClick={resume}>{t("Tiếp tục")}</button>
        </> : panel === 'cat' ? <Companion session={session} eye={wake.pose.current} close={resume}/> : panel === 'language' ? <Language back={back}/> : panel === 'new' ? (
          <div aria-busy={starting}>
            <Warning/><h2 id="pause-heading">{t("Tạo nông trại mới?")}</h2>
            <p>{display(startError?'Không thể thay bản lưu. Hãy kiểm tra dung lượng và các thẻ đang mở.':'Nông trại hiện tại sẽ bị thay thế. Cài đặt trên máy vẫn được giữ nguyên.')}</p>
            <p>{t("Bản trên máy ·")} {display(new Date(session.savedAt).toLocaleString(locale))} · {number(farm.money)} {t("xu ·")} {number(Math.floor(farm.farmClock/60))} {t("phút canh tác · Bản trước khi thay thế sẽ được lưu.")}</p>
            <div className="pair"><button disabled={starting} onClick={back}>{t("Hủy")}</button>
              <button className="danger" disabled={starting} onClick={()=>start(true)}>{t("Xác nhận thay thế")}</button></div>
          </div>
        ) : panel === 'about' ? (
          <><Picture name="book"/><h2 id="pause-heading">Slow Life</h2>
            <p>{t("Lakeside Farm Retreat · Tiến trình lưu trên thiết bị này.")}</p>
            <p className="credits"><a href="https://threejs.org/" target="_blank" rel="noreferrer">{"Three.js"}</a> {t("· Thời tiết")} <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a> · <a href="/mali.txt" target="_blank">Mali</a> · <a href="/Lobster-Two.txt" target="_blank">Lobster Two</a> · <a href="/credits.txt" target="_blank" rel="noreferrer">{t("Ghi công")}</a></p>
            <button className="primary" onClick={back}><NavIcon name="back"/>{t("Quay lại")}</button></>
        ) : panel==='library' || panel==='wall' ? (
          <Suspense fallback={<div className="shelf-loading">
            <Picture name="book"/><strong role="status">{t('Đang tải')}…</strong>
            <button onClick={resume}>{t('Đóng')}</button>
          </div>}>
            {panel==='library' ? <Bookshelf album={openAlbum} journal={()=>visit('journal')} close={resume}/> :
              <MemoryWall session={session} album={openAlbum} close={resume}/>}
          </Suspense>
        ) : panel === 'aquarium' ? (
          <Aquarium sound={sound} session={session} close={resume}/>
        ) : panel === 'decor' ? (
          <Cabinet session={session} close={()=>{
            input.interrupted = false
            resume()
          }}/>
        ) : panel === 'kitchen' ? (
          <Kitchen session={session} ingredient={ingredient} inspect={setIngredient} close={resume} start={order => {
            if (!session.startMeal(farm, order)) return
            // Unbinding for the paused picker interrupted the previous gesture.
            input.interrupted = false
            resume()
          }} />
        ) : panel === 'weather' ? (
          <WeatherPanel service={weather} back={back} play={home ? back : resume} />
        ) : panel === 'settings' ? (
          <Settings cloud={openCloud} gameMode={mode.mobile ? ()=>visit('gameMode') : undefined} language={()=>visit('language')} session={session} configure={configure} settings={settings} group={group} select={setGroup}
            layout={()=>visit('layout')} keys={()=>visit('keys')} back={back} weather={()=>visit('weather')} limited={reduce.global}
            source={weather.mode === 'creative' ? 'Creative' : weather.mode === 'local' ? 'Địa phương' : 'Đà Lạt'}
            audioBlocked={sound.blocked} error={saveFailed} screenError={screenError} fullscreen={fullscreen} screen={toggleScreen} quality={quality || 'Khi vào game'} inMenu={home}/>
        ) : panel === 'layout' ? (
          <TouchLayout settings={settings} configure={configure} error={saveFailed} back={back}/>
        ) : panel === 'keys' ? (
          <ControlSettings controls={controls} error={saveFailed} back={back} change={(controls, sensitivity = settings.sensitivity) =>
            configure({ controls, sensitivity })}/>
        ) : panel === 'return' ? (
          <ReturnHome session={session} back={back} />
        ) : panel === 'cloud' ? (
          <CloudPanel play={play} back={back}/>
        ) : panel === 'gameMode' ? (
          <GameMode cloud={openCloud} linked={cloud.linked} mode={mode} home={home} saved={session.hasSave} fullscreen={fullscreen} toggle={toggleScreen}
            screenError={screenError} back={back} transfer={session.canReplace ? ()=>visit('transfer') : undefined}/>
        ) : panel === 'save' || panel === 'transfer' ? (
          <Saves cloud={cloud} session={session} back={back} transfer={panel==='transfer'} />
        ) : panel === 'journal' ? (
          <Journal farm={session.journalFarm} back={back} resume={resume}/>
        ) : panel ? (
          <Inventory mode={panel} close={back} session={session} {...(!inside && {equip})}/>
        ) : session.creative ? (
          <>
            <h2 id="pause-heading">{t("Creative · Bản nháp")}</h2>
            <button onClick={resume}>{t("Tiếp tục")}</button>
            <button onClick={()=>{session.discardLayout(); resume()}}>{t("Thoát và bỏ bản nháp")}</button>
          </>
        ) : removing ? (
          <>
            <Warning />
            <h2 id="pause-heading">{t("Nhổ")} {display(crops[removing].name.toLowerCase())}?</h2>
            <p>{display(remove.startsWith('glass-') ? 'Nhà kính' : 'Vườn')} {t("· Ô")} {display(remove.split('-')[1])} {t("→ Đất đã xới")}</p>
            <p>{t("Cây sẽ mất. Bạn sẽ không nhận lại hạt hoặc nông sản.")}</p>
            <div className="pair">
              <ActionButton label="Giữ cây" icon="backGold" className={compact ? 'primary' : undefined} onClick={() => resume()}/>
              <ActionButton label="Xác nhận nhổ" icon="sprout" badge="cancelGold" className="danger"
                onClick={() => {
                  if (!session.writable || session.inventoryPending || farm !== session.farm) return
                  session.perform(remove, 'remove', removing)
                  resume()
                }}
              />
            </div>
          </>
        ) : (
          <>
            <PauseTitle />
            <button className="tour-start" title={t("Hướng dẫn (F1)")} onClick={()=>{setHidden(false);setTour(0);resume()}}>{t("Hướng dẫn")}</button>
            <div className="pause-grid">
              {([['storage','bag','Túi đồ'],['journal','book','Nhật ký'],['settings','gear','Cài đặt'],
                ['save','chest','Lưu & khôi phục'],['weather','sun','Thời tiết & giờ'],['return','home','Về menu chính']] as const)
                .map(([id, icon, title])=><button key={id} data-return={id} onClick={()=>visit(id)}>
                  <Picture name={icon}/>{display(title)}</button>)}
            </div>
            <div className={farm.cat.bond && session.writable ? 'cat-resume' : 'resume-only'}>
              {farm.cat.bond > 0 && session.writable && <button onClick={()=>{session.callCat(wake.pose.current);resume()}}>
                <Paw/>{t('Gọi mèo')}
              </button>}
              <button className="primary resume" onClick={resume}>
              {compact ? <Picture name="playGold"/> : <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 3v18l15-9Z"/></svg>}
              {t("Tiếp tục")}
              </button>
            </div>
          </>
        )}
      </dialog>
      {overlay}
    </main>
  )
}

function ReturnHome({session,back}:{session:PlayRequest['session'];back:()=>void}) {
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState(false)
  async function leave() {
    if (busy || session.exchanging || session.farm.pendingCatch) return
    setBusy(true)
    if (await session.manualSave()) location.reload()
    else { setBusy(false); setError(true) }
  }
  return <div aria-busy={busy}>
    <Picture name="home"/><h2 id="pause-heading">{t("Về menu chính?")}</h2>
    <p>{display(error?'Không thể lưu. Hãy ở lại để kiểm tra bản lưu.':'Lưu xong nông trại trước khi về menu.')}</p>
    <div className="pair"><button disabled={busy} onClick={back}>{t("Ở lại")}</button>
      <button className="primary" disabled={busy || error} onClick={leave}>{display(busy?'Đang lưu…':'Lưu và về menu')}</button></div>
  </div>
}
