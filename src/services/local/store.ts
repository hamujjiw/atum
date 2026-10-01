import { DEFAULT_MASCOT, isMascot, type MascotId } from '@/domain/mascot'
import { emptyProgress } from '@/domain/progressModel'
import type { AppState } from '../types'

const KEY = 'atum:v1'

export function initialState(): AppState {
  return {
    auth: { status: 'signedOut', provider: null },
    user: null,
    progress: emptyProgress(),
    srs: { items: {} },
    demo: { homeStatus: 'normal' },
  }
}

/** Maskot yang sudah diganti: Pungkuk kini Ace. Maskot lain yang tidak dikenal kembali ke Atum. */
const RENAMED_MASCOTS: Record<string, MascotId> = { pungkuk: 'ace' }

export function migrate(state: AppState): AppState {
  const mascot: unknown = state.user?.mascot
  if (!state.user || mascot === undefined || isMascot(mascot)) return state
  const renamed = typeof mascot === 'string' ? RENAMED_MASCOTS[mascot] : undefined
  return { ...state, user: { ...state.user, mascot: renamed ?? DEFAULT_MASCOT } }
}

function load(): AppState {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return initialState()
    return migrate({ ...initialState(), ...(JSON.parse(raw) as AppState) })
  } catch {
    return initialState()
  }
}

let state = load()
const listeners = new Set<() => void>()

function save() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Penyimpanan penuh atau diblokir: aplikasi tetap jalan, hanya tidak tersimpan.
  }
}

export const store = {
  getState: () => state,
  setState(update: (current: AppState) => AppState) {
    state = update(state)
    save()
    listeners.forEach((listener) => listener())
  },
  replace(next: AppState) {
    state = next
    save()
    listeners.forEach((listener) => listener())
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}
