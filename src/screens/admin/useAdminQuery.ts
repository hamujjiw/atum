import { useCallback, useEffect, useRef, useState } from 'react'

function toErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim()) return error.message.trim()
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const msg = String((error as { message: unknown }).message ?? '').trim()
    if (msg) return msg
  }
  return ''
}

function toErrorCode(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = String((error as { code: unknown }).code ?? '').trim()
    if (code) return code
  }
  return ''
}

export function useAdminQuery<T>(key: string, fetcher: () => Promise<T>) {
  const fetcherRef = useRef(fetcher)
  useEffect(() => {
    fetcherRef.current = fetcher
  })

  const [nonce, setNonce] = useState(0)
  const requestKey = `${key}#${nonce}`

  const [result, setResult] = useState<{
    key: string
    data: T | null
    error: boolean
    errorMessage: string | null
    errorCode: string | null
  }>({ key: '', data: null, error: false, errorMessage: null, errorCode: null })

  useEffect(() => {
    let active = true
    void fetcherRef
      .current()
      .then((data) => {
        if (active) {
          setResult({ key: requestKey, data, error: false, errorMessage: null, errorCode: null })
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setResult((prev) => ({
            key: requestKey,
            data: prev.data,
            error: true,
            errorMessage: toErrorMessage(err) || null,
            errorCode: toErrorCode(err) || null,
          }))
        }
      })
    return () => {
      active = false
    }
  }, [requestKey])

  const reload = useCallback(() => setNonce((n) => n + 1), [])
  const hasError = result.error && result.key === requestKey

  return {
    data: result.data,
    loading: result.key !== requestKey,
    error: hasError,
    errorMessage: hasError ? result.errorMessage : null,
    errorCode: hasError ? result.errorCode : null,
    stale: hasError && result.data !== null,
    reload,
  }
}
