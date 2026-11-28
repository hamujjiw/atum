import { paw01, pawEvidence } from './paw01'
import { paw02 } from './paw02'
import { coursePawWordId, pawCourse } from './pawCourse'
import { pawCityOf, type PawMapCity } from './pawMap'
import type { ProgressDoc } from './progressModel'

type Text = { id: string; en: string }

export interface PawWord {
  /** Id butir SRS yang sama dengan yang dicatat peta dan pemutar Paw. */
  id: string
  key: string
  jp: string
  meaning: Text
  spellings?: string[]
}

export interface PawWordSection {
  pawId: string
  number: number
  city: PawMapCity
  /** Kosong untuk Paw 1, yang judulnya dari teks antarmuka. */
  title?: Text
  words: PawWord[]
}

type SourceWord = { key: string; jp: string; meaning: Text; spellings?: string[] }
type SourcePaw = { id: string; title?: Text; words: SourceWord[] }

const sources: SourcePaw[] = [paw01, paw02, ...pawCourse]

/** Isi tab Kata: kata kartu `words` tiap Paw, urut sesuai peta, dikelompokkan per kota lalu per Paw. */
export const pawWordSections: PawWordSection[] = sources.map((paw) => ({
  pawId: paw.id,
  number: Number(paw.id.slice('paw-'.length)),
  city: pawCityOf(paw.id) ?? 'fukuoka',
  title: paw.title,
  words: paw.words.map((word) => ({
    id: coursePawWordId(word.key),
    key: word.key,
    jp: word.jp,
    meaning: word.meaning,
    ...(word.spellings?.length ? { spellings: word.spellings } : {}),
  })),
}))

/**
 * Paw yang tampil tanpa "tampilkan semua": Paw dari kota yang terbuka (`open`, aturan yang sama dengan pemilih kota
 * dan peta), kota yang sedang dipilih di peta paling atas. Sampai satu Paw sesudah Paw aktif (Paw pertama yang
 * telapaknya belum lulus), tidak pernah memotong Paw yang katanya sudah dikenalkan.
 */
export function visiblePawWordSections(
  progress: ProgressDoc,
  introduced: (id: string) => boolean,
  open: ReadonlySet<string>,
  current?: string,
  showAll = false,
): { shown: PawWordSection[]; hidden: number } {
  const opened = pawWordSections.filter((section) => open.has(section.city))
  const ordered = [
    ...opened.filter((section) => section.city === current),
    ...opened.filter((section) => section.city !== current),
  ]
  if (showAll) return { shown: ordered, hidden: 0 }
  const active = ordered.findIndex((section) => !pawEvidence(progress, 'palm', section.pawId))
  const lastIntroduced = ordered.findLastIndex((section) =>
    section.words.some((word) => introduced(word.id)),
  )
  const count = active < 0 ? ordered.length : Math.max(active + 2, lastIntroduced + 1)
  return { shown: ordered.slice(0, count), hidden: Math.max(0, ordered.length - count) }
}

/**
 * Jumlah kata Paw yang sudah dikenalkan dan seluruh kata Paw di kota yang terbuka. Dipakai tab Kata dan Profil,
 * jadi kedua angka selalu sama.
 */
export function pawWordCount(
  open: ReadonlySet<string>,
  items: Readonly<Record<string, unknown>>,
): { introduced: number; total: number } {
  const words = pawWordSections
    .filter((section) => open.has(section.city))
    .flatMap((section) => section.words)
  return { introduced: words.filter((word) => items[word.id]).length, total: words.length }
}
