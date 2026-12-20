import {
  classifyVoicePack,
  VOICE_BUCKET_SET,
  VOICE_BUCKETS,
  type VoiceBucket,
} from '../../scripts/voice/buckets.mjs'

export { classifyVoicePack, VOICE_BUCKET_SET, VOICE_BUCKETS, type VoiceBucket }

const CITY_BUCKET_ORDER: readonly VoiceBucket[] = [
  'fukuoka',
  'hiroshima',
  'okayama',
  'kobe',
  'osaka',
  'kyoto',
  'nagoya',
  'kotoba-n3',
  'n2',
]

const CITY_TO_BUCKET: Readonly<Record<string, VoiceBucket>> = {
  fukuoka: 'fukuoka',
  hiroshima: 'hiroshima',
  okayama: 'okayama',
  kobe: 'kobe',
  osaka: 'osaka',
  kyoto: 'kyoto',
  nagoya: 'nagoya',
  shizuoka: 'n2',
  yokohama: 'n2',
  tokyo: 'n2',
  sendai: 'n2',
}

const LEGACY_STAGE_CITY: Readonly<Record<number, string>> = {
  1: 'fukuoka',
  17: 'fukuoka',
  18: 'fukuoka',
  19: 'fukuoka',
  30: 'fukuoka',
  31: 'fukuoka',
  32: 'fukuoka',
  33: 'fukuoka',
  2: 'hiroshima',
  3: 'hiroshima',
  4: 'hiroshima',
  5: 'hiroshima',
  6: 'hiroshima',
  7: 'hiroshima',
  8: 'hiroshima',
  20: 'hiroshima',
  21: 'hiroshima',
}

function withExtras(
  base: readonly VoiceBucket[],
  ...extras: readonly VoiceBucket[]
): readonly VoiceBucket[] {
  if (base === VOICE_BUCKETS) return VOICE_BUCKETS
  return [...new Set([...base, ...extras])]
}

/** Ember kumulatif dari `core` sampai kota tujuan (kata bersama selalu tersimpan di paket kota lebih awal). */
export function bucketsForCity(city: string | undefined): readonly VoiceBucket[] {
  if (!city) return VOICE_BUCKETS
  const bucket = CITY_TO_BUCKET[city.toLowerCase()]
  if (!bucket) return VOICE_BUCKETS
  const end = CITY_BUCKET_ORDER.indexOf(bucket)
  return ['core', ...CITY_BUCKET_ORDER.slice(0, end + 1)]
}

/** Ember kumulatif sampai kota terakhir level JLPT tertentu, opsional ditambah ember ujian/simulasi/latsol. */
export function bucketsForLevel(
  level: string | undefined,
  ...extras: readonly VoiceBucket[]
): readonly VoiceBucket[] {
  switch ((level ?? '').toUpperCase()) {
    case 'N5':
      return withExtras(bucketsForCity('hiroshima'), ...extras)
    case 'N4':
      return withExtras(bucketsForCity('kobe'), ...extras)
    case 'N3':
      return withExtras(bucketsForCity('nagoya'), ...extras)
    case 'N2':
      return withExtras(bucketsForCity('sendai'), ...extras)
    default:
      return VOICE_BUCKETS
  }
}

function cityForPawNumber(paw: number): string | null {
  if (paw >= 1 && paw <= 24) return 'fukuoka'
  if (paw >= 25 && paw <= 48) return 'hiroshima'
  if (paw >= 49 && paw <= 72) return 'okayama'
  if (paw >= 73 && paw <= 96) return 'kobe'
  if (paw >= 97 && paw <= 120) return 'osaka'
  if (paw >= 121 && paw <= 144) return 'kyoto'
  if (paw >= 145 && paw <= 168) return 'nagoya'
  if (paw >= 169 && paw <= 192) return 'shizuoka'
  if (paw >= 193 && paw <= 216) return 'yokohama'
  if (paw >= 217 && paw <= 240) return 'tokyo'
  if (paw >= 241 && paw <= 264) return 'sendai'
  return null
}

/** Ember untuk id pelajaran, Paw (`paw-01..264`), unit lama (`f-u1`, `h-u1`, `k2-u1`, `k4-u1`), atau fokus. */
export function bucketsForUnitOrPaw(id: string | undefined): readonly VoiceBucket[] {
  if (!id) return VOICE_BUCKETS
  const paw = /^paw-(\d+)$/.exec(id)
  if (paw) {
    const city = cityForPawNumber(Number(paw[1]))
    return city ? bucketsForCity(city) : VOICE_BUCKETS
  }
  if (id.startsWith('fokus-')) return withExtras(bucketsForCity('kobe'), 'exams', 'focus')
  if (/^f-u\d+(?:-|$)/.test(id)) return bucketsForCity('fukuoka')
  if (/^h-u\d+(?:-|$)/.test(id)) return bucketsForCity('hiroshima')
  if (/^k2-u\d+(?:-|$)/.test(id)) return bucketsForCity('okayama')
  if (/^k4-u\d+(?:-|$)/.test(id)) return bucketsForCity('kobe')
  return VOICE_BUCKETS
}

function cityForStageId(id: number): string | null {
  if (id > 1000 && id <= 1012) return 'fukuoka'
  if (id > 2000 && id <= 2012) return 'hiroshima'
  if (id > 3000 && id <= 3012) return 'okayama'
  if (id > 4000 && id <= 4012) return 'kobe'
  if (id > 5000 && id <= 5012) return 'osaka'
  if (id > 6000 && id <= 6012) return 'kyoto'
  if (id > 7000 && id <= 7012) return 'nagoya'
  if (id > 8000 && id <= 8012) return 'yokohama'
  if (id > 9000 && id <= 9012) return 'tokyo'
  if (id > 10000 && id <= 10012) return 'shizuoka'
  if (id > 11000 && id <= 11012) return 'sendai'
  const mapped = LEGACY_STAGE_CITY[id]
  if (mapped) return mapped
  if (id >= 9 && id <= 16) return 'okayama'
  if (id >= 22 && id <= 29) return 'kobe'
  if (id >= 34 && id <= 41) return 'osaka'
  if (id >= 42 && id <= 49) return 'kyoto'
  if (id >= 50 && id <= 57) return 'nagoya'
  if (id >= 58 && id <= 89) return 'sendai'
  return null
}

/** Ember kumulatif untuk ujian tahap / lompat tahap / latihan tahap ditambah `exams`. */
export function bucketsForStage(stageId: string | undefined): readonly VoiceBucket[] {
  const id = Number(stageId)
  if (!Number.isInteger(id)) return VOICE_BUCKETS
  const city = cityForStageId(id)
  return city ? withExtras(bucketsForCity(city), 'exams') : VOICE_BUCKETS
}

/** Ember kumulatif untuk tes tiket kota ditambah `exams`. */
export function bucketsForTicket(city: string | undefined): readonly VoiceBucket[] {
  return withExtras(bucketsForCity(city), 'exams')
}
