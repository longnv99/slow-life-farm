import { Toast, Warning } from './cozy/Cozy'
import { useLayoutEffect, useRef, useState } from 'react'
import { createFarm, type Farm } from '../farm/farm'
import type { FarmSession } from '../farm/session'
import { exportWorld, importWorld, maxSaveBytes, worldVersion } from '../persistence/world'

function download(text: string, label: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const a = document.createElement('a')
  a.download = 'slow-life-' + label + '-' + Date.now() + '.json'
  a.href = url
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

type Choice = { title: string; data: Farm; savedAt?: number }
export function Saves({ session, back }: { session: FarmSession; back: () => void }) {
  const [choice, setChoice] = useState<Choice>()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const cancel = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  // The choice replaces the original buttons. Resolve the new node on return.
  const previous = useRef('')
  useLayoutEffect(() => {
    if (choice) cancel.current?.focus()
    else if (previous.current) {
      panel.current?.querySelector<HTMLButtonElement>('[data-source="' + previous.current + '"]')?.focus()
      previous.current = ''
    }
  }, [choice])
  function dismiss() {
    if (busy) return
    setChoice(undefined)
    setMessage('')
  }
  if (session.status === 'locked')
    return (
      <div className="saves">
        <h2 id="pause-heading">Chỉ xem</h2>
        <p>Đóng thẻ đang quản lý nông trại rồi tải lại để lưu.</p>
        <button onClick={() => location.reload()}>Tải lại</button>
        <button className="quiet" onClick={back}>
          Quay lại
        </button>
      </div>
    )
  const failed = session.status === 'error'
  async function run(task: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      await task()
    } catch {
      setMessage('Không đọc được bản lưu hợp lệ. Dữ liệu hiện tại vẫn giữ nguyên.')
    } finally {
      setBusy(false)
    }
  }
  function restore(checkpoint: boolean) {
    void run(async () => {
      const copy = await session.backup(checkpoint)
      if (!copy) return setMessage('Chưa có bản sao này.')
      setChoice({ ...copy, title: 'Khôi phục bản sao?' })
    })
  }
  return (
    <div ref={panel} className="saves" aria-busy={busy}
      onClickCapture={event => {
        if (!choice && event.target instanceof HTMLButtonElement) previous.current = event.target.dataset.source ?? ''
      }}
      onKeyDown={event => {
        if (choice && event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          dismiss()
        }
      }}>
      {(failed || choice) && <Warning />}
      <h2 id="pause-heading">{choice?.title ?? 'Lưu & khôi phục'}</h2>
      {choice ? (
        <>
          {choice.savedAt !== undefined && (
            <p>
              {new Date(choice.savedAt).toLocaleString('vi-VN')} · {choice.data.money} xu ·{' '}
              {Math.floor(choice.data.farmClock / 60)} phút canh tác
            </p>
          )}
          <p>Thay toàn bộ nông trại hiện tại và trở về hiên nhà. Cài đặt trên máy vẫn giữ nguyên.</p>
          <button
            className="quiet"
            disabled={busy}
            ref={cancel}
            onClick={dismiss}
          >
            Hủy
          </button>
          <button className="danger"
            disabled={busy}
            onClick={() =>
              void run(async () => {
                if (await session.replace(choice.data)) location.reload()
                else setMessage('Không thể thay bản lưu. Kiểm tra dung lượng và các thẻ đang mở.')
              })
            }
          >
            Xác nhận thay thế
          </button>
        </>
      ) : (
        <>
          <p>
            {failed
              ? 'Đã dừng ghi. Hãy xuất dữ liệu trước khi khôi phục hoặc tải lại.'
              : 'Tự lưu khi chơi và sau mỗi giao dịch. Tệp JSON chỉ chứa tiến trình nông trại.'}
          </p>
          {failed && <button onClick={() => location.reload()}>Tải lại</button>}
          {!failed && (
            <button
              disabled={busy}
              onClick={() =>
                void run(async () =>
                  setMessage((await session.manualSave()) ? 'Đã lưu nông trại.' : 'Không thể lưu.'),
                )
              }
            >
              Lưu ngay
            </button>
          )}
          {session.damaged !== undefined ? (
            <button onClick={() => download(session.damaged!, 'damaged')}>Xuất dữ liệu lỗi</button>
          ) : (
            <button
              disabled={busy}
              onClick={() =>
                void run(async () =>
                  download(
                    exportWorld({ ...(await session.snapshot()), schemaVersion: worldVersion }),
                    'farm',
                  ),
                )
              }
            >
              Xuất bản lưu
            </button>
          )}
          {session.canReplace && (
            <>
              <input
                type="file"
                ref={file}
                accept=".json,application/json"
                hidden
                onChange={(event) => {
                  const source = event.target.files?.[0]
                  event.target.value = ''
                  if (source)
                    void run(async () => {
                      if (source.size > maxSaveBytes)
                        return setMessage('Tệp vượt 512 KiB. Chưa nhập dữ liệu.')
                      setChoice({ ...importWorld(await source.text()), title: 'Nhập nông trại?' })
                    })
                }}
              />
              <button data-source="import" disabled={busy} onClick={() => file.current?.click()}>
                Nhập bản lưu
              </button>
              <button data-source="previous" disabled={busy} className="quiet" onClick={() => restore(false)}>
                Bản lưu liền trước
              </button>
              <button data-source="checkpoint" disabled={busy} className="quiet" onClick={() => restore(true)}>
                Bản trước khi thay thế
              </button>
              <button
                data-source="new"
                disabled={busy}
                className="quiet"
                onClick={() => {
                  setMessage('')
                  setChoice({ title: 'Tạo nông trại mới?', data: createFarm() })
                }}
              >
                Tạo nông trại mới
              </button>
            </>
          )}
          <button className="quiet" disabled={busy} onClick={back}>
            Quay lại
          </button>
        </>
      )}
      <Toast>{busy ? 'Đang xử lý…' : message}</Toast>
    </div>
  )
}
