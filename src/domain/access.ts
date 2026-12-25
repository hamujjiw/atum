import { citiesOf, cityOfStage } from './city'
import { DAILY_CAP, PLAN_DAILY_CAP } from './closet'
import type { Course } from './content'
import { SIMULATIONS } from './examMode'
import { pawEvidence, pawLearned, pawStepId } from './paw01'
import {
  allMapPaws,
  isPawId,
  isPawMapCity,
  PAW_MAP_CITIES,
  pawCityExamId,
  pawCityFinalStage,
  pawCityOf,
  pawCityOfStage,
  pawIndexOf,
  pawReleased,
  pawsOfCity,
  pawStageExamsOf,
  pawStageNumberOf,
} from './pawMap'
import { PLAN_KINDS, type PlanKind } from './plans'
import type { ProgressDoc } from './progressModel'

export interface Plan {
  kind: PlanKind
  startsAt: number
  /** Null berarti selamanya. */
  endsAt: number | null
}

export interface Access {
  /** Tanggal kunci. Null berarti kunci mati dan semua materi terbuka seperti biasa. */
  lockAt: number | null
  /** Paket sudah dijual: layar terkunci menampilkan harga dan tombol ke `/beli`. */
  shop: boolean
  /** Slot Maneki yang terpakai; null kalau server belum menjawabnya. */
  manekiTaken: number | null
  /** Tanggal akun dibuat menurut server; null untuk tamu. */
  createdAt: number | null
  plans: Plan[]
}

/** Gratis untuk semua orang: Fukuoka. */
export const FREE_PAWS = 24
/** Gratis untuk akun yang dibuat sebelum tanggal kunci: Fukuoka dan Hiroshima. */
export const EARLY_FREE_PAWS = 48

const time = (value: unknown): number | null => {
  const parsed = typeof value === 'string' ? Date.parse(value) : value
  return typeof parsed === 'number' && Number.isFinite(parsed) ? parsed : null
}

/** Jawaban server atau simpanan perangkat. Bentuk yang tidak dikenal menjadi null: tidak ada yang terkunci. */
export function parseAccess(value: unknown): Access | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const raw = value as Record<string, unknown>
  const plans = Array.isArray(raw.plans) ? (raw.plans as Record<string, unknown>[]) : []
  return {
    lockAt: time(raw.lockAt),
    shop: raw.shop === true,
    manekiTaken: typeof raw.manekiTaken === 'number' ? raw.manekiTaken : null,
    createdAt: time(raw.createdAt),
    plans: plans.flatMap((plan) => {
      const startsAt = time(plan?.startsAt)
      if (startsAt === null || !PLAN_KINDS.includes(plan.kind as PlanKind)) return []
      return [{ kind: plan.kind as PlanKind, startsAt, endsAt: time(plan.endsAt) }]
    }),
  }
}

/** Paket yang sedang berlaku; yang selamanya didahulukan, lalu yang berakhir paling lama. */
export function activePlan(access: Access | null, now: number): Plan | null {
  const active = (access?.plans ?? []).filter(
    (plan) => plan.startsAt <= now && (plan.endsAt === null || plan.endsAt > now),
  )
  return active.sort((a, b) => (b.endsAt ?? Infinity) - (a.endsAt ?? Infinity))[0] ?? null
}

/** Kapan Pass yang baru dibeli mulai: sesudah Pass terakhir yang masih berjalan, atau sekarang. */
export const nextPassStart = (access: Access | null, now: number): number =>
  Math.max(
    now,
    ...(access?.plans ?? []).map((plan) => (plan.kind === 'pass' ? (plan.endsAt ?? 0) : 0)),
  )

/** Batas koban harian: lebih tinggi selama paket berlaku, kembali biasa setelah Pass habis. */
export const dailyCapOf = (access: Access | null, now: number): number =>
  activePlan(access, now) ? PLAN_DAILY_CAP : DAILY_CAP

/** Hak akses untuk akun yang sedang dipakai dari simpanan perangkat; milik akun lain diabaikan. */
export function accessFor(
  saved: { uid: string | null; access: Access } | null,
  auth: { status: string; uid?: string },
): Access | null {
  if (!saved) return null
  // Pengunjung tanpa akun (halaman paket dan halaman dengar) mengikuti pengaturan umum, sama dengan tamu.
  if (auth.status === 'guest' || auth.status === 'signedOut')
    return { ...saved.access, createdAt: null, plans: [] }
  return auth.uid && auth.uid === saved.uid ? saved.access : null
}

export interface AccessCheck {
  access: Access | null
  progress: ProgressDoc
  now: number
  admin: boolean
}

/** Paw contoh: Paw pertama tiap kota, bisa dimainkan siapa saja tanpa paket. */
const isSamplePaw = (pawId: string): boolean =>
  PAW_MAP_CITIES.some((city) => pawsOfCity(city)[0]?.id === pawId)

