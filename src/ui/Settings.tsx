import { NavIcon, CozySelect } from './cozy/Controls'
import { decimal, duration, t, display, number } from './i18n/messages'
import { picker } from './i18n/picker'
import { LanguageButton } from './Language'
import type { ComponentProps, ReactNode } from 'react'
import { defaultLayout } from '../input/controls'
import { cameraMotion } from '../config'
import { speeds } from '../farm/config'
import type { FarmSession } from '../farm/session'
import type { loadSettings, Reduction } from '../persistence/settings'
import { PanelTitle, Picture, Slider } from './cozy/Cozy'

type Device = ReturnType<typeof loadSettings>
const groups = ['Chung','Đồ họa','Âm thanh','Điều khiển','Chuyển động']
const symbols = ['home','graphics','sound','controls','feather'] as const
const headings = [...groups.slice(0,4),'Chuyển động và trợ năng']
function SettingSelect(props:ComponentProps<typeof CozySelect>) {
  return <span className="setting-picker"><CozySelect {...props}/></span>
}
function Row({title,children,hint}:{title:string;children:ReactNode;hint?:string|undefined}) {
  return <div className="setting-row"><div>{display(title)}{hint && <small>{display(hint)}</small>}</div>{display(children)}</div>
}
function Toggle({title,value,change,hint,disabled}:{title:string;value:boolean;change:()=>void;hint?:string|undefined;disabled?:boolean}) {
  return <Row title={title} hint={hint}><button className="rocker" aria-label={display(title)}
    aria-pressed={value} disabled={disabled} onClick={change}/></Row>
}
type Props = {
  cloud:(()=>void)|undefined
  gameMode:(()=>void)|undefined
  language:()=>void
  settings: Device; configure:(changes:Partial<Device>)=>void; group:number; select:(i:number)=>void
  back:()=>void; session:FarmSession; keys:()=>void; layout:()=>void; weather:()=>void; source:string; error:boolean
  audioBlocked:boolean; screenError:boolean; limited:boolean; fullscreen:boolean; screen:()=>void; inMenu:boolean; quality:string
}
export function Settings({ cloud,gameMode,language,settings:s,configure,group,select,back,session,keys,layout,weather,source,
  audioBlocked,error,screenError,limited,fullscreen,screen,inMenu,quality }:Props) {
  const {controls:c,audio}=s
  const farm=session.farm
  const locked=limited || s.fov===cameraMotion.maxFov
  const change=(changes:Partial<typeof c>)=>configure({controls:{...c,...changes}})
  const sensitivity=(label:string,value:number,update:(n:number)=>void)=>
    <Row title={label}><label className="meter">{decimal(value)}{t("×")}
      <Slider aria-label={label} min=".5" max="2" step=".1" value={value}
        onChange={e=>update(e.target.valueAsNumber)}/></label></Row>
  return <>
    <PanelTitle name="gear" title="Cài đặt" back={back}/>
    <div className="settings-pane">
      <div className="settings-nav" role="group" aria-label={t("Nhóm cài đặt")}>
        {groups.map((g,i)=><button key={g} aria-pressed={i===group} onClick={()=>select(i)}>
          <Picture name={symbols[i]!}/>{display(g)}</button>)}
      </div>
      <label className="category"><Picture name={symbols[group]!}/><CozySelect aria-label={t("Nhóm cài đặt")} value={group}
        onChange={e=>select(Number(e.target.value))}>
        {groups.map((g,i)=><option key={g} value={i}>{display(g)}</option>)}</CozySelect></label>
      <section key={group} className={'settings-body group-'+group}>
        <h3>{display(headings[group])}</h3>
        {error && <p role="alert">{t("Không lưu được. Âm thanh và rung chỉ áp dụng trong phiên này. Các cài đặt khác giữ nguyên.")}</p>}
        {screenError && <p role="alert">{t("Trình duyệt chặn toàn màn hình. Bạn có thể thử lại.")}</p>}
        {!s.available && <p>{t("Cài đặt mặc định chỉ áp dụng cho phiên này.")}</p>}
        {group===0 && <>
          <Row title={picker()[0]}><LanguageButton open={language}/></Row>
          <Row title="Tốc độ nông trại" hint={inMenu?'Thay đổi khi đang chơi.':undefined}>
            <SettingSelect aria-label={t("Tốc độ nông trại")} disabled={inMenu} value={farm.speed}
              onChange={e=>session.changeSpeed(speeds[e.target.selectedIndex]!)}>
              {speeds.map(n=><option key={n} value={n}>{n}{t("×")}</option>)}</SettingSelect>
          </Row>
          <Row title="Thời gian canh tác">{duration(Math.floor(farm.farmClock/60),"minute")} {duration(farm.farmClock%60,"second")}</Row>
          <Row title="Thời tiết & giờ"><button data-return="weather" onClick={weather}>{display(source)}<NavIcon name="next"/></button></Row>
          {cloud && <Row title="Đồng bộ nông trại"><button data-return="cloud" onClick={cloud}>
            {t('Liên kết nông trại')}<NavIcon name="next"/></button></Row>}
          <Toggle title="Hỗ trợ câu" value={s.assist} change={()=>configure({assist:!s.assist})}/>
          <Toggle title="Gợi ý dụng cụ" value={c.toolHelp} change={()=>change({toolHelp:!c.toolHelp})}
            hint="Khi tay trống, nhấn tương tác để cầm dụng cụ gợi ý."/>
        </>}
        {group===1 && <>
          <Row title="Chất lượng" hint={inMenu ? 'Áp dụng khi vào game' : t('Đang dùng ·')+' '+display(quality)}>
            <SettingSelect aria-label={t("Chất lượng đồ họa")} value={s.quality}
              onChange={e=>configure({quality:e.target.value as Device['quality']})}>
              <option value="auto">{t("Tự động")}</option>
              <option value="low">{t("Thấp")}</option>
              <option value="medium">{t("Vừa")}</option>
              <option value="high">{t("Cao")}</option>
            </SettingSelect>
          </Row>
          <Row title="Góc nhìn dọc"><label className="meter">{number(s.fov)}°
            <Slider aria-label="Góc nhìn dọc" min={cameraMotion.minFov} max={cameraMotion.maxFov}
              value={s.fov} onChange={e=>configure({fov:e.target.valueAsNumber})}/></label></Row>
          <Toggle title="Mở rộng góc khi chạy" disabled={locked} value={s.dynamicFov}
            change={()=>configure({dynamicFov:!s.dynamicFov})}/>
          {gameMode && <Row title="Chế độ chơi game"><button data-return="gameMode" onClick={gameMode}>
            {t('Chơi từ Màn hình chính')}<NavIcon name="next"/></button></Row>}
          {document.fullscreenEnabled && <Toggle title="Toàn màn hình" value={fullscreen} change={screen}/>}
          <p>{display(locked?'Tạm ngưng mở rộng góc khi giảm chuyển động toàn cục hoặc đã đạt góc tối đa.':'Giảm rung camera vẫn giữ lựa chọn mở rộng góc khi chạy.')}</p>
        </>}
        {group===2 && <>
          <Toggle title="Âm thanh" value={!audio.muted} change={()=>configure({audio:{...audio,muted:!audio.muted}})}/>
          {([['master','Tổng'],['ambient','Môi trường'],['sfx','Hiệu ứng']] as const).map(([k,title])=>
            <Row title={title} key={k}><label className="meter">{number(audio[k])}%
              <Slider aria-label={title} aria-valuetext={audio[k]+'%'} min="0" max="100" value={audio[k]}
                onChange={e=>configure({audio:{...audio,[k]:e.target.valueAsNumber}})}/></label></Row>)}
          {audioBlocked && !audio.muted && !!audio.master && <p role="status">{t("Chưa phát được âm thanh. Thử lại khi vào cảnh hoặc kiểm tra quyền âm thanh. Tín hiệu trên màn hình vẫn hoạt động.")}</p>}
          <p>{t("Tắt âm thanh vẫn giữ mức âm lượng của từng nhóm.")}</p>
        </>}
        {group===3 && <>
          <Row title="Góc nhìn bằng chuột" hint={c.mouseLook
            ? 'Nhấp vào cảnh để bắt đầu. Nhấn Esc để thả chuột.'
            : 'Chọn Nhìn tự do để xoay mà không cần giữ chuột.'}>
            <SettingSelect aria-label={t("Góc nhìn bằng chuột")} value={c.mouseLook ? 'free' : 'drag'}
              onChange={e=>change({mouseLook:e.target.value === 'free'})}>
              <option value="drag">{t("Kéo để nhìn")}</option>
              <option value="free">{t("Nhìn tự do")}</option>
            </SettingSelect>
          </Row>
          {sensitivity('Độ nhạy camera chuột',s.sensitivity,sensitivity=>configure({sensitivity}))}
          {sensitivity('Độ nhạy vuốt',c.touchSensitivity,touchSensitivity=>change({touchSensitivity}))}
          {([['toggleRun','Chạy','Bật/tắt','Giữ'],['toggleUse','Tưới và thu','Bật/tắt','Giữ'],
             ['leftHanded','Cần đi','Bên phải','Bên trái'],['shortStick','Hành trình','Ngắn','Chuẩn']] as const)
            .map(([key,title,on,off])=><Row key={key} title={title}>
              <button aria-label={display(title)} aria-description={display(c[key]?on:off)} onClick={()=>change({[key]:!c[key]})}>{display(c[key]?on:off)}<NavIcon name="next"/></button></Row>)}
          <div className="control-links">
            <button data-return="layout" onClick={layout}>{t("Bố cục cảm ứng")}</button>
            <button data-return="keys" onClick={keys}><Picture name="controls"/>{t("Đổi phím")}</button>
          </div>
        </>}
        {group===4 && <>
          <Row title="Giảm chuyển động toàn cục"><SettingSelect aria-label={t("Giảm chuyển động toàn cục")}
            value={s.reduction} onChange={e=>configure({reduction:e.target.value as Reduction})}>
            <option value="system">{t("Theo hệ điều hành")}</option><option value="on">{t("Bật")}</option><option value="off">{t("Tắt")}</option>
          </SettingSelect></Row>
          {s.legacy && <p>{t("Đã giữ lựa chọn cũ cho toàn game. Để chỉ giảm rung, chọn Tắt ở trên và bật Giảm rung camera.")}</p>}
          {limited && <p role="status">{t("Đang giảm theo")} {display(s.reduction === 'system' ? 'hệ điều hành' : 'cài đặt toàn cục')}{t(". Cảnh thức giấc dùng hình tĩnh khi bật. Các lựa chọn riêng được giữ lại. Chọn Tắt để dùng từng lựa chọn.")}</p>}
          <Toggle title="Rung thiết bị" value={s.haptics} change={()=>configure({haptics:!s.haptics})}
            hint={limited?'Tạm ngưng khi giảm chuyển động toàn cục.':'Khi cá cắn, xới đất hoặc thu hoạch trên máy hỗ trợ. Tắt rung vẫn có tín hiệu trên màn hình.'}/>
          {([['cameraStill','Giảm rung camera','Giảm dao động khi đi, đáp đất và câu cá.'],
            ['wake','Hoạt cảnh thức giấc','Tắt để đứng cạnh giường ngay lần vào sau.'],
            ['nature','Hiệu ứng môi trường','Chuyển động của cây, mưa và mặt hồ.'],
            ['hearth','Lửa và khói','Ngọn lửa, ánh sáng chập chờn và khói lò.'],
            ['hands','Tay và dụng cụ','Chuyển động phụ khi cầm và dùng đồ.']] as const).map(([key,title,hint])=>
              <Toggle key={key} title={title} hint={hint} value={s[key]} change={()=>configure({[key]:!s[key]})}/>)}
        </>}
      </section>
    </div>
  </>
}

