import type { ChoiceQuestionL04, Course, UnitMeta } from './content'
import type { ProgressDoc } from './progressModel'
import type { MascotId } from './mascot'
import type { OutfitId } from './outfit'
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

interface ChatOffer {
  /** Nomor unit di kursus, mulai 1 (tetap walau urutan tawaran berubah). */
  number: number
  unit: UnitMeta
  partner: MascotId
}

const offerOf = (course: Course, unit: UnitMeta, own: MascotId): ChatOffer => {
  const number = units(course).findIndex((entry) => entry.id === unit.id) + 1
  return { number, unit, partner: chatPartner(own, `${CHAT_KEY}-${number}`) }
}

/** Obrolan berikutnya yang bisa diangkat, atau null kalau semua obrolan yang terbuka sudah selesai. */
export function nextChat(
  course: Course,
  progress: ProgressDoc,
  own: MascotId,
  scripts: ReadonlySet<string>,
): ChatOffer | null {
  const unit = chatUnits(course, progress, scripts).find(
    (entry) => progress.lessons[chatKey(entry.id)] === undefined,
  )
  return unit ? offerOf(course, unit, own) : null
}

/** Obrolan unit tertentu, untuk admin yang memeriksa isinya. Lawan bicaranya sama dengan tawaran unit itu. */
export function chatFor(course: Course, unitId: string, own: MascotId): ChatOffer | null {
  const unit = units(course).find((entry) => entry.id === unitId)
  return unit ? offerOf(course, unit, own) : null
}

/**
 * Migrasi sekali: penghitung lama `ngobrol.timesCompleted = N` berarti N unit pertama (urutan kursus, semua unit)
 * sudah punya obrolan selesai. Dicatat ke `ngobrol-<unit>` supaya urutan baru tidak mengulang obrolan.
 */
export function migrateChatCounter(course: Course, progress: ProgressDoc): ProgressDoc {
  const count = progress.lessons[CHAT_KEY]?.timesCompleted ?? 0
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
 * Giliran obrolan unit ini. `prompt.id` jadi situasi yang ditampilkan: giliran pertama memuat pembuka dan
 * catatannya, giliran berikutnya catatannya sendiri, atau pembukanya lagi kalau tidak punya catatan, supaya
 * konteks seperti "kamu pelajar dari Indonesia" tidak hilang. `{nama}` diganti nama kucing lawan bicara.
 */
export function chatTurns(scripts: ChatScript[], unitId: string, partnerName: string): ChatTurn[] {
  const script = scripts.find((entry) => entry.unit === unitId)
  if (!script) return []
  return script.turns.map((turn, index) => {
    const note = turn.prompt.id
    const situation =
      index === 0 ? [script.intro, note].filter(Boolean).join(' ') : note || script.intro
    return {
      ...turn,
      prompt: { ...turn.prompt, id: situation.replaceAll('{nama}', partnerName) },
      scene: script.scene,
      outfits: script.outfits,
    }
  })
}
