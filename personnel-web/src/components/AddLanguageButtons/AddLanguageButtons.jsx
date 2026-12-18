import useT from '../../i18n/useT'
import CloseIcon from '../Icons/CloseIcon'

function PlusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  )
}

// One "Add <language>" button per optional language that is not open yet.
export default function AddLanguageButtons({ optionalLanguages, active, onAdd }) {
  const t = useT()

  const available = optionalLanguages.filter((code) => !active.includes(code))
  if (available.length === 0) return null

  return (
    <div className="add-language-buttons">
      {available.map((code) => (
        <button key={code} type="button" className="btn-secondary add-language-button" onClick={() => onAdd(code)}>
          <PlusIcon />
          {t('languages.add').replace('{language}', t(`languages.${code}`))}
        </button>
      ))}
    </div>
  )
}

// Small round X in the header of an opened optional language box.
export function RemoveLanguageButton({ langCode, onRemove }) {
  const t = useT()
  const label = t('languages.remove').replace('{language}', t(`languages.${langCode}`))

  return (
    <button type="button" className="language-remove-button" onClick={onRemove} aria-label={label} title={label}>
      <CloseIcon />
    </button>
  )
}
