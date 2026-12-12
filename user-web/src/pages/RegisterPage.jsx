import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { register } from '../store/authSlice'
import useT from '../i18n/useT'
import { CloseIcon } from '../components/Icons'
import previousPage from './previousPage'
import terms from '../content/terms.json'

const EMPTY = { fullName: '', email: '', password: '', passwordAgain: '', acceptTerms: false }

export default function RegisterPage() {
  const t = useT()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const lang = useSelector((s) => s.settings.lang)
  const loading = useSelector((s) => s.auth.loading)
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState(null)
  const [showTerms, setShowTerms] = useState(false)

  const from = previousPage(location)
  const termsText = terms[lang] || terms.tr

  function change(e) {
    const { name, type, checked, value } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  // check what we can here, the API repeats these checks anyway
  function validate() {
    if (form.password.length < 6) return 'PASSWORD_SHORT'
    if (form.password !== form.passwordAgain) return 'PASSWORD_MISMATCH'
    if (!form.acceptTerms) return 'TERMS_NOT_ACCEPTED'
    return null
  }

  async function submit(e) {
    e.preventDefault()
    const problem = validate()
    setError(problem)
    if (problem) return

    const { passwordAgain, ...body } = form
    const result = await dispatch(register(body))
    if (register.fulfilled.match(result)) navigate(from, { replace: true })
    else setError(result.payload)
  }

  return (
    <section className="auth-card">
      <button className="icon-btn auth-close" onClick={() => navigate(from)} aria-label={t('auth.close')}>
        <CloseIcon />
      </button>
      <h1>{t('auth.registerTitle')}</h1>

      <form onSubmit={submit} className="form">
        <label>
          {t('auth.fullName')}
          <input type="text" name="fullName" value={form.fullName} onChange={change} required maxLength={100} autoComplete="name" />
        </label>
        <label>
          {t('auth.email')}
          <input type="email" name="email" value={form.email} onChange={change} required autoComplete="email" />
        </label>
        <label>
          {t('auth.password')}
          <input type="password" name="password" value={form.password} onChange={change} required autoComplete="new-password" />
        </label>
        <label>
          {t('auth.passwordAgain')}
          <input type="password" name="passwordAgain" value={form.passwordAgain} onChange={change} required autoComplete="new-password" />
        </label>

        <label className="checkbox">
          <input type="checkbox" name="acceptTerms" checked={form.acceptTerms} onChange={change} />
          <span>{t('auth.acceptTerms')}</span>
        </label>
        <button type="button" className="link-btn" onClick={() => setShowTerms(!showTerms)} aria-expanded={showTerms}>
          {showTerms ? t('auth.hideTerms') : t('auth.showTerms')}
        </button>
        {showTerms && (
          <div className="terms">
            <h2>{termsText.title}</h2>
            {termsText.sections.map((section) => (
              <div key={section.heading}>
                <h3>{section.heading}</h3>
                <p>{section.text}</p>
              </div>
            ))}
          </div>
        )}

        {error && <p className="form-error">{t(`errors.${error}`)}</p>}

        <button className="btn" type="submit" disabled={loading}>{t('auth.register')}</button>
      </form>

      <p className="auth-switch">
        {t('auth.haveAccount')} <Link to="/login" state={{ from }}>{t('auth.login')}</Link>
      </p>
    </section>
  )
}
