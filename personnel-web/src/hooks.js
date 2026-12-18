import { useCallback, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import errorCode from './api/errorCode'

// Runs `load` when the deps change and keeps the result. `reload` runs it again,
// e.g. after something in the list was deleted.
export function useLoad(load, deps) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const [round, setRound] = useState(0)

  useEffect(() => {
    let active = true
    setState((s) => ({ ...s, error: null, loading: true }))
    load().then(
      (data) => active && setState({ data, error: null, loading: false }),
      (e) => active && setState({ data: null, error: errorCode(e), loading: false }),
    )
    return () => {
      active = false
    }
  }, [...deps, round])

  const reload = useCallback(() => setRound((r) => r + 1), [])
  return { ...state, reload }
}

// can('NEWS_EDIT') -> whether the signed-in staff member has that permission
export function useCan() {
  const permissions = useSelector((s) => s.auth.user.permissions)
  return (permission) => permissions.includes(permission)
}

export function useFormatDate() {
  const lang = useSelector((s) => s.settings.lang)
  return (iso) =>
    iso
      ? new Date(iso).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' })
      : '-'
}

// text of a search box that is passed on once typing pauses, e.g. to put it in the address
export function useSearchText(current, onSearch) {
  const [text, setText] = useState(current)

  useEffect(() => {
    if (text.trim() === current) return
    const timer = setTimeout(() => onSearch(text.trim()), 350)
    return () => clearTimeout(timer)
  }, [text])

  return [text, setText]
}
