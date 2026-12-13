import { shuffle } from './shuffle'

const MARKED = /[（(]/

/**
 * Ambil `count` pengecoh dari kandidat yang sudah berurutan (sejenis dulu). Keterangan dalam kurung ("semuanya
 * (sapaan)", "dua (buah)") tidak boleh hanya ada di jawaban, dan tidak boleh hanya absen di jawaban, supaya kurung
 * tidak membocorkannya.
 */
export function pickDistractors(
  answer: string,
  candidates: readonly string[],
  count: number,
): string[] {
  const picked = candidates.slice(0, count)
  const marked = MARKED.test(answer)
  if (picked.length > 0 && !picked.some((choice) => MARKED.test(choice) === marked)) {
    const swap = candidates.slice(count).find((choice) => MARKED.test(choice) === marked)
    if (swap) picked[picked.length - 1] = swap
  }
  return picked
}

/** Urutan acak dengan yang sejenis dengan jawaban (kata kerja dengan kata kerja) didahulukan. */
export function sameKindFirst<T>(
  list: readonly T[],
  kind: (item: T) => string,
  target: string,
): T[] {
  return shuffle(list).sort(
    (left, right) => Number(kind(left) !== target) - Number(kind(right) !== target),
  )
}

/** Nilai unik yang tidak kosong dan bukan jawaban, urutannya dipertahankan. */
export function distinctValues(values: readonly string[], answer: string): string[] {
  return [...new Set(values.filter((value) => value && value !== answer))]
}
