import { useState } from 'react'
import useT from '../i18n/useT'
import { SearchIcon } from './Icons'

// Search box over the account lists, sends the text when submitted.
export default function SearchForm({ value, onSearch, placeholder }) {
  const t = useT()
  const [text, setText] = useState(value)

  function submit(e) {
    e.preventDefault()
    onSearch(text.trim())
  }

  return (
    <form className="search" role="search" onSubmit={submit}>
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      <button type="submit" aria-label={t('common.search')} title={t('common.search')}>
        <SearchIcon size={18} />
      </button>
    </form>
  )
}
