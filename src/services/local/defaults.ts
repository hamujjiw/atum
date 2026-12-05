import { CLOSET_VERSION, emptyCloset } from '@/domain/closet'
import { CURRICULUM_VERSION } from '@/domain/progressModel'
import type { UserDoc } from '../types'

export function newUser(now: number): UserDoc {
  return {
    displayName: null,
    provider: null,
    email: null,
    createdAt: now,
    contentVersion: CURRICULUM_VERSION,
    onboarding: null,
    // Akun baru tidak punya kostum dari sistem keping, jadi tidak ada yang dimigrasi.
    closet: emptyCloset(CLOSET_VERSION),
    settings: { autoAudio: true, sfx: true, music: true, haptics: true, furigana: 'always' },
    stats: {
      xpTotal: 0,
      lessonsCompleted: 0,
      streakCurrent: 0,
      streakLongest: 0,
      lastGoalDate: null,
      restBank: 0,
      restEarn: 0,
      restDates: [],
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
    history: {},
    badges: {},
  }
}

export const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))
