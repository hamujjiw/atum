import type { ChoiceQuestionL04, Course, UnitMeta } from './content'
import type { ProgressDoc } from './progressModel'
import type { MascotId } from './mascot'
import type { OutfitId } from './outfit'
import { cityOfStage, FIRST_CITY, HIDDEN_CITIES } from './city'
import { pawEvidence } from './paw01'
import { allMapPaws, isPawId, isPawMapCity, pawCityOf, pawMapDone, pawReleased } from './pawMap'
import { chatPartner, type SceneId } from './scene'

/** Kunci progres obrolan di `progress.lessons`; `timesCompleted` = jumlah seluruh obrolan yang selesai (statistik lama). */
export const CHAT_KEY = 'ngobrol'

/** Giliran naskah: lawan bicara mengucapkan `prompt.jp`, `prompt.id` catatan situasi giliran ini (boleh kosong). */
export type ChatScriptTurn = ChoiceQuestionL04 & {
  prompt: { id: string; jp: string }
  /** Balasan diketik sendiri, lalu dikoreksi tanpa benar atau salah. */
  typed?: boolean
  /** Balasan ketik lain yang juga wajar; ketikan dibandingkan dengan yang paling dekat. */
  accept?: string[]
}

/** Naskah obrolan satu unit (content/chats.json): satu tempat, satu peran lawan bicara. */
export interface ChatScript {
  unit: string
  scene: SceneId
  /** Tempat dan peranmu di obrolan ini. */
  intro: string
  outfits?: { me?: OutfitId; them?: OutfitId }
  turns: ChatScriptTurn[]
}

export type ChatTurn = ChatScriptTurn & {
  scene: SceneId
  outfits?: { me?: OutfitId; them?: OutfitId }
}

const units = (course: Course): UnitMeta[] => course.stages.flatMap((stage) => stage.units)

const talked = (progress: ProgressDoc, unit: UnitMeta) => {
  const last = unit.lessons.at(-1)
  const entry = last ? progress.lessons[last.id] : undefined
  // Pelajaran yang hanya ditandai selesai oleh migrasi belum berarti pengguna sampai di unit ini.
  return (
    entry !== undefined && entry.fromLegacy !== true && entry.sessionsDone >= (last?.sessions ?? 1)
  )
}

/** Kunci progres obrolan satu unit di `progress.lessons`. */
export const chatKey = (unitId: string) => `${CHAT_KEY}-${unitId}`

/**
 * Unit yang obrolannya bisa dibuka: punya naskah (`scripts` = id unit di content/chat-units.json) dan pelajaran
 * percakapannya sudah selesai. Unit tanpa naskah dilompati, jadi ritme ngobrol per tahap tidak meleset.
 */
function chatUnits(
  course: Course,
  progress: ProgressDoc,
  scripts: ReadonlySet<string>,
): UnitMeta[] {
  return units(course).filter((unit) => scripts.has(unit.id) && talked(progress, unit))
}

/**
 * Paw yang obrolannya bisa dibuka (kota tanpa unit lama, mis. Osaka): punya naskah dengan id Paw itu dan telapaknya
 * sudah lulus.
 */
const chatPaws = (progress: ProgressDoc, scripts: ReadonlySet<string>, includeHidden = false) =>
  allMapPaws.filter(
    (paw) =>
      pawReleased(paw.id, includeHidden) &&
      scripts.has(paw.id) &&
      Boolean(pawEvidence(progress, 'palm', paw.id)),
  )

interface ChatOffer {
  /** Nomor unit di kursus, mulai 1 (tetap walau urutan tawaran berubah); Paw diberi nomor setelah semua unit. */
  number: number
  unit: { id: string }
  partner: MascotId
}

const offerOf = (course: Course, unitId: string, own: MascotId): ChatOffer => {
  const all = units(course)
  const index = all.findIndex((entry) => entry.id === unitId)
  const number =
    index >= 0 ? index + 1 : all.length + allMapPaws.findIndex((paw) => paw.id === unitId) + 1
  return { number, unit: { id: unitId }, partner: chatPartner(own, `${CHAT_KEY}-${number}`) }
}

