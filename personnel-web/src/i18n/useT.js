import { useSelector } from 'react-redux'
import tr from './tr.json'
import en from './en.json'

const dictionaries = { tr, en }

// t('nav.search') -> text for the current language, falls back to Turkish, then to the key
export default function useT() {
  const lang = useSelector((s) => s.settings.lang)
  return (key) => lookup(dictionaries[lang], key) ?? lookup(tr, key) ?? key
}

function lookup(dict, key) {
  return key.split('.').reduce((node, part) => node?.[part], dict)
}
