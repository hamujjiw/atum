import { useSyncExternalStore } from 'react'
import { appStore } from '@/services'
import type { AppState } from '@/services/types'

export function useAppState(): AppState {
  return useSyncExternalStore(appStore.subscribe, appStore.getState, appStore.getState)
}
