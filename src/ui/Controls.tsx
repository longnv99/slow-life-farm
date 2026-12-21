import { Slider } from './cozy/Cozy'
import { useState } from 'react'
import { actions, allowed, defaultControls, keyName, normalizeKey, type Action, type Controls } from '../input/controls'
import { tools } from '../world/layout'

const labels: Record<Action, string> = {
  forward: 'Tiến', back: 'Lùi', left: 'Sang trái', right: 'Sang phải',
  run: 'Chạy', jump: 'Nhảy', act: 'Tương tác', cancel: 'Hủy',
  slot1: tools[0], slot2: tools[1], slot3: tools[2], slot4: tools[3], slot5: tools[4], slot6: tools[5],
  inventory: 'Túi đồ', journal: 'Nhật ký', hud: 'Ẩn / hiện',
}

type Props = {
  controls: Controls
  change: (next: Controls, sensitivity?: number) => void
}

export function ControlSettings({ controls, change }: Props) {
  const [editing, setEditing] = useState<Action>()
  const [error, setError] = useState('')
  const { bindings } = controls
  function toggle(key: 'toolHelp' | 'toggleRun' | 'toggleUse' | 'leftHanded' | 'shortStick', name: string, on: string, off: string) {
    return <button aria-pressed={controls[key]} onClick={() => change({ ...controls, [key]: !controls[key] })}>
      {name} · {controls[key] ? on : off}
    </button>
  }
  return <section className="controls">
    <label className="camera-control">
      Độ nhạy vuốt <span aria-hidden="true">{controls.touchSensitivity.toFixed(1)}×</span>
      <Slider min=".5" max="2" step=".1" value={controls.touchSensitivity}
        aria-valuetext={controls.touchSensitivity.toFixed(1) + '×'}
        onChange={e => change({ ...controls, touchSensitivity: e.target.valueAsNumber })} />
    </label>
    <div className="switches">
      {toggle('toggleRun', 'Chạy', 'Bật/tắt', 'Giữ')}
      {toggle('toggleUse', 'Tưới và thu', 'Bật/tắt', 'Giữ')}
      {toggle('leftHanded', 'Cần đi', 'Bên phải', 'Bên trái')}
      {toggle('shortStick', 'Hành trình', 'Ngắn', 'Chuẩn')}
    </div>
    <p>Chế độ bật/tắt áp dụng khi chạy, tưới, vắt sữa và xén len. Nhấn lại để dừng. Khi câu vẫn giữ và thả như thường.</p>
    {toggle('toolHelp', 'Gợi ý dụng cụ', 'Bật', 'Tắt')}
    {controls.toolHelp && <p>Khi tay trống, nhấn tương tác để cầm dụng cụ gợi ý. Nhấn lần nữa để dùng, hoặc bỏ dụng cụ để hủy.</p>}
    <details onToggle={() => { setEditing(undefined); setError('') }}>
      <summary>Đổi phím</summary>
      <p>Chọn thao tác rồi nhấn chữ cái, số, mũi tên, Shift, Space hoặc Tab. Esc để hủy.</p>
      <div className="bindings">
        {actions.map(a => <div key={a}>
          <button aria-label={'Đổi phím ' + labels[a]} aria-pressed={editing === a}
            onClick={() => { setEditing(editing === a ? undefined : a); setError('') }}
            onBlur={() => { setEditing(undefined); setError('') }}
            onKeyDown={e => {
              if (editing !== a || e.metaKey || e.altKey || e.ctrlKey) return
              e.preventDefault()
              e.stopPropagation()
              if (e.repeat) return
              const code = normalizeKey(e.code)
              if (code === 'Escape') { setEditing(undefined); setError(''); return }
              if (!allowed(code)) return setError('Phím không hỗ trợ')
              const other = actions.find(k => bindings[k] === code && k !== a)
              if (other) return setError(keyName(code) + ' đã dùng cho ' + labels[other])
              change({ ...controls, bindings: { ...bindings, [a]: code } })
              setEditing(undefined)
              setError('')
            }}>
            {labels[a]} <kbd>{editing === a ? '…' : keyName(bindings[a])}</kbd>
          </button>
          {editing === a && error && <span role="alert">{error}</span>}
        </div>)}
      </div>
    </details>
    <button onClick={() => change(defaultControls, 1)}>Khôi phục điều khiển mặc định</button>
  </section>
}
