import { adminOpen } from '@/domain/adminAccess'
import { JFT_UNIT, SIMULATIONS } from '@/domain/examMode'
import type { ExamAttempt } from '@/domain/progressModel'
import { latsolUnit } from '@/domain/latsol'
import { homeUnit } from '@/domain/homeCheck'
import { earlyPractice, earlyReviewXp, pawSkipped } from '@/domain/raceRepeat'
import { mergeAttempts } from '@/domain/syncMerge'
import { cleanCatName } from '@/domain/catLook'
import { cleanNickname } from '@/domain/nickname'
import {
  buy,
  CLOSET_VERSION,
  emptyCloset,
  grantKanaMasterySet,
  grantPlacement,
  openCities,
  markShopNudged,
  markShopSeen,
  setWear,
} from '@/domain/closet'
import { placementCostumes } from '@/domain/costume'
import { CHAT_KEY, chatKey } from '@/domain/chat'
import { cafeAvailable, cafeCheckReady, cafeKey } from '@/domain/cafe'
import { FLASH_KEY } from '@/domain/flash'
import {
  completedFeedLesson,
  learnedKanaRowCount,
  scheduleRecurringFeedPrompt,
} from '@/domain/feedAtum'
import { awardEventTasks, recordDailyTasks, type EventTaskId } from '@/domain/seasonalEvent'
import { isKanjiWordId } from '@/domain/kanjiSession'
import { MATCH_PAIRS } from '@/domain/matchPairs'
import {
  allKanaGroupsPassed,
  gradeKanaAttempt,
  kanaPassed,
  kanaProgress,
  KANA_GROUPS,
  pawGateCells,
} from '@/domain/kanaGate'
import { cpm, letterKey, READ_MAX_MS } from '@/domain/letters'
import { storyKey } from '@/domain/story'
import { FIRST_UNIT, ticketId } from '@/domain/city'
import { accessFor, dailyCapOf } from '@/domain/access'
import { localDate } from '@/domain/dates'
import {
  awardKoban,
  examClaim,
  KOBAN,
  kobanToday,
  weekDates,
  weekKey,
  type KobanAward,
} from '@/domain/closet'
import {
  applyStudied,
  displayStreak,
  lessonXp,
  REVIEW_COUNTS_AS_LESSON,
  reviewXp,
  XP,
  type DayHistory,
} from '@/domain/goals'
import { kanaOrder } from '@/domain/kanaSession'
import { pawEvidence, pawReviewReady, pawSessionsDone, pawStepId } from '@/domain/paw01'
import { isPawId, markPawsCompleted, pawItemIds } from '@/domain/pawMap'
import type { BadgeId, LessonProgress } from '@/domain/progressModel'
import { HOUR } from '@/domain/dates'
import { applyAnswers, markDue, newSrsItem, type SrsItem } from '@/domain/srs'
import { activeSrs } from '@/domain/taught'
import type { AppState, NewItemCount, Outcome, ProgressService, UserDoc } from '../types'
import { accessStore } from '../accessStore'
import { contentService, course, kanaTable } from './contentService'
import { newUser } from './defaults'
import { store } from './store'

const HISTORY_DAYS = 95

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
const PAW_KANA_IDS = pawGateCells(kanaTable).map((cell) => cell.id)

/** Butir yang sudah dikuasai saat tes awal. Jatuh temponya disebar supaya ulangan tidak menumpuk. */
function knownItem(level: number, now: number, index: number, spread = 12): SrsItem {
  return { lvl: level, due: now + (2 + (index % spread)) * DAY, ok: level, ng: 0, last: now }
}

/** Paling banyak sekitar 25 butir lama jatuh tempo per hari. */
const MAX_DUE_PER_DAY = 25

function seedKanaReview(items: Record<string, SrsItem>, now: number, all = false) {
  const pool = all ? ALL_KANA_IDS : PAW_KANA_IDS
  const missing = pool.filter((id) => !items[id])
  if (!missing.length) return items
  const next = { ...items }
  const spread = Math.max(12, Math.ceil(missing.length / MAX_DUE_PER_DAY))
  missing.forEach((id, index) => (next[id] = knownItem(3, now, index, spread)))
  return next
}

const KANA_AWARDS: readonly KobanAward[] = [
  { key: 'kana:hira', amount: KOBAN.kana, daily: false },
  { key: 'kana:kata', amount: KOBAN.kana, daily: false },
]

export function markGuestLessonUsed() {
  store.setState((state) =>
    state.auth.status === 'guest' && !state.progress.guestLessonUsed
      ? { ...state, progress: { ...state.progress, guestLessonUsed: true } }
      : state,
  )
}

export function completeKanaPreparation(state: AppState, now: number): AppState {
  const items = seedKanaReview(state.srs.items, now, allKanaGroupsPassed(state.progress.kana))
  const user = state.user ?? newUser(now)
  const badge = 'penakluk-kana'
  const badges = user.badges[badge] === undefined ? { ...user.badges, [badge]: now } : user.badges
  const awarded = awardKoban(
    user.closet ?? emptyCloset(CLOSET_VERSION),
    KANA_AWARDS,
    localDate(now),
  ).closet
  const closet = grantKanaMasterySet(awarded, true, now)
  if (items === state.srs.items && badges === user.badges && closet === user.closet) return state
  return {
    ...state,
    user: { ...user, badges, closet },
    srs: { ...state.srs, items },
  }
}

/** Latihan Ulangan memberi koban kalau minimal sebanyak ini butirnya benar-benar jatuh tempo. */
const REVIEW_DUE_FOR_KOBAN = 5

function kanaBadge(items: Record<string, SrsItem>): BadgeId[] {
  return ALL_KANA_IDS.every((id) => items[id]) ? ['penakluk-kana'] : []
}

