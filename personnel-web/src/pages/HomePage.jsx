import { Link } from 'react-router-dom'
import useT from '../i18n/useT'

export default function HomePage({ user, sections }) {
  const t = useT()
  return (
    <section>
      <h1>{t('home.welcome')}, {user.fullName}</h1>
      <p className="muted">{t(sections.length ? 'home.pick' : 'home.noPermission')}</p>
      <ul className="section-cards">
        {sections.map(({ key, path, Icon }) => (
          <li key={key}>
            <Link to={path}>
              <Icon size={26} />
              <strong>{t(`sections.${key}`)}</strong>
              <span>{t(`sectionHints.${key}`)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
