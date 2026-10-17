import { catStageOf } from '@/domain/catGrowth'
import { CHAT_KEY } from '@/domain/chat'
import { localDate } from '@/domain/dates'
import {
  applyGoalMet,
  displayStreak,
  lessonXp,
  REVIEW_COUNTS_AS_LESSON,
  reviewXp,
  XP,
  type DayHistory,
} from '@/domain/goals'
import { kanaOrder } from '@/domain/kanaSession'
import type { BadgeId, LessonProgress } from '@/domain/progressModel'
import { HOUR } from '@/domain/dates'
import { applyAnswers, newSrsItem, type SrsItem } from '@/domain/srs'
import type { AppState, NewItemCount, Outcome, ProgressService, UserDoc } from '../types'
import { contentService, kanaTable } from './contentService'
import { newUser } from './defaults'
import { store } from './store'

const HISTORY_DAYS = 30

function countNew(ids: string[]): NewItemCount {
  const count: NewItemCount = { kana: 0, kanji: 0, vocab: 0, pattern: 0 }
  for (const id of ids) {
    const type = id.split(':')[0]
    if (type === 'kana' || type === 'kanji' || type === 'vocab' || type === 'pattern') {
      count[type] += 1
    }
  }
  return count
}

function trimHistory(history: Record<string, DayHistory>): Record<string, DayHistory> {
  const days = Object.keys(history).sort().slice(-HISTORY_DAYS)
  return Object.fromEntries(days.map((day) => [day, history[day] as DayHistory]))
}

const DAY = 24 * HOUR
const ALL_KANA_IDS = [...kanaOrder(kanaTable, 'hira'), ...kanaOrder(kanaTable, 'kata')].map(
  (cell) => cell.id,
)

/** Butir yang sudah dikuasai saat tes awal. Jatuh temponya disebar supaya ulangan tidak menumpuk. */
function knownItem(level: number, now: number, index: number, spread = 12): SrsItem {
  return { lvl: level, due: now + (2 + (index % spread)) * DAY, ok: level, ng: 0, last: now }
}

/** Paling banyak sekitar 25 butir lama jatuh tempo per hari. */
const MAX_DUE_PER_DAY = 25

function kanaBadge(items: Record<string, SrsItem>): BadgeId[] {
  return ALL_KANA_IDS.every((id) => items[id]) ? ['penakluk-kana'] : []
}

async function unitItemIds(unitIds: string[]): Promise<string[]> {
  const units = await Promise.all(unitIds.map((id) => contentService.getUnit(id)))
  const ids = new Set<string>()
  for (const unit of units) {
    for (const lesson of unit?.lessons ?? []) {
      for (const session of lesson.sessions) {
        for (const question of session.questions) question.items.forEach((id) => ids.add(id))
      }
    }
  }
  return [...ids]
}

interface Activity {
  xp: number
  lessons: number
  reviews: number
  newItemIds: string[]
  extraBadges?: BadgeId[]
}

function applyActivity(state: AppState, activity: Activity, now: number) {
  const user: UserDoc = state.user ?? newUser(now)
  const today = localDate(now)
  const target = user.onboarding?.dailyGoal ?? 2
  const day = user.history[today] ?? { xp: 0, lessons: 0, reviews: 0 }
  const nextDay: DayHistory = {
    xp: day.xp + activity.xp,
    lessons: day.lessons + activity.lessons,
    reviews: day.reviews + activity.reviews,
  }
  const reachedNow = day.lessons < target && nextDay.lessons >= target

  let stats = {
    ...user.stats,
    xpTotal: user.stats.xpTotal + activity.xp,
    lessonsCompleted: user.stats.lessonsCompleted + activity.lessons,
  }
  const streakBefore = displayStreak(stats, today)
  if (reachedNow) stats = { ...stats, ...applyGoalMet(stats, today) }
  const streakAfter = displayStreak(stats, today)

  const srsItems = { ...state.srs.items }
  const added = activity.newItemIds.filter((id) => !srsItems[id])
  for (const id of added) srsItems[id] = newSrsItem(now)

  const catBefore = catStageOf(user.stats.xpTotal, user.stats.catStage)
  const catAfter = catStageOf(stats.xpTotal, catBefore)
  stats = { ...stats, catStage: catAfter }
  const earned: BadgeId[] = [...(activity.extraBadges ?? [])]
  if (catBefore !== catAfter && catAfter === 'anak') earned.push('anak-kucing')
  if (stats.streakCurrent >= 7) earned.push('streak-7')
  const badges = { ...user.badges }
  const newBadges = earned.filter((badge) => !badges[badge])
  for (const badge of newBadges) badges[badge] = now

  const nextState: AppState = {
    ...state,
    user: {
      ...user,
      stats,
      badges,
      history: trimHistory({ ...user.history, [today]: nextDay }),
    },
    srs: { ...state.srs, items: srsItems },
  }

  const outcome: Outcome = {
    xpGained: activity.xp,
    xpTotal: stats.xpTotal,
    newItems: countNew(added),
    goal: { done: nextDay.lessons, target, reachedNow },
    streak: { current: streakAfter, increased: streakAfter > streakBefore },
    cat: { before: catBefore, after: catAfter },
    badges: newBadges,
  }
  return { nextState, outcome }
}

