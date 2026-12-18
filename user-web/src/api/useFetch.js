import { useCallback, useEffect, useState } from 'react'
import api from './client'
import errorCode from './errorCode'

// GET a path and keep the last answer on screen until the next one arrives.
// loading is true while the answer on screen belongs to an earlier path.
export default function useFetch(path) {
  const [state, setState] = useState({ path: null, data: null, error: null })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let cancelled = false
    api
      .get(path)
      .then(({ data }) => !cancelled && setState({ path, data, error: null }))
      .catch((e) => !cancelled && setState({ path, data: null, error: errorCode(e) }))
    return () => { cancelled = true }
  }, [path, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return { data: state.data, error: state.error, loading: state.path !== path, reload }
}
