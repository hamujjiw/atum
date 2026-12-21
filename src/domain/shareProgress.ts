export type ShareCardSize = 'story' | 'feed'
export type ShareCardVariant = 'profile' | 'streak' | 'costume'

export const SHARE_CARD_DIMENSIONS: Record<ShareCardSize, { width: number; height: number }> = {
  story: { width: 1080, height: 1920 },
  feed: { width: 1080, height: 1080 },
}

export const STREAK_MILESTONES = [3, 7, 14, 30] as const

/** Tonggak streak yang memunculkan tombol Bagikan di ringkasan sesi: 3, 7, 14, 30, atau kelipatan 50. */
export function isStreakMilestone(days: number): boolean {
  if (!Number.isInteger(days) || days < 3) return false
  if (days === 3 || days === 7 || days === 14 || days === 30) return true
  return days >= 50 && days % 50 === 0
}

/**
 * Baris progres ringkas di kartu Bagikan:
 * 1. Masih di tahap Kana -> "Kana"
 * 2. Sudah masuk kota tetapi 0 Paw -> nama kota saja (mis. "Fukuoka")
 * 3. Minimal 1 Paw selesai -> "Hiroshima, 31 Paw"
 */
export function formatShareProgressLine({
  inKanaStage,
  cityName,
  pawsDone,
  kanaLabel,
  pawCount,
}: {
  inKanaStage: boolean
  cityName: string
  pawsDone: number
  kanaLabel: string
  pawCount: (count: number) => string
}): string {
  if (inKanaStage) return kanaLabel
  if (pawsDone <= 0) return cityName
  return `${cityName}, ${pawCount(pawsDone)}`
}

/**
 * Nama pengguna untuk kartu Bagikan (hanya akun terhubung yang punya nama berbeda dari nama kucing).
 * Akun tamu atau nama kosong selalu mengembalikan `null` supaya kartu tidak pernah menampilkan "Tamu".
 */
export function resolveShareOwnerName(
  authStatus: string,
  displayName: string | null | undefined,
  catName: string,
): string | null {
  if (authStatus !== 'linked') return null
  const cleaned = displayName?.replace(/\s+/g, ' ').trim() ?? ''
  if (!cleaned) return null
  if (cleaned.toLowerCase() === catName.trim().toLowerCase()) return null
  return cleaned
}

function splitGraphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    return Array.from(seg.segment(text), (part) => part.segment)
  }
  return Array.from(text)
}

/** Pangkas teks di batas grafem dengan elipsis supaya lebarnya tidak melampaui `maxWidth`. */
export function truncateTextToWidth(
  text: string,
  maxWidth: number,
  measure: (sample: string) => number,
): string {
  if (maxWidth <= 0) return ''
  if (measure(text) <= maxWidth) return text
  const ellipsis = '…'
  const units = splitGraphemes(text)
  let lo = 0
  let hi = units.length
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2)
    const candidate = `${units.slice(0, mid).join('').trimEnd()}${ellipsis}`
    if (measure(candidate) <= maxWidth) {
      lo = mid
    } else {
      hi = mid - 1
    }
  }
  if (lo === 0) return measure(ellipsis) <= maxWidth ? ellipsis : ''
  return `${units.slice(0, lo).join('').trimEnd()}${ellipsis}`
}

/**
 * Sesuaikan ukuran huruf dan panjang teks judul kartu Bagikan (`Kucing` atau `Nama & Kucing`)
 * agar seluruh baris selalu berada di dalam `maxWidth` tanpa terpotong di tepi PNG.
 */
export function fitShareTitle({
  catName,
  ownerName,
  maxWidth,
  startSize,
  minSize,
  measureAt,
}: {
  catName: string
  ownerName?: string | null
  maxWidth: number
  startSize: number
  minSize: number
  measureAt: (size: number, sample: string) => number
}): { fontSize: number; ownerText: string | null; sep: string; catText: string } {
  const sep = ' & '
  const fullText = ownerName ? `${ownerName}${sep}${catName}` : catName
  let fontSize = startSize
  while (fontSize > minSize) {
    if (measureAt(fontSize, fullText) <= maxWidth) break
    fontSize -= 2
  }
  const measure = (sample: string) => measureAt(fontSize, sample)

  if (!ownerName) {
    return {
      fontSize,
      ownerText: null,
      sep: '',
      catText: truncateTextToWidth(catName, maxWidth, measure),
    }
  }

  const sepW = measure(sep)
  const ownerW = measure(ownerName)
  const catW = measure(catName)
  if (ownerW + sepW + catW <= maxWidth) {
    return { fontSize, ownerText: ownerName, sep, catText: catName }
  }

  const available = Math.max(0, maxWidth - sepW)
  const maxCatW = Math.min(catW, Math.max(available * 0.45, available - ownerW))
  const catText = truncateTextToWidth(catName, maxCatW, measure)
  const finalCatW = measure(catText)
  const ownerBudget = Math.max(0, available - finalCatW)
  const ownerText = truncateTextToWidth(ownerName, ownerBudget, measure)
  return { fontSize, ownerText, sep, catText }
}
