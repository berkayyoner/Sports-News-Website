import { useEffect, useRef, useState } from 'react'
import errorCode from '../api/errorCode'
import useT from '../i18n/useT'

// Asks before a critical action. `request` is { message, run } or null; run() returns a promise,
// the dialog stays open with the error if it fails and closes when it succeeds.
export default function ConfirmDialog({ request, onClose }) {
  const t = useT()
  const ref = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const dialog = ref.current
    if (request && !dialog.open) {
      setError(null)
      dialog.showModal()
    }
    if (!request && dialog.open) dialog.close()
  }, [request])

  async function confirm() {
    setBusy(true)
    setError(null)
    try {
      await request.run()
      onClose()
    } catch (e) {
      setError(errorCode(e))
    } finally {
      setBusy(false)
    }
  }

  function cancel(e) {
    // Esc fires "cancel", keep the dialog in sync with the state
    e?.preventDefault()
    if (!busy) onClose()
  }

  return (
    <dialog ref={ref} className="dialog" onCancel={cancel} aria-labelledby="confirm-title">
      <h2 id="confirm-title">{t('confirm.title')}</h2>
      <p>{request?.message}</p>
      {error && <p className="form-error" role="alert">{t(`errors.${error}`)}</p>}
      <div className="dialog-actions">
        <button className="btn btn-ghost" onClick={() => cancel()} disabled={busy}>{t('common.cancel')}</button>
        <button className="btn btn-danger" onClick={confirm} disabled={busy} autoFocus>{t('confirm.yes')}</button>
      </div>
    </dialog>
  )
}
