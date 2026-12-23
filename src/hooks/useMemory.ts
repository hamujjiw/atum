import { useState } from 'react'
import type { KanaHint, KanjiHint } from '@/domain/content'
import { contentService } from '@/services'
import { useAsync } from './useAsync'

type LetterType = 'kana' | 'kanji'

export interface Memory {
  hint: KanaHint | KanjiHint
  paths: string[]
  ghost?: string[]
}

interface LetterData {
  hints: Record<string, KanaHint | KanjiHint>
  strokes: Record<string, string[]>
  viewBox: string
}

/** Yang sudah dimuat dibaca langsung saat render pertama, supaya lembar huruf tidak berubah isi setelah terbuka. */
const ready: Partial<Record<LetterType, LetterData>> = {}
const pending: Partial<Record<LetterType, Promise<LetterData>>> = {}

function load(type: LetterType): Promise<LetterData> {
  return (pending[type] ??= Promise.all([
    type === 'kanji' ? contentService.getKanjiHints() : contentService.getKanaHints(),
    contentService.getStrokes(type),
  ]).then(
    ([hints, { strokes, viewBox }]) => (ready[type] = { hints, strokes, viewBox }),
    (error: unknown) => {
      delete pending[type]
      throw error
    },
  ))
}

/** Memuat cara ingat dan goresan lebih awal, supaya sudah siap saat huruf dibuka. */
export function preloadLetters(type: LetterType) {
  load(type).catch(() => undefined)
}

/** Paling lama menunggu sebelum lembar huruf tetap dibuka tanpa cara ingat (jaringan lambat atau luring). */
const OPEN_WAIT_MS = 1200

/** Menjalankan `open` setelah cara ingat siap, jadi lembarnya langsung tampil utuh. */
export function whenLettersReady(type: LetterType, open: () => void) {
  if (ready[type]) {
    open()
    return
  }
  const wait = new Promise((resolve) => setTimeout(resolve, OPEN_WAIT_MS))
  void Promise.race([load(type).catch(() => undefined), wait]).then(open)
}

/** Cara ingat dan goresan semua huruf sejenis; `null` selama dimuat. */
export function useLetterData(type: LetterType | null): LetterData | null {
  const { data } = useAsync(async () => (type ? load(type) : null), [type])
  return (type && ready[type]) ?? data
}

/** Seperti `useLetterData`, tapi isinya tetap sejak dibuka: yang belum siap baru tampil di pembukaan berikutnya. */
export function useOpenedLetterData(type: LetterType): LetterData | null {
  const [data] = useState(() => ready[type] ?? null)
  return data
}

/**
 * Cara ingat satu huruf: gambar yang mirip bentuknya atau bagian-bagian kanjinya. Hanya petunjuk: tidak dibacakan
 * dan tidak diuji. `null` selama dimuat dan untuk huruf tanpa petunjuk.
 */
export function useMemory(letter: string, type: LetterType | null): Memory | null {
  return memoryOf(useLetterData(type), letter)
}

export function memoryOf(data: LetterData | null, letter: string): Memory | null {
  const hint = data?.hints[letter]
  const paths = data?.strokes[letter]
  if (!data || !hint || !paths) return null
  const ghost = 'ghost' in hint && hint.ghost ? data.strokes[hint.ghost] : undefined
  return { hint, paths, ...(ghost && { ghost }) }
}
