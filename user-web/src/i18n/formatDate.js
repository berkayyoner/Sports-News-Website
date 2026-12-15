const LOCALES = { tr: 'tr-TR', en: 'en-GB' }

export default function formatDate(value, lang, options = { day: 'numeric', month: 'long', year: 'numeric' }) {
  return new Date(value).toLocaleDateString(LOCALES[lang], options)
}
