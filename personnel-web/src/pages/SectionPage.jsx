import useT from '../i18n/useT'

// Shown for sections whose own screen is not there yet.
export default function SectionPage({ section }) {
  const t = useT()
  return (
    <section>
      <h1>{t(`sections.${section.key}`)}</h1>
      <p className="muted">{t('common.comingSoon')}</p>
    </section>
  )
}
