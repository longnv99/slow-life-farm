import { lazy, Suspense, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import { FarmAudio } from '../audio/farm'
import { WeatherService } from '../core/weather'
import { WeatherHud, WeatherPanel } from './Weather'
import type { PlayRequest } from './play'
import { cycle, pending, slow } from '../animals/herd'
import { care, species } from '../animals/config'
import { speeds, crops } from '../farm/config'
import { Inventory } from './Inventory'
import { Kitchen, MealHud } from './Kitchen'
import { PauseTitle, Picture, SaveAlert, Slider, Warning } from './cozy/Cozy'
import { Saves } from './Saves'
import type { Interaction } from '../world/interaction'
import { activate, Bag, Inspector, Supplies } from './Garden'
import { Cabinet, Journal } from './Homestead'
import { LineHud, Result } from './Fishing'
import { tools } from '../world/layout'
import { Input } from '../input/input'
import { keyName } from '../input/controls'
import { ControlSettings } from './Controls'
import { cameraMotion } from '../config'
import { bindInput } from '../input/browser'
import { loadSettings, saveSettings } from '../persistence/settings'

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

const toolIcons = ['hand', 'hoe', 'seeds', 'water', 'basket', 'rod'] as const

function Title({ weather }: { weather: WeatherService }) {
  return (
    <header>
      <svg aria-hidden="true" viewBox="0 0 64 60" strokeWidth="2">
        <path d="M4 40h56M11 46h20m6 0h14M22 52h18M5 35l15-15 10 10 8-6 15 11M13 27l7 1 3-5" />
        <path d="M27 21a10 10 0 0 1 20 2M37 7V3m10 7 3-4m3 12 5-1M26 11l-3-4" />
      </svg>
      <h1>
        Slow Life<span>Lakeside Farm Retreat</span>
      </h1>
      <WeatherHud service={weather} />
    </header>
  )
}

export function App({ supported, play }: { supported: boolean; play: PlayRequest }) {
  const [input] = useState(() => new Input())
  const [settings, setSettings] = useState(loadSettings)
  const [running, setRunning] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)
  const { controls } = settings
  const keys = controls.bindings
  const toggled = controls.toggleUse
  const [paused, setPaused] = useState(false)
  const [journal, setJournal] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [hud, setHud] = useState<ReturnType<Interaction['hud']>>({
    slot: 0,
    fishing: null,
    area: 'Hiên nhà',
    message: '',
    prompt: '',
    plotId: '',
    animal: -1,
    placing: false,
    decorating: false,
    choosingDrink: false,
    sipping: false,
    manualLamp: false,
    gathering: 0,
    mealProgress: 0,
    usingTool: false,
    activity: '',
    supply: 'lettuce',
  })
  const [, refresh] = useReducer((n) => n + 1, 0)
  const [weather] = useState(() => new WeatherService(refresh, new URLSearchParams(location.search).get('env')))
  const [panel, setPanel] = useState<'shop' | 'storage' | 'kitchen' | 'decor' | 'save' | 'weather' | null>(null)
  const { session, wake } = play
  useLayoutEffect(() => {
    play.refresh = refresh
    play.panel = next => {
      setPanel(next)
      setPaused(true)
    }
    return () => {
      play.refresh = play.panel = () => {}
      wake.freeze()
    }
  }, [play, wake])
  function resume() {
    sound.unlock()
    if (journal) session.newEntry = false
    setPanel(null)
    setJournal(false)
    setRemove('')
    setPaused(false)
  }
  const [sound] = useState(() => new FarmAudio())
  useLayoutEffect(() => sound.configure(settings.audio), [sound, settings.audio])
  const [remove, setRemove] = useState('')
  const farm = session.farm
  const line = hud.fishing
  const [ready, setReady] = useState(false)
  const [lost, setLost] = useState(false)
  const opening = !wake.done
  const playing = ready && !opening && !lost && session.status === 'ready' && !wake.suspended
  // Preserve the committed inspector and failed pickup feedback (PB-02).
  // A boot failure has no previous game HUD to show.
  const inspecting = playing || (wake.done && session.status === 'error')
  const canPresent = useRef(false)
  const veil = useRef<HTMLDivElement>(null)
  const stopped =
    !ready || lost || wake.suspended || session.status !== 'ready' ||
    paused ||
    !!farm.pendingCatch ||
    session.savingCatch
  useLayoutEffect(() => {
    canPresent.current = opening && !stopped
    return () => { canPresent.current = false }
  }, [opening, stopped])
  useEffect(() => {
    if (supported && !lost) return weather.start()
  }, [weather, supported, lost])
  useEffect(() => {
    weather.setActive(supported && !lost && !stopped)
  }, [weather, supported, lost, stopped])
  function configure(change: Partial<typeof settings>) {
    if (session.status !== 'ready' && !change.audio) return
    const next = { ...settings, ...change }
    next.available = session.status === 'ready' && saveSettings(next.sensitivity, next.assist, next.steady, settings.revision, next)
    setSaveFailed(!next.available)
    if (!next.available) {
      // Silence must remain available even when local storage is blocked.
      if (change.audio) setSettings({ ...settings, audio: change.audio })
      return
    }
    next.revision++
    setSettings(next)
  }
  useEffect(() => {
    session.fishing.assist = settings.assist
  }, [session, settings.assist])
  const plot = session.inspection.plots[hud.plotId]
  const animal = session.inspection.herd.animals[hud.animal]
  const removing = farm.plots[remove]?.cropId
  const [fullscreen, setFullscreen] = useState(false)
  const [reset, setReset] = useState(wake.reset)
  const [screenError, setScreenError] = useState(false)
  const area = useRef<HTMLDivElement>(null)
  const knob = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)

  const settingsStart = useRef<HTMLHeadingElement>(null)
  const backToSave = useRef(false)
  useEffect(() => {
    const container = area.current
    const contextLost = (event: Event) => {
      event.preventDefault()
      wake.freeze()
      wake.spaceHeld = false
      input.clear()
      sound.pause()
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
  }, [wake,input,sound])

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
    if (paused || lost || wake.suspended) {
      sound.pause()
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
  }, [sound, session, paused, lost, wake.suspended])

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
      wake.freeze()
      wake.spaceHeld = false
      session.fishing.interrupt()
      input.clear()
      if (!session.farm.pendingCatch) setPaused(true)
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
      if (!ready || event.altKey || event.metaKey || event.ctrlKey || event.repeat) return
      if (!playing && session.status !== 'locked' && session.status !== 'error') {
        if (opening && !stopped && event.code === 'Space') {
          event.preventDefault()
          wake.skip = true
          wake.spaceHeld = true
          sound.stopBlanket()
        } else if (opening && !stopped && event.code === 'Escape') pause()
        return
      }
      if (dialog.current?.querySelector('[aria-busy=true]') || (event.code === 'Escape' && !paused &&
        (session.status === 'locked' || session.status === 'error'))) return
      if ((session.status !== 'locked' && session.farm.pendingCatch) || session.exchanging) return
      const action = input.action(event.code)
      if (dialog.current?.open && event.code !== 'Escape' &&
        (action !== 'inventory' || event.target instanceof HTMLInputElement ||
          (event.target instanceof Element && event.target.closest('.controls')))) return
      if (session.creative && action === 'inventory') return
      if (action === 'journal') {
        event.preventDefault()
        setJournal(true)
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
        setPanel(action === 'inventory' && !dialog.current?.open ? 'storage' : null)
        setRemove('')
        if (dialog.current?.classList.contains('journal-open')) session.newEntry = false
        setJournal(false)
        if (dialog.current?.open) sound.unlock()
        setPaused((value) => !value)
      }
    }
    const updateScreen = () => setFullscreen(!!document.fullscreenElement)
    const visibility = () => {
      if (document.hidden) {
        pause()
        void session.flush()
      }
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
  }, [supported, lost, session, input, sound, ready, playing, opening, stopped, wake, paused])

  useLayoutEffect(() => {
    if (!ready || !area.current || lost) return
    if (paused && (!farm.pendingCatch || session.status === 'locked')) dialog.current?.showModal()
    else {
      dialog.current?.close()
      if (playing && !stopped && knob.current) return bindInput(area.current, knob.current, input)
    }
  }, [ready, paused, input, lost, reset, stopped, playing, farm.pendingCatch, session.status])

  useLayoutEffect(() => {
    const node = dialog.current
    if (!node?.open || !paused || panel === 'weather' || panel === 'kitchen' || panel === 'decor') return
    node.scrollTop = 0
    const target = backToSave.current ? '.save-entry' : 'button:enabled'
    backToSave.current = false
    node.querySelector<HTMLButtonElement>(target)?.focus()
  }, [panel, paused, journal])

  async function toggleScreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      setScreenError(true)
    }
  }

  const speedControls = (
    <div className="speeds">
      {speeds.map((n) => (
        <button key={n} aria-pressed={farm.speed === n} onClick={() => session.changeSpeed(n)}>
          {n}×
        </button>
      ))}
      <button
        aria-pressed={!settings.audio.muted}
        onClick={() => configure({ audio: { ...settings.audio, muted: !settings.audio.muted } })}
      >
        Âm {settings.audio.muted ? 'tắt' : 'bật'}
      </button>
    </div>
  )

  const fallback = (
      <div className="fallback">
        <section role="alert">
          <h2>{lost ? 'Mất kết nối đồ họa' : 'Cần WebGL 2'}</h2>
          <p>
            {lost
              ? 'Cảnh 3D đã dừng. Nếu kết nối không tự phục hồi, hãy tải lại.'
              : 'Hãy bật tăng tốc phần cứng hoặc dùng trình duyệt hỗ trợ WebGL 2.'}
          </p>
          <button onClick={() => location.reload()}>Tải lại</button>
        </section>
      </div>
    )
  if (!supported) return <main>{fallback}</main>

  const scene = (
    <div className="scene" ref={area}>
      <Suspense fallback={null}>
        <Lake
          environment={weather}
          wake={wake}
          veil={veil}
          enabled={settings.wake}
          preparing={!ready && !paused && !lost}
          canPresent={canPresent}
          complete={refresh}
          lost={lost}
          onReady={setReady}
          input={input}
          session={session}
          sound={sound}
          onHud={(next) =>
            setHud((last) =>
              last.area === next.area &&
              !last.fishing &&
              !next.fishing &&
              last.slot === next.slot &&
              last.plotId === next.plotId &&
              last.animal === next.animal &&
              last.gathering === next.gathering &&
              last.mealProgress === next.mealProgress &&
              last.placing === next.placing &&
              last.decorating === next.decorating &&
              last.choosingDrink === next.choosingDrink &&
              last.sipping === next.sipping &&
              last.manualLamp === next.manualLamp &&
              last.usingTool === next.usingTool &&
              last.activity === next.activity &&
              last.supply === next.supply &&
              last.message === next.message &&
              last.prompt === next.prompt
                ? last
                : next,
            )
          }
          paused={stopped}
          steady={settings.steady}
          fov={settings.fov}
          dynamicFov={settings.dynamicFov}
          reset={reset}
        />
      </Suspense>
      {playing && (
        <div className="stick" aria-label="Cần di chuyển">
          <div ref={knob} />
        </div>
      )}
      {(opening || !ready) && <div ref={veil} className="wake-veil" />}
      {!ready && !lost && <span role="status">Đang mở khung cảnh…</span>}
    </div>
  )
  if (!ready) return <main>{scene}{lost && fallback}</main>

  return (
    <main className={[hidden && 'hidden', line?.locked && 'angling', controls.leftHanded && 'swapped'].filter(Boolean).join(' ')}>
      {scene}
      {opening && !stopped && settings.wake && (
        <button className="wake-skip" onClick={() => {
          wake.skip = true
          sound.stopBlanket()
        }}>Bỏ qua <kbd className="keyboard">Space</kbd></button>
      )}
      {inspecting && (animal ? (
        <aside className="inspector">
          <strong>
            {animal.name} · {hud.activity}
          </strong>
          <div>
            No {Math.round(animal.hunger)}% · Nước {Math.round(animal.thirst)}%
          </div>
          <div>
            Thoải mái {Math.round(animal.comfort)} · Gắn bó {animal.bond}
          </div>
          <progress
            aria-label={species[animal.species].hold ? species[animal.species].goods : 'Lứa trứng'}
            max={cycle(animal)}
            value={pending(animal) === care.maxCycles ? cycle(animal) : animal.progress}
          />
          <div>
            {species[animal.species].hold
              ? species[animal.species].goods +
                ' ×' +
                pending(animal) * species[animal.species].yield +
                ' · Giỏ (' + keyName(keys.slot5) + ')'
              : 'Trong ổ · ' + pending(animal) + (animal.species === 'duck' ? ' trứng vịt' : ' trứng')}{' '}
            {slow(animal) && ' · ¼ tốc độ'}
          </div>
          {hud.gathering > 0 && <progress aria-label="Đang thu" max={1} value={hud.gathering} />}
        </aside>
      ) : plot ? (
        <Inspector
          plot={plot}
          farm={session.inspection}
          hand={hud.slot === 0}
          remove={() => {
            setRemove(plot.id)
            setPaused(true)
          }}
        />
      ) : (
        <Title weather={weather} />
      ))}
      {session.status === 'locked' && !paused && (
        <SaveAlert>
          Thẻ khác đang quản lý nông trại. Đóng thẻ đó rồi tải lại để chơi.
          <button onClick={() => location.reload()}>Tải lại</button>
        </SaveAlert>
      )}
      {session.status === 'error' && !farm.pendingCatch && !paused && (
        <SaveAlert>
          Đã dừng làm vườn, nấu ăn và câu cá vì lỗi lưu hoặc xung đột. Kiểm tra thẻ khác trước khi tải lại.
          <button
            onClick={() => {
              setPanel('save')
              setPaused(true)
            }}
          >
            Lưu & khôi phục
          </button>
        </SaveAlert>
      )}
      {session.status !== 'locked' && farm.pendingCatch && <Result session={session} />}
      {inspecting && <>
      <div className="place">
        {hud.area}
        {farm.speed !== 1 && ' · ' + farm.speed + '×'}
        {running && ' · Chạy'}
      </div>
      {line ? (
        <LineHud line={line} assist={settings.assist} />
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
        {hud.prompt && (
          <span>
            <kbd className="keyboard">{keyName(keys.act)}</kbd>
            {toggled ? hud.prompt.replace('Giữ để tưới', 'Tưới').replace('Giữ ', '') : hud.prompt}
          </span>
        )}
        {hud.message && <span>{hud.message}</span>}
      </div>
      </>}
      {playing && <>
      <nav>
        <button
          aria-label={hidden ? 'Hiện giao diện' : 'Ẩn giao diện'}
          title={'Giao diện (' + keyName(keys.hud) + ')'}
          onClick={() => setHidden((value) => !value)}
        >
          <Icon name="eye" />
        </button>
        <button
          disabled={session.creative}
          aria-label="Mở túi đồ"
          title={'Túi & kho nhà (' + keyName(keys.inventory) + ')'}
          onClick={() => {
            setPanel('storage')
            setPaused(true)
          }}
        >
          <Icon name="bag" />
        </button>
        <button
          aria-label="Sổ câu cá"
          aria-description={session.newEntry ? 'Nhật ký nông trại có trang mới' : 'Nhật ký vườn, đàn, cá và bếp'}
          className={session.newEntry ? 'new-entry' : ''}
          title={'Nhật ký ven hồ (' + keyName(keys.journal) + ')'}
          onClick={() => {
            setJournal(true)
            setPaused(true)
          }}
        >
          <Icon name="book" />
        </button>
        <button
          title="Về hiên nhà"
          aria-label="Đặt lại góc nhìn"
          disabled={line?.locked}
          onClick={() => setReset((n) => n + 1)}
        >
          <Icon name="reset" />
        </button>
        <button aria-label="Tạm dừng" title="Tạm dừng (Esc)" onClick={() => setPaused(true)}>
          <Icon name="pause" />
        </button>
        {document.fullscreenEnabled && !screenError && (
          <button aria-label={fullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'} onClick={toggleScreen}>
            <Icon name={fullscreen ? 'shrink' : 'expand'} />
          </button>
        )}
      </nav>
      {hud.slot === 2 && <Supplies input={input} supply={hud.supply} farm={session.inspection} />}
      {screenError && <p role="status">Trình duyệt chặn toàn màn hình.</p>}
      <footer aria-label="Dụng cụ">
        {tools.map((name, index) => (
          <button
            key={name}
            title={name}
            aria-label={name}
            aria-pressed={index === hud.slot}
            {...activate(() => input.send(index))}
          >
            <small>{keyName(keys[`slot${index + 1}` as keyof typeof keys])}</small>
            <Icon name={toolIcons[index]!} />
          </button>
        ))}
      </footer>
      {session.serving && !stopped && (
        <MealHud serving={session.serving} progress={hud.mealProgress}
          cancel={() => input.send('cancel')}
          enjoy={() => {
            const served = session.serving
            if (served?.phase !== 'served') return
            session.startMeal(farm, { kind: 'enjoy', id: served.order.id })
          }} />
      )}
      {hud.choosingDrink && (
        <div className="drinks" role="group" aria-label="Pha đồ uống">
          <button {...activate(() => input.send('tea'))}><kbd className="keyboard">{keyName(keys.slot1)}</kbd>Trà nóng</button>
          <button {...activate(() => input.send('coffee'))}><kbd className="keyboard">{keyName(keys.slot2)}</kbd>Cà phê</button>
          <button {...activate(() => input.send('cancel'))}>Thôi</button>
        </div>
      )}
      {hud.manualLamp && (
        <button className="stop-tool" {...activate(() => input.send('autoLight'))}>Đèn tự động</button>
      )}
      {(hud.decorating || session.creative) && !stopped && (
        <div className="arrange">
          {hud.decorating && <>
            <button {...activate(()=>input.send('rotate'))}>Xoay 90°</button>
            {session.layout.some(p=>p.id===session.decor.held?.id) &&
              <button {...activate(()=>input.send('putAway'))}>Cất</button>}
            <button {...activate(()=>input.send('cancel'))}>Hủy</button>
          </>}
          {session.creative && <button onClick={()=>session.discardLayout()}>Thoát Creative</button>}
        </div>
      )}
      {hud.placing && (
        <button className="stop-tool" {...activate(() => input.send('rotate'))}>Xoay 90°</button>
      )}
      {toggled && hud.usingTool && (
        <button className="stop-tool" {...activate(() => input.send('stopTool'))}>Dừng thao tác</button>
      )}
      <div className="actions">
        <button className="run" aria-label="Chạy" aria-pressed={running}
          onPointerDown={e => {
            if (e.button !== 0) return
            e.currentTarget.setPointerCapture(e.pointerId)
            input.run(e.pointerId, true)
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
          {running ? 'Dừng' : 'Chạy'}
        </button>
        <button
          aria-label={line?.locked ? 'Hủy câu' : 'Bỏ dụng cụ'}
          {...activate(() => input.send('cancel'))}
        >
          <Icon name="cancel" />
        </button>
        <button aria-label="Nhảy" {...activate(() => input.jump())}>
          <Icon name="jump" />
        </button>
        <button
          className="action"
          aria-label={
            line ? (line.phase === 'Bite' || line.phase === 'Reeling' ? 'Kéo cá' : 'Quăng cần') : 'Tương tác'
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
          {line ? (
            line.phase === 'Bite' || line.phase === 'Reeling' ? (
              'Kéo'
            ) : line.phase === 'Waiting' || line.phase === 'Casting' ? (
              '…'
            ) : (
              'Ném'
            )
          ) : (
            <Icon name={hud.plotId ? toolIcons[hud.slot]! : 'hand'} />
          )}
        </button>
      </div>
      </>}
      <dialog
        ref={dialog}
        className={journal ? 'book notebook journal-open' : panel === 'decor' ? 'book notebook' : panel === 'kitchen' ? 'market' :
          panel === 'weather' || session.creative ? '' : panel === 'save' ? 'cozy' :
          panel ? 'cozy market' : removing ? 'cozy confirm' : 'cozy pause'}
        aria-labelledby="pause-heading"
        onCancel={event => {
          event.preventDefault()
          if (!session.exchanging && !dialog.current?.querySelector('[aria-busy=true]')) resume()
        }}
      >
        {!paused ? null : opening && session.status === 'ready' ? <>
          <h2 id="pause-heading">Tạm dừng</h2>
          <button onClick={resume}>Tiếp tục</button>
        </> : panel === 'decor' ? (
          <Cabinet session={session} close={()=>{
            input.interrupted = false
            resume()
          }}/>
        ) : panel === 'kitchen' ? (
          <Kitchen session={session} close={resume} start={order => {
            if (!session.startMeal(farm, order)) return
            // Unbinding for the paused picker interrupted the previous gesture.
            input.interrupted = false
            resume()
          }} />
        ) : panel === 'weather' ? (
          <WeatherPanel service={weather} back={() => {
            setPanel(null)
            requestAnimationFrame(() => dialog.current?.querySelector<HTMLButtonElement>('.weather-entry')?.focus())
          }} play={resume} />
        ) : panel === 'save' ? (
          <Saves session={session} back={() => { backToSave.current = true; setPanel(null) }} />
        ) : panel ? (
          <Inventory
            mode={panel}
            close={resume}
            session={session}
            equip={(supply) => {
              input.send({ supply })
              resume()
            }}
          >
            {panel === 'storage' ? speedControls : null}
          </Inventory>
        ) : journal ? (
          <>
            <Journal farm={session.journalFarm} />
            <button onClick={resume}>
              Tiếp tục
            </button>
          </>
        ) : session.creative ? (
          <>
            <h2 id="pause-heading">Creative · Bản nháp</h2>
            <button onClick={resume}>Tiếp tục</button>
            <button onClick={()=>{session.discardLayout(); resume()}}>Thoát và bỏ bản nháp</button>
          </>
        ) : removing ? (
          <>
            <Warning />
            <h2 id="pause-heading">Nhổ {crops[removing].name.toLowerCase()}?</h2>
            <p>Cây sẽ mất. Bạn sẽ không nhận lại hạt hoặc nông sản.</p>
            <button
              onClick={() => {
                resume()
              }}
            >
              Giữ cây
            </button>
            <button className="danger"
              onClick={() => {
                session.perform(remove, 'remove', removing)
                resume()
              }}
            >
              Xác nhận nhổ
            </button>
          </>
        ) : (
          <div className="pause-scroll">
            <PauseTitle />
            <button className="menu-row primary" onClick={resume}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 3v18l15-9Z" /></svg>
              Tiếp tục
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
            <button className="menu-row" onClick={() => setPanel('storage')}>
              <Picture name="bag" /> Túi &amp; kho nhà
            </button>
            <button className="menu-row" onClick={() => setJournal(true)}>
              <Picture name="book" /> Nhật ký
            </button>
            <button className="menu-row" onClick={() => settingsStart.current?.focus()}>
              <Picture name="gear" /> Cài đặt
            </button>
            <button className="menu-row save-entry" onClick={() => setPanel('save')}>
              <Picture name="chest" /> Lưu &amp; khôi phục
            </button>
            <button className="menu-row weather-entry" onClick={() => {
              setPanel('weather')
              requestAnimationFrame(() => dialog.current?.querySelector<HTMLButtonElement>('.weather button')?.focus())
            }}>
              <Picture name="sun" />
              <span>Thời tiết &amp; giờ <small>{weather.mode === 'creative' ? 'Creative' : weather.mode === 'local' ? 'Địa phương' : 'Đà Lạt'} ›</small></span>
            </button>
            <h3 ref={settingsStart} tabIndex={-1}>Cài đặt</h3>
            <p>
              Thời gian canh tác · {Math.floor(farm.farmClock / 60)} phút {farm.farmClock % 60} giây
            </p>
            {speedControls}
            <details className="mixer">
              <summary>Âm lượng{settings.audio.muted ? ' · Đang tắt tiếng' : ''}</summary>
              {([['master','Tổng'],['ambient','Môi trường'],['sfx','Hiệu ứng']] as const).map(([key, title]) =>
                <label key={key} className="camera-control">
                  {title} <span aria-hidden="true">{settings.audio[key]}%</span>
                  <Slider min="0" max="100" value={settings.audio[key]}
                    aria-valuetext={settings.audio[key]+'%'}
                    onChange={event => configure({ audio: { ...settings.audio, [key]: event.target.valueAsNumber } })} />
                </label>)}
            </details>
            <div className="speeds options">
              <button aria-pressed={settings.assist} onClick={() => configure({ assist: !settings.assist })}>
                Hỗ trợ câu {settings.assist ? 'bật' : 'tắt'}
              </button>
              <button aria-pressed={settings.wake} onClick={() => configure({ wake: !settings.wake })}>
                Thức giấc {settings.wake ? 'bật' : 'tắt'}
              </button>
              <button aria-pressed={settings.steady} onClick={() => configure({ steady: !settings.steady })}>
                Giảm rung {settings.steady ? 'bật' : 'tắt'}
              </button>
            </div>
            <p>Hỗ trợ cho 7 giây để giật cần và gấp đôi thời gian cứu dây. Giữ nguyên thành tích.</p>
            <p className="keyboard">
              {[keys.forward, keys.left, keys.back, keys.right].map(keyName).join(' ')} di chuyển · {keyName(keys.run)} chạy · {keyName(keys.jump)} nhảy
              <br />
              Kéo chuột để nhìn · {keyName(keys.act)} hoặc nhấp để xem
              <br />
              Chuột phải hoặc {keyName(keys.cancel)} để hủy · {keyName(keys.slot3)} đổi hạt hoặc phân
              <br />{keyName(keys.slot6)} chọn cần · Giữ chuột trái hoặc {keyName(keys.act)} để ném và kéo · {keyName(keys.journal)} mở nhật ký · {keyName(keys.inventory)} mở túi
            </p>
            <p className="touch">Dùng cần để đi, vuốt để nhìn. {controls.toggleRun ? 'Chạm' : 'Giữ'} nút Chạy để tăng tốc.</p>
            <label className="camera-control">
              Độ nhạy camera chuột <span aria-hidden="true">{settings.sensitivity.toFixed(1)}×</span>
              <Slider
                aria-valuetext={settings.sensitivity.toFixed(1) + '×'}
                min="0.5"
                max="2"
                step="0.1"
                value={settings.sensitivity}
                onChange={(event) => {
                  const sensitivity = event.target.valueAsNumber
                  configure({ sensitivity })
                }}
              />
            </label>
            <ControlSettings controls={controls} change={(controls, sensitivity = settings.sensitivity) =>
              configure({ controls, sensitivity })} />
            <label className="camera-control">
              Góc nhìn dọc <span aria-hidden="true">{settings.fov}°</span>
              <Slider
                aria-valuetext={settings.fov + '°'}
                min={cameraMotion.minFov}
                max={cameraMotion.maxFov}
                value={settings.fov}
                onChange={(event) => configure({ fov: event.target.valueAsNumber })}
              />
            </label>
            <div className="speeds options">
              <button
                disabled={settings.steady || settings.fov === cameraMotion.maxFov}
                aria-pressed={settings.dynamicFov}
                onClick={() => configure({ dynamicFov: !settings.dynamicFov })}
              >
                Mở rộng góc khi chạy · {settings.steady || settings.fov === cameraMotion.maxFov
                  ? 'tạm ngưng' : settings.dynamicFov ? 'bật' : 'tắt'}
              </button>
            </div>
            <p>Khi bật Giảm rung, camera giữ nguyên góc mở và không lắc theo bước chân, lúc đáp hay khi câu.</p>
            {saveFailed ? <p className="settings-error" role="alert">Không lưu được. Âm thanh chỉ áp dụng trong phiên này. Các cài đặt khác giữ nguyên.</p>
              : !settings.available && <p role="status">Cài đặt mặc định chỉ áp dụng cho phiên này.</p>}
            <Bag farm={session.inspection} />
            <p>Để trang trí hoặc thử Creative, nhìn vào kệ gỗ bên phải khi bước vào nhà.</p>
            <button onClick={() => dialog.current?.querySelector<HTMLButtonElement>('.primary')?.focus()}>
              Về đầu bảng
            </button>
          </div>
        )}
      </dialog>
    </main>
  )
}
