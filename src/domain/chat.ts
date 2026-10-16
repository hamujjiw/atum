import type { ChoiceQuestionL04, Course, UnitMeta } from './content'
import type { ProgressDoc } from './progressModel'
import type { MascotId } from './mascot'
import type { OutfitId } from './outfit'
import { chatPartner, type SceneId } from './scene'

/** Kunci progres obrolan di `progress.lessons`; `timesCompleted` = jumlah obrolan yang selesai. */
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
  return entry !== undefined && entry.sessionsDone >= (last?.sessions ?? 1)
}

/** Unit yang pelajaran percakapannya (pelajaran terakhir) sudah selesai dimainkan: tiap unit membuka satu obrolan. */
export function chatUnits(course: Course, progress: ProgressDoc): UnitMeta[] {
  return units(course).filter((unit) => talked(progress, unit))
}

export function chatsDone(progress: ProgressDoc): number {
  return progress.lessons[CHAT_KEY]?.timesCompleted ?? 0
}

export interface ChatOffer {
  /** Urutan obrolan, mulai 1. */
  number: number
  unit: UnitMeta
  partner: MascotId
}

/** Obrolan berikutnya yang bisa diangkat, atau null kalau semua obrolan yang terbuka sudah selesai. */
export function nextChat(course: Course, progress: ProgressDoc, own: MascotId): ChatOffer | null {
  const done = chatsDone(progress)
  const unit = chatUnits(course, progress)[done]
  if (!unit) return null
  return { number: done + 1, unit, partner: chatPartner(own, `${CHAT_KEY}-${done + 1}`) }
}

/** Obrolan unit tertentu, untuk admin yang memeriksa isinya. Lawan bicaranya sama dengan urutan obrolan itu. */
export function chatFor(course: Course, unitId: string, own: MascotId): ChatOffer | null {
  const index = units(course).findIndex((unit) => unit.id === unitId)
  const unit = units(course)[index]
  if (!unit) return null
  return { number: index + 1, unit, partner: chatPartner(own, `${CHAT_KEY}-${index + 1}`) }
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
