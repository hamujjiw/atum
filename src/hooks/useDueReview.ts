import { practiceUnits } from '@/domain/practice'
import { buildReviewQuestions } from '@/domain/reviewQuestions'
import { dueItemIds, type SrsItem } from '@/domain/srs'
import {
  bucketsForLevel,
  bucketsForUnitOrPaw,
  VOICE_BUCKETS,
  type VoiceBucket,
} from '@/domain/voiceBuckets'
import { audioService, contentService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import { ensureVoiceBuckets, isVoiceBucketsReady } from '@/services/local/voicePack'
import { useAsync } from './useAsync'

const EMPTY: string[] = []
const EMPTY_PROMISE: Promise<string[]> = Promise.resolve(EMPTY)
const MINUTE = 60_000

let itemToBuckets: Map<string, readonly VoiceBucket[]> | null = null

/** Pilih ember indeks suara seminimal mungkin untuk daftar butir yang benar-benar jatuh tempo. */
function bucketsForDueItems(dueIds: readonly string[]): readonly VoiceBucket[] {
  if (!itemToBuckets) {
    const map = new Map<string, readonly VoiceBucket[]>()
    for (const stage of course.stages) {
      for (const unit of stage.units) {
        const buckets = bucketsForUnitOrPaw(unit.id)
        for (const id of unit.items) {
          const prev = map.get(id)
          if (!prev || buckets.length < prev.length) map.set(id, buckets)
        }
      }
    }
    itemToBuckets = map
  }
  const needed = new Set<VoiceBucket>()
  for (const id of dueIds) {
    if (id.startsWith('kn3-')) {
      for (const bucket of bucketsForLevel('N3', 'kotoba-n3')) needed.add(bucket)
      continue
    }
    const item = itemsById[id]
    if (!item) continue
    if (item.type === 'kana') {
      needed.add('core')
      continue
    }
    const mapped = itemToBuckets.get(id)
    if (!mapped || mapped === VOICE_BUCKETS) return VOICE_BUCKETS
    for (const bucket of mapped) needed.add(bucket)
  }
  return [...needed]
}

async function loadDue(
  items: Record<string, SrsItem>,
  taught: readonly string[],
  now: number,
  dueIds: string[],
  buckets: readonly VoiceBucket[],
) {
  // Soal dengar hanya dibuat untuk teks yang punya suara, jadi tunggu ember indeks terkait sebelum menyusun soal.
  if (buckets.length > 0) await ensureVoiceBuckets(buckets)
  const dict = dueIds.some((id) => id.startsWith('kn3-'))
    ? {
        ...itemsById,
        ...(await (await import('@/services/local/kotobaN3Service')).loadKotobaN3Items()),
      }
    : itemsById
  const ids = practiceUnits('due', items, dict, now, course)
  const units = await Promise.all(ids.map((id) => contentService.getUnit(id)))
  const pool = units.flatMap(
    (unit) =>
      unit?.lessons.flatMap((lesson) => lesson.sessions.flatMap((session) => session.questions)) ??
      [],
  )
  const questions = buildReviewQuestions(
    dueIds,
    items,
    dict,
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
  const dueIds = dueItemIds(items, now)
  if (dueIds.length === 0) {
    shared = null
    return EMPTY_PROMISE
  }
  const buckets = bucketsForDueItems(dueIds)
  const ready = isVoiceBucketsReady(buckets)
  if (
    !shared ||
    shared.items !== items ||
    shared.taught !== taught ||
    shared.minute !== minute ||
    shared.voiceReady !== ready
  ) {
    const entry = {
      items,
      taught,
      minute,
      voiceReady: ready,
      due: loadDue(items, taught, now, dueIds, buckets),
    }
    shared = entry
    void entry.due.then(
      () => {
        if (shared !== entry) return
        if (isVoiceBucketsReady(buckets)) entry.voiceReady = true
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
