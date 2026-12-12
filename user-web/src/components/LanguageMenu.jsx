import { useDispatch, useSelector } from 'react-redux'
import { LANGUAGES, setLang } from '../store/settingsSlice'
import useT from '../i18n/useT'
import { GlobeIcon } from './Icons'

const NAMES = { tr: 'Türkçe', en: 'English' }

// Opens on hover (and on focus for keyboard users), lists languages under the button.
export default function LanguageMenu() {
  const lang = useSelector((s) => s.settings.lang)
  const dispatch = useDispatch()
  const t = useT()

  return (
    <div className="dropdown">
      <button className="icon-btn lang-btn" aria-label={t('nav.language')} title={t('nav.language')}>
        <GlobeIcon size={18} />
        <span>{lang.toUpperCase()}</span>
      </button>
      <div className="dropdown-menu">
        {LANGUAGES.map((code) => (
          <button
            key={code}
            className={code === lang ? 'active' : ''}
            onClick={() => dispatch(setLang(code))}
          >
            {NAMES[code]}
          </button>
        ))}
      </div>
    </div>
  )
}
