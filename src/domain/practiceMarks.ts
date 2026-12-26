/**
 * Pecahan latihan yang sudah pernah diselesaikan (satu Paw, satu baris huruf, satu partikel). Hanya penanda di
 * pilihannya: tidak mengunci, tidak mengubah hafalan, dan pecahannya tetap bisa diulang kapan saja.
 */
export type PracticeKindMark = 'kanji' | 'write' | 'words' | 'particle'

export const markOf = (kind: PracticeKindMark, id: string): string => `${kind}:${id}`

export const parseMarks = (value: string): ReadonlySet<string> =>
  new Set(value ? value.split('|') : [])

export const addMarks = (value: string, marks: readonly string[]): string =>
  [...new Set([...parseMarks(value), ...marks])].join('|')

/** Kelompok menulis yang semua hurufnya sudah selesai ditulis. */
export const writtenGroups = (
  groups: readonly { id: string; letters: readonly string[] }[],
  written: ReadonlySet<string>,
): string[] =>
  groups
    .filter(({ letters }) => letters.length > 0 && letters.every((letter) => written.has(letter)))
    .map(({ id }) => id)
