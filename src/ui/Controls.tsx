import { PanelTitle } from './cozy/Cozy'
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
  back: () => void
  controls: Controls
  change: (next: Controls, sensitivity?: number) => void
}

export function ControlSettings({ controls, change, back }: Props) {
  const [editing, setEditing] = useState<Action>()
  const [error, setError] = useState('')
  const { bindings } = controls
  return <section className="controls">
    <PanelTitle name="controls" title="Đổi phím" back={back}/>
      <div className="bindings">
        {([ 'forward' as const,'back' as const,'left' as const,'right' as const,...actions.slice(4,8), ...actions.slice(14), ...actions.slice(8, 14) ]).map(a => <div key={a}>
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
    <div className="restore"><span>Chọn thao tác, sau đó nhấn phím mới. Esc để hủy.</span>
    <button onClick={() => change(defaultControls, 1)}>Khôi phục điều khiển mặc định</button>
  </div></section>
}