async function unitItemIds(unitIds: string[]): Promise<string[]> {
  const pawIds = unitIds.filter(isPawId)
  const legacyIds = unitIds.filter((id) => !isPawId(id))
  const ids = new Set<string>(pawItemIds(pawIds))
  if (legacyIds.length > 0) {
    const units = await Promise.all(legacyIds.map((id) => contentService.getUnit(id)))
    for (const unit of units) {
      for (const lesson of unit?.lessons ?? []) {
        for (const session of lesson.sessions) {
          for (const question of session.questions) question.items.forEach((id) => ids.add(id))
        }
      }
    }
  }
  return [...ids]
}

interface Activity {
  xp: number
  /** Bagian dari `xp` yang datang dari mengulang materi yang sudah lulus. */
  repeat?: number
  lessons: number
  /** Sesi pelajaran yang benar-benar dimainkan, bukan kredit target harian dari tes. */
  lessonSession?: boolean
  /** Sesi belajar Kana (setelah minimal 3 baris dipelajari) yang ikut jadwal ulang Feed Atum 12 jam. */
  recurringFeed?: boolean
  reviews: number
  newItemIds: string[]
  extraBadges?: BadgeId[]
  /** Koban dari sumber kegiatan ini; target harian, minggu aktif, dan lencana kana ditambahkan otomatis. */
  koban?: KobanAward[]
  /** Tugas event musiman yang sah diselesaikan kegiatan ini (`target` ditambahkan otomatis saat target harian tercapai). */
  eventTasks?: EventTaskId[]
}

function applyActivity(state: AppState, activity: Activity, now: number) {
  const user: UserDoc = state.user ?? newUser(now)
  const today = localDate(now)
  const target = user.onboarding?.dailyGoal ?? 2
  const day: DayHistory = user.history[today] ?? { xp: 0, lessons: 0, reviews: 0 }
  const repeat = (day.repeat ?? 0) + (activity.repeat ?? 0)
  const nextDay: DayHistory = {
    xp: day.xp + activity.xp,
    lessons: day.lessons + activity.lessons,
    reviews: day.reviews + activity.reviews,
    ...(repeat > 0 ? { repeat } : {}),
  }
  const reachedNow = day.lessons < target && nextDay.lessons >= target

  let stats = {
    ...user.stats,
    xpTotal: user.stats.xpTotal + activity.xp,
    lessonsCompleted: user.stats.lessonsCompleted + activity.lessons,
  }
  const streakBefore = displayStreak(stats, today)
  stats = applyStudied(stats, today)
  const streakAfter = displayStreak(stats, today)

  const srsItems = { ...state.srs.items }
  const added = activity.newItemIds.filter((id) => !srsItems[id])
  for (const id of added) srsItems[id] = newSrsItem(now)

  const earned: BadgeId[] = [...(activity.extraBadges ?? [])]
  if (stats.streakCurrent >= 7) earned.push('streak-7')
  const badges = { ...user.badges }
  const newBadges = earned.filter((badge) => !badges[badge])
  for (const badge of newBadges) badges[badge] = now

  const history = trimHistory({ ...user.history, [today]: nextDay })
  const awards: KobanAward[] = [...(activity.koban ?? [])]
  if (reachedNow) {
    awards.push({ key: `target:${today}`, amount: KOBAN.target, daily: true })
    // Minggu aktif: target tercapai minimal 5 hari dalam minggu Senin sampai Minggu.
    const active = weekDates(today).filter((date) => (history[date]?.lessons ?? 0) >= target)
    if (active.length >= 5)
      awards.push({ key: `minggu:${weekKey(today)}`, amount: KOBAN.minggu, daily: false })
  }
  if (newBadges.includes('penakluk-kana')) awards.push(...KANA_AWARDS)
  const closetNow = user.closet ?? emptyCloset(CLOSET_VERSION)
  const given = awardKoban(
    closetNow,
    awards,
    today,
    dailyCapOf(accessFor(accessStore.get(), state.auth), now),
  )
  const withKana = grantKanaMasterySet(given.closet, Boolean(badges['penakluk-kana']), now)
  const eventTasks: EventTaskId[] = [...(activity.eventTasks ?? [])]
  if (reachedNow) eventTasks.push('target')
  const withDaily = recordDailyTasks(withKana, eventTasks, today)
  const eventAward = awardEventTasks(withDaily, eventTasks, today, now)
  const nextCloset = eventAward.closet

  const nextState: AppState = {
    ...state,
    user: {
      ...user,
      stats,
      badges,
      history,
      ...(activity.lessonSession
        ? {
            settings: {
              ...user.settings,
              feedPrompt: completedFeedLesson(
                user.settings.feedPrompt,
                state.auth.status === 'signedOut' ? undefined : now,
              ),
            },
          }
        : activity.recurringFeed && state.auth.status !== 'signedOut'
          ? {
              settings: {
                ...user.settings,
                feedPrompt: scheduleRecurringFeedPrompt(user.settings.feedPrompt, now),
              },
            }
          : {}),
      ...(nextCloset === closetNow && user.closet ? {} : { closet: nextCloset }),
    },
    srs: { ...state.srs, items: srsItems },
    progress: {
      ...state.progress,
      guestLessonUsed: state.progress.guestLessonUsed || state.auth.status === 'guest',
    },
  }

  const outcome: Outcome = {
    xpGained: activity.xp,
    xpTotal: stats.xpTotal,
    newItems: countNew(added),
    goal: { before: day.lessons, done: nextDay.lessons, target, reachedNow },
    streak: { current: streakAfter, increased: streakAfter > streakBefore },
    badges: newBadges,
    kobanGained: given.gained,
    kobanCapped: given.capped,
    kobanToday: kobanToday(nextCloset, today),
    kobanBefore: kobanToday(closetNow, today),
    ...(eventAward.eventId && (eventAward.gained > 0 || eventAward.unlockedSet)
      ? {
          event: {
            eventId: eventAward.eventId,
            gained: eventAward.gained,
            points: eventAward.points,
            target: eventAward.target,
            ...(eventAward.unlockedSet ? { unlockedSet: eventAward.unlockedSet } : {}),
          },
        }
      : {}),
  }
  return { nextState, outcome }
}

