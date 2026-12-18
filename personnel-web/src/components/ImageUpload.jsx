import { useRef, useState } from 'react'
import api, { fileUrl } from '../api/client'
import errorCode from '../api/errorCode'
import useT from '../i18n/useT'
import { ImageIcon } from './Icons'

// Uploads a picture to the API and reports its address. `onUploaded(url)` gets called once per file.
export default function ImageUpload({ onUploaded, multiple = false, label }) {
  const t = useT()
  const input = useRef(null)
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
    <span className="upload">
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} onChange={pick} hidden />
      <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => input.current.click()}>
        <ImageIcon size={18} />{busy ? t('upload.busy') : label || t('upload.choose')}
      </button>
      {error && <small className="form-error" role="alert">{t(`errors.${error}`)}</small>}
    </span>
  )
}

// small preview next to an address field
export function Thumb({ url }) {
  if (!url) return null
  return <img className="thumb" src={fileUrl(url)} alt="" />
}
