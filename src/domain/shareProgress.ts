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
