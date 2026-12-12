import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { login } from '../store/authSlice'
import useT from '../i18n/useT'
import { CloseIcon } from '../components/Icons'
import previousPage from './previousPage'

export default function LoginPage() {
  const t = useT()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const loading = useSelector((s) => s.auth.loading)
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState(null)

  const from = previousPage(location)

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function submit(e) {
    e.preventDefault()
    setError(null)
    const result = await dispatch(login(form))
    if (login.fulfilled.match(result)) navigate(from, { replace: true })
    else setError(result.payload)
  }

  return (
    <section className="auth-card">
      <button className="icon-btn auth-close" onClick={() => navigate(from)} aria-label={t('auth.close')}>
        <CloseIcon />
      </button>
      <h1>{t('auth.loginTitle')}</h1>

      <form onSubmit={submit} className="form">
        <label>
          {t('auth.email')}
          <input type="email" name="email" value={form.email} onChange={change} required autoComplete="email" />
        </label>
        <label>
          {t('auth.password')}
          <input type="password" name="password" value={form.password} onChange={change} required autoComplete="current-password" />
        </label>

        {error && <p className="form-error">{t(`errors.${error}`)}</p>}

        <button className="btn" type="submit" disabled={loading}>{t('auth.login')}</button>
      </form>

      <p className="auth-switch">
        {t('auth.noAccount')} <Link to="/register" state={{ from }}>{t('auth.register')}</Link>
      </p>
    </section>
  )
}
