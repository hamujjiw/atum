import { useCallback, useEffect, useState } from 'react'

type AsyncState<T> =
  | { status: 'loading'; data: null }
  | { status: 'ready'; data: T }
  | { status: 'failed'; data: null }

const LOADING: { status: 'loading'; data: null } = { status: 'loading', data: null }

export function useAsync<T>(load: () => Promise<T>, deps: unknown[]) {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<{ deps: unknown[]; attempt: number; result: AsyncState<T> }>(
    () => ({ deps, attempt: 0, result: LOADING }),
  )

  useEffect(() => {
    let active = true
    const snapshot = deps
    load()
      .then(
        (data) =>
          active && setState({ deps: snapshot, attempt, result: { status: 'ready', data } }),
      )
      .catch(
        () =>
          active && setState({ deps: snapshot, attempt, result: { status: 'failed', data: null } }),
      )
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt])

  const retry = useCallback(() => {
    setAttempt((value) => value + 1)
  }, [])

  const same =
    state.attempt === attempt &&
    state.deps.length === deps.length &&
    deps.every((value, index) => Object.is(value, state.deps[index]))
  const current: AsyncState<T> = same ? state.result : LOADING

  return { ...current, retry }
}