/**
 * Isi Paw boleh dilihat dari tab Kata, Kanji, dan Pola sebelum dipelajari. Paw yang telapaknya dikerjakan sendiri
 * sampai lulus tetap milik pengguna; Paw yang hanya ditandai selesai oleh tes mengikuti paketnya. Paw contoh tidak
 * ikut: isinya baru terbuka sesudah dipelajari. Paw yang belum rilis bukan urusan paket; penjaganya sendiri
 * (`pawReleased`) yang menutupnya.
 */
export function canBrowsePaw(
  pawId: string,
  { access, progress, now, admin }: AccessCheck,
): boolean {
  if (admin || access?.lockAt == null || now < access.lockAt) return true
  if (!pawReleased(pawId) || pawLearned(progress, pawId) || activePlan(access, now)) return true
  const early = access.createdAt !== null && access.createdAt < access.lockAt
  return pawIndexOf(pawId) < (early ? EARLY_FREE_PAWS : FREE_PAWS)
}

/** Satu-satunya aturan kunci paket untuk memainkan sebuah Paw. */
export const canOpenPaw = (pawId: string, check: AccessCheck): boolean =>
  isSamplePaw(pawId) || canBrowsePaw(pawId, check)

/**
 * Progres tanpa materi yang terkunci: Paw, unit, dan ujian yang ditandai selesai oleh tes lalu tidak lagi termasuk
 * paketnya. Dipakai untuk menentukan obrolan, cerita, dan surat mana yang terbuka. Progres aslinya tidak berubah, dan
 * yang sudah pernah dibuka tetap terbuka karena punya catatannya sendiri.
 */
export function ownedProgress(course: Course, check: AccessCheck): ProgressDoc {
  const { progress } = check
  const lost = allMapPaws.filter(
    ({ id }) => pawEvidence(progress, 'palm', id) && !canBrowsePaw(id, check),
  )
  if (lost.length === 0) return progress
  const lessons = { ...progress.lessons }
  for (const { id } of lost) delete lessons[pawStepId('palm', id)]
  const cities = new Set<string>(lost.map(({ id }) => pawCityOf(id) ?? ''))
  const units = { ...progress.units }
  const drop = (id: string) => {
    if (units[id] && !passedByTest(progress, id)) delete units[id]
  }
  for (const stage of course.stages) {
    if (!cities.has(cityOfStage(course, stage))) continue
    for (const unit of stage.units) drop(unit.id)
    if (stage.exam) drop(stage.exam.id)
  }
  for (const city of PAW_MAP_CITIES) {
    if (!cities.has(city)) continue
    for (const exam of pawStageExamsOf(city)) drop(exam.id)
    drop(pawCityExamId(city))
  }
  return { ...progress, lessons, units }
}

/** Unit atau ujian yang dikerjakan sendiri sampai lulus; yang dilewati lewat tes lain tidak punya nilai. */
const passedByTest = (progress: ProgressDoc, id: string): boolean =>
  progress.units[id]?.status === 'completed' && progress.units[id].testScore !== undefined

interface Material {
  paws: string[]
  /** Ujian atau unit yang kalau sudah lulus tetap bisa dibuka walau Paw-nya terkunci. */
  owned: string[]
}

const ids = (paws: readonly { id: string }[]) => paws.map((paw) => paw.id)

const decoded = (part: string) => {
  try {
    return decodeURIComponent(part)
  } catch {
    return part
  }
}

const N4_CITIES = ['okayama', 'kobe'] as const

/** Kota N3 yang sudah rilis: semua Paw-nya menjadi syarat paket Kotoba N3. */
const N3_CITIES = ['osaka', 'kyoto', 'nagoya'] as const

/** Simulasi dan Buku JFT-Basic bagian dari paket: syaratnya sama dengan N4, level bahannya. */
const jftMaterial = (): Material => ({
  paws: N4_CITIES.flatMap((city) => ids(pawsOfCity(city))),
  owned: [],
})

/** Level JLPT yang seluruh materinya dipakai alamat ini: latihan soal, simulasi, dan ujian level. */
function levelOf(root: string, first: string, second: string): string | null {
  if (root === 'ujian-jlpt') return first.toUpperCase()
  if (root !== 'ujian') return null
  if (first.toLowerCase() === 'latsol') return second.toUpperCase()
  const simulation = Object.entries(SIMULATIONS).find(
    ([, { path }]) => path === first.toLowerCase(),
  )
  return simulation?.[0] ?? null
}

