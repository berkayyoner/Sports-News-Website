import { useSelector } from 'react-redux'
import about from '../content/about.json'
import privacy from '../content/privacy.json'
import terms from '../content/terms.json'

// Static pages, the texts live in src/content so they can be changed without touching the code.
export const INFO_PAGES = { about, privacy, terms }

export default function InfoPage({ page }) {
  const lang = useSelector((s) => s.settings.lang)
  const content = INFO_PAGES[page][lang] || INFO_PAGES[page].tr
  return (
    <article className="info-page">
      <h1>{content.title}</h1>
      {content.sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          <p>{section.text}</p>
        </section>
      ))}
    </article>
  )
}
