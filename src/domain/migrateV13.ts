import {
  CURRICULUM_VERSION,
  RESET_BEFORE_VERSION,
  type LessonProgress,
  type UnitProgress,
} from './progressModel'
import type { SrsItem } from './srs'
import { mergeAttempts } from './syncMerge'
import type { AppState } from '@/services/types'

export interface V13MigrationTable {
  oldToNew: Record<string, readonly string[]>
  wordHome: Record<string, string>
}

const PAW_LESSON_RE = /^(paw-\d+):(.+)$/
const PAW_ACTIVITY_RE = /^(?:(chat|story):|(ngobrol|cerita)-)(paw-\d+)$/
const PAW_ID_RE = /^paw-(\d+)$/
const PAW_HOME_RE = /^rumah:(paw-\d+)$/
const PAW_VOCAB_RE = /^vocab:(paw-\d+):(.+)$/
const FUKUOKA_STAGE_EXAM_RE = /^paw-tahap-(\d+)-ujian$/
const HIROSHIMA_STAGE_EXAM_RE = /^paw-hiroshima-tahap-(\d+)-ujian$/

const pawNum = (id: string) => Number(id.slice('paw-'.length))

function mergeLesson(
  existing: LessonProgress | undefined,
  incoming: LessonProgress,
): LessonProgress {
  if (!existing) return incoming
  const openedAt =
    existing.openedAt !== undefined && incoming.openedAt !== undefined
      ? Math.min(existing.openedAt, incoming.openedAt)
      : (existing.openedAt ?? incoming.openedAt)
  const readMsBest =
    existing.readMsBest !== undefined && incoming.readMsBest !== undefined
      ? Math.min(existing.readMsBest, incoming.readMsBest)
      : (existing.readMsBest ?? incoming.readMsBest)
  const cpmBest =
    existing.cpmBest !== undefined && incoming.cpmBest !== undefined
      ? Math.max(existing.cpmBest, incoming.cpmBest)
      : (existing.cpmBest ?? incoming.cpmBest)
  const cafePrepared = existing.cafePrepared || incoming.cafePrepared
  return {
    ...existing,
    ...incoming,
    completedAt:
      existing.completedAt != null && incoming.completedAt != null
        ? Math.min(existing.completedAt, incoming.completedAt)
        : (existing.completedAt ?? incoming.completedAt),
    bestAccuracy: Math.max(existing.bestAccuracy ?? 0, incoming.bestAccuracy ?? 0),
    timesCompleted: Math.max(existing.timesCompleted ?? 0, incoming.timesCompleted ?? 0),
    sessionsDone: Math.max(existing.sessionsDone ?? 0, incoming.sessionsDone ?? 0),
    ...(openedAt !== undefined ? { openedAt } : {}),
    ...(readMsBest !== undefined ? { readMsBest } : {}),
    ...(cpmBest !== undefined ? { cpmBest } : {}),
    ...(cafePrepared ? { cafePrepared: true } : {}),
  }
}

function mergeUnit(existing: UnitProgress | undefined, incoming: UnitProgress): UnitProgress {
  if (!existing) return incoming
  const status =
    existing.status === 'completed' || incoming.status === 'completed' ? 'completed' : 'inProgress'
  const testScore =
    existing.testScore !== undefined && incoming.testScore !== undefined
      ? Math.max(existing.testScore, incoming.testScore)
      : (existing.testScore ?? incoming.testScore)
  const attempts =
    existing.attempts || incoming.attempts
      ? mergeAttempts(existing.attempts, incoming.attempts)
      : undefined
  return {
    ...existing,
    ...incoming,
    status,
    ...(testScore !== undefined ? { testScore } : {}),
    ...(attempts && attempts.length > 0 ? { attempts } : {}),
  }
}

function mergeSrs(existing: SrsItem | undefined, incoming: SrsItem): SrsItem {
  if (!existing) return incoming
  if (incoming.lvl !== existing.lvl) return incoming.lvl > existing.lvl ? incoming : existing
  return incoming.ok >= existing.ok ? incoming : existing
}

/**
 * Migrasi non-destruktif kurikulum v12 (156 Paw: Fukuoka 1-18, Hiroshima 19-36, N4/N3 37-156)
 * ke v13 (168 Paw: Fukuoka 1-24, Hiroshima 25-48, N4/N3 +12).
 *
 * Progres langkah Paw, SRS kosakata, ujian tahap Fukuoka/Hiroshima, dan `startUnit` dipetakan
 * otomatis tanpa menghapus progres pengguna. Jika Paw lama dipecah menjadi dua Paw baru, keduanya
 * mewarisi progres Paw lama agar pengguna tidak pernah mundur atau kehilangan akses.
 */
