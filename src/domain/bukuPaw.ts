import { citiesOf, HIDDEN_CITIES } from './city'
import type { Course } from './content'
import { allMapPaws, PAWS_PER_STAGE, pawCityOf } from './pawMap'

export interface BukuPawVocabItem {
  key: string
  group: string
  jp: string
  kanji: string
  id: string
  en: string
}

export interface BukuPawSentence {
  jp: string
  id: string
  en: string
}

export interface BukuPawPatternEntry {
  key: string
  heading: string
  examples: BukuPawSentence[]
}

export interface BukuPawDialogLine extends BukuPawSentence {
  who: string
}

export interface BukuPawManifestEntry {
  pawId: string
  number: number
  title: string
  series: string
  tahap: number
  vocab: BukuPawVocabItem[]
  patterns: BukuPawPatternEntry[]
  dialog: {
    title: string
    lines: BukuPawDialogLine[]
  }
}

/**
 * Daftar Paw yang berkas PDF-nya sudah terbit di `public/buku/` (kota rilis, tanpa `HIDDEN_CITIES`).
 * Dihitung tanpa mengimpor `bukuPawManifest.json` (~1,5 MB) agar bundel awal tetap ringan.
 */
export const BUKU_PAW_READY: ReadonlySet<string> = new Set(
  allMapPaws.filter((paw) => !HIDDEN_CITIES.includes(pawCityOf(paw.id) ?? '')).map((paw) => paw.id),
)

let manifestPromise: Promise<readonly BukuPawManifestEntry[]> | null = null
let manifestCache: readonly BukuPawManifestEntry[] | null = null
let manifestMap: Map<string, BukuPawManifestEntry> | null = null

/** Muat katalog lengkap Buku Paw secara malas dan simpan janjinya (coba ulang bila gagal). */
export function loadBukuPawManifest(): Promise<readonly BukuPawManifestEntry[]> {
  if (manifestCache) return Promise.resolve(manifestCache)
  manifestPromise ??= (
    import.meta.env
      ? import('./bukuPawManifest.json')
      : import('./bukuPawManifest.json', { with: { type: 'json' } })
  )
    .then((mod) => {
      const entries = (mod.default ?? mod) as BukuPawManifestEntry[]
      manifestCache = entries
      manifestMap = new Map(entries.map((entry) => [entry.pawId, entry]))
      return manifestCache
    })
    .catch((error) => {
      manifestPromise = null
      throw error
    })
  return manifestPromise
}

export async function loadBukuPawManifestById(
  pawId: string | undefined,
): Promise<BukuPawManifestEntry | null> {
  if (!pawId) return null
  await loadBukuPawManifest()
  return manifestMap?.get(pawId) ?? null
}

/** Lokasi berkas PDF dasar statis di folder public/buku/. */
export function bukuPawUrl(pawId: string): string {
  return `/buku/${pawId}.pdf`
}

/** Warna tahap (1..8) sesuai aturan warna tahap di bukukit.py dan tokens.css. */
export function bukuPawStageColor(pawNumber: number): number {
  const cityIndex = (pawNumber - 1) % 24
  const stage = Math.floor(cityIndex / PAWS_PER_STAGE) + 1
  return ((stage - 1) % 8) + 1
}

export interface BukuPawListItem {
  pawId: string
  number: number
  title: { id: string; en: string }
  ready: boolean
}

export interface BukuPawStageGroup {
  key: string
  cityId: string
  cityName: string
  stage: number
  tahapColor: number
  paws: BukuPawListItem[]
}

/**
 * Daftar Buku Paw dikelompokkan per kota dan tahap (2 Paw per tahap) dengan warna tahap.
 * Kota tersembunyi (seperti Kobe) disembunyikan kecuali untuk admin.
 */