export function finishPawStep(
  pawId: string,
  step: { key: string; exercises: { key: string; kind: string; words?: string[] }[] },
  session: { index: number; total: number },
  newItemIds: string[],
  result: {
    answers: { questionId: string; itemIds: string[]; correct: boolean; itemResults?: boolean[] }[]
    accuracy: number
    perfect: boolean
  },
  /** Langkah yang sudah lulus boleh diulang: XP dan SRS tetap dihitung, bukti lulusnya tidak berubah. */
  replay = false,
): Outcome | null {
  const finalAnswers = new Map(result.answers.map((answer) => [answer.questionId, answer.correct]))
  const correct = step.exercises.map((question) => finalAnswers.get(question.key) === true)
  const review = step.key === 'review'
  const proof = step.key === 'palm' || review
  const passed = proof
    ? step.exercises.every((question, index) => question.kind !== 'write' || correct[index])
    : step.exercises.every((question, index) =>
        question.kind === 'match' ? finalAnswers.has(question.key) : correct[index],
      )
  const now = Date.now()
  const state = store.getState()
  const { progress } = state
  if (
    (review && !adminOpen(state) && !pawReviewReady(progress, undefined, pawId)) ||
    !passed ||
    (!replay && pawSessionsDone(progress, step.key, pawId) > session.index)
  )
    return null

  const lessonId = pawStepId(step.key, pawId)
  const sessionsDone = session.index + 1
  const last = sessionsDone >= session.total
  const before = progress.lessons[lessonId]
  const previous = replay ? before : undefined
  const weights = step.exercises.map((question) =>
    question.kind === 'match' ? Math.min(question.words?.length ?? 1, MATCH_PAIRS) : 1,
  )
  const reviewed = weights.reduce((total, count) => total + count, 0)
  const recalled = weights.reduce((total, count, index) => total + (correct[index] ? count : 0), 0)
  const srsAnswers = result.answers.flatMap((answer) => {
    const { itemResults } = answer
    if (!itemResults) return [answer]
    return itemResults.flatMap((correct, index) => {
      const id = answer.itemIds[index]
      return id ? [{ itemIds: [id], correct }] : []
    })
  })
  const words = applyAnswers(state.srs.words ?? {}, srsAnswers, now).items
  const xp = review ? reviewXp(recalled) : lessonXp(result.perfect)
  const { nextState, outcome } = applyActivity(
    { ...state, srs: { ...state.srs, words } },
    {
      xp,
      repeat: replay || pawSkipped(progress, pawId) ? xp : 0,
      lessons: !review || reviewed >= REVIEW_COUNTS_AS_LESSON ? 1 : 0,
      lessonSession: !review,
      reviews: review ? reviewed : 0,
      newItemIds,
      extraBadges: Object.keys(progress.lessons).length === 0 ? ['langkah-pertama'] : [],
      koban:
        review || replay
          ? []
          : [{ key: `sesi:${lessonId}:${sessionsDone}`, amount: KOBAN.sesi, daily: true }],
      eventTasks: review || replay ? [] : ['sesi'],
    },
    now,
  )
  store.replace({
    ...nextState,
    srs: { ...nextState.srs, items: applyAnswers(nextState.srs.items, srsAnswers, now).items },
    progress: {
      ...nextState.progress,
      lessons: {
        ...nextState.progress.lessons,
        [lessonId]: previous
          ? {
              ...previous,
              timesCompleted:
                previous.completedAt != null
                  ? previous.timesCompleted + 1
                  : previous.timesCompleted,
              bestAccuracy: Math.max(previous.bestAccuracy, result.accuracy),
            }
          : {
              sessionsDone,
              timesCompleted: last ? 1 : 0,
              completedAt: last ? now : null,
              bestAccuracy: Math.max(before?.bestAccuracy ?? 0, result.accuracy),
              xpEarned: (before?.xpEarned ?? 0) + outcome.xpGained,
            },
      },
    },
  })
  return outcome
}

/** Percobaan yang hanya masuk riwayat unitnya: tanpa XP, koban, lencana, streak, atau SRS. */
function recordAttempt(unitId: string, attempt: ExamAttempt) {
  const state = store.getState()
  const before = state.progress.units[unitId]
  store.replace({
    ...state,
    progress: {
      ...state.progress,
      guestLessonUsed: state.progress.guestLessonUsed || state.auth.status === 'guest',
      units: {
        ...state.progress.units,
        [unitId]: {
          ...before,
          status: before?.status ?? 'inProgress',
          attempts: mergeAttempts(before?.attempts, [attempt]),
        },
      },
    },
  })
}

