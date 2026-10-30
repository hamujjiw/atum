import type { UnitMeta } from './content'
import type { MascotId } from './mascot'
import type { SrsItem } from './srs'

/** Tab aplikasi dan kucing tuan rumahnya; tiap karakter tampil dengan penampilan aslinya. */
export type HostTab = 'belajar' | 'huruf' | 'ulangan' | 'kata'

export const TAB_HOST: Record<HostTab, MascotId> = {
  belajar: 'atum',
  huruf: 'miko',
  ulangan: 'ace',
  kata: 'mochi',
}

export interface Invite {
  host: MascotId
  kind: 'mistakes' | 'kanji' | 'words'
  path: string
  count: number
}

const learned = (srs: Record<string, SrsItem> | undefined, id: string) => (srs?.[id]?.lvl ?? 0) > 0

/**
 * Ajakan santai sesudah sesi pelajaran, dari tuan rumah yang paling relevan: Ace kalau ada jawaban yang
 * keliru, Miko kalau unit ini punya kanji yang belum dipelajari, Mochi kalau ada kata bergambar baru.
 */
export function pickInvite({
  mistakes,
  unit,
  items,
  words,
}: {
  mistakes: number
  unit: Pick<UnitMeta, 'items' | 'words'>
  items: Record<string, SrsItem>
  words: Record<string, SrsItem> | undefined
}): Invite | null {
  if (mistakes > 0)
    return { host: 'ace', kind: 'mistakes', path: '/ulangan/sesi?jenis=weak', count: mistakes }
  const kanji = unit.items.filter((id) => id.startsWith('kanji:') && !learned(items, id))
  if (kanji.length > 0)
    return { host: 'miko', kind: 'kanji', path: '/pelajari-kana/kanji', count: kanji.length }
  const fresh = (unit.words ?? []).filter((id) => !learned(words, id))
  if (fresh.length > 0)
    return {
      host: 'mochi',
      kind: 'words',
      path: '/pelajari-kata',
      count: Math.min(3, fresh.length),
    }
  return null
}
