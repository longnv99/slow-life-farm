import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Input } from '../input/input'
import { bindInput } from '../input/browser'
import { loadSettings, saveSettings } from '../persistence/settings'

const Lake = lazy(() => import('../render/Lake'))

const icons = {
  pause: 'M9 5v14M15 5v14',
  expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  shrink: 'M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5',
  reset: 'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  mouse: 'M5.5 9a6.5 6.5 0 0 1 13 0v6a6.5 6.5 0 0 1-13 0ZM12 6v4',
}

function Icon({ name }: { name: keyof typeof icons }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d={icons[name]} strokeWidth={name === 'pause' ? 3.3 : 1.8} />
  </svg>
}

function Title() {
  return <header>
    <svg aria-hidden="true" viewBox="0 0 64 60" strokeWidth="2">
      <path d="M4 40h56M11 46h20m6 0h14M22 52h18M5 35l15-15 10 10 8-6 15 11M13 27l7 1 3-5"/>
      <path d="M27 21a10 10 0 0 1 20 2M37 7V3m10 7 3-4m3 12 5-1M26 11l-3-4"/>
    </svg>
    <h1>Slow Life<span>Lakeside Farm Retreat</span></h1>
  </header>
}

export function App({ supported }: { supported: boolean }) {
  const [input] = useState(() => new Input())
  const [settings, setSettings] = useState(loadSettings)
  const [paused, setPaused] = useState(false)
  const [lost, setLost] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [reset, setReset] = useState(0)
  const [screenError, setScreenError] = useState(false)
  const area = useRef<HTMLDivElement>(null)
  const knob = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!supported || lost) return
    const pause = () => setPaused(true)
    const toggle = (event: KeyboardEvent) => {
      if (event.code === 'Escape' && !event.repeat && !document.fullscreenElement) {
        event.preventDefault()
        setPaused(value => !value)
      }
    }
    const updateScreen = () => setFullscreen(!!document.fullscreenElement)
    const visibility = () => { if (document.hidden) pause() }
    window.addEventListener('keydown', toggle)
    window.addEventListener('blur', pause)
    document.addEventListener('visibilitychange', visibility)
    document.addEventListener('fullscreenchange', updateScreen)
    return () => {
      window.removeEventListener('keydown', toggle)
      window.removeEventListener('blur', pause)
      document.removeEventListener('visibilitychange', visibility)
      document.removeEventListener('fullscreenchange', updateScreen)
    }
  }, [supported, lost])

  useEffect(() => {
    if (!area.current || !knob.current || lost) return
    if (paused) dialog.current?.showModal()
    else {
      dialog.current?.close()
      return bindInput(area.current, knob.current, input)
    }
  }, [paused, input, lost, reset])

  async function toggleScreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      setScreenError(true)
    }
  }

  if (!supported || lost) return <main className="fallback">
    <section role="alert">
      <h2>{lost ? 'Mất kết nối đồ họa' : 'Cần WebGL 2'}</h2>
      <p>{lost ? 'Cảnh 3D đã dừng. Tải lại để kết nối lại với GPU.' :
        'Hãy bật tăng tốc phần cứng hoặc dùng trình duyệt hỗ trợ WebGL 2.'}</p>
      <button onClick={() => location.reload()}>Tải lại</button>
    </section>
  </main>

  return <main>
    <div className="scene" ref={area}>
      <Suspense fallback={<span role="status">Đang mở khung cảnh…</span>}>
        <Lake input={input} paused={paused} reset={reset} sensitivity={settings.sensitivity}
          onLost={() => setLost(true)} />
      </Suspense>
      <div className="stick" aria-label="Cần di chuyển"><div ref={knob} /></div>
    </div>
    <Title />
    <nav>
      <button aria-label="Tạm dừng" title="Tạm dừng (Esc)" onClick={() => setPaused(true)}>
        <Icon name="pause" />
      </button>
      {document.fullscreenEnabled && !screenError &&
        <button aria-label={fullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
          onClick={toggleScreen}><Icon name={fullscreen ? 'shrink' : 'expand'} /></button>}
    </nav>
    {screenError && <p role="status">Trình duyệt chặn toàn màn hình.</p>}
    <footer>
      <div className="hints">
        <span className="keys">{['W','A','S','D'].map(k => <kbd key={k}>{k}</kbd>)}</span>
        <span className="keyboard">Di chuyển</span>
        <i className="keyboard" />
        <Icon name="mouse" /><span className="keyboard">Kéo để nhìn</span>
        <span className="touch">Vuốt để nhìn</span>
      </div>
      <button title="Đặt lại góc nhìn" aria-label="Đặt lại góc nhìn"
        onClick={() => setReset(n => n + 1)}><Icon name="reset" /></button>
    </footer>
    <dialog ref={dialog} aria-labelledby="pause-heading" onCancel={() => setPaused(false)}>
      <h2 id="pause-heading">Tạm dừng</h2>
      <label>Độ nhạy camera <output>{settings.sensitivity.toFixed(1)}×</output>
        <input type="range" min="0.5" max="2" step="0.1" value={settings.sensitivity}
          onChange={event => {
            const sensitivity = event.target.valueAsNumber
            setSettings({ sensitivity, available: saveSettings(sensitivity) })
          }} />
      </label>
      {!settings.available && <p role="status">Cài đặt chỉ áp dụng cho phiên này.</p>}
      <button onClick={() => setPaused(false)}>Tiếp tục</button>
    </dialog>
  </main>
}
