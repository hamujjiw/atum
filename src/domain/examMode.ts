/**
 * Mode ujian (docs/Rancangan_Ujian_atum.md bagian 2a): jawaban tersimpan saat dipilih, tandai, pindah lewat nomor,
 * waktu per bagian, dan hasil yang memisahkan salah dan dilewati. Dipakai ulang oleh simulasi N5, contoh soal, dan
 * nanti ujian kota, tahap, serta Belajar di rumah.
 */
import { pawEvidence } from './paw01'
import { allMapPaws } from './pawMap'
import type { ProgressDoc } from './progressModel'

export type ExamKind =
  'baca' | 'tulis' | 'konteks' | 'semakna' | 'pilih' | 'susun' | 'paragraf' | 'teks' | 'info'
export type ExamSectionId = 'kosakata' | 'tatabahasa' | 'mendengar'

export interface ExamQuestion {
  id: string
  kind: ExamKind
  text: string
  /** Bagian kalimat yang bergaris (soal baca dan tulis kanji). */
  mark?: string
  /** Teks bacaan bersama (paragraf, memo, jadwal); baris dipisah \n. */
  passage?: string
  choices: string[]
  answer: number
  /** Paw tempat butirnya diajarkan, untuk rincian kelemahan. */
  paws: number[]
  section?: ExamSectionId
}

export interface SimulationContent {
  id: string
  sections: { id: ExamSectionId; minutes: number }[]
  sets: { id: string; sections: Partial<Record<ExamSectionId, ExamQuestion[]>> }[]
  samples: ExamQuestion[]
}

export interface ExamSection {
  id: ExamSectionId
  /** null: tanpa waktu (contoh soal). */
  minutes: number | null
  questions: ExamQuestion[]
}

export interface SectionRun {
  answers: (number | null)[]
  flags: boolean[]
  index: number
}

export const N5_PASS_TOTAL = 0.7
export const N5_PASS_SECTION = 0.55

export const newRun = (count: number): SectionRun => ({
  answers: Array<number | null>(count).fill(null),
  flags: Array<boolean>(count).fill(false),
  index: 0,
})

export const choose = (run: SectionRun, choice: number): SectionRun => ({
  ...run,
  answers: run.answers.map((answer, index) => (index === run.index ? choice : answer)),
})

export const toggleFlag = (run: SectionRun, at = run.index): SectionRun => ({
  ...run,
  flags: run.flags.map((flag, index) => (index === at ? !flag : flag)),
})

export const goTo = (run: SectionRun, index: number): SectionRun => ({
  ...run,
  index: Math.max(0, Math.min(run.answers.length - 1, index)),
})

export function runSummary(run: SectionRun) {
  const unanswered = run.answers.flatMap((answer, index) => (answer === null ? [index] : []))
  const flagged = run.flags.flatMap((flag, index) => (flag ? [index] : []))
  return { answered: run.answers.length - unanswered.length, unanswered, flagged }
}

export interface KindScore {
  kind: ExamKind
  total: number
  correct: number
  wrong: number
  skipped: number
}

export interface SectionScore {
  id: ExamSectionId
  total: number
  correct: number
  wrong: number
  skipped: number
  ratio: number
  kinds: KindScore[]
  /** Paw dari soal yang salah atau dilewati, urut dari yang paling sering. */
  paws: number[]
}

export function scoreSection(section: ExamSection, answers: (number | null)[]): SectionScore {
  const kinds = new Map<ExamKind, KindScore>()
  const pawMisses = new Map<number, number>()
  let correct = 0
  let skipped = 0
  section.questions.forEach((question, index) => {
    const kind = kinds.get(question.kind) ?? {
      kind: question.kind,
      total: 0,
      correct: 0,
      wrong: 0,
      skipped: 0,
    }
    kind.total += 1
    const answer = answers[index] ?? null
    if (answer === question.answer) {
      kind.correct += 1
      correct += 1
    } else {
      if (answer === null) {
        kind.skipped += 1
        skipped += 1
      } else kind.wrong += 1
      for (const paw of question.paws) pawMisses.set(paw, (pawMisses.get(paw) ?? 0) + 1)
    }
    kinds.set(question.kind, kind)
  })
  const total = section.questions.length
  return {
    id: section.id,
    total,
    correct,
    wrong: total - correct - skipped,
    skipped,
    ratio: total ? correct / total : 0,
    kinds: [...kinds.values()],
    paws: [...pawMisses.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(([paw]) => paw),
  }
}

/** Lulus kalau total ≥ 70% dan setiap bagian ≥ 55% (keputusan pemilik 2 Desember 2026). */
export function examVerdict(scores: SectionScore[]) {
  const total = scores.reduce((sum, score) => sum + score.total, 0)
  const correct = scores.reduce((sum, score) => sum + score.correct, 0)
  const ratio = total ? correct / total : 0
  return {
    ratio,
    passed: ratio >= N5_PASS_TOTAL && scores.every((score) => score.ratio >= N5_PASS_SECTION),
  }
}

export const secondsLeft = (deadline: number, now: number) =>
  Math.max(0, Math.ceil((deadline - now) / 1000))

export const clock = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

/** Set yang dipakai bergiliran per percobaan. */
export const setFor = <T>(sets: T[], attempt: number): T | undefined =>
  sets.length ? sets[attempt % sets.length] : undefined

/** Bagian simulasi yang soalnya sudah ada di set itu (bagian lain menyusul di PR berikutnya). */
export function simulationSections(content: SimulationContent, attempt = 0): ExamSection[] {
  const set = setFor(content.sets, attempt)
  if (!set) return []
  return content.sections.flatMap(({ id, minutes }) => {
    const questions = set.sections[id]
    return questions?.length ? [{ id, minutes, questions }] : []
  })
}

/** Paw yang diuji simulasi N5: Paw 1 sampai 36. */
export const N5_LAST_PAW = 36
const N5_PAWS = allMapPaws.filter((paw) => Number(paw.id.replace('paw-', '')) <= N5_LAST_PAW)

export function n5PawProgress(progress: ProgressDoc) {
  const done = N5_PAWS.filter((paw) => pawEvidence(progress, 'palm', paw.id)).length
  return { done, total: N5_PAWS.length, unlocked: done === N5_PAWS.length }
}
