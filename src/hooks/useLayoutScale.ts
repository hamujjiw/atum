import { useMemo, useSyncExternalStore } from 'react'
import {
  cardRoom,
  columnWidth,
  fitText,
  sizeByCount,
  fitSentence,
  isDesktop,
  sentenceTier,
  wordGroups,
  type FitKind,
  type SentenceTier,
} from '@/domain/layoutScale'
import { readingLetters, type LetterUnit } from '@/domain/readingLetters'
import { displayGlossary, kanjiReadings } from '@/services/local/contentService'
import { useReading as useReadingRaw } from './useReadingAid'

/** Pengaturan bacaan dengan identitas stabil, supaya hasil hitungan tidak dihitung ulang tiap render. */
function useReading() {
  const { romaji, furigana } = useReadingRaw()
  return useMemo(() => ({ romaji, furigana }), [romaji, furigana])
}

function subscribe(listener: () => void) {
  window.addEventListener('resize', listener)
  return () => window.removeEventListener('resize', listener)
}

const viewportWidth = () => window.innerWidth

/** Lebar layar dan kolom soal; ukuran teks dihitung dari angka ini (src/domain/layoutScale.ts). */
export function useViewport() {
  const width = useSyncExternalStore(subscribe, viewportWidth, () => 360)
  return { width, column: columnWidth(width), desktop: isDesktop(width) }
}

/** HP pendek (tingkat rapat pemutar, `max-height: 720px` di bawah lebar desktop). */
const SHORT = '(max-height: 720px) and (max-width: 1023px)'
const subscribeShort = (listener: () => void) => {
  const query = window.matchMedia(SHORT)
  query.addEventListener('change', listener)
  return () => query.removeEventListener('change', listener)
}
export function useShortScreen() {
  return useSyncExternalStore(
    subscribeShort,
    () => window.matchMedia(SHORT).matches,
    () => false,
  )
}

const cache = new Map<string, LetterUnit[][]>()

/** Kelompok kata (kata beserta tanda baca sesudahnya) dengan bacaannya, untuk menghitung lebar. */
export function groupsOfText(text: string): LetterUnit[][] {
  let groups = cache.get(text)
  if (!groups) {
    groups = wordGroups(readingLetters(text, displayGlossary, kanjiReadings))
    cache.set(text, groups)
  }
  return groups
}

/**
 * Ukuran huruf tiap teks pilihan, dari panjang teks itu sendiri (Pedoman tata letak soal, bagian 4). Kotak sejenis
 * dalam satu soal tetap sama besar; yang mengecil hanya hurufnya. Mengembalikan fungsi teks → ukuran.
 */
export function useChoiceSizes(
  kind: FitKind,
  texts: readonly string[],
  room?: number,
): (text: string) => number {
  const { column, desktop } = useViewport()
  const reading = useReading()
  const key = texts.join('|')
  const sizes = useMemo(() => {
    const space = room ?? cardRoom(kind === 'list' ? 'list' : 'card', column)
    return new Map(
      texts.map((text) => [text, fitText(kind, text, groupsOfText(text), reading, space, desktop)]),
    )
  }, [kind, key, reading, room, column, desktop]) // eslint-disable-line react-hooks/exhaustive-deps
  const fallback = sizeByCount(kind, 0, desktop)
  return (text) => sizes.get(text) ?? fallback
}

/** Ukuran terbesar di antara `texts` (untuk tinggi kotak yang seragam). */
export function useChoiceSize(kind: FitKind, texts: readonly string[], room?: number): number {
  const sizeOf = useChoiceSizes(kind, texts, room)
  return Math.max(sizeOf(''), ...texts.map(sizeOf))
}

/** Kucing pembicara, ukuran huruf, dan letak tombol suara untuk satu kalimat (Pedoman bagian 4a). */
export function useSentenceTier(text: string, button = true): SentenceTier {
  const { column } = useViewport()
  const reading = useReading()
  return useMemo(
    () => sentenceTier(groupsOfText(text), reading, column, button),
    [text, reading, column, button],
  )
}

/** Kalimat di ruang tertentu tanpa kucing (jawaban umpan balik, isian, contoh di kartu belajar). */
export function useSentenceFit(text: string, room: number, sizes?: readonly number[]) {
  const reading = useReading()
  return useMemo(
    () => fitSentence(groupsOfText(text), reading, room, sizes),
    [text, reading, room, sizes],
  )
}
