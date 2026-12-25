/**
 * Mode ujian (docs/arsip/Rancangan_Ujian_atum.md bagian 2a): jawaban tersimpan saat dipilih, tandai, pindah lewat nomor,
 * waktu per bagian, dan hasil yang memisahkan salah dan dilewati. Dipakai ulang oleh simulasi N5, contoh soal, dan
 * nanti ujian kota, tahap, serta Belajar di rumah.
 */
import { restoreSpelling } from './romaji'
import type { Question } from './content'
import type { MascotId } from './mascot'
import { pawEvidence } from './paw01'
import { allMapPaws, pawReleased } from './pawMap'
import { seededRandom, shuffleIndexedChoices } from './shuffle'
import type { BadgeId, ExamAttempt, ProgressDoc, UnitProgress } from './progressModel'

export type ExamKind =
  | 'baca'
  | 'tulis'
  | 'konteks'
  | 'semakna'
  | 'penggunaan'
  | 'pilih'
  | 'susun'
  | 'paragraf'
  | 'teks'
  | 'info'
  | 'tugas'
  | 'poin'
  | 'situasi'
  | 'tanggapan'
  | 'dengarArti'
  | 'bacaArti'
  | 'ketik'
  | 'artiKata'
  | 'kanjiPas'
  | 'ungkapan'
  | 'obrolan'
  | 'layanan'
  | 'pengumuman'
  | 'pesan'
/**
 * Bagian simulasi JLPT, fase ujian tahap dan kota (dengar, baca, tulis; Rancangan Ujian bagian 7), atau bagian
 * JFT-Basic (kosakata, percakapan, mendengar, membaca; docs/Rancangan_JFT_atum.md).
 */
export type ExamSectionId =
  'kosakata' | 'tatabahasa' | 'mendengar' | 'dengar' | 'baca' | 'tulis' | 'percakapan' | 'membaca'

/** Adegan kucing untuk soal bergambar. */
export type ExamPicture = 'tidur'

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
  /** Soal mendengar: baris rekaman (kana) dengan pembicaranya; `guide` memakai suara soal pelajaran. */
  audio?: { who: MascotId | 'guide' | 'me'; jp: string }[]
  /** Pilihan diucapkan kucingmu dan tampil sebagai nomor, bukan teks. */
  spoken?: boolean
  /** Pilihan bergambar: `choices` berisi emoji, dan ini keterangannya dalam bahasa antarmuka. */
  labels?: string[]
  /** Pilihan dalam bahasa antarmuka (arti kalimat), bukan bahasa Jepang. */
  native?: boolean
  /** Perintah khusus soal ini (bahasa antarmuka), menggantikan perintah jenis soalnya. */
  ask?: string
  /** Soal ketik: penilai jawaban dan contoh jawaban untuk Lihat soal. */
  check?: (value: string) => boolean
  model?: string
  /** Gambar di atas pilihan (soal arti kata). */
  picture?: ExamPicture | (string & {})
  /** Keterangan gambar emoji untuk pembaca layar (bahasa antarmuka). */
  pictureLabel?: string
  /** Penjelasan singkat di Lihat soal (bahasa antarmuka). */
  why?: string
  /** Butir SRS yang diuji soal ini. */
  items?: string[]
  /** Soal Paw asal (ujian kota dan tahap), untuk layar perayaan kota yang memakai bukti per keterampilan. */
  source?: Question
}

/** Jawaban: nomor pilihan, teks ketikan, atau null kalau belum dijawab. */
export type ExamAnswer = number | string | null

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
  /** Rekaman diputar lewat tombol, paling banyak sekian kali. Kosong: diputar otomatis sekali. */
  plays?: number
}

/** Contoh soal JFT-Basic: satu soal per jenis soal resmi, sudah dalam bahasa antarmuka. */
export interface JftSample {
  id: string
  sections: { id: ExamSectionId; questions: ExamQuestion[] }[]
}

