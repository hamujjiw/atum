import { useMemo, useSyncExternalStore } from 'react'
import {
  cardRoom,
  columnWidth,
  fitChoices,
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

/** Satu ukuran huruf untuk semua pilihan satu soal (kartu 2 kolom, 1 kolom, ubin bank kata, kartu belajar). */
export function useChoiceSize(kind: FitKind, texts: readonly string[], room?: number): number {
  const { column, desktop } = useViewport()
  const reading = useReading()
  const key = texts.join('|')
  return useMemo(
    () =>
      fitChoices(
        kind,
        texts,
        groupsOfText,
        reading,
        room ?? (kind === 'list' ? cardRoom('list', column) : cardRoom('card', column)),
        desktop,
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [kind, key, reading, room, column, desktop],
  )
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