export function bukuPawGroups(course: Course, admin = false): BukuPawStageGroup[] {
  const cityNames = new Map(citiesOf(course).map((city) => [city.id, city.name]))
  const byCity = new Map<string, typeof allMapPaws>()
  for (const paw of allMapPaws) {
    const city = pawCityOf(paw.id) ?? 'fukuoka'
    if (!admin && HIDDEN_CITIES.includes(city)) continue
    const list = byCity.get(city) ?? []
    list.push(paw)
    byCity.set(city, list)
  }

  const groups: BukuPawStageGroup[] = []
  for (const [cityId, paws] of byCity) {
    const ordered = [...paws].sort(
      (a, b) => Number(a.id.slice('paw-'.length)) - Number(b.id.slice('paw-'.length)),
    )
    const cityName = cityNames.get(cityId) ?? cityId
    for (let i = 0; i < ordered.length; i += PAWS_PER_STAGE) {
      const slice = ordered.slice(i, i + PAWS_PER_STAGE)
      const stage = Math.floor(i / PAWS_PER_STAGE) + 1
      groups.push({
        key: `${cityId}-${stage}`,
        cityId,
        cityName,
        stage,
        tahapColor: ((stage - 1) % 8) + 1,
        paws: slice.map((paw) => {
          const number = Number(paw.id.slice('paw-'.length))
          return {
            pawId: paw.id,
            number,
            title: paw.title ?? { id: 'Kenalkan diri', en: 'Introduce yourself' },
            ready: BUKU_PAW_READY.has(paw.id),
          }
        }),
      })
    }
  }
  return groups
}

/**
 * StandardFonts Helvetica di pdf-lib memakai penyandian WinAnsi (ASCII + Latin-1).
 * Karakter non-Latin (misalnya kanji, kana, emoji, Arab, Korea) tidak aman di WinAnsi.
 */
export function isLatinWatermarkSafe(text: string): boolean {
  if (!text) return false
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0
    const printableAscii = code >= 0x20 && code <= 0x7e
    const latin1 = code >= 0xa0 && code <= 0xff
    if (!printableAscii && !latin1) return false
  }
  return true
}

/**
 * Nama untuk watermark PDF: pakai nama tampilan kalau semua hurufnya Latin;
 * kalau ada huruf non-Latin (atau kosong), pakai email saja.
 */
export function watermarkIdentity(
  displayName: string | null | undefined,
  email: string | null | undefined,
): string {
  const cleanName = displayName?.trim() ?? ''
  if (cleanName && isLatinWatermarkSafe(cleanName)) return cleanName
  const cleanEmail = email?.trim() ?? ''
  if (cleanEmail && isLatinWatermarkSafe(cleanEmail)) return cleanEmail
  const asciiFallback = cleanEmail.replace(/[^\x20-\x7e]/g, '').trim()
  return asciiFallback || 'Pengguna atum'
}

/** Format tanggal unduh YYYY-MM-DD sesuai waktu lokal pengguna. */
export function formatDownloadDate(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Teks watermark lengkap yang ditempel di setiap halaman PDF Buku Paw. */
export function watermarkText(
  displayName: string | null | undefined,
  email: string | null | undefined,
  date: Date = new Date(),
): string {
  return `${watermarkIdentity(displayName, email)} · ${formatDownloadDate(date)}`
}

const DOWNLOADED_KEY = 'atum:buku-downloaded'

export function readDownloadedBukuPaws(): Set<string> {
  try {
    const raw = localStorage.getItem(DOWNLOADED_KEY)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return new Set()
    return new Set(parsed.filter((entry): entry is string => typeof entry === 'string'))
  } catch {
    return new Set()
  }
}

export function markBukuPawDownloaded(pawId: string): Set<string> {
  const next = readDownloadedBukuPaws()
  next.add(pawId)
  try {
    localStorage.setItem(DOWNLOADED_KEY, JSON.stringify([...next].sort()))
  } catch {
    // Abaikan kalau penyimpanan lokal penuh atau diblokir.
  }
  return next
}

export function clearDownloadedBukuPaws(): void {
  try {
    localStorage.removeItem(DOWNLOADED_KEY)
  } catch {
    // Abaikan kalau penyimpanan lokal diblokir.
  }
}
