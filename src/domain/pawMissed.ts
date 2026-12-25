import type { Card } from './content'

const MAX_NEW = 3
const MAX_NEW_WITH_PATTERN = 2

interface PawSessionCards {
  cards: readonly Card[]
  taught: readonly string[]
}

/**
 * Kartu kata dari sesi sebelumnya di langkah yang sama yang belum pernah dikenalkan ke pengguna (belum ada di
 * hafalan), misalnya karena pembagian sesi berubah saat pengguna sedang di tengah langkah. Kartu itu ditampilkan
 * di depan sesi sekarang selama batas G10 sesi masih cukup; sisanya menunggu sesi berikutnya. Kartu pola dari sesi
 * yang seluruh katanya belum pernah dikenalkan selalu ikut, karena soal sesi sekarang bisa sudah memakai polanya.
 */
export function missedPawCards(
  earlier: readonly PawSessionCards[],
  current: PawSessionCards,
  seen: (itemId: string) => boolean,
): Card[] {
  const own = new Set(current.taught)
  const missed = new Set(
    earlier.flatMap(({ taught }) => taught).filter((id) => !own.has(id) && !seen(id)),
  )
  if (missed.size === 0) return []
  const ownWords = current.cards.filter((card) => card.kind === 'word' || card.kind === 'kana')
  const limit = current.cards.some((card) => card.kind === 'pattern')
    ? MAX_NEW_WITH_PATTERN
    : MAX_NEW
  const room = Math.max(0, limit - ownWords.length)
  const shown = new Set<string>()
  const patterns = earlier
    .filter(({ taught }) => taught.length > 0 && taught.every((id) => !seen(id)))
    .flatMap(({ cards: before }) => before.filter((card) => card.kind === 'pattern'))
  const cards: Card[] = []
  for (const { cards: before } of earlier)
    for (const card of before) {
      if (cards.length >= room) return [...cards, ...patterns]
      if (card.kind !== 'word' || !missed.has(card.itemId) || shown.has(card.itemId)) continue
      shown.add(card.itemId)
      cards.push(card)
    }
  return [...cards, ...patterns]
}
