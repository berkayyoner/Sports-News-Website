import { useCallback, useEffect, useState } from 'react'
import api from './client'
import errorCode from './errorCode'

// GET a path and keep the last answer on screen until the next one arrives.
export default function useFetch(path) {
  const [state, setState] = useState({ data: null, error: null })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let cancelled = false
    api
      .get(path)
      .then(({ data }) => !cancelled && setState({ data, error: null }))
      .catch((e) => !cancelled && setState({ data: null, error: errorCode(e) }))
    return () => { cancelled = true }
  }, [path, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return { ...state, reload }
}
