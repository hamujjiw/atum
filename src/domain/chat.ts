import type { ChoiceQuestionL04, Course, UnitMeta } from './content'
import type { ProgressDoc } from './progressModel'
import type { MascotId } from './mascot'
import type { OutfitId } from './outfit'
import { chatPartner, type SceneId } from './scene'

/** Kunci progres obrolan di `progress.lessons`; `timesCompleted` = jumlah obrolan yang selesai. */
export const CHAT_KEY = 'ngobrol'

/** Giliran naskah: lawan bicara mengucapkan `prompt.jp`, `prompt.id` catatan situasi (boleh kosong). */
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

/** Unit terakhir yang pelajaran percakapannya selesai, tempat kartu tawaran kalau semua unit sudah selesai. */
export function chatAnchor(course: Course, progress: ProgressDoc): string | null {
  return chatUnits(course, progress).at(-1)?.id ?? null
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

/** Giliran obrolan unit ini, dengan `{nama}` di catatan situasi diganti nama kucing lawan bicara. */
export function chatTurns(scripts: ChatScript[], unitId: string, partnerName: string): ChatTurn[] {
  const script = scripts.find((entry) => entry.unit === unitId)
  if (!script) return []
  return script.turns.map((turn) => ({
    ...turn,
    prompt: { ...turn.prompt, id: turn.prompt.id.replaceAll('{nama}', partnerName) },
    scene: script.scene,
    outfits: script.outfits,
  }))
}
