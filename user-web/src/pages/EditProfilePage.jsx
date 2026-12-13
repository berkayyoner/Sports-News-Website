import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import api from '../api/client'
import errorCode from '../api/errorCode'
import { profileSaved } from '../store/authSlice'
import useT from '../i18n/useT'
import Avatar from '../components/Avatar'
import { CameraIcon, PlusIcon, TrashIcon } from '../components/Icons'
import { PLATFORMS } from '../components/socialPlatforms'

const MAX_PHOTO_BYTES = 2 * 1024 * 1024
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const BIO_LIMIT = 500

export default function EditProfilePage() {
  const t = useT()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const token = useSelector((s) => s.auth.token)
  const me = useSelector((s) => s.auth.user)
  const [form, setForm] = useState(null)
  const [photoUrl, setPhotoUrl] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const fileInput = useRef(null)

  useEffect(() => {
    if (!me) return
    api
      .get(`/api/profiles/${me.id}`)
      .then(({ data }) => {
        setForm({ fullName: data.fullName, bio: data.bio || '', socialLinks: data.socialLinks })
        setPhotoUrl(data.photoUrl)
      })
      .catch((e) => setError(errorCode(e)))
  }, [me?.id])

  if (!token) return <Navigate to="/login" state={{ from: '/profile/edit' }} replace />
  if (!form) {
    return error ? <p className="form-error">{t(`errors.${error}`)}</p> : <p className="loading">{t('common.loading')}</p>
  }

  const usedPlatforms = form.socialLinks.map((l) => l.platform)
  const freePlatforms = Object.keys(PLATFORMS).filter((p) => !usedPlatforms.includes(p))

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function changeLink(index, field, value) {
    const socialLinks = form.socialLinks.map((l, i) => (i === index ? { ...l, [field]: value } : l))
    setForm({ ...form, socialLinks })
  }

  function addLink() {
    setForm({ ...form, socialLinks: [...form.socialLinks, { platform: freePlatforms[0], url: '' }] })
  }

  function removeLink(index) {
    setForm({ ...form, socialLinks: form.socialLinks.filter((_, i) => i !== index) })
  }

  // the photo is saved right away, separately from the rest of the form
  async function uploadPhoto(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    if (!PHOTO_TYPES.includes(file.type)) return setError('UNSUPPORTED_FILE_TYPE')
    if (file.size > MAX_PHOTO_BYTES) return setError('FILE_TOO_LARGE')

    const body = new FormData()
    body.append('file', file)
    await sendPhoto(() => api.post('/api/profiles/me/photo', body))
  }

  async function sendPhoto(request) {
    setError(null)
    setBusy(true)
    try {
      const { data } = await request()
      setPhotoUrl(data.photoUrl)
      dispatch(profileSaved(data))
    } catch (e) {
      setError(errorCode(e))
    } finally {
      setBusy(false)
    }
  }

  async function submit(e) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const { data } = await api.put('/api/profiles/me', form)
      dispatch(profileSaved(data))
      navigate(`/profile/${data.id}`)
    } catch (e) {
      setError(errorCode(e))
      setBusy(false)
    }
  }

  return (
    <section className="edit-profile">
      <h1>{t('profile.editTitle')}</h1>

      <div className="photo-row">
        <Avatar name={form.fullName} photoUrl={photoUrl} size={96} />
        <div className="photo-actions">
          <button type="button" className="btn btn-outline" onClick={() => fileInput.current.click()} disabled={busy}>
            <CameraIcon size={16} />
            {t('profile.changePhoto')}
          </button>
          {photoUrl && (
            <button
              type="button"
              className="link-btn"
              onClick={() => sendPhoto(() => api.delete('/api/profiles/me/photo'))}
              disabled={busy}
            >
              {t('profile.removePhoto')}
            </button>
          )}
          <small>{t('profile.photoHint')}</small>
        </div>
        <input ref={fileInput} type="file" accept={PHOTO_TYPES.join(',')} onChange={uploadPhoto} hidden />
      </div>

      <form onSubmit={submit} className="form">
        <label>
          {t('auth.fullName')}
          <input type="text" name="fullName" value={form.fullName} onChange={change} required maxLength={100} />
        </label>
        <label>
          {t('profile.bio')}
          <textarea name="bio" value={form.bio} onChange={change} maxLength={BIO_LIMIT} rows={4} />
          <small className="counter">{form.bio.length} / {BIO_LIMIT}</small>
        </label>

        <fieldset className="links">
          <legend>{t('profile.socialLinks')}</legend>
          {form.socialLinks.map((link, index) => (
            <div className="link-row" key={index}>
              <select
                value={link.platform}
                onChange={(e) => changeLink(index, 'platform', e.target.value)}
                aria-label={t('profile.platform')}
              >
                {/* this row's own platform plus the ones nobody uses yet */}
                {Object.keys(PLATFORMS)
                  .filter((p) => p === link.platform || freePlatforms.includes(p))
                  .map((p) => (
                    <option key={p} value={p}>{PLATFORMS[p].name}</option>
                  ))}
              </select>
              <input
                type="url"
                value={link.url}
                onChange={(e) => changeLink(index, 'url', e.target.value)}
                placeholder="https://"
                pattern="https?://\S+"
                required
                maxLength={255}
                aria-label={t('profile.linkAddress')}
              />
              <button type="button" className="icon-btn" onClick={() => removeLink(index)} aria-label={t('profile.removeLink')} title={t('profile.removeLink')}>
                <TrashIcon size={18} />
              </button>
            </div>
          ))}
          {freePlatforms.length > 0 && (
            <button type="button" className="link-btn add-link" onClick={addLink}>
              <PlusIcon size={16} />
              {t('profile.addLink')}
            </button>
          )}
        </fieldset>

        {error && <p className="form-error">{t(`errors.${error}`)}</p>}

        <div className="form-actions">
          <button type="button" className="btn btn-outline" onClick={() => navigate(`/profile/${me.id}`)}>
            {t('common.cancel')}
          </button>
          <button className="btn" type="submit" disabled={busy}>{t('common.save')}</button>
        </div>
      </form>
    </section>
  )
}
