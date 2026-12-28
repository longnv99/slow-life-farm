import { t, display, number } from './i18n/messages'
import { useEffect } from 'react'
import { keyName, type Controls } from '../input/controls'
import { Picture, type Icon } from './cozy/Cozy'

type Topic = [Icon, string, string]
function topics({bindings:k, mouseLook, leftHanded}: Controls, touch: boolean): Topic[] {
  const act = touch ? 'nút bàn tay' : keyName(k.act)
  return [
    ['home','Nhìn quanh nhà',touch ? 'Vuốt bên ' + (leftHanded ? 'trái' : 'phải') + ' để nhìn quanh. Dùng cần tròn để đi tới cửa.' :
      (mouseLook ? 'Nhấp vào cảnh để nhìn tự do. Esc thả chuột.' : 'Kéo chuột để nhìn quanh.') +
      ' Dùng ' + [k.forward,k.left,k.back,k.right].map(keyName).join(' ') + ' để đi.'],
    ['hand','Ra vườn','Nhắm vào cửa và nhấn ' + act + '. Ra hiên, rẽ phải tới các luống đất.'],
    ['hoe','Xới luống đầu tiên','Chọn bàn tay, nhìn xuống một ô đất gần chân rồi chọn Xới đất.' +
      (mouseLook && !touch ? ' Lăn chuột để chọn, nhấp trái để dùng.' : '')],
    ['seed','Chọn hạt',touch ? 'Chạm túi hạt, chọn giống trên thanh ngang. Nhắm đất đã xới rồi chạm nút tương tác để gieo.' :
      'Nhấn ' + keyName(k.slot3) + ' để cầm túi. Lăn để chọn giống rồi nhấn ' + act + ' trên đất đã xới để gieo.'],
    ['water','Chăm và thu hoạch','Chọn bình tưới để giữ ẩm. Khi cây chín, dùng giỏ để thu. Mở túi để xem thành quả.'],
    ['book','Khám phá ven hồ','Thử đến bến câu với cần câu. Nhật ký lưu những điều bạn đã khám phá. Chơi theo nhịp của bạn.'],
  ]
}

// Six optional reading/practice windows. A panel, fishing or a contextual
// prompt suspends the tour without touching the simulation or focus.
export function Tutorial({controls,step,change,locked,touch}: {
  controls: Controls; step: number; change: (step: number) => void; locked: boolean; touch: boolean
}) {
  const pages = topics(controls,touch)
  const topic = pages[step]
  const next = step === pages.length-1 ? -1 : step+1
  useEffect(() => {
    const timer = window.setTimeout(() => change(step < 0 ? -1 : next), step < 0 ? 18000 : 40000)
    return () => clearTimeout(timer)
  }, [change,step,next])
  return <aside className="tour" aria-label={t("Hướng dẫn")} aria-live="polite">
    {topic ? <>
      <strong><Picture name={topic[0]}/>{number(step+1)}/{number(pages.length)} · {display(topic[1])}</strong>
      <p>{display(topic[2])}</p>
    </> : <strong><Picture name="sprout"/>{t("Làm quen nông trại · 4 phút")}</strong>}
    {locked ? <small>{t("F1 để bỏ qua")}</small> : <div>
      <button onClick={()=>change(-1)}>{t("Bỏ qua")}</button>
      <button onClick={()=>change(topic ? next : 0)}>{display(!topic ? 'Bắt đầu' : next<0 ? 'Xong' : 'Tiếp theo')}</button>
    </div>}
  </aside>
}