export function TouchLayout({settings,configure,error,back}:Pick<Props,'settings'|'configure'|'error'|'back'>) {
  const c=settings.controls
  const {layout}=c
  const change=(changes:Partial<typeof c>)=>configure({controls:{...c,...changes}})
  return <>
    <PanelTitle name="controls" title="Bố cục cảm ứng" back={back}/>
    <section className="settings-body touch-editor">
      {error && <p role="alert">{t("Không lưu được. Bố cục vẫn giữ nguyên.")}</p>}
      <div className="touch-layout">
        <div>
          <strong>{display(c.leftHanded?'Cần bên phải':'Cần bên trái')}</strong>
          <small>{t("Tự căn theo màn hình.")} <span>{t("Xoay ngang để có thêm chỗ vuốt.")}</span></small>
        </div>
        <div className="layout-map" aria-hidden="true" dir={c.leftHanded?'rtl':'ltr'}>
          <i data-position={layout.stickPosition} style={{width:31+layout.stickSize*5}}/>
          <i data-position={layout.actionPosition} style={{width:19+layout.actionSize*3}}><Picture name="hand"/></i>
        </div>
      </div>
      {(['stick','action'] as const).map(part=>{
        const name=part==='stick'?'cần đi':'nút thao tác'
        const size=`${part}Size` as const
        const position=`${part}Position` as const
        return <div className="touch-options" key={part}>
          <Row title={'Cỡ '+name}>
            <SettingSelect aria-label={display('Cỡ '+name)} value={layout[size]}
              onChange={e=>change({layout:{...layout,[size]:Number(e.target.value)}})}>
              <option value="-1">{t("Gọn")}</option><option value="0">{t("Chuẩn")}</option><option value="1">{t("Lớn")}</option>
            </SettingSelect>
          </Row>
          <Row title={'Vị trí '+name}>
            <SettingSelect aria-label={display('Vị trí '+name)} value={layout[position]}
              onChange={e=>change({layout:{...layout,[position]:e.target.value}})}>
              <option value="corner">{t("Ở góc")}</option><option value="high">{t("Cao hơn")}</option><option value="inset">{t("Vào trong")}</option>
            </SettingSelect>
          </Row>
        </div>
      })}
      <Row title="Cần đi"><button aria-label={t("Cần đi")} aria-description={display(c.leftHanded?'Bên phải':'Bên trái')} onClick={()=>change({leftHanded:!c.leftHanded})}>
        {display(c.leftHanded?'Bên phải':'Bên trái')}<NavIcon name="next"/></button></Row>
      <button onClick={()=>change({layout:defaultLayout,leftHanded:false})}>{t("Đặt lại bố cục")}</button>
    </section>
  </>
}
