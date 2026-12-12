import { useEffect, useRef, useState } from 'react'

export function useAdminQuery<T>(key: string, fetcher: () => Promise<T>) {
  const fetcherRef = useRef(fetcher)
  useEffect(() => {
    fetcherRef.current = fetcher
  })

  const [result, setResult] = useState<{
    key: string
    data: T | null
    error: boolean
  }>({ key: '', data: null, error: false })

  useEffect(() => {
    let active = true
    void fetcherRef
      .current()
      .then((data) => {
        if (active) setResult({ key, data, error: false })
      })
      .catch(() => {
        if (active) setResult((prev) => ({ key, data: prev.data, error: true }))
      })
    return () => {
      active = false
    }
  }, [key])

  return {
    data: result.data,
    loading: result.key !== key,
    error: result.error && result.key === key,
  }
}
