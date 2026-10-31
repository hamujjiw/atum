import { legacyStageForXp } from '@/domain/catGrowth'
import { isCostume } from '@/domain/costume'
import { DEFAULT_MASCOT, isMascot, type MascotId } from '@/domain/mascot'
import { CURRICULUM_VERSION, emptyProgress, RESET_BEFORE_VERSION } from '@/domain/progressModel'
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

/**
 * Progres dari versi kurikulum lama dimulai ulang: unit, pelajaran, tes awal, hafalan SRS, dan kostum dihapus,
 * dan onboarding dikosongkan supaya pengguna mengisinya lagi lalu mengulang tes penempatan. XP, streak, kucing,
 * lencana, dan riwayat tetap.
 */
function resetCurriculum(state: AppState): AppState {
  const user = state.user
  if (!user || (user.contentVersion ?? 1) >= RESET_BEFORE_VERSION) return state
  return {
    ...state,
    user: {
      ...user,
      contentVersion: CURRICULUM_VERSION,
      costume: null,
      onboarding: null,
    },
    progress: { ...emptyProgress(), guestLessonUsed: state.progress.guestLessonUsed },
    srs: { items: {}, words: {}, kanji: {} },
  }
}

/**
 * Versi 8: tiap kota satu tingkat. Isi Kota 1 lama (`u1` sampai `u16`) kini Kota 2 Hiroshima dan rancangan
 * Hiroshima lama kini Kota 3 Okayama. Yang sudah belajar di isi lama mendapat tiket Hiroshima supaya langsung lanjut
 * di sana, dan yang dulu sudah punya tiket Hiroshima (menamatkan Kota 1 lama) ikut mendapat tiket Okayama.
 */
function shiftCities(state: AppState): AppState {
  const user = state.user
  if (!user || (user.contentVersion ?? 1) >= CURRICULUM_VERSION) return state
  const { progress } = state
  const units = { ...progress.units }
  const oldTicket = units['tiket-hiroshima']
  const started =
    Boolean(progress.placement?.result) ||
    Object.keys(progress.lessons).some((id) => /^u\d+-/.test(id)) ||
    Object.keys(units).some((id) => /^(u\d+|tahap-[1-8]-ujian)$/.test(id))
  if (oldTicket?.status === 'completed') units['tiket-okayama'] = oldTicket
  if (started) units['tiket-hiroshima'] = { status: 'completed' }
  return {
    ...state,
    user: { ...user, contentVersion: CURRICULUM_VERSION },
    progress: { ...progress, units },
  }
}

export function migrate(input: AppState): AppState {
  const state = shiftCities(resetCurriculum(input))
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
