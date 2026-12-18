import { useState } from 'react'
import api from '../../api/client'
import errorCode from '../../api/errorCode'
import useT from '../../i18n/useT'

// File input that uploads the picture to the API as soon as it is chosen and reports its
// address. `onUploaded(url)` gets called once per file.
export default function ImageUpload({ onUploaded, multiple = false, disabled = false, id }) {
  const t = useT()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  async function pick(e) {
    const files = [...e.target.files]
    e.target.value = ''
    if (!files.length) return
    setBusy(true)
    setError(null)
    try {
      // one after the other so the pictures keep the order they were chosen in
      for (const file of files) {
        const body = new FormData()
        body.append('file', file)
        const { data } = await api.post('/api/manage/images', body)
        onUploaded(data.url)
      }
    } catch (err) {
      setError(errorCode(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <input
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={multiple}
        onChange={pick}
        disabled={busy || disabled}
        className="file-input"
      />
      {busy && <div className="uploading">{t('upload.busy')}</div>}
      {error && <span className="field-error">{t(`errors.${error}`)}</span>}
    </>
  )
}