/** Simulasi JFT-Basic: satu waktu untuk semua bagian. */
export interface JftSimulation {
  id: string
  minutes: number
  sets: JftSample[]
}

/** Riwayat simulasi JFT-Basic di `progress.units`. Tanpa lulus atau gagal: atum tidak meniru nilai resminya. */
export const JFT_UNIT = 'jft-simulasi'

/** Di JFT-Basic tiap rekaman bisa didengar paling banyak dua kali. */
export const JFT_PLAYS = 2

export interface SectionRun {
  answers: ExamAnswer[]
  flags: boolean[]
  index: number
}

export const N5_PASS_TOTAL = 0.7
export const N5_PASS_SECTION = 0.55

/** Batas lulus: total dan minimal tiap bagian (0: tanpa batas bagian); `only` membatasi bagian yang diperiksa. */
export interface PassRule {
  total: number
  section: number
  only?: readonly ExamSectionId[]
}
export const N5_RULE: PassRule = { total: N5_PASS_TOTAL, section: N5_PASS_SECTION }
/**
 * Ujian tahap dan kota lulus di total ≥ 80% (Keputusan bagian 2). Ujian kota juga meminta Dengar dan Baca ≥ 60%;
 * Tulis tetap dihitung di total tapi tidak jadi syarat sendiri, karena mengetik kalimat di HP berat (pilot,
 * 3 Desember 2026).
 */
export const STAGE_RULE: PassRule = { total: 0.8, section: 0 }
export const CITY_RULE: PassRule = { total: 0.8, section: 0.6, only: ['dengar', 'baca'] }

/** Batas minimal satu bagian menurut aturan (0 kalau bagian itu tidak diperiksa sendiri). */
export const sectionLine = (rule: PassRule, id: ExamSectionId) =>
  !rule.only || rule.only.includes(id) ? rule.section : 0

export const newRun = (count: number): SectionRun => ({
  answers: Array<ExamAnswer>(count).fill(null),
  flags: Array<boolean>(count).fill(false),
  index: 0,
})

export const choose = (run: SectionRun, choice: number | string): SectionRun => ({
  ...run,
  answers: run.answers.map((answer, index) =>
    index === run.index ? (typeof choice === 'string' && !choice.trim() ? null : choice) : answer,
  ),
})

/** Benar: ketikan lolos penilai soal ketik, atau nomor pilihan sama dengan kunci. */
export const isRight = (question: ExamQuestion, answer: ExamAnswer) =>
  question.check
    ? typeof answer === 'string' && question.check(restoreSpelling(answer, question.check))
    : answer === question.answer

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

