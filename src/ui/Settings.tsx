import type { ReactNode } from 'react'
import { cameraMotion } from '../config'
import { speeds } from '../farm/config'
import type { FarmSession } from '../farm/session'
import type { loadSettings, Reduction } from '../persistence/settings'
import { PanelTitle, Picture, Slider } from './cozy/Cozy'

type Device = ReturnType<typeof loadSettings>
const groups = ['Chung','Đồ họa','Âm thanh','Điều khiển','Chuyển động']
const symbols = ['home','graphics','sound','controls','feather'] as const
const headings = [...groups.slice(0,4),'Chuyển động và trợ năng']
function Row({title,children,hint}:{title:string;children:ReactNode;hint?:string|undefined}) {
  return <div className="setting-row"><div>{title}{hint && <small>{hint}</small>}</div>{children}</div>
}
function Toggle({title,value,change,hint,disabled}:{title:string;value:boolean;change:()=>void;hint?:string|undefined;disabled?:boolean}) {
  return <Row title={title} hint={hint}><button className="rocker" aria-label={title}
    aria-pressed={value} disabled={disabled} onClick={change}/></Row>
}
type Props = {
  settings: Device; configure:(changes:Partial<Device>)=>void; group:number; select:(i:number)=>void
  back:()=>void; session:FarmSession; keys:()=>void; weather:()=>void; source:string; error:boolean
  screenError:boolean; limited:boolean; fullscreen:boolean; screen:()=>void; inMenu:boolean; quality:string
}
export function Settings({ settings:s,configure,group,select,back,session,keys,weather,source,
  error,screenError,limited,fullscreen,screen,inMenu,quality }:Props) {
  const {controls:c,audio}=s
  const farm=session.farm
  const locked=limited || s.fov===cameraMotion.maxFov
  const change=(changes:Partial<typeof c>)=>configure({controls:{...c,...changes}})
  const sensitivity=(label:string,value:number,update:(n:number)=>void)=>
    <Row title={label}><label className="meter">{value.toFixed(1)}×
      <Slider aria-label={label} min=".5" max="2" step=".1" value={value}
        onChange={e=>update(e.target.valueAsNumber)}/></label></Row>
  return <>
    <PanelTitle name="gear" title="Cài đặt" back={back}/>
    <div className="settings-pane">
      <div className="settings-nav" role="group" aria-label="Nhóm cài đặt">
        {groups.map((g,i)=><button key={g} aria-pressed={i===group} onClick={()=>select(i)}>
          <Picture name={symbols[i]!}/>{g}</button>)}
      </div>
      <label className="category"><Picture name={symbols[group]!}/><select aria-label="Nhóm cài đặt" value={group}
        onChange={e=>select(Number(e.target.value))}>
        {groups.map((g,i)=><option key={g} value={i}>{g}</option>)}</select></label>
      <section key={group} className={'settings-body group-'+group}>
        <h3>{headings[group]}</h3>
        {error && <p role="alert">Không lưu được. Âm thanh chỉ áp dụng trong phiên này. Các cài đặt khác giữ nguyên.</p>}
        {screenError && <p role="alert">Trình duyệt chặn toàn màn hình. Bạn có thể thử lại.</p>}
        {!s.available && <p>Cài đặt mặc định chỉ áp dụng cho phiên này.</p>}
        {group===0 && <>
          <Row title="Tốc độ nông trại" hint={inMenu?'Thay đổi khi đang chơi.':undefined}>
            <select aria-label="Tốc độ nông trại" disabled={inMenu} value={farm.speed}
              onChange={e=>session.changeSpeed(speeds[e.target.selectedIndex]!)}>
              {speeds.map(n=><option key={n} value={n}>{n}×</option>)}</select>
          </Row>
          <Row title="Thời gian canh tác">{Math.floor(farm.farmClock/60)} phút {farm.farmClock%60} giây</Row>
          <Row title="Thời tiết & giờ"><button data-return="weather" onClick={weather}>{source} ›</button></Row>
          <Toggle title="Hỗ trợ câu" value={s.assist} change={()=>configure({assist:!s.assist})}/>
          <Toggle title="Gợi ý dụng cụ" value={c.toolHelp} change={()=>change({toolHelp:!c.toolHelp})}
            hint="Khi tay trống, nhấn tương tác để cầm dụng cụ gợi ý."/>
        </>}
        {group===1 && <>
          <Row title="Chất lượng" hint="Cấu hình khi khởi động">{quality}</Row>
          <Row title="Góc nhìn dọc"><label className="meter">{s.fov}°
            <Slider aria-label="Góc nhìn dọc" min={cameraMotion.minFov} max={cameraMotion.maxFov}
              value={s.fov} onChange={e=>configure({fov:e.target.valueAsNumber})}/></label></Row>
          <Toggle title="Mở rộng góc khi chạy" disabled={locked} value={s.dynamicFov}
            change={()=>configure({dynamicFov:!s.dynamicFov})}/>
          {document.fullscreenEnabled && <Toggle title="Toàn màn hình" value={fullscreen} change={screen}/>}
          <p>{locked?'Tạm ngưng mở rộng góc khi giảm chuyển động toàn cục hoặc đã đạt góc tối đa.':'Giảm rung camera vẫn giữ lựa chọn mở rộng góc khi chạy.'}</p>
        </>}
        {group===2 && <>
          <Toggle title="Âm thanh" value={!audio.muted} change={()=>configure({audio:{...audio,muted:!audio.muted}})}/>
          {([['master','Tổng'],['ambient','Môi trường'],['sfx','Hiệu ứng']] as const).map(([k,title])=>
            <Row title={title} key={k}><label className="meter">{audio[k]}%
              <Slider aria-label={title} aria-valuetext={audio[k]+'%'} min="0" max="100" value={audio[k]}
                onChange={e=>configure({audio:{...audio,[k]:e.target.valueAsNumber}})}/></label></Row>)}
          <p>Tắt âm thanh vẫn giữ mức âm lượng của từng nhóm.</p>
        </>}
        {group===3 && <>
          <Row title="Góc nhìn bằng chuột" hint={c.mouseLook
            ? 'Nhấp vào cảnh để bắt đầu. Nhấn Esc để thả chuột.'
            : 'Chọn Nhìn tự do để xoay mà không cần giữ chuột.'}>
            <select aria-label="Góc nhìn bằng chuột" value={c.mouseLook ? 'free' : 'drag'}
              onChange={e=>change({mouseLook:e.target.value === 'free'})}>
              <option value="drag">Kéo để nhìn</option>
              <option value="free">Nhìn tự do</option>
            </select>
          </Row>
          {sensitivity('Độ nhạy camera chuột',s.sensitivity,sensitivity=>configure({sensitivity}))}
          {sensitivity('Độ nhạy vuốt',c.touchSensitivity,touchSensitivity=>change({touchSensitivity}))}
          {([['toggleRun','Chạy','Bật/tắt','Giữ'],['toggleUse','Tưới và thu','Bật/tắt','Giữ'],
             ['leftHanded','Cần đi','Bên phải','Bên trái'],['shortStick','Hành trình','Ngắn','Chuẩn']] as const)
            .map(([key,title,on,off])=><Row key={key} title={title}>
              <button aria-label={title} onClick={()=>change({[key]:!c[key]})}>{c[key]?on:off} ›</button></Row>)}
          <button data-return="keys" onClick={keys}><Picture name="controls"/>Đổi phím</button>
        </>}
        {group===4 && <>
          <Row title="Giảm chuyển động toàn cục"><select aria-label="Giảm chuyển động toàn cục"
            value={s.reduction} onChange={e=>configure({reduction:e.target.value as Reduction})}>
            <option value="system">Theo hệ điều hành</option><option value="on">Bật</option><option value="off">Tắt</option>
          </select></Row>
          {s.legacy && <p>Đã giữ lựa chọn cũ cho toàn game. Để chỉ giảm rung, chọn Tắt ở trên và bật Giảm rung camera.</p>}
          {limited && <p role="status">Đang giảm theo {s.reduction === 'system' ? 'hệ điều hành' : 'cài đặt toàn cục'}.
            Cảnh thức giấc dùng hình tĩnh khi bật. Các lựa chọn riêng được giữ lại. Chọn Tắt để dùng từng lựa chọn.</p>}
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
