// Klasifikasi ember indeks suara berdasarkan nomor paket asal (`pack % SPLIT`).
// Dipakai bersama oleh vite.config.ts (plugin pemecah indeks virtual), skrip repack, aplikasi, dan tes.
export const VOICE_PACK_SPLIT = 1000

export const VOICE_BUCKETS = [
  'core',
  'fukuoka',
  'hiroshima',
  'okayama',
  'kobe',
  'osaka',
  'kyoto',
  'nagoya',
  'n2',
  'exams',
  'simulasi',
  'latsol',
  'focus',
]

export const VOICE_BUCKET_SET = new Set(VOICE_BUCKETS)

/** Memetakan nomor paket (termasuk paket lanjutan `+1000`) ke tepat satu ember indeks suara. */
export function classifyVoicePack(pack) {
  const base = ((pack % VOICE_PACK_SPLIT) + VOICE_PACK_SPLIT) % VOICE_PACK_SPLIT
  if (base === 0 || base === 300) return 'core'
  if ((base >= 1 && base <= 16) || (base >= 311 && base <= 334)) return 'fukuoka'
  if (base >= 17 && base <= 34) return 'hiroshima'
  if ((base >= 35 && base <= 50) || (base >= 161 && base <= 168)) return 'okayama'
  if ((base >= 51 && base <= 66) || (base >= 171 && base <= 194)) return 'kobe'
  if (base >= 100 && base <= 149) return 'exams'
  if (base === 150 || base === 151 || base === 154 || base === 156) return 'simulasi'
  if (base === 152 || base === 153 || base === 155 || base === 157) return 'latsol'
  if (base >= 200 && base <= 299) return 'focus'
  if (base >= 400 && base <= 499) return 'osaka'
  if (base >= 500 && base <= 599) return 'kyoto'
  if (base >= 600 && base <= 649) return 'nagoya'
  if (base >= 650 && base <= 999) return 'n2'
  return 'core'
}
