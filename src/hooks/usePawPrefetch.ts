import { useEffect } from 'react'
import { paw01, pawEvidence, pawLine, pawSessionsDone } from '@/domain/paw01'
import { paw02 } from '@/domain/paw02'
import { nextPaw, type CoursePaw } from '@/domain/pawCourse'
import { loadCoursePaw } from '@/domain/pawCourseLoad'
import { isPawMapCity, nextIncompletePawId, pawReleased } from '@/domain/pawMap'
import type { ProgressDoc } from '@/domain/progressModel'
import { bucketsForCity } from '@/domain/voiceBuckets'
import { audioService } from '@/services'
import { ensureVoiceBuckets, isVoiceBucketsReady } from '@/services/local/voicePack'

const MAX_OPENING_CLIPS = 12
const HAS_JP = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u

type PrefetchPaw = {
  id: string
  words: { key: string; jp: string }[]
  carriers?: { char: string; jp: string }[]
  steps: {
    key: string
    cards: readonly unknown[]
    exercises: readonly unknown[]
    sessions?: readonly { cards: readonly unknown[]; exercises: readonly string[] }[]
  }[]
}

function openingVoiceTexts(paw: PrefetchPaw, progress: ProgressDoc): string[] {
  const step = paw.steps.find((entry) => !pawEvidence(progress, entry.key, paw.id)) ?? paw.steps[0]
  if (!step) return []
  const done = pawSessionsDone(progress, step.key, paw.id)
  const session = step.sessions ? (step.sessions[done] ?? step.sessions[0]) : undefined
  const cards = session ? session.cards : step.cards
  const exercisesByKey = new Map<string, unknown>()
  for (const exercise of step.exercises) {
    if (
      exercise &&
      typeof exercise === 'object' &&
      'key' in exercise &&
      typeof exercise.key === 'string'
    ) {
      exercisesByKey.set(exercise.key, exercise)
    }
  }
  const exercises = session
    ? session.exercises.map((key) => exercisesByKey.get(key))
    : step.exercises

  const words = new Map(paw.words.map((word) => [word.key, word.jp]))
  const carriers = new Map((paw.carriers ?? []).map((carrier) => [carrier.char, carrier.jp]))
  const seen = new Set<string>()
  const out: string[] = []
  const push = (text: string | undefined) => {
    if (!text || !HAS_JP.test(text) || seen.has(text) || out.length >= MAX_OPENING_CLIPS) return
    seen.add(text)
    out.push(text)
  }
  const collectWords = (keys: unknown) => {
    if (!Array.isArray(keys)) return
    for (const key of keys) if (typeof key === 'string') push(words.get(key))
  }
  const collectLine = (line: unknown) => {
    if (!line || typeof line !== 'object') return
    if ('jp' in line && typeof line.jp === 'string') {
      push(line.jp)
      return
    }
    if (
      paw.id === paw01.id &&
      'pattern' in line &&
      'topic' in line &&
      'predicate' in line &&
      (line.pattern === 'identity' || line.pattern === 'deny') &&
      typeof line.topic === 'string' &&
      typeof line.predicate === 'string'
    ) {
      push(pawLine({ pattern: line.pattern, topic: line.topic, predicate: line.predicate }))
    }
  }
  const collectLines = (lines: unknown) => {
    if (!Array.isArray(lines)) return
    for (const line of lines) collectLine(line)
  }
  for (const card of cards) {
    if (!card || typeof card !== 'object') continue
    if ('words' in card) collectWords(card.words)
    if ('carrier' in card && typeof card.carrier === 'string') push(carriers.get(card.carrier))
    if ('examples' in card) collectLines(card.examples)
  }
  for (const exercise of exercises.slice(0, 3)) {
    if (!exercise || typeof exercise !== 'object') continue
    if ('jp' in exercise && typeof exercise.jp === 'string') push(exercise.jp)
    if ('npc' in exercise) collectLine(exercise.npc)
    if ('lines' in exercise) collectLines(exercise.lines)
    if ('words' in exercise) collectWords(exercise.words)
    if ('choices' in exercise && Array.isArray(exercise.choices)) {
      for (const choice of exercise.choices) if (typeof choice === 'string') push(choice)
    }
    if ('example' in exercise && typeof exercise.example === 'string') push(exercise.example)
  }
  return out
}

async function resolvePaw(id: string): Promise<PrefetchPaw | CoursePaw | undefined> {
  if (id === paw01.id) return paw01
  if (id === paw02.id) return paw02
  return loadCoursePaw(id)
}

/**
 * Ambil isi Paw yang sedang dijalani dan Paw sesudahnya di latar saat peramban senggang, setelah peta tampil,
 * supaya keduanya tetap bisa dibuka tanpa internet (service worker menyimpan aset yang pernah diambil). Bila
 * indeks suara sudah siap, siapkan juga audio pembuka Paw berikutnya sejak peta.
 */
export function usePawPrefetch(progress: ProgressDoc, city: string) {
  const current = isPawMapCity(city) ? nextIncompletePawId(progress, city) : null
  useEffect(() => {
    if (!current) return
    let cancelled = false
    const next = nextPaw(current)?.id
    const ids = [current, next && pawReleased(next) ? next : undefined].filter((id): id is string =>
      Boolean(id),
    )
    const preloadOpening = (paw: PrefetchPaw | undefined) => {
      if (cancelled || !paw) return
      const texts = openingVoiceTexts(paw, progress)
      if (texts.length === 0) return
      const buckets = bucketsForCity(city)
      if (isVoiceBucketsReady(buckets)) {
        audioService.preload(texts)
        return
      }
      void ensureVoiceBuckets(buckets).then(() => {
        if (!cancelled && isVoiceBucketsReady(buckets)) audioService.preload(texts)
      })
    }
    const run = () => {
      void resolvePaw(current)
        .then(preloadOpening)
        .catch(() => undefined)
      for (const id of ids.slice(1)) void loadCoursePaw(id).catch(() => undefined)
    }
    // Safari belum punya requestIdleCallback.
    if (typeof window.requestIdleCallback === 'function') {
      const handle = window.requestIdleCallback(run, { timeout: 5000 })
      return () => {
        cancelled = true
        window.cancelIdleCallback(handle)
      }
    }
    const handle = setTimeout(run, 2000)
    return () => {
      cancelled = true
      clearTimeout(handle)
    }
  }, [current, progress, city])
}