export function scoreSection(section: ExamSection, answers: ExamAnswer[]): SectionScore {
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
    if (isRight(question, answer)) {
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

/** Lulus kalau total dan setiap bagian mencapai batasnya (simulasi N5: 70% dan 55%, keputusan 2 Desember 2026). */
export function examVerdict(scores: SectionScore[], rule: PassRule = N5_RULE) {
  const total = scores.reduce((sum, score) => sum + score.total, 0)
  const correct = scores.reduce((sum, score) => sum + score.correct, 0)
  const ratio = total ? correct / total : 0
  return {
    ratio,
    passed:
      ratio >= rule.total && scores.every((score) => score.ratio >= sectionLine(rule, score.id)),
  }
}

export const secondsLeft = (deadline: number, now: number) =>
  Math.max(0, Math.ceil((deadline - now) / 1000))

export const clock = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

/** Set yang dipakai bergiliran per percobaan. */
export const setFor = <T>(sets: T[], attempt: number): T | undefined =>
  sets.length ? sets[attempt % sets.length] : undefined

/** Pilih set berikutnya dan benih acak yang tetap bergeser walau riwayat melewati batas 20 percobaan. */
export function nextSimulationRun<T extends { id: string }>(
  sets: readonly T[],
  attempts: readonly Pick<ExamAttempt, 'at' | 'set'>[],
): { set: T | undefined; seed: number | string } {
  if (!sets.length) return { set: undefined, seed: 0 }
  if (!attempts.length) return { set: sets[0], seed: 0 }
  const last = attempts.at(-1)!
  const lastIndex = sets.findIndex((entry) => entry.id === last.set)
  const nextIndex = lastIndex >= 0 ? (lastIndex + 1) % sets.length : attempts.length % sets.length
  const seed = attempts.length < 20 ? attempts.length : `${last.at}:${attempts.length}`
  return { set: sets[nextIndex], seed }
}

/** Acak urutan soal di dalam tiap jenis sambil menjaga blok bacaan bersama (`passage`) tetap utuh dan berurutan. */
function shuffleSectionQuestions(
  questions: readonly ExamQuestion[],
  random: () => number,
): ExamQuestion[] {
  const out: ExamQuestion[] = []
  let i = 0
  while (i < questions.length) {
    const kind = questions[i]!.kind
    let end = i + 1
    while (end < questions.length && questions[end]!.kind === kind) end += 1
    const blocks: ExamQuestion[][] = []
    for (let k = i; k < end;) {
      const passage = questions[k]!.passage
      if (passage) {
        let pEnd = k + 1
        while (pEnd < end && questions[pEnd]!.passage === passage) pEnd += 1
        blocks.push(questions.slice(k, pEnd))
        k = pEnd
      } else {
        blocks.push([questions[k]!])
        k += 1
      }
    }
    for (let b = blocks.length - 1; b > 0; b -= 1) {
      const swap = Math.floor(random() * (b + 1))
      ;[blocks[b], blocks[swap]] = [blocks[swap]!, blocks[b]!]
    }
    for (const block of blocks) out.push(...block)
    i = end
  }
  return out
}

/** Bagian simulasi untuk set tertentu, dengan urutan soal (per jenis, jaga blok bacaan) dan pilihan diacak deterministik. */
export function simulationSectionsForSet(
  content: SimulationContent,
  set: SimulationContent['sets'][number],
  seed: number | string = 0,
): ExamSection[] {
  return content.sections.flatMap(({ id, minutes }) => {
    const questions = set.sections[id]
    if (!questions?.length) return []
    const ordered = shuffleSectionQuestions(
      questions,
      seededRandom(`${content.id}:${set.id}:${seed}:${id}`),
    )
    return [
      {
        id,
        minutes,
        questions: ordered.map((question) =>
          shuffleIndexedChoices(
            question,
            seededRandom(`${content.id}:${set.id}:${seed}:${question.id}`),
          ),
        ),
      },
    ]
  })
}

/** Bagian simulasi yang soalnya sudah ada di set itu, dengan urutan soal dan pilihan diacak deterministik per percobaan. */
export function simulationSections(content: SimulationContent, attempt = 0): ExamSection[] {
  const set = setFor(content.sets, attempt)
  return set ? simulationSectionsForSet(content, set, attempt) : []
}

/** Simulasi JLPT per level: Paw yang diuji, unit progres (riwayat percobaan), dan lencana lulusnya. */
export const SIMULATIONS = {
  N5: { first: 1, last: 48, unit: 'jlpt-n5', badge: 'lulus-simulasi-n5', path: 'simulasi-n5' },
  N4: { first: 49, last: 96, unit: 'jlpt-n4', badge: 'lulus-simulasi-n4', path: 'simulasi-n4' },
  N3: { first: 97, last: 168, unit: 'jlpt-n3', badge: 'lulus-simulasi-n3', path: 'simulasi-n3' },
  N2: { first: 169, last: 264, unit: 'jlpt-n2', badge: 'lulus-simulasi-n2', path: 'simulasi-n2' },
} as const satisfies Record<
  string,
  { first: number; last: number; unit: string; badge: BadgeId; path: string }
>
export type SimulationLevel = keyof typeof SIMULATIONS

const pawNumber = (id: string) => Number(id.replace('paw-', ''))

/**
 * Paw level itu yang sudah selesai. Simulasi terbuka setelah semuanya selesai; selama ada Paw dari kota yang belum
 * rilis (`released` false), simulasinya hanya terbuka untuk admin.
 */
export function simulationPawProgress(progress: ProgressDoc, level: SimulationLevel) {
  const paws = simulationPaws(level)
  const done = paws.filter((paw) => pawEvidence(progress, 'palm', paw.id)).length
  const released = simulationReleased(level)
  return { done, total: paws.length, released, unlocked: released && done === paws.length }
}

function simulationPaws(level: SimulationLevel) {
  const { first, last } = SIMULATIONS[level]
  return allMapPaws.filter((paw) => pawNumber(paw.id) >= first && pawNumber(paw.id) <= last)
}

/** Semua Paw level itu dari kota yang sudah rilis; selain itu simulasi dan contoh soalnya hanya untuk admin. */
export const simulationReleased = (level: SimulationLevel) =>
  simulationPaws(level).every((paw) => pawReleased(paw.id))

/** Percobaan resmi berikutnya setelah gagal (keputusan pemilik 2 Desember 2026). */
export const RETRY_MS = 24 * 60 * 60 * 1000

/**
 * Status simulasi: sudah lulus, riwayat, dan apakah percobaan berikutnya resmi. Percobaan resmi hanya sampai lulus,
 * dan berjeda 24 jam setelah percobaan resmi yang gagal; selain itu percobaan menjadi latihan bebas.
 */
export function simulationState(unit: UnitProgress | undefined, now: number) {
  const attempts = unit?.attempts ?? []
  const passed = attempts.some((attempt) => attempt.official && attempt.passed)
  const lastOfficial = attempts.filter((attempt) => attempt.official).at(-1)
  const waitUntil =
    !passed && lastOfficial && !lastOfficial.passed ? lastOfficial.at + RETRY_MS : null
  const cooling = waitUntil !== null && waitUntil > now
  return {
    attempts,
    passed,
    official: !passed && !cooling,
    nextOfficialAt: cooling ? waitUntil : null,
    best: Math.max(0, ...attempts.filter((attempt) => attempt.official).map((a) => a.ratio)),
  }
}

export function attemptOf(
  set: string,
  official: boolean,
  scores: SectionScore[],
  at: number,
  rule: PassRule = N5_RULE,
): ExamAttempt {
  const verdict = examVerdict(scores, rule)
  return {
    at,
    set,
    official,
    ratio: verdict.ratio,
    passed: verdict.passed,
    sections: Object.fromEntries(
      scores.map((score) => [
        score.id,
        { correct: score.correct, total: score.total, skipped: score.skipped },
      ]),
    ),
  }
}

/** Langkah pemutaran sekali soal mendengar: baris rekaman, lalu pilihan yang diucapkan (`choice` nomornya). */
export interface ListenStep {
  text: string
  speaker?: MascotId | 'me'
  choice?: number
}

export function listenSteps(question: ExamQuestion): ListenStep[] {
  const lines: ListenStep[] = (question.audio ?? []).map(({ who, jp }) =>
    who === 'guide' ? { text: jp } : { text: jp, speaker: who },
  )
  const choices: ListenStep[] = question.spoken
    ? question.choices.map((text, choice) => ({ text, speaker: 'me', choice }))
    : []
  return [...lines, ...choices]
}

/**
 * Status ujian tahap atau kota bermode ujian: lulus dari status unit (juga ujian lama), dan percobaan resmi berjeda
 * 24 jam setelah percobaan resmi yang gagal.
 */
export function phaseExamState(unit: UnitProgress | undefined, now: number) {
  const base = simulationState(unit, now)
  const passed = unit?.status === 'completed' || base.passed
  return { ...base, passed, official: !passed && base.nextOfficialAt === null }
}
