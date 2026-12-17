import { practiceUnits } from '@/domain/practice'
import { buildReviewQuestions } from '@/domain/reviewQuestions'
import { dueItemIds, type SrsItem } from '@/domain/srs'
import { audioService, contentService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import { ensureVoiceIndex, isVoiceIndexReady } from '@/services/local/voicePack'
import { useAsync } from './useAsync'

const EMPTY: string[] = []
const MINUTE = 60_000

async function loadDue(items: Record<string, SrsItem>, taught: readonly string[], now: number) {
  // Soal dengar hanya dibuat untuk teks yang punya suara, jadi tunggu indeks suara (tidak lagi ditunggu main.tsx).
  await ensureVoiceIndex()
  const ids = practiceUnits('due', items, itemsById, now, course)
  const units = await Promise.all(ids.map((id) => contentService.getUnit(id)))
  const pool = units.flatMap(
    (unit) =>
      unit?.lessons.flatMap((lesson) => lesson.sessions.flatMap((session) => session.questions)) ??
      [],
  )
  const questions = buildReviewQuestions(
    dueItemIds(items, now),
    items,
    itemsById,
    audioService.hasVoice,
    pool,
    taught,
    true,
  )
  return questions.map((question) => question.id.slice(2))
}

// Penyusunan ulangan berat (pengecoh untuk setiap butir jatuh tempo), sedangkan hook ini dipakai banyak komponen
// sekaligus lewat useStats: hasilnya dipakai bersama untuk hafalan, butir diajarkan, dan menit yang sama.
let shared: {
  items: Record<string, SrsItem>
  taught: readonly string[]
  minute: number
  voiceReady: boolean
  due: Promise<string[]>
} | null = null

function sharedDue(items: Record<string, SrsItem>, taught: readonly string[], now: number) {
  const minute = Math.floor(now / MINUTE)
  const ready = isVoiceIndexReady()
  if (
    !shared ||
    shared.items !== items ||
    shared.taught !== taught ||
    shared.minute !== minute ||
    shared.voiceReady !== ready
  ) {
    const entry = { items, taught, minute, voiceReady: ready, due: loadDue(items, taught, now) }
    shared = entry
    void entry.due.then(
      () => {
        if (shared !== entry) return
        if (isVoiceIndexReady()) entry.voiceReady = true
        else shared = null
      },
      () => {
        if (shared === entry) shared = null
      },
    )
  }
  return shared.due
}

export function useDueReview(
  items: Record<string, SrsItem>,
  taught: readonly string[],
  now: number,
) {
  const result = useAsync(
    async () => ({ items, taught, now, due: await sharedDue(items, taught, now) }),
    [items, taught, now],
  )
  return result.data?.items === items && result.data.taught === taught && result.data.now === now
    ? result.data.due
    : EMPTY
}
