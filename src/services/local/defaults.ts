import type { UserDoc } from '../types'

export function newUser(now: number): UserDoc {
  return {
    displayName: null,
    provider: null,
    email: null,
    createdAt: now,
    contentVersion: 1,
    onboarding: null,
    settings: { autoAudio: true, sfx: true, haptics: true, furigana: 'auto' },
    stats: {
      xpTotal: 0,
      lessonsCompleted: 0,
      streakCurrent: 0,
      streakLongest: 0,
      lastGoalDate: null,
      catStage: 'bayi',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
    history: {},
    badges: {},
  }
}

export const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))
