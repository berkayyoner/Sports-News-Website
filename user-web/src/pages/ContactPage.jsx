import { useSelector } from 'react-redux'
import contact from '../content/contact.json'

export default function ContactPage() {
  const lang = useSelector((s) => s.settings.lang)
  const content = contact[lang] || contact.tr
  return (
    <article className="info-page">
      <h1>{content.title}</h1>
      <p>{content.intro}</p>
      <dl className="contact-list">
        {content.rows.map((row) => (
          <div key={row.label}>
            <dt>{row.label}</dt>
            <dd><a href={row.href}>{row.value}</a></dd>
          </div>
        ))}
      </dl>
      <p className="muted">{content.note}</p>
    </article>
  )
}
