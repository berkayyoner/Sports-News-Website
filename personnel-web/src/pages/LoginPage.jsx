import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { login } from '../store/authSlice'
import useT from '../i18n/useT'

// No sign-up here, accounts are created by staff with the right permission.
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
    <main className="login">
      <section className="auth-card">
        <img src="/logo.svg" alt="" />
        <h1>{t('auth.title')}</h1>

        <form onSubmit={submit} className="form">
          <label>
            {t('auth.email')}
            <input type="email" name="email" value={form.email} onChange={change} required autoFocus autoComplete="email" />
          </label>
          <label>
            {t('auth.password')}
            <input type="password" name="password" value={form.password} onChange={change} required autoComplete="current-password" />
          </label>

          {error && <p className="form-error" role="alert">{t(`errors.${error}`)}</p>}

          <button className="btn" type="submit" disabled={loading}>{t('auth.login')}</button>
        </form>
      </section>
    </main>
  )
}
