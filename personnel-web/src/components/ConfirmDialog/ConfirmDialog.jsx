import { useEffect, useState } from 'react'
import errorCode from '../../api/errorCode'
import useT from '../../i18n/useT'

// Asks before a critical action. `request` is { message, run } or null; run() returns a promise,
// the dialog stays open with the error if it fails and closes when it succeeds.
export default function ConfirmDialog({ request, onClose }) {
  const t = useT()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    setError(null)
  }, [request])

  if (!request) {
    return null
  }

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

  function cancel() {
    if (!busy) onClose()
  }

  return (
    <div className="confirm-dialog-overlay" onClick={cancel}>
      <div className="confirm-dialog-modal" onClick={(e) => e.stopPropagation()}>
        <div className="confirm-dialog-header">
          <h2 className="confirm-dialog-title">{t('confirm.title')}</h2>
        </div>
        <div className="confirm-dialog-content">
          <p className="confirm-dialog-message">{request.message}</p>
          {error && <div className="error-message">{t(`errors.${error}`)}</div>}
        </div>
        <div className="confirm-dialog-actions">
          <button className="confirm-dialog-btn confirm-dialog-cancel" onClick={cancel} disabled={busy}>
            {t('common.cancel')}
          </button>
          <button className="confirm-dialog-btn confirm-dialog-confirm" onClick={confirm} disabled={busy}>
            {t('confirm.yes')}
          </button>
        </div>
      </div>
    </div>
  )
}
