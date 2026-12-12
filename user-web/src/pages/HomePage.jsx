import useT from '../i18n/useT'

export default function HomePage() {
  const t = useT()
  return (
    <section className="home">
      <img className="home-logo" src="/logo.png" alt="Sadece Beşiktaş" />
      <h1 className="home-title">{t('home.comingSoon')}</h1>
    </section>
  )
}