export const progressService: ProgressService = {
  recordKanaAttempt(ids, answers, options) {
    const groups = KANA_GROUPS.filter((group) => ids.includes(group.id))
    const state = store.getState()
    const wasPawOpen = kanaPassed(state.progress.kana)
    const beforePassed = kanaProgress(state.progress.kana).passed
    const result = gradeKanaAttempt(state.progress.kana, groups, answers, options?.questions)
    const consume = !options?.verification && state.auth.status === 'guest'
    const newlyPassed =
      !options?.verification &&
      groups.some((group) => !beforePassed[group.id] && result.progress.passed[group.id])
    const kanaPracticeReview =
      !options?.verification &&
      !wasPawOpen &&
      !newlyPassed &&
      result.missed.length === 0 &&
      answers.length >= REVIEW_DUE_FOR_KOBAN
    const now = Date.now()
    const next = {
      ...state,
      progress: {
        ...state.progress,
        kana: result.progress,
        guestLessonUsed: state.progress.guestLessonUsed || consume,
      },
    }
    const prepared = kanaPassed(result.progress) ? completeKanaPreparation(next, now) : next
    let finalState = prepared
    const kanaFeedEligible =
      wasPawOpen || kanaPassed(result.progress) || learnedKanaRowCount(prepared) >= 3
    if (newlyPassed && prepared.user) {
      finalState = applyActivity(
        prepared,
        {
          xp: 0,
          lessons: 1,
          reviews: 0,
          newItemIds: [],
          eventTasks: ['sesi'],
          recurringFeed: kanaFeedEligible,
        },
        now,
      ).nextState
    } else if (kanaPracticeReview && prepared.user) {
      finalState = applyActivity(
        prepared,
        {
          xp: 0,
          lessons: 0,
          reviews: answers.length,
          newItemIds: [],
          eventTasks: ['ulangan'],
          recurringFeed: kanaFeedEligible,
        },
        now,
      ).nextState
    }
    store.replace(finalState)
    return result.missed
  },

  completeMarksLesson() {
    store.setState((state) => {
      const kana = kanaProgress(state.progress.kana)
      if (kana.marksLesson) return state
      const now = Date.now()
      const nextBase: AppState = {
        ...state,
        progress: {
          ...state.progress,
          kana: { ...kana, marksLesson: true },
          guestLessonUsed: state.progress.guestLessonUsed || state.auth.status === 'guest',
        },
      }
      if (!nextBase.user) return nextBase
      return applyActivity(
        nextBase,
        {
          xp: 0,
          lessons: 1,
          reviews: 0,
          newItemIds: [],
          eventTasks: ['sesi'],
          recurringFeed: kanaPassed(nextBase.progress.kana) || learnedKanaRowCount(nextBase) >= 3,
        },
        now,
      ).nextState
    })
  },

  chooseKanaStart() {
    store.setState((state) => {
      const kana = state.progress.kana
      if (!kana || !kanaPassed(kana) || kana.choseStart) return state
      return {
        ...state,
        progress: { ...state.progress, kana: { ...kana, choseStart: true } },
      }
    })
  },

  async markArrival(city) {
    store.setState((state) => {
      if (!state.user || state.user.settings.arrivals?.includes(city)) return state
      const arrivals = [...(state.user.settings.arrivals ?? []), city]
      return { ...state, user: { ...state.user, settings: { ...state.user.settings, arrivals } } }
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
          onboarding: { reason, dailyGoal, kana, startUnit: FIRST_UNIT, completedAt: now },
        },
      }
    })
  },

  async applyPlacement({ startUnit, skippedUnitIds, knownScripts, knownKanaIds }) {
    const now = Date.now()
    const learned = await unitItemIds(skippedUnitIds)
    const skippedPaws = skippedUnitIds.filter(isPawId)
    store.setState((state) => {
      const user = state.user ?? newUser(now)
      const units = { ...state.progress.units }
      for (const id of skippedUnitIds) units[id] = { status: 'completed' }
      // Jangan timpa ulangan esok hari yang masih menunggu pada Paw yang telapaknya sudah lulus sebelumnya.
      const newlySkippedPaws = skippedPaws.filter((id) => !pawEvidence(state.progress, 'palm', id))
      const lessons = markPawsCompleted(state.progress.lessons, newlySkippedPaws, now)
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
      // Set hadiah tes awal (Samurai) dan prestasi kana (Kaligrafer Kana) langsung masuk lemari.
      const closet = grantKanaMasterySet(
        grantPlacement(
          user.closet ?? emptyCloset(CLOSET_VERSION),
          placementCostumes(course, startUnit),
          now,
        ),
        Boolean(badges['penakluk-kana']),
        now,
      )
      return {
        ...state,
        user: {
          ...user,
          badges,
          closet,
          onboarding: user.onboarding ? { ...user.onboarding, startUnit } : user.onboarding,
        },
        progress: {
          ...state.progress,
          lessons,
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
    const words = applyAnswers(state.srs.words ?? {}, result.answers, now).items

    const { nextState, outcome } = applyActivity(
      { ...state, srs: { ...state.srs, items: answered, words } },
      {
        xp: lessonXp(result.perfect),
        repeat: wasComplete ? lessonXp(result.perfect) : 0,
        lessons: 1,
        lessonSession: true,
        reviews: 0,
        newItemIds: result.itemIds,
        extraBadges: firstEver ? ['langkah-pertama'] : [],
        // Sesi dan paw dihitung sekali; mengulang yang sudah selesai kuncinya sudah diklaim.
        koban: [
          {
            key: `sesi:${result.lessonId}:${sessionsDone}`,
            amount: KOBAN.sesi,
            daily: true,
          },
          ...(lessonCompleted
            ? [{ key: `paw:${result.lessonId}`, amount: KOBAN.paw, daily: true }]
            : []),
        ],
        eventTasks: wasComplete ? [] : ['sesi'],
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
            ...((previous.cafePrepared || result.cafePrepared) && { cafePrepared: true as const }),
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
    const passed = result.score >= result.passScore
    const skipped = result.skip && passed ? await unitItemIds([result.unitId]) : []
    const now = Date.now()
    const state = store.getState()
    const alreadyPassed = isPawId(result.unitId)
      ? Boolean(pawEvidence(state.progress, 'palm', result.unitId))
      : state.progress.units[result.unitId]?.status === 'completed'
    const firstUnit = !Object.values(state.progress.units).some(
      (unit) => unit.testScore !== undefined,
    )
    const answered = applyAnswers(state.srs.items, result.answers, now).items
    skipped.forEach((id, index) => {
      answered[id] ??= knownItem(3, now, index)
    })

    const { nextState, outcome } = applyActivity(
      { ...state, srs: { ...state.srs, items: answered } },
      {
        xp: passed && !alreadyPassed ? XP.unitTest : 0,
        lessons: 1,
        reviews: 0,
        newItemIds: [],
        extraBadges: passed && firstUnit ? ['unit-pertama'] : [],
        koban: passed ? [{ key: `unit:${result.unitId}`, amount: KOBAN.unit, daily: false }] : [],
        eventTasks: passed && !alreadyPassed ? ['sesi'] : [],
      },
      now,
    )
    const previousScore = state.progress.units[result.unitId]?.testScore ?? 0
    // Paw yang dilompati: semua langkahnya ditandai selesai; Paw tidak punya entri unit sendiri.
    if (isPawId(result.unitId)) {
      if (passed && result.skip)
        store.replace({
          ...nextState,
          progress: {
            ...nextState.progress,
            lessons: markPawsCompleted(nextState.progress.lessons, [result.unitId], now),
          },
        })
      else store.replace(nextState)
      return { ...outcome, passed, score: result.score }
    }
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
    return {
      ...outcome,
      passed,
      score: result.score,
      previousBest: state.progress.units[result.unitId]?.testScore,
    }
  },

  async completeReview(result) {
    const now = Date.now()
    const state = store.getState()
    const active = activeSrs(course, state.progress, state.srs.items, state.srs.words)
    const firstAnswers = new Map<string, boolean>()
    for (const answer of result.answers) {
      if (!firstAnswers.has(answer.itemId)) firstAnswers.set(answer.itemId, answer.correct)
    }
    const answers = [...firstAnswers].map(([itemId, correct]) => ({ itemIds: [itemId], correct }))
    const { items } = applyAnswers(state.srs.items, answers, now)
    const { items: words } = applyAnswers(state.srs.words ?? {}, answers, now)
    const leveledUp = [...firstAnswers.keys()].filter(
      (id) =>
        (items[id]?.lvl ?? 0) > (state.srs.items[id]?.lvl ?? 0) ||
        (words[id]?.lvl ?? 0) > (state.srs.words?.[id]?.lvl ?? 0),
    ).length
    const correct = [...firstAnswers.values()].filter(Boolean).length
    const total = firstAnswers.size
    // Hanya butir yang benar-benar jatuh tempo sebelum latihan ini yang dihitung (minimal 5).
    const due = [...firstAnswers.keys()].filter((id) => {
      const item = active[id]
      return item !== undefined && item.due <= now
    }).length
    const { nextState, outcome } = applyActivity(
      {
        ...state,
        srs: {
          ...state.srs,
          items,
          words,
        },
      },
      {
        xp: reviewXp(correct),
        repeat: earlyReviewXp(firstAnswers, active, now),
        lessons: total >= REVIEW_COUNTS_AS_LESSON ? 1 : 0,
        reviews: total,
        newItemIds: [],
        koban:
          due >= REVIEW_DUE_FOR_KOBAN && !result.noKoban
            ? [{ key: `ulangan:${localDate(now)}`, amount: KOBAN.ulangan, daily: true }]
            : [],
        eventTasks: due >= REVIEW_DUE_FOR_KOBAN && !result.noKoban ? ['ulangan'] : [],
      },
      now,
    )
    store.replace(nextState)
    return { ...outcome, correct, total, leveledUp }
  },

  async completeStory(result) {
    const beforeState = store.getState()
    const first = !beforeState.progress.lessons[storyKey(result.unitId)]?.completedAt
    const { nextState, outcome } = applyActivity(
      beforeState,
      {
        xp: 0,
        lessons: 0,
        reviews: 0,
        newItemIds: [],
        koban: [{ key: `cerita:${result.unitId}`, amount: KOBAN.cerita, daily: false }],
        eventTasks: first ? ['sesi'] : [],
      },
      Date.now(),
    )
    const state = nextState
    const key = storyKey(result.unitId)
    const previous = state.progress.lessons[key]
    store.replace({
      ...state,
      progress: {
        ...state.progress,
        lessons: {
          ...state.progress.lessons,
          [key]: {
            completedAt: Date.now(),
            bestAccuracy: Math.max(
              previous?.bestAccuracy ?? 0,
              result.correct / Math.max(1, result.total),
            ),
            timesCompleted: (previous?.timesCompleted ?? 0) + 1,
            sessionsDone: 0,
          },
        },
      },
    })
    return outcome
  },

  async completeFlash(result) {
    const key = result.key ?? FLASH_KEY
    const before = store.getState().progress.lessons[key]
    const previousBest = before?.bestAccuracy ?? 0
    const outcome = await this.completeReview({
      answers: result.answers,
      durationMs: 0,
      noKoban: true,
    })
    const state = store.getState()
    store.replace({
      ...state,
      progress: {
        ...state.progress,
        lessons: {
          ...state.progress.lessons,
          [key]: {
            completedAt: Date.now(),
            bestAccuracy: Math.max(previousBest, result.score),
            timesCompleted: (before?.timesCompleted ?? 0) + 1,
            sessionsDone: 0,
          },
        },
      },
    })
    return { ...outcome, previousBest, record: result.score > previousBest }
  },

  async completeKanaSession(result) {
    const now = Date.now()
    const state = store.getState()
    // Jawaban kata berkanji (kanjiword:学校) dicatat di srs.kanji; kata yang baru pertama kali dijawab mulai level 1.
    const only = (keep: (id: string) => boolean) =>
      result.answers.map((answer) => ({ ...answer, itemIds: answer.itemIds.filter(keep) }))
    const { items } = applyAnswers(
      state.srs.items,
      only((id) => !isKanjiWordId(id)),
      now,
    )
    for (const id of result.newItemIds) items[id] ??= newSrsItem(now)
    const wordAnswers = only(isKanjiWordId)
    const seeded = { ...(state.srs.kanji ?? {}) }
    for (const id of wordAnswers.flatMap((answer) => answer.itemIds)) seeded[id] ??= newSrsItem(now)
    const kanji = applyAnswers(seeded, wordAnswers, now).items
    const wasPawOpen = kanaPassed(state.progress.kana)
    const kanaPracticeReview =
      !wasPawOpen &&
      result.newItemIds.length === 0 &&
      result.perfect &&
      result.answers.length >= REVIEW_DUE_FOR_KOBAN
    const nextWithSrs = { ...state, srs: { ...state.srs, items, kanji } }
    const isKanjiScript =
      result.script === 'kanji' ||
      (result.script === undefined &&
        (result.newItemIds.some((id) => id.startsWith('kanji:') || isKanjiWordId(id)) ||
          result.answers.some((answer) =>
            answer.itemIds.some((id) => id.startsWith('kanji:') || isKanjiWordId(id)),
          )))
    const kanaFeedEligible = !isKanjiScript && (wasPawOpen || learnedKanaRowCount(nextWithSrs) >= 3)
    const xp = lessonXp(result.perfect)
    const repeated =
      result.newItemIds.length === 0 &&
      (isKanjiScript || wasPawOpen) &&
      earlyPractice(
        result.answers.flatMap((answer) => answer.itemIds),
        { ...state.srs.items, ...state.srs.kanji },
        now,
      )
    const { nextState, outcome } = applyActivity(
      nextWithSrs,
      {
        xp,
        repeat: repeated ? xp : 0,
        lessons: 1,
        reviews: 0,
        newItemIds: [],
        extraBadges: kanaBadge(items),
        // Hanya sesi yang mengenalkan huruf baru; latihan huruf lama memberi 0.
        koban: result.newItemIds.length
          ? [{ key: `huruf:${[...result.newItemIds].sort()[0]}`, amount: KOBAN.huruf, daily: true }]
          : [],
        eventTasks: result.newItemIds.length ? ['sesi'] : kanaPracticeReview ? ['ulangan'] : [],
        recurringFeed: kanaFeedEligible,
      },
      now,
    )
    store.replace(nextState)
    return { ...outcome, newItems: countNew(result.newItemIds) }
  },

  async completeWordSession(result) {
    const now = Date.now()
    const state = store.getState()
    // Latihan tab Kata memakai kata Paw atau Kotoba N3. Kata baru diinisialisasi sebelum applyAnswers
    // supaya salah/benar pertama tetap tercatat di ok/ng sambil mulai dari level 1.
    const seeded = { ...state.srs.items }
    for (const id of result.newItemIds) seeded[id] ??= newSrsItem(now)
    const items = applyAnswers(seeded, result.answers, now).items
    const words = state.srs.words
      ? applyAnswers(state.srs.words, result.answers, now).items
      : undefined
    const srs = words ? { ...state.srs, items, words } : { ...state.srs, items }
    const xp = lessonXp(result.perfect)
    const repeated =
      result.newItemIds.length === 0 &&
      earlyPractice(
        result.answers.flatMap((answer) => answer.itemIds),
        { ...state.srs.items, ...state.srs.words },
        now,
      )
    const { nextState, outcome } = applyActivity(
      { ...state, srs },
      { xp, repeat: repeated ? xp : 0, lessons: 1, reviews: 0, newItemIds: [] },
      now,
    )
    store.replace(nextState)
    return { ...outcome, newItems: countNew(result.newItemIds) }
  },

  async completeChat(result) {
    const now = Date.now()
    const state = store.getState()
    const { items } = applyAnswers(state.srs.items, result.answers, now)
    const chatted = Boolean(state.progress.lessons[chatKey(result.unitId)]?.completedAt)
    const { nextState, outcome } = applyActivity(
      { ...state, srs: { ...state.srs, items } },
      {
        xp: lessonXp(result.perfect),
        repeat: chatted ? lessonXp(result.perfect) : 0,
        lessons: 1,
        reviews: 0,
        newItemIds: [],
        koban: [{ key: `obrolan:${result.unitId}`, amount: KOBAN.obrolan, daily: false }],
        eventTasks: chatted ? [] : ['sesi'],
      },
      now,
    )
    const previous = state.progress.lessons[CHAT_KEY]
    const unitKey = chatKey(result.unitId)
    const unitPrevious = state.progress.lessons[unitKey]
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
          [unitKey]: {
            completedAt: now,
            bestAccuracy: Math.max(unitPrevious?.bestAccuracy ?? 0, result.accuracy),
            timesCompleted: (unitPrevious?.timesCompleted ?? 0) + 1,
            sessionsDone: 0,
          },
        },
      },
    })
    return outcome
  },

  async recordCafeAttempt(attempt, matched) {
    const state = store.getState()
    const now = Date.now()
    const key = cafeKey(attempt)
    const { progress } = state
    if (!cafeAvailable(course, progress) || progress.lessons[key]) return
    if (attempt === 'delayed' && !cafeCheckReady(progress, now)) return
    store.replace({
      ...state,
      progress: {
        ...progress,
        guestLessonUsed: progress.guestLessonUsed || state.auth.status === 'guest',
        lessons: {
          ...progress.lessons,
          [key]: {
            completedAt: now,
            bestAccuracy: matched ? 1 : 0,
            timesCompleted: 1,
            sessionsDone: 0,
          },
        },
      },
    })
  },

  async openLetter(letterId) {
    const state = store.getState()
    const key = letterKey(letterId)
    const previous = state.progress.lessons[key]
    if (previous?.openedAt !== undefined) return
    store.replace({
      ...state,
      progress: {
        ...state.progress,
        lessons: {
          ...state.progress.lessons,
          [key]: {
            completedAt: null,
            bestAccuracy: 0,
            timesCompleted: 0,
            sessionsDone: 0,
            ...previous,
            openedAt: Date.now(),
          },
        },
      },
    })
  },

  async completeLetter(result) {
    const now = Date.now()
    const state = store.getState()
    // XP dan target harian hanya untuk selesai pertama kali, tanpa bonus sempurna; baca ulang tidak memberi.
    const first = state.progress.lessons[letterKey(result.letterId)]?.completedAt == null
    const { nextState, outcome } = applyActivity(
      state,
      {
        xp: first ? lessonXp(false) : 0,
        lessons: first ? 1 : 0,
        reviews: 0,
        newItemIds: [],
        koban: [{ key: `surat:${result.letterId}`, amount: KOBAN.surat, daily: false }],
        eventTasks: first ? ['sesi'] : [],
      },
      now,
    )
    const key = letterKey(result.letterId)
    const previous = state.progress.lessons[key]
    const valid =
      result.readMs !== null && result.readMs > 0 && result.readMs <= READ_MAX_MS
        ? result.readMs
        : null
    const speed = valid === null ? null : cpm(result.chars, valid)
    store.replace({
      ...nextState,
      progress: {
        ...nextState.progress,
        lessons: {
          ...nextState.progress.lessons,
          [key]: {
            ...previous,
            completedAt: now,
            bestAccuracy: Math.max(
              previous?.bestAccuracy ?? 0,
              result.correct / Math.max(1, result.total),
            ),
            timesCompleted: (previous?.timesCompleted ?? 0) + 1,
            sessionsDone: 0,
            openedAt: previous?.openedAt ?? now,
            ...(valid === null
              ? {}
              : {
                  readMsLast: valid,
                  readMsBest: Math.min(previous?.readMsBest ?? valid, valid),
                }),
            ...(speed === null ? {} : { cpmBest: Math.max(previous?.cpmBest ?? 0, speed) }),
          },
        },
      },
    })
    return outcome
  },

  async saveWord(itemId, source = 'letter') {
    const now = Date.now()
    const state = store.getState()
    store.replace({
      ...state,
      srs: {
        ...state.srs,
        items: {
          ...state.srs.items,
          [itemId]: { ...markDue(state.srs.items, itemId, now), savedFrom: source },
        },
        ...(state.srs.words?.[itemId]
          ? {
              words: {
                ...state.srs.words,
                [itemId]: { ...markDue(state.srs.words, itemId, now), savedFrom: source },
              },
            }
          : {}),
      },
    })
  },

  async restoreWord(itemId, previous, previousWord) {
    const state = store.getState()
    const items = { ...state.srs.items }
    if (previous) items[itemId] = previous
    else delete items[itemId]
    const words = { ...state.srs.words }
    if (previousWord) words[itemId] = previousWord
    else delete words[itemId]
    store.replace({
      ...state,
      srs: {
        ...state.srs,
        items,
        ...(state.srs.words || previousWord ? { words } : {}),
      },
    })
  },

  async completeStageExam(result) {
    const now = Date.now()
    const state = store.getState()
    const passed = result.passed ?? result.score >= result.passScore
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
        koban: passed ? [{ key: examClaim(result.examId), amount: KOBAN.tahap, daily: false }] : [],
        eventTasks: passed && !alreadyPassed ? ['sesi'] : [],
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
            ...nextState.progress.units[result.examId],
            status: passed || alreadyPassed ? 'completed' : 'inProgress',
            testScore: Math.max(previousScore, result.score),
            ...(result.attempt
              ? {
                  attempts: mergeAttempts(nextState.progress.units[result.examId]?.attempts, [
                    result.attempt,
                  ]),
                }
              : {}),
          },
        },
      },
    })
    return {
      ...outcome,
      passed,
      score: result.score,
      previousBest: state.progress.units[result.examId]?.testScore,
    }
  },

  async completeHomeCheck(result) {
    const now = Date.now()
    const state = store.getState()
    const passed = result.paws.filter((paw) => paw.passed).map((paw) => paw.pawId)
    const items = applyAnswers(state.srs.items, result.answers, now).items
    const learned = pawItemIds(passed)
    const spread = Math.max(12, Math.ceil(learned.length / MAX_DUE_PER_DAY))
    learned.forEach((id, index) => {
      items[id] ??= knownItem(2, now, index, spread)
    })
    const { nextState, outcome } = applyActivity(
      { ...state, srs: { ...state.srs, items } },
      { xp: 0, lessons: 1, reviews: 0, newItemIds: [] },
      now,
    )
    const units = { ...nextState.progress.units }
    for (const paw of result.paws) {
      const id = homeUnit(paw.pawId)
      const before = units[id]
      units[id] = {
        ...before,
        status: paw.passed || before?.status === 'completed' ? 'completed' : 'inProgress',
        testScore: Math.max(before?.testScore ?? 0, paw.total ? paw.correct / paw.total : 0),
        attempts: mergeAttempts(before?.attempts, [
          {
            at: now,
            set: 'rumah',
            official: true,
            ratio: paw.total ? paw.correct / paw.total : 0,
            passed: paw.passed,
            sections: {},
          },
        ]),
      }
    }
    const lessons = markPawsCompleted(nextState.progress.lessons, passed, now)
    store.replace({ ...nextState, progress: { ...nextState.progress, lessons, units } })
    return outcome
  },

  async completeLatsol(attempt, level, type) {
    recordAttempt(latsolUnit(level, type), attempt)
  },

  async completeJft(attempt) {
    recordAttempt(JFT_UNIT, attempt)
  },

  async completeSimulation(attempt, level = 'N5') {
    const { unit: unitId, badge } = SIMULATIONS[level]
    const now = Date.now()
    const state = store.getState()
    const passed = attempt.official && attempt.passed
    const { nextState, outcome } = attempt.official
      ? applyActivity(
          state,
          {
            xp: 0,
            lessons: 1,
            reviews: 0,
            newItemIds: [],
            extraBadges: passed ? [badge] : [],
            koban: passed
              ? [{ key: `simulasi:${level.toLowerCase()}`, amount: KOBAN.simulasi, daily: false }]
              : [],
          },
          now,
        )
      : { nextState: state, outcome: null }
    const before = nextState.progress.units[unitId]
    store.replace({
      ...nextState,
      progress: {
        ...nextState.progress,
        guestLessonUsed: nextState.progress.guestLessonUsed || state.auth.status === 'guest',
        units: {
          ...nextState.progress.units,
          [unitId]: {
            ...before,
            status: passed || before?.status === 'completed' ? 'completed' : 'inProgress',
            ...(attempt.official || before?.testScore !== undefined
              ? {
                  testScore: Math.max(before?.testScore ?? 0, attempt.official ? attempt.ratio : 0),
                }
              : {}),
            attempts: mergeAttempts(before?.attempts, [attempt]),
          },
        },
      },
    })
    return outcome
  },

  async completeStageSkip(result) {
    const passed = result.score >= result.passScore
    const learned = passed ? await unitItemIds(result.unitIds) : []
    const now = Date.now()
    const state = store.getState()
    const alreadyPassed = result.unitIds.every(
      (id) => state.progress.units[id]?.status === 'completed',
    )
    const items = applyAnswers(state.srs.items, result.answers, now).items
    if (passed) {
      const spread = Math.max(12, Math.ceil(learned.length / MAX_DUE_PER_DAY))
      learned.forEach((id, index) => {
        items[id] ??= knownItem(3, now, index, spread)
      })
    }
    const { nextState, outcome } = applyActivity(
      { ...state, srs: { ...state.srs, items } },
      {
        xp: passed ? XP.stageExam : 0,
        repeat: passed && alreadyPassed ? XP.stageExam : 0,
        lessons: 1,
        reviews: 0,
        newItemIds: [],
        extraBadges: passed ? result.badges : [],
        // Lompat tahap memberi satu hadiah ujian tahap, bukan satu per tahap yang dilewati.
        koban: passed
          ? [
              {
                key: result.examIds[0]
                  ? examClaim(result.examIds[0])
                  : `tahap:lompat:${result.unitIds[0]}`,
                amount: KOBAN.tahap,
                daily: false,
              },
            ]
          : [],
      },
      now,
    )
    const units = { ...nextState.progress.units }
    let lessons = nextState.progress.lessons
    if (passed) {
      const skippedPaws = result.unitIds.filter(isPawId)
      lessons = markPawsCompleted(lessons, skippedPaws, now)
      for (const id of [...result.unitIds, ...result.examIds]) {
        units[id] = { ...units[id], status: 'completed' }
      }
    }
    store.replace({ ...nextState, progress: { ...nextState.progress, lessons, units } })
    return { ...outcome, passed, score: result.score }
  },

  async completeTicket(result) {
    const now = Date.now()
    const state = store.getState()
    const passed = result.score >= result.passScore
    const id = ticketId(result.city)
    const alreadyPassed = state.progress.units[id]?.status === 'completed'
    const firstPass = passed && !alreadyPassed
    const items = applyAnswers(state.srs.items, result.answers, now).items
    const { nextState, outcome } = applyActivity(
      { ...state, srs: { ...state.srs, items } },
      {
        xp: firstPass ? XP.stageExam : 0,
        lessons: alreadyPassed ? 0 : 1,
        reviews: 0,
        newItemIds: [],
        koban: firstPass
          ? [{ key: `tiket:${result.city}`, amount: KOBAN.tiket, daily: false }]
          : [],
        eventTasks: firstPass ? ['sesi'] : [],
      },
      now,
    )
    const before = nextState.progress.units[id]
    const units = {
      ...nextState.progress.units,
      [id]: {
        status:
          passed || before?.status === 'completed'
            ? ('completed' as const)
            : ('inProgress' as const),
        testScore: Math.max(result.score, before?.testScore ?? 0),
      },
    }
    const user = nextState.user && {
      ...nextState.user,
      settings: {
        ...nextState.user.settings,
        ticketFailedAt: passed
          ? nextState.user.settings.ticketFailedAt
          : { ...nextState.user.settings.ticketFailedAt, [result.city]: now },
      },
    }
    store.replace({ ...nextState, user, progress: { ...nextState.progress, units } })
    return { ...outcome, passed, score: result.score }
  },

  async updateSettings(settings) {
    store.setState((state) => {
      if (!state.user) return state
      const next = { ...state.user.settings } as Record<string, unknown>
      for (const [key, value] of Object.entries(settings)) {
        if (value === undefined) delete next[key]
        else next[key] = value
      }
      return { ...state, user: { ...state.user, settings: next as unknown as UserDoc['settings'] } }
    })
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

  async setCatLook(look, name) {
    const catName = cleanCatName(name)
    store.setState((state) => {
      if (!state.user) return state
      const settings = { ...state.user.settings, look }
      if (catName) settings.catName = catName
      else if (state.user.settings.catName !== undefined) settings.catName = ''
      return { ...state, user: { ...state.user, settings } }
    })
  },

  async setDisplayName(name) {
    const displayName = cleanNickname(name)
    if (!displayName) return
    store.setState((state) =>
      state.user && state.user.displayName !== displayName
        ? { ...state, user: { ...state.user, displayName } }
        : state,
    )
  },

  async setWear(id) {
    store.setState((state) => {
      const closet = state.user?.closet
      if (!state.user || !closet) return state
      const admin = adminOpen(state)
      const next = setWear(closet, id, admin)
      return next === closet ? state : { ...state, user: { ...state.user, closet: next } }
    })
  },

  async buyItem(id) {
    const state = store.getState()
    const user = state.user
    if (!user) return { ok: false, reason: 'noUser' }
    const result = buy(
      user.closet ?? emptyCloset(CLOSET_VERSION),
      id,
      openCities(course, state.progress),
      Date.now(),
    )
    if (result.ok) store.replace({ ...state, user: { ...user, closet: result.closet } })
    return result
  },

  async dismissClosetNotice() {
    store.setState((state) =>
      state.user
        ? {
            ...state,
            user: {
              ...state.user,
              closet: { ...(state.user.closet ?? emptyCloset(CLOSET_VERSION)), seen: 1 },
            },
          }
        : state,
    )
  },

  async markShopSeen() {
    store.setState((state) => {
      const closet = state.user?.closet
      if (!state.user || !closet) return state
      const next = markShopSeen(closet)
      return next === closet ? state : { ...state, user: { ...state.user, closet: next } }
    })
  },

  async markShopNudged() {
    store.setState((state) => {
      const closet = state.user?.closet
      if (!state.user || !closet) return state
      const next = markShopNudged(closet)
      return next === closet ? state : { ...state, user: { ...state.user, closet: next } }
    })
  },

  async markTourSeen() {
    store.setState((state) => {
      if (!state.user || state.user.settings.tourSeen) return state
      return {
        ...state,
        user: { ...state.user, settings: { ...state.user.settings, tourSeen: true } },
      }
    })
  },

  async setReason(reason) {
    store.setState((state) =>
      state.user?.onboarding
        ? { ...state, user: { ...state.user, onboarding: { ...state.user.onboarding, reason } } }
        : state,
    )
  },
}
