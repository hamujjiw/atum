import type { MascotId } from './mascot'

/** Kalimat Buku JFT: `jp` memuat furigana `{漢字|かな}`, `kana` teks yang dibunyikan. */
export interface BukuJftLine {
  jp: string
  kana: string
  id: string
  en: string
}

export interface BukuJftWord extends BukuJftLine {
  example: BukuJftLine
}

export type BukuJftSpeaker = MascotId | 'guide'

export interface BukuJftChapter {
  id: string
  number: number
  title: { id: string; en: string }
  groups: { title: string; words: BukuJftWord[] }[]
  phrases: BukuJftLine[]
  dialog: (BukuJftLine & { who: BukuJftSpeaker })[]
  /** Soal mendengar: halaman dengar tidak menampilkan naskahnya, kuncinya ada di buku. */
  listening: { number: number; ask: string; lines: { who: BukuJftSpeaker; kana: string }[] }[]
}

/** Kelompok bab di daftar: tempat kerja, urusan di luar, dan keseharian. */
export const BUKU_JFT_PARTS = [
  { key: 'work', tahap: 1, from: 1, to: 5 },
  { key: 'out', tahap: 2, from: 6, to: 12 },
  { key: 'daily', tahap: 5, from: 13, to: 16 },
] as const

export const isBukuJftId = (id: string | undefined): boolean => /^jft-\d\d$/.test(id ?? '')

/** Dimuat malas (sekitar 180 KB): hanya layar Buku JFT dan halaman dengarnya yang memakainya. */
export const loadBukuJft = async (): Promise<BukuJftChapter[]> =>
  (await import('./bukuJftManifest.json')).default as BukuJftChapter[]

export const bukuJftUrl = (id: string): string => `/buku-jft/${id}.pdf`
