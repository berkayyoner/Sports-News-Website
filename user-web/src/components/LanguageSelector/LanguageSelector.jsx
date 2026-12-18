import { useDispatch, useSelector } from 'react-redux'
import { LANGUAGES, setLang } from '../../store/settingsSlice'
import useT from '../../i18n/useT'
import './LanguageSelector.css'

// Full native names for each supported UI language (the short code is shown
// alongside, e.g. "EN - English").
const LANGUAGE_NAMES = {
  tr: 'Türkçe',
  en: 'English',
}

function LanguageSelector() {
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
        {LANGUAGES.map((langCode) => (
          <button
            key={langCode}
            className={`language-selector-option ${lang === langCode ? 'active' : ''}`}
            onClick={() => dispatch(setLang(langCode))}
            aria-label={LANGUAGE_NAMES[langCode]}
          >
            {`${langCode.toUpperCase()} - ${LANGUAGE_NAMES[langCode]}`}
          </button>
        ))}
      </div>
    </div>
  )
}

export default LanguageSelector
