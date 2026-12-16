import type { Page } from './base.ts'
import fukuokaMap from '../../content/migrations/fukuoka-v10.json' with { type: 'json' }
import { newUser } from '../../src/services/local/defaults.ts'
import { initialState } from '../../src/services/local/store.ts'
import type { AppState } from '../../src/services/types.ts'
import { gradeKanaAttempt, kanaQuestions, KANA_GROUPS } from '../../src/domain/kanaGate.ts'

export type Account = 'new' | 'migrated'

export function passedKana() {
  const answers = kanaQuestions(KANA_GROUPS).map(({ answer }) => answer)
  return {
    ...gradeKanaAttempt(undefined, KANA_GROUPS, answers).progress,
    choseStart: true as const,
  }
}

export async function seedVerifiedKana(page: Page) {
  await page.waitForURL('/kana')
  await page.evaluate((kana) => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    state.progress.kana = { ...kana, choseStart: undefined }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  }, passedKana())
  await page.goto('/persiapan-kana')
  // Owner's milestone flow (30 Nov): result → Paw unlock → Atum's path choices.
  await page.locator('[data-milestone-step="score"] button').click()
  await page.locator('[data-milestone-step="unlock"] button').click()
}

export function accountState(account: Account, now = Date.now()): AppState {
  const state = initialState()
  state.auth = { status: 'guest', provider: null }
  state.user = newUser(now)
  state.user.displayName = 'Rina'
  state.progress.kana = passedKana()
  state.user.onboarding = {
    reason: 'kerja',
    dailyGoal: 2,
    kana: 'none',
    startUnit: account === 'new' ? 'f-u1' : 'k1-u1',
    completedAt: now,
  }
  Object.assign(state.user.settings, {
    autoAudio: false,
    music: false,
    sfx: false,
    arrivals: ['fukuoka'],
    romajiNotice: true,
    tourSeen: true,
  })
  if (account === 'migrated') {
    // Sejak reset rilis N5 (versi 12) data versi lama tidak pernah dimuat lagi (lihat reset.spec.ts). Varian ini kini
    // akun versi sekarang yang masih membawa kunci progres dan hafalan lama, yang harus diabaikan dengan aman.
    for (let u = 1; u <= 4; u++) {
      state.progress.units[`k1-u${u}`] = { status: 'completed' }
      for (let l = 1; l <= 4; l++)
        state.progress.lessons[`k1-u${u}-l${l}`] = {
          completedAt: now - 86_400_000,
          bestAccuracy: 0.9,
          timesCompleted: 1,
          sessionsDone: 3,
        }
    }
    for (const id of new Set(Object.values(fukuokaMap.oldLessons).flat()))
      state.srs.items[id] = { lvl: 2, due: now - 1, ok: 3, ng: 1, last: now - 86_400_000 }
  }
  return state
}

export async function seedAccount(page: Page, state: AppState) {
  await page.addInitScript((state) => {
    if (sessionStorage.getItem('account-seeded')) return
    localStorage.setItem('atum:v1', JSON.stringify(state))
    sessionStorage.setItem('account-seeded', '1')
  }, state)
}

/** Admin melihat progres asli akun (saklar "Semua huruf & kata dipelajari" mati), untuk tes yang mengukur progres. */
export async function realProgressView(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('atum:prefs', JSON.stringify({ adminAllLearned: false }))
  })
}