export const progressService: ProgressService = {
  async dismissNotice() {
    store.setState((state) => {
      if (!state.user?.notice) return state
      const user = { ...state.user }
      delete user.notice
      return { ...state, user }
    })
  },

  async completeOnboarding({ reason, dailyGoal, kana }) {
    const now = Date.now()
    store.setState((state) => {
      const user = state.user ?? newUser(now)
      return {
        ...state,
        user: {
          ...user,
          onboarding: { reason, dailyGoal, kana, startUnit: 'u1', completedAt: now },
        },
      }
    })
  },

  async applyPlacement({ startUnit, skippedUnitIds, knownScripts, knownKanaIds }) {
    const now = Date.now()
    const learned = await unitItemIds(skippedUnitIds)
    store.setState((state) => {
      const user = state.user ?? newUser(now)
      const units = { ...state.progress.units }
      for (const id of skippedUnitIds) units[id] = { status: 'completed' }
      const srsItems = { ...state.srs.items }
      const kanaIds = knownScripts.flatMap((script) =>
        kanaOrder(kanaTable, script).map((cell) => cell.id),
      )
      const known = [...kanaIds, ...learned]
      const spread = Math.max(12, Math.ceil(known.length / MAX_DUE_PER_DAY))
      known.forEach((id, index) => {
        srsItems[id] ??= knownItem(id.startsWith('kana:') ? 4 : 3, now, index, spread)
      })
      knownKanaIds.forEach((id, index) => {
        srsItems[id] ??= knownItem(3, now, index)
      })
      const badges = { ...user.badges }
      for (const badge of kanaBadge(srsItems)) badges[badge] ??= now
      return {
        ...state,
        user: {
          ...user,
          badges,
          onboarding: user.onboarding ? { ...user.onboarding, startUnit } : user.onboarding,
        },
        progress: {
          ...state.progress,
          units,
          placement: { result: startUnit, takenAt: now },
        },
        srs: { ...state.srs, items: srsItems },
      }
    })
  },

  async completeLesson(result) {
    const now = Date.now()
    const state = store.getState()
    const previous: LessonProgress = state.progress.lessons[result.lessonId] ?? {
      completedAt: null,
      bestAccuracy: 0,
      timesCompleted: 0,
      sessionsDone: 0,
    }
    const wasComplete = previous.sessionsDone >= result.sessionsTotal
    const sessionsDone = Math.min(result.sessionsTotal, previous.sessionsDone + 1)
    const lessonCompleted = !wasComplete && sessionsDone >= result.sessionsTotal
    const finishedRound = sessionsDone >= result.sessionsTotal
    const firstEver = Object.keys(state.progress.lessons).length === 0
    const answered = applyAnswers(state.srs.items, result.answers, now).items

    const { nextState, outcome } = applyActivity(
      { ...state, srs: { ...state.srs, items: answered } },
      {
        xp: lessonXp(result.perfect),
        lessons: 1,
        reviews: 0,
        newItemIds: result.itemIds,
        extraBadges: firstEver ? ['langkah-pertama'] : [],
      },
      now,
    )

    // Data lama belum punya xpEarned, jadi sesi sebelumnya dihitung dengan XP dasar.
    const roundXp =
      (wasComplete ? 0 : (previous.xpEarned ?? previous.sessionsDone * XP.lesson)) +
      outcome.xpGained
    const askToSignIn = state.auth.status === 'guest' && !state.progress.guestLessonUsed
    const unitStatus = state.progress.units[result.unitId]?.status
    store.replace({
      ...nextState,
      progress: {
        ...nextState.progress,
        guestLessonUsed: nextState.progress.guestLessonUsed || state.auth.status === 'guest',
        lastAccuracy: result.accuracy,
        units:
          unitStatus === 'completed'
            ? nextState.progress.units
            : { ...nextState.progress.units, [result.unitId]: { status: 'inProgress' } },
        lessons: {
          ...nextState.progress.lessons,
          [result.lessonId]: {
            completedAt: finishedRound ? (previous.completedAt ?? now) : previous.completedAt,
            bestAccuracy: Math.max(previous.bestAccuracy, result.accuracy),
            timesCompleted: previous.timesCompleted + (finishedRound ? 1 : 0),
            sessionsDone,
            xpEarned: roundXp,
          },
        },
      },
    })

    return {
      ...outcome,
      sessionsDone,
      sessionsTotal: result.sessionsTotal,
      lessonCompleted,
      lessonXp: roundXp,
      askToSignIn,
    }
  },

  async completeUnitTest(result) {
    const now = Date.now()
    const state = store.getState()
    const passed = result.score >= result.passScore
    const alreadyPassed = state.progress.units[result.unitId]?.status === 'completed'
    const firstUnit = !Object.values(state.progress.units).some(
      (unit) => unit.testScore !== undefined,
    )
    const answered = applyAnswers(state.srs.items, result.answers, now).items
    if (result.skip && passed) {
      const skipped = await unitItemIds([result.unitId])
      skipped.forEach((id, index) => {
        answered[id] ??= knownItem(3, now, index)
      })
    }

    const { nextState, outcome } = applyActivity(
      { ...state, srs: { ...state.srs, items: answered } },
      {
        xp: passed && !alreadyPassed ? XP.unitTest : 0,
        lessons: 1,
        reviews: 0,
        newItemIds: [],
        extraBadges: passed && firstUnit ? ['unit-pertama'] : [],
      },
      now,
    )
    const previousScore = state.progress.units[result.unitId]?.testScore ?? 0
    store.replace({
      ...nextState,
      progress: {
        ...nextState.progress,
        units: {
          ...nextState.progress.units,
          [result.unitId]: {
            status: passed || alreadyPassed ? 'completed' : 'inProgress',
            testScore: Math.max(previousScore, result.score),
          },
        },
      },
    })
    return { ...outcome, passed, score: result.score }
  },

  async completeReview(result) {
    const now = Date.now()
    const state = store.getState()
    const firstAnswers = new Map<string, boolean>()
    for (const answer of result.answers) {
      if (!firstAnswers.has(answer.itemId)) firstAnswers.set(answer.itemId, answer.correct)
    }
    const { items, leveledUp } = applyAnswers(
      state.srs.items,
      [...firstAnswers].map(([itemId, correct]) => ({ itemIds: [itemId], correct })),
      now,
    )
    const correct = [...firstAnswers.values()].filter(Boolean).length
    const total = firstAnswers.size
    const { nextState, outcome } = applyActivity(
      { ...state, srs: { ...state.srs, items } },
      {
        xp: reviewXp(correct),
        lessons: total >= REVIEW_COUNTS_AS_LESSON ? 1 : 0,
        reviews: total,
        newItemIds: [],
      },
      now,
    )
    store.replace(nextState)
    return { ...outcome, correct, total, leveledUp }
  },

  async completeKanaSession(result) {
    const now = Date.now()
    const state = store.getState()
    const { items } = applyAnswers(state.srs.items, result.answers, now)
    for (const id of result.newItemIds) items[id] ??= newSrsItem(now)
    const { nextState, outcome } = applyActivity(
      { ...state, srs: { ...state.srs, items } },
      {
        xp: lessonXp(result.perfect),
        lessons: 1,
        reviews: 0,
        newItemIds: [],
        extraBadges: kanaBadge(items),
      },
      now,
    )
    store.replace(nextState)
    return { ...outcome, newItems: countNew(result.newItemIds) }
  },

  async completeWordSession(result) {
    const now = Date.now()
    const state = store.getState()
    const words = applyAnswers(state.srs.words ?? {}, result.answers, now).items
    for (const id of result.newItemIds) words[id] ??= newSrsItem(now)
    const { nextState, outcome } = applyActivity(
      { ...state, srs: { ...state.srs, words } },
      { xp: lessonXp(result.perfect), lessons: 1, reviews: 0, newItemIds: [] },
      now,
    )
    store.replace(nextState)
    return { ...outcome, newItems: countNew(result.newItemIds) }
  },

  async completeChat(result) {
    const now = Date.now()
    const state = store.getState()
    const { items } = applyAnswers(state.srs.items, result.answers, now)
    const { nextState, outcome } = applyActivity(
      { ...state, srs: { ...state.srs, items } },
      { xp: lessonXp(result.perfect), lessons: 1, reviews: 0, newItemIds: [] },
      now,
    )
    const previous = state.progress.lessons[CHAT_KEY]
    store.replace({
      ...nextState,
      progress: {
        ...nextState.progress,
        lessons: {
          ...nextState.progress.lessons,
          [CHAT_KEY]: {
            completedAt: now,
            bestAccuracy: Math.max(previous?.bestAccuracy ?? 0, result.accuracy),
            timesCompleted: (previous?.timesCompleted ?? 0) + 1,
            sessionsDone: 0,
          },
        },
      },
    })
    return outcome
  },

  async completeStageExam(result) {
    const now = Date.now()
    const state = store.getState()
    const passed = result.score >= result.passScore
    const alreadyPassed = state.progress.units[result.examId]?.status === 'completed'
    const { items } = applyAnswers(state.srs.items, result.answers, now)
    const { nextState, outcome } = applyActivity(
      { ...state, srs: { ...state.srs, items } },
      {
        xp: passed && !alreadyPassed ? XP.stageExam : 0,
        lessons: 1,
        reviews: 0,
        newItemIds: [],
        extraBadges: passed && result.badge ? [result.badge] : [],
      },
      now,
    )
    const previousScore = state.progress.units[result.examId]?.testScore ?? 0
    store.replace({
      ...nextState,
      progress: {
        ...nextState.progress,
        units: {
          ...nextState.progress.units,
          [result.examId]: {
            status: passed || alreadyPassed ? 'completed' : 'inProgress',
            testScore: Math.max(previousScore, result.score),
          },
        },
      },
    })
    return { ...outcome, passed, score: result.score }
  },

  async completeStageSkip(result) {
    const now = Date.now()
    const state = store.getState()
    const passed = result.score >= result.passScore
    const items = applyAnswers(state.srs.items, result.answers, now).items
    if (passed) {
      const learned = await unitItemIds(result.unitIds)
      const spread = Math.max(12, Math.ceil(learned.length / MAX_DUE_PER_DAY))
      learned.forEach((id, index) => {
        items[id] ??= knownItem(3, now, index, spread)
      })
    }
    const { nextState, outcome } = applyActivity(
      { ...state, srs: { ...state.srs, items } },
      {
        xp: passed ? XP.stageExam : 0,
        lessons: 1,
        reviews: 0,
        newItemIds: [],
        extraBadges: passed ? result.badges : [],
      },
      now,
    )
    const units = { ...nextState.progress.units }
    if (passed) {
      for (const id of [...result.unitIds, ...result.examIds]) {
        units[id] = { ...units[id], status: 'completed' }
      }
    }
    store.replace({ ...nextState, progress: { ...nextState.progress, units } })
    return { ...outcome, passed, score: result.score }
  },

  async updateSettings(settings) {
    store.setState((state) =>
      state.user
        ? { ...state, user: { ...state.user, settings: { ...state.user.settings, ...settings } } }
        : state,
    )
  },

  async setDailyGoal(goal) {
    store.setState((state) =>
      state.user?.onboarding
        ? {
            ...state,
            user: { ...state.user, onboarding: { ...state.user.onboarding, dailyGoal: goal } },
          }
        : state,
    )
  },

  async setMascot(mascot) {
    store.setState((state) => (state.user ? { ...state, user: { ...state.user, mascot } } : state))
  },

  async setCostume(costume) {
    store.setState((state) => (state.user ? { ...state, user: { ...state.user, costume } } : state))
  },

  async setReason(reason) {
    store.setState((state) =>
      state.user?.onboarding
        ? { ...state, user: { ...state.user, onboarding: { ...state.user.onboarding, reason } } }
        : state,
    )
  },
}
