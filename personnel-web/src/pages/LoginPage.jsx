import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { login } from '../store/authSlice'
import useT from '../i18n/useT'
import NavBar from '../components/NavBar/NavBar'

// No sign-up here, accounts are created by staff with the right permission.
// On wide screens the page is two columns, the brand panel and the sign-in form.
export default function LoginPage() {
  const t = useT()
  const dispatch = useDispatch()
  const { loading, error } = useSelector((s) => s.auth)
  const [form, setForm] = useState({ email: '', password: '' })

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function submit(e) {
    e.preventDefault()
    dispatch(login(form))
  }

  return (
    <div className="login-page">
      <section className="login-brand">
        <div className="login-brand-content">
          <img src="/logo.svg" alt="Sports News" className="login-brand-logo" />
          <h2 className="login-brand-name">Sports News</h2>
          <p className="login-brand-subtitle">{t('auth.brandSubtitle')}</p>
          <span className="login-brand-rule" aria-hidden="true" />
        </div>
      </section>

      <div className="login-main">
        <div className="login-toolbar">
          <NavBar variant="login" />
        </div>

        <div className="login-form-area">
          <div className="login-box">
            <h1 className="login-title">{t('auth.title')}</h1>

            <form className="login-form" onSubmit={submit}>
              <div className="form-group">
                <label htmlFor="email" className="form-label">{t('auth.email')}</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="form-input"
                  value={form.email}
                  onChange={change}
                  required
                  autoFocus
                  autoComplete="email"
                />
              </div>

              <div className="form-group">
                <label htmlFor="password" className="form-label">{t('auth.password')}</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  className="form-input"
                  value={form.password}
                  onChange={change}
                  required
                  autoComplete="current-password"
                />
              </div>

              {error && <span className="form-error">{t(`errors.${error}`)}</span>}

              <button type="submit" className="login-button" disabled={loading}>
                {loading ? t('auth.loggingIn') : t('auth.login')}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