function materialOf(course: Course, pathname: string): Material {
  // Router mencocokkan alamat tanpa membedakan huruf besar dan sesudah %xx dibaca, jadi di sini juga.
  const [path = '', first = '', second = ''] = pathname.split('/').filter(Boolean).map(decoded)
  const root = path.toLowerCase()
  const none = { paws: [], owned: [] }
  const cityMaterial = (city: string, owned: string[]) =>
    isPawMapCity(city) ? { paws: ids(pawsOfCity(city)), owned } : none

  if (root === 'pelajaran' || root === 'ulangan-unit') {
    if (isPawId(first)) return { paws: [first], owned: [] }
    // Pelajaran kurikulum lama yang masih bisa dibuka lewat alamatnya.
    for (const stage of course.stages) {
      const unit = stage.units.find(
        (entry) => entry.id === first || entry.lessons.some((lesson) => lesson.id === first),
      )
      if (unit) return cityMaterial(cityOfStage(course, stage), [unit.id])
    }
    return none
  }
  if (root === 'dengar') {
    // Buku JFT: bab 1 gratis, bab lain ikut paket seperti simulasinya.
    if (/^jft-\d\d$/i.test(first) && first.toLowerCase() !== 'jft-01') return jftMaterial()
    return { paws: isPawId(first) ? [first] : [], owned: [] }
  }
  if ((root === 'kata' || root === 'latihan-kata') && first.toLowerCase() === 'n3')
    return { paws: N3_CITIES.flatMap((city) => ids(pawsOfCity(city))), owned: [] }
  if (root === 'ujian' && first.toLowerCase() === 'simulasi-jft') return jftMaterial()
  if (root === 'tiket') return { paws: ids(pawsOfCity(first).slice(0, 1)), owned: [] }

  // Latihan soal dan simulasi JLPT mencampur seluruh materi satu level, jadi butuh semua Paw level itu. N5 tetap gratis.
  const level = levelOf(root, first, second)
  if (level !== null) {
    if (level === 'N5') return none
    const cities = citiesOf(course).filter((city) => city.jlptLevel === level)
    return { paws: cities.flatMap(({ id }) => cityMaterial(id, []).paws), owned: [] }
  }

  const stageId =
    root === 'ujian-tahap' || root === 'lompat-tahap'
      ? Number(first)
      : root === 'ujian' && first.toLowerCase() === 'latihan'
        ? Number(second)
        : null
  if (stageId === null) return none
  const city = pawCityOfStage(stageId)
  if (!city) {
    const stage = course.stages.find((entry) => entry.id === stageId)
    return stage
      ? cityMaterial(cityOfStage(course, stage), stage.exam ? [stage.exam.id] : [])
      : none
  }
  if (root !== 'lompat-tahap' && stageId === pawCityFinalStage(city))
    return cityMaterial(city, [pawCityExamId(city)])
  const exam = pawStageExamsOf(city)[(pawStageNumberOf(stageId) ?? 0) - 1]
  return exam ? { paws: [...exam.paws], owned: [exam.id] } : none
}

/** Alamat ini memuat materi di luar Paw gratis untuk semua orang. */
export const isPaidPath = (course: Course, pathname: string): boolean =>
  materialOf(course, pathname).paws.some((id) => pawReleased(id) && pawIndexOf(id) >= FREE_PAWS)

/** Boleh atau tidak membuka sebuah alamat, dari semua Paw yang materinya dipakai di sana. */
export function canOpenPath(course: Course, pathname: string, check: AccessCheck): boolean {
  const { paws, owned } = materialOf(course, pathname)
  return (
    paws.every((id) => canOpenPaw(id, check)) ||
    owned.some((id) => passedByTest(check.progress, id))
  )
}

/**
 * Hasil tes penempatan yang melompati materi terkunci: hanya Paw yang boleh dibuka yang ditandai selesai, supaya tes
 * tidak menjadi jalan membuka materi berbayar. Kota hasil tesnya tetap terbuka (`openCity`) dan dimulai dari Paw
 * contohnya; kota berbayar yang dilewati tetap tertutup. Pakai `canBrowsePaw`, supaya Paw contoh tidak ikut
 * ditandai selesai.
 */
export function capPlacement<
  T extends { startUnit: string; skippedUnitIds: string[]; arrivePath: string },
>(
  outcome: T,
  canBrowse: (pawId: string) => boolean,
  done: (pawId: string) => boolean,
): T & { openCity?: string } {
  const blocked = outcome.skippedUnitIds.filter((id) => isPawId(id) && !canBrowse(id))
  const openCity = pawCityOf(outcome.startUnit)
  if (blocked.length === 0 || !openCity) return outcome
  const sample = pawsOfCity(openCity)[0]!.id
  return {
    ...outcome,
    startUnit: sample,
    skippedUnitIds: outcome.skippedUnitIds.filter((id) => !blocked.includes(id)),
    openCity,
    // Paw contoh yang sudah pernah lulus tidak dimainkan ulang.
    arrivePath: done(sample) ? '/belajar' : `/pelajaran/${sample}`,
  }
}
