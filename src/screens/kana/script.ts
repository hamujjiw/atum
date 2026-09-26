import type { KanaScript } from '@/domain/content'

/** Pilihan di tab Huruf: dua aksara kana dan kanji (beta). */
export type Script = KanaScript | 'kanji'

export const scriptOf = (value: unknown): Script | null =>
  value === 'hira' || value === 'kata' || value === 'kanji' ? value : null