export function migrateN524Paw(state: AppState, table: V13MigrationTable): AppState {
  const user = state.user
  if (!user || user.contentVersion === null || user.contentVersion === undefined) return state
  const version = user.contentVersion
  if (version < RESET_BEFORE_VERSION || version >= CURRICULUM_VERSION) return state

  const nextLessons: Record<string, LessonProgress> = {}
  for (const [id, entry] of Object.entries(state.progress.lessons)) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue
    const pawMatch = PAW_LESSON_RE.exec(id)
    if (pawMatch?.[1] && pawMatch[2]) {
      const oldPaw = pawMatch[1]
      const step = pawMatch[2]
      const targets = table.oldToNew[oldPaw] ?? [oldPaw]
      for (const newPaw of targets) {
        const nextId = `${newPaw}:${step}`
        nextLessons[nextId] = mergeLesson(nextLessons[nextId], entry)
      }
      continue
    }
    const actMatch = PAW_ACTIVITY_RE.exec(id)
    if (actMatch?.[3] && (actMatch[1] || actMatch[2])) {
      const prefix = actMatch[1] ? `${actMatch[1]}:` : `${actMatch[2]}-`
      const oldPaw = actMatch[3]
      const newPaw = table.oldToNew[oldPaw]?.[0] ?? oldPaw
      const nextId = `${prefix}${newPaw}`
      nextLessons[nextId] = mergeLesson(nextLessons[nextId], entry)
      continue
    }
    nextLessons[id] = mergeLesson(nextLessons[id], entry)
  }

  const nextUnits: Record<string, UnitProgress> = {}
  for (const [id, entry] of Object.entries(state.progress.units)) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue
    if (PAW_ID_RE.test(id)) {
      const targets = table.oldToNew[id] ?? [id]
      for (const newPaw of targets) {
        nextUnits[newPaw] = mergeUnit(nextUnits[newPaw], entry)
      }
      continue
    }
    const homeMatch = PAW_HOME_RE.exec(id)
    if (homeMatch?.[1]) {
      const oldPaw = homeMatch[1]
      const targets = table.oldToNew[oldPaw] ?? [oldPaw]
      for (const newPaw of targets) {
        const nextId = `rumah:${newPaw}`
        nextUnits[nextId] = mergeUnit(nextUnits[nextId], entry)
      }
      continue
    }
    const fukStage = FUKUOKA_STAGE_EXAM_RE.exec(id)
    if (fukStage) {
      const oldStage = Number(fukStage[1])
      const oldPaws = [
        `paw-${String(oldStage * 2 - 1).padStart(2, '0')}`,
        `paw-${String(oldStage * 2).padStart(2, '0')}`,
      ]
      const mappedStages = new Set<number>()
      for (const oldPaw of oldPaws) {
        for (const newPaw of table.oldToNew[oldPaw] ?? [oldPaw]) {
          mappedStages.add(Math.ceil(pawNum(newPaw) / 2))
        }
      }
      for (const s of mappedStages) {
        const nextId = `paw-tahap-${s}-ujian`
        nextUnits[nextId] = mergeUnit(nextUnits[nextId], entry)
      }
      continue
    }
    const hirStage = HIROSHIMA_STAGE_EXAM_RE.exec(id)
    if (hirStage) {
      const oldStage = Number(hirStage[1])
      const oldPaws = [
        `paw-${String(18 + oldStage * 2 - 1).padStart(2, '0')}`,
        `paw-${String(18 + oldStage * 2).padStart(2, '0')}`,
      ]
      const mappedStages = new Set<number>()
      for (const oldPaw of oldPaws) {
        for (const newPaw of table.oldToNew[oldPaw] ?? [oldPaw]) {
          mappedStages.add(Math.ceil((pawNum(newPaw) - 24) / 2))
        }
      }
      for (const s of mappedStages) {
        const nextId = `paw-hiroshima-tahap-${s}-ujian`
        nextUnits[nextId] = mergeUnit(nextUnits[nextId], entry)
      }
      continue
    }
    nextUnits[id] = mergeUnit(nextUnits[id], entry)
  }

  const remapSrsRecord = (record: Record<string, SrsItem>) => {
    const out: Record<string, SrsItem> = {}
    for (const [id, item] of Object.entries(record)) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue
      const vocabMatch = PAW_VOCAB_RE.exec(id)
      if (vocabMatch?.[1] && vocabMatch[2]) {
        const oldPaw = vocabMatch[1]
        const wordKey = vocabMatch[2]
        if (oldPaw === 'paw-01' || oldPaw === 'paw-02') {
          out[id] = mergeSrs(out[id], item)
        } else {
          const home = Object.hasOwn(table.wordHome, wordKey) ? table.wordHome[wordKey] : undefined
          const newPaw = home ?? table.oldToNew[oldPaw]?.[0] ?? oldPaw
          const nextId = `vocab:${newPaw}:${wordKey}`
          out[nextId] = mergeSrs(out[nextId], item)
        }
        continue
      }
      out[id] = mergeSrs(out[id], item)
    }
    return out
  }
  const nextItems = remapSrsRecord(state.srs.items)
  const rawWords = state.srs.words
  const nextWords =
    rawWords && typeof rawWords === 'object' && !Array.isArray(rawWords)
      ? remapSrsRecord(rawWords)
      : undefined

  const oldStartUnit = user.onboarding?.startUnit
  const nextOnboarding =
    user.onboarding && oldStartUnit && PAW_ID_RE.test(oldStartUnit)
      ? {
          ...user.onboarding,
          startUnit: table.oldToNew[oldStartUnit]?.[0] ?? oldStartUnit,
        }
      : user.onboarding

  const oldPlacement = state.progress.placement
  const nextPlacement =
    oldPlacement && PAW_ID_RE.test(oldPlacement.result)
      ? {
          ...oldPlacement,
          result: table.oldToNew[oldPlacement.result]?.[0] ?? oldPlacement.result,
        }
      : oldPlacement

  return {
    ...state,
    user: {
      ...user,
      contentVersion: CURRICULUM_VERSION,
      ...(nextOnboarding !== undefined ? { onboarding: nextOnboarding } : {}),
    },
    progress: {
      ...state.progress,
      lessons: nextLessons,
      units: nextUnits,
      placement: nextPlacement,
    },
    srs: {
      ...state.srs,
      items: nextItems,
      ...(nextWords !== undefined ? { words: nextWords } : {}),
    },
  }
}
