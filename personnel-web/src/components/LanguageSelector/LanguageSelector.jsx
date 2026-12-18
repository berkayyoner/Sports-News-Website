import { useDispatch, useSelector } from 'react-redux'
import { LANGUAGES, setLang } from '../../store/settingsSlice'
import useT from '../../i18n/useT'

const NAMES = { tr: 'Türkçe', en: 'English' }

export default function LanguageSelector() {
  const lang = useSelector((s) => s.settings.lang)
  const dispatch = useDispatch()
  const t = useT()

  return (
    <div className="language-selector-wrapper">
      <button
        className="language-selector-trigger"
        aria-label={t('nav.language')}
        title={t('nav.language')}
      >
        {lang.toUpperCase()}
      </button>
      <div className="language-selector-dropdown">
        {LANGUAGES.map((code) => (
          <button
            key={code}
            className={`language-selector-option ${lang === code ? 'active' : ''}`}
            onClick={() => dispatch(setLang(code))}
            aria-label={NAMES[code]}
          >
            {NAMES[code]}
          </button>
        ))}
      </div>
    </div>
  )
}
