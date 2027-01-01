import type { CloudSync } from '../persistence/cloud'
import { NavIcon } from './cozy/Controls'
import { t, display, number } from './i18n/messages'
import { locale } from './i18n/locale'
import { PanelTitle,Toast, Warning } from './cozy/Cozy'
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

type Choice = { title: string; source: string; data: Farm; savedAt?: number; albumId?: string }

export function saveFailure(session: FarmSession) {
  if (session.damaged !== undefined) return 'Bản hiện tại bị lỗi. Hãy xuất dữ liệu lỗi trước khi khôi phục.'
  if (!session.hasSave) return 'Không đọc được nông trại. Kiểm tra quyền lưu trữ và bản sao trên máy.'
  return 'Không ghi được thay đổi. Xuất bản đang mở trước khi kiểm tra dung lượng hoặc thẻ khác.'
}

export function Summary({ data, label, date }: { data: Farm; label: string; date?: number | undefined }) {
  return <div className="save-summary">
    <b>{display(label)}</b>
    {date !== undefined && <span>{display(new Date(date).toLocaleString(locale))}</span>}
    <span>{number(data.money)} {t("xu ·")} {number(Math.floor(data.farmClock / 60))} {t("phút canh tác")}</span>
    <span>{number(Object.keys(data.plots).length)} {t("ô đất ·")} {number(data.herd.animals.length)} {t("con")}</span>
    {data.pendingCatch && <b>{t("Có cá chờ quyết định")}</b>}
  </div>
}
export function Saves({ session, cloud, back, transfer=false }: { session: FarmSession; cloud?:CloudSync; back: () => void; transfer?:boolean }) {
  const [choice, setChoice] = useState<Choice>()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const running = useRef(false)
  const file = useRef<HTMLInputElement>(null)
  const cancel = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  // The choice replaces the original buttons. Resolve the new node on return.
  const previous = useRef('')
  useLayoutEffect(() => {
    if (choice) cancel.current?.focus()
    else if (!busy && previous.current) {
      panel.current?.querySelector<HTMLButtonElement>('[data-source="' + previous.current + '"]')?.focus()
      previous.current = ''
    }
  }, [choice, busy])
  function dismiss() {
    if (running.current) return
    setChoice(undefined)
    setMessage('')
  }
  if (session.status === 'locked')
    return (
      <div className="saves">
        <h2 id="pause-heading">{t("Chỉ xem")}</h2>
        <p>{t("Đóng thẻ đang quản lý nông trại rồi tải lại để lưu.")}</p>
        <button onClick={() => location.reload()}>{t("Tải lại")}</button>
        <button className="quiet" onClick={back}>
          <NavIcon name="back"/>{t("Quay lại")}
        </button>
      </div>
    )
  const failed = session.status === 'error'
  // An isolated Home Screen launch may have no farm yet. Importing must
  // not create a placeholder save or present the recovery UI as an error.
  const empty = transfer && !session.hasSave && !failed
  async function run(task: () => Promise<void>) {
    // File selection and clicks can arrive before React commits disabled.
    if (running.current) return
    running.current = true
    setBusy(true)
    setMessage('')
    try {
      await task()
    } catch {
      setMessage('Không đọc được bản lưu hợp lệ. Dữ liệu hiện tại vẫn giữ nguyên.')
    } finally {
      running.current = false
      setBusy(false)
    }
  }
  function restoreCloud() {
    void run(async()=>{
      const copy = await cloud?.backup()
      if (!copy) return setMessage('Chưa có bản sao này.')
      setChoice({...copy,source:'Sao lưu đồng bộ',title:'Khôi phục bản sao lưu đồng bộ?'})
    })
  }
  function restore(checkpoint: boolean) {
    void run(async () => {
      const copy = await session.backup(checkpoint)
      if (!copy) return setMessage('Chưa có bản sao này.')
      setChoice({ ...copy, source: checkpoint ? 'Trước khi thay thế' : 'Bản luân phiên', title: checkpoint ? 'Khôi phục bản trước khi thay thế?' : 'Khôi phục bản lưu liền trước?' })
    })
  }
  return (
    <div ref={panel} className={choice ? 'saves checking' : transfer ? 'saves transfer' : 'saves'} aria-busy={busy}
      onClickCapture={event => {
        if (!choice && event.target instanceof HTMLButtonElement) previous.current = event.target.dataset.source ?? ''
      }}
      onKeyDown={event => {
        if ((choice || running.current) && event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          dismiss()
        }
      }}>
      {choice ? (
        <>
          <Warning/><h2 id="pause-heading">{display(choice.title)}</h2>
          <section className="save-diff">
            {session.hasSave ? <Summary data={session.journalFarm} date={session.savedAt} label="Bản sẽ bị thay"/> :
              <div className="save-summary">{empty ? t('Chưa có nông trại trên máy này.') : display(saveFailure(session))}</div>}
            <Summary data={choice.data} label={choice.source} date={choice.savedAt}/>
          </section>
          <p>{!empty && t("Thay toàn bộ nông trại. Giữ cài đặt máy.")} {display(choice.data.pendingCatch ?
            'Quyết định cá trước khi chơi.' : 'Về menu chính, tiếp tục trong nhà gỗ.')}</p>
          <div className="pair"><button
            className="quiet"
            disabled={busy}
            data-dismiss="" ref={cancel}
            onClick={dismiss}
          >
            {t("Hủy")}
          </button>
          <button className={empty ? 'primary' : 'danger'}
            disabled={busy}
            onClick={() =>
              void run(async () => {
                if (await session.replace(choice.data, choice.albumId)) location.reload()
                else setMessage('Không thể thay bản lưu. Kiểm tra dung lượng và các thẻ đang mở.')
              })
            }
          >
            {empty ? t('Xác nhận nhập') : t("Xác nhận thay thế")}
          </button></div>
        </>
      ) : (
        <>
          <PanelTitle name="chest" title={transfer ? 'Chuyển nông trại' : 'Lưu & khôi phục'} back={()=>{ if(!running.current) back() }}/>
          <div className="pages">
          {transfer && !failed ? <div>
            <strong>{empty ? t('Đã chơi trên trình duyệt? Nhập bản lưu trước khi chơi mới.') :
              t('Ứng dụng và trình duyệt có thể lưu riêng.')}</strong>
            <p>{t('Tệp JSON chỉ mang theo tiến trình, không gồm ảnh và cài đặt.')}</p>
          </div> : <div className="now"><div><strong>{t("Tiến trình")}</strong><p>
            {display(failed
              ? t('Đã dừng ghi.')+' '+display(saveFailure(session))
              : 'Tự lưu khi chơi và sau mỗi giao dịch. Tệp JSON chỉ chứa tiến trình nông trại.')}
          </p></div>
          {failed && <button disabled={busy} onClick={() => location.reload()}>{t("Tải lại")}</button>}
          {!failed && (
            <button data-source="manual" className="primary"
              disabled={busy}
              onClick={() =>
                void run(async () =>
                  setMessage((await session.manualSave()) ? 'Đã lưu nông trại.' : 'Không thể lưu.'),
                )
              }
            >
              {t("Lưu ngay")}
            </button>
          )}
          </div>}
          {!transfer && <strong>{t("Bản lưu trên máy")}</strong>}<div className="pair">
          {session.damaged !== undefined ? (
            <button disabled={busy} onClick={() => download(session.damaged!, 'damaged')}>{t("Xuất dữ liệu lỗi")}</button>
          ) : session.hasSave && (
            <button data-source="export" className={transfer ? 'primary' : undefined}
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
              {t("Xuất bản lưu")}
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
                        return setMessage('Tệp vượt 4 MiB. Chưa nhập dữ liệu.')
                      setChoice({ ...importWorld(await source.text()), source: source.name, title: 'Nhập nông trại?' })
                    })
                }}
              />
              <button data-source="import" className={empty ? 'primary' : undefined} disabled={busy} onClick={() => file.current?.click()}>
                {t("Nhập bản lưu")}
              </button>
            </>
          )}
          </div>
          {!transfer && session.canReplace && <>
            <strong>{t("Khôi phục")}</strong><div className="pair">
              <button data-source="previous" disabled={busy} className="quiet" onClick={() => restore(false)}>
                {t("Bản lưu liền trước")}
              </button>
              <button data-source="checkpoint" disabled={busy} className="quiet" onClick={() => restore(true)}>
                {t("Bản trước khi thay thế")}
              </button></div>
              {cloud?.hasBackup && <button data-source="cloud" disabled={busy} onClick={restoreCloud}>
                {t('Sao lưu đồng bộ')}</button>}
              <button
                data-source="new"
                disabled={busy}
                className="quiet"
                onClick={() => {
                  if (running.current) return
                  setMessage('')
                  setChoice({ title: 'Tạo nông trại mới?', source: 'Nông trại mới', data: createFarm() })
                }}
              >
                {t("Tạo nông trại mới")}
              </button>
            </>
          }
          </div>
        </>
      )}
      <Toast>{display(busy ? 'Đang xử lý…' : message)}</Toast>
    </div>
  )
}