/** Obrolan berikutnya yang bisa diangkat, atau null kalau semua obrolan yang terbuka sudah selesai. */
export function nextChat(
  course: Course,
  progress: ProgressDoc,
  own: MascotId,
  scripts: ReadonlySet<string>,
): ChatOffer | null {
  const unit = [...chatUnits(course, progress, scripts), ...chatPaws(progress, scripts)].find(
    (entry) => progress.lessons[chatKey(entry.id)] === undefined,
  )
  return unit ? offerOf(course, unit.id, own) : null
}

/** Kota pemilik sebuah obrolan (baik unit lama maupun Paw). */
export function chatCityOf(course: Course, unitId: string): string {
  const pawCity = pawCityOf(unitId)
  if (pawCity) return pawCity
  const stage = course.stages.find((entry) => entry.units.some((unit) => unit.id === unitId))
  return stage ? cityOfStage(course, stage) : FIRST_CITY
}

/** Apakah pengguna boleh membuka atau mengulang obrolan unit/Paw tertentu dari daftar aktivitas. */
export function isChatUnlocked(
  course: Course,
  progress: ProgressDoc,
  unitId: string,
  includeHidden = false,
): boolean {
  if (!includeHidden && HIDDEN_CITIES.includes(chatCityOf(course, unitId))) return false
  if (progress.lessons[chatKey(unitId)] !== undefined) return true
  if (isPawId(unitId)) return Boolean(pawEvidence(progress, 'palm', unitId))
  const stage = course.stages.find((entry) => entry.units.some((unit) => unit.id === unitId))
  if (!stage) return false
  const unit = stage.units.find((entry) => entry.id === unitId)
  if (unit && talked(progress, unit)) return true
  const city = cityOfStage(course, stage)
  return isPawMapCity(city) && pawMapDone(progress, city)
}

/** Obrolan unit tertentu, untuk admin atau membuka ulang obrolan yang sudah terbuka. */
export function chatFor(course: Course, unitId: string, own: MascotId): ChatOffer | null {
  const known = isPawId(unitId) || units(course).some((entry) => entry.id === unitId)
  return known ? offerOf(course, unitId, own) : null
}

/**
 * Migrasi sekali: penghitung lama `ngobrol.timesCompleted = N` berarti N unit pertama (urutan kursus, semua unit)
 * sudah punya obrolan selesai. Dicatat ke `ngobrol-<unit>` supaya urutan baru tidak mengulang obrolan.
 */
export function migrateChatCounter(course: Course, progress: ProgressDoc): ProgressDoc {
  const raw = progress.lessons[CHAT_KEY]?.timesCompleted
  const count = typeof raw === 'number' && Number.isFinite(raw) ? Math.max(0, Math.floor(raw)) : 0
  if (count === 0) return progress
  const all = units(course)
  if (all.some((unit) => progress.lessons[chatKey(unit.id)] !== undefined)) return progress
  const lessons = { ...progress.lessons }
  for (const unit of all.slice(0, count))
    lessons[chatKey(unit.id)] = {
      completedAt: progress.lessons[CHAT_KEY]?.completedAt ?? null,
      bestAccuracy: 0,
      timesCompleted: 1,
      sessionsDone: 0,
    }
  return { ...progress, lessons }
}

/**
 * Catatan giliran hanya memuat petunjuk menjawab; latar dan lawan bicara sudah tampil di panggung.
 * `{nama}` diganti nama kucing lawan bicara.
 */
export function chatTurns(scripts: ChatScript[], unitId: string, partnerName: string): ChatTurn[] {
  const script = scripts.find((entry) => entry.unit === unitId)
  if (!script) return []
  return script.turns.map((turn) => {
    return {
      ...turn,
      prompt: { ...turn.prompt, id: turn.prompt.id.replaceAll('{nama}', partnerName) },
      scene: script.scene,
      outfits: script.outfits,
    }
  })
}
