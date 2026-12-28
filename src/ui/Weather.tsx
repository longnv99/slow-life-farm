import { duration, t, display, number } from './i18n/messages'
import { locale } from './i18n/locale'
import { useCompact } from './viewport'
import type { WeatherService } from '../core/weather'
import { Picture,PanelTitle,Continue,Slider } from './cozy/Cozy'
import { policy } from '../core/meteo'
import type { EnvironmentSnapshot } from '../core/environment'
import './weather.css'

function time(minute: number) {
  return [Math.floor(minute / 60), minute % 60].map(n => String(n).padStart(2, '0')).join(':')
}

const labels = { 'da-lat': 'Đà Lạt', local: 'Địa phương', creative: 'Creative' }
const sources = { simulation: 'Mô phỏng', live: 'Live', cache: 'Cache', stale: 'Stale' }

function source(s: EnvironmentSnapshot) {
  if (s.source === 'simulation') return sources.simulation
  const age = Math.max(0, Math.floor((Date.now() - s.sampledAtMs) / 60000))
  return sources[s.source] + ' · ' + (age < 1440 ? duration(age,'minute') : duration(Math.floor(age / 1440),'day'))
}

function Credit() {
  return <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>
}

export function WeatherHud({ service }: { service: WeatherService }) {
  const s = service.read()
  return <div className="weather-hud">
    <Picture name="sun"/><b>{display(time(s.localMinute))}</b><span>{display(labels[s.mode])} · {display(source(s))}</span>
    {(s.source !== "simulation" || service.notice) && <span className="weather-source">{s.source !== "simulation" && <> · <Credit /></>}{service.notice && <> · {display(service.notice)}</>}</span>}
  </div>
}

export function WeatherPanel({ service, back, play }: {
  service: WeatherService, back: () => void, play: () => void
}) {
  const s = service.read()
  const compact = useCompact()
  const creative = service.mode === 'creative'
  const local = service.mode === 'local'
  const edit = service.creative
  const access = service.access
  const date = s.timezone && new Intl.DateTimeFormat(locale, {
    timeZone: s.timezone, day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(s.sampledAtMs)
  const modes = (
    <div className="modes">
      <button aria-pressed={service.mode === 'da-lat'} onClick={() => {
        if (service.mode !== 'da-lat') service.useHome()
      }}>Đà Lạt</button>
      <button aria-pressed={creative} onClick={() => service.edit()}>{t("Creative")}</button>
    </div>
  )
  const sun = <>{s.rise !== undefined && s.set !== undefined &&
        <div>{t("Bình minh")} {display(time(s.rise))} {t("· Hoàng hôn")} {display(time(s.set))}</div>}</>
  const stamp = <>{s.timezone && <div>{display(s.timezone)}</div>}
      {s.source !== 'simulation' && <div>{t("Mẫu lúc")} {display(date)} · <Credit /></div>}</>
  return <>
    <PanelTitle name="sun" title="Thời tiết & giờ" back={back}>{compact && modes}</PanelTitle>
    <section className="pages weather" data-creative={creative}>
    <div className="forecast" aria-live="polite">
      <Picture name="sun"/><div>{display(labels[s.mode])} · {display(source(s))}</div>
      <strong>{display(time(s.localMinute))} · {display(s.rain ? 'Mưa' : s.fog ? 'Sương' : s.hot ? 'Nóng' : 'Khô')}</strong>
      <div>{display(s.temperature !== undefined && s.temperature + ' °C · ')}{t("Gió")} {number(+s.windMps.toFixed(1))} {"m/s"}</div>
      {compact && (creative ? <div>{t("Giờ trời đứng yên")}</div> : sun)}
    </div>
    {!compact && modes}
    {creative && <div className="sky-options">
      <label>{t("Giờ trời")}{compact ? <span>{display(time(edit.minute))}</span> : " · " + time(edit.minute)}
        <Slider min={0} max={1439} value={edit.minute} aria-valuetext={time(edit.minute)}
          onChange={e => service.edit({ minute: e.target.valueAsNumber })} />
      </label>
      <label>{t("Gió")}{compact ? <span>{number(edit.windMps)} {"m/s"}</span> : " · " + edit.windMps + " m/s"}
        <Slider min={0} max={policy.maxWind} step={0.5} value={edit.windMps}
          onChange={e => service.edit({ windMps: e.target.valueAsNumber })} />
      </label>
      <label>{t("Mưa")}<button className="rocker" aria-label={display(edit.rain?'Mưa bật':'Mưa tắt')} aria-pressed={edit.rain} onClick={() => service.edit({ rain: !edit.rain })}/></label>
      <p>{display(!compact && "Giờ trời đứng yên. ")}{t("Cây và đàn vẫn theo thời gian canh tác khi chơi.")}</p>
    </div>}
    {!creative && <div className="region">
    {compact && <strong>{t("Thời tiết địa phương")}</strong>}
    <p id="location-info">{t("Khi bạn chọn địa phương, game xin quyền vị trí và gửi tọa độ làm tròn đến 0,1° cho Open-Meteo. Game chỉ giữ vùng trong phiên. Nhà cung cấp có thể lưu nhật ký 90 ngày.")}</p>
    <button aria-pressed={local} aria-describedby="location-info" onClick={() => service.local()}>
      {display(local ? 'Địa phương' : 'Dùng vị trí của tôi')}
    </button>
    <a href="https://open-meteo.com/en/terms" target="_blank" rel="noreferrer">{t("Quyền riêng tư")}</a>
    </div>}
    {!creative && <div className="sync" aria-live="polite">
      {!compact && <>{sun}{stamp}</>}
      {service.notice && <div>{display(service.notice)}</div>}
      {service.busy ? <div>{t("Đang đồng bộ…")}</div> :
        access === 'asking' ? <div>{t("Đang chờ quyền vị trí…")}</div> :
        !creative && s.source !== 'live' && !service.notice && <div>{t("Đồng bộ khi chơi nếu đến hạn.")}</div>}
      {access === 'denied' && <div>{t("Quyền vị trí bị từ chối. Đã chọn Đà Lạt.")}</div>}
      {access === 'unavailable' && <div>{t("Không định vị được. Đã chọn Đà Lạt.")}</div>}
      {access === 'allowed' && <div>{t("Đã cấp quyền cho vùng này.")}</div>}
    </div>}
    </section>
    <div className="bar">
      <span><Credit /> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">{"CC BY 4.0"}</a></span>
      {compact && !creative && s.timezone && <div className="stamp">{display(s.source !== 'simulation' && date)} {display(s.timezone)}</div>}
      <Continue onClick={play}/>
    </div>
  </>
}
