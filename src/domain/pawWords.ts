import { paw01, pawEvidence } from './paw01'
import { paw02 } from './paw02'
import { coursePawWordId, pawCourse } from './pawCourse'
import { pawCityOf, type PawMapCity } from './pawMap'
import type { ProgressDoc } from './progressModel'
import { pawWordClass, type WordClass } from './wordClass'

type Text = { id: string; en: string }

export interface PawWord {
  /** Id butir SRS yang sama dengan yang dicatat peta dan pemutar Paw. */
  id: string
  key: string
  jp: string
  meaning: Text
  spellings?: string[]
  wordClass: WordClass
}

export interface PawWordSection {
  pawId: string
  number: number
  city: PawMapCity
  /** Kosong untuk Paw 1, yang judulnya dari teks antarmuka. */
  title?: Text
  words: PawWord[]
}

type SourceWord = {
  key: string
  jp: string
  meaning: Text
  spellings?: string[]
  form?: boolean
}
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
    wordClass: pawWordClass(word),
  })),
}))

/**
 * Sampai satu Paw sesudah Paw aktif di kota pilihan, tanpa memotong Paw yang katanya sudah dikenalkan. Paw yang butuh
 * paket (`canOpen` false) hanya menampilkan kata yang sudah dikenalkan; sisanya ada di `paid`.
 */
export function visiblePawWordSections(
  progress: ProgressDoc,
  introduced: (id: string) => boolean,
  city: string,
  showAll = false,
  canOpen: (pawId: string) => boolean = () => true,
): { shown: PawWordSection[]; hidden: number; paid: string[] } {
  const paid: string[] = []
  const ordered = pawWordSections.flatMap((section) => {
    if (section.city !== city) return []
    if (canOpen(section.pawId)) return [section]
    const words = section.words.filter((word) => introduced(word.id))
    if (words.length > 0) return [{ ...section, words }]
    paid.push(section.pawId)
    return []
  })
  if (showAll) return { shown: ordered, hidden: 0, paid }
  const active = ordered.findIndex((section) => !pawEvidence(progress, 'palm', section.pawId))
  const lastIntroduced = ordered.findLastIndex((section) =>
    section.words.some((word) => introduced(word.id)),
  )
  const count = active < 0 ? ordered.length : Math.max(active + 2, lastIntroduced + 1)
  return { shown: ordered.slice(0, count), hidden: Math.max(0, ordered.length - count), paid }
}

/**
 * Jumlah kata Paw yang sudah dikenalkan dan seluruh kata Paw di kota yang diberikan.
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
