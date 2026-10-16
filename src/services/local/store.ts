import { legacyStageForXp } from '@/domain/catGrowth'
import { isCostume } from '@/domain/costume'
import { DEFAULT_MASCOT, isMascot, type MascotId } from '@/domain/mascot'
import { CURRICULUM_VERSION, emptyProgress } from '@/domain/progressModel'
import type { SrsItem } from '@/domain/srs'
import type { AppState } from '../types'
import { itemsById } from './contentService'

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

/**
 * Progres dari kurikulum lama dimulai ulang: unit, pelajaran, tes awal, dan kostum dipakai. XP, streak, kucing,
 * lencana, dan riwayat tetap. Hafalan SRS dipertahankan untuk butir yang masih ada (huruf, kanji, dan kata yang sama).
 */
function resetCurriculum(state: AppState): AppState {
  const user = state.user
  if (!user || (user.contentVersion ?? 1) >= CURRICULUM_VERSION) return state
  const known = (entries: Record<string, SrsItem>) =>
    Object.fromEntries(Object.entries(entries).filter(([id]) => Object.hasOwn(itemsById, id)))
  return {
    ...state,
    user: {
      ...user,
      contentVersion: CURRICULUM_VERSION,
      costume: null,
      onboarding: user.onboarding ? { ...user.onboarding, startUnit: 'u1' } : user.onboarding,
    },
    progress: { ...emptyProgress(), guestLessonUsed: state.progress.guestLessonUsed },
    srs: { items: known(state.srs.items), words: known(state.srs.words ?? {}) },
  }
}

export function migrate(input: AppState): AppState {
  const state = resetCurriculum(input)
  if (!state.user) return state
  let user = state.user
  const mascot: unknown = user.mascot
  if (mascot !== undefined && !isMascot(mascot)) {
    const renamed = typeof mascot === 'string' ? RENAMED_MASCOTS[mascot] : undefined
    user = { ...user, mascot: renamed ?? DEFAULT_MASCOT }
  }
  const costume: unknown = user.costume
  if (costume !== undefined && costume !== null && !isCostume(costume))
    user = { ...user, costume: null }
  // Data dari sebelum kursus diperluas: bentuk kucingnya dihitung dengan batas lama supaya tidak mengecil.
  if (!user.stats.catStage)
    user = { ...user, stats: { ...user.stats, catStage: legacyStageForXp(user.stats.xpTotal) } }
  return user === state.user ? state : { ...state, user }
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
