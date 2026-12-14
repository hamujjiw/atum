import type {
  ChoiceQuestionL02,
  ChoiceQuestionL03,
  ExamContent,
  Question,
  TypeQuestion,
} from '@/domain/content'
import type { ExamQuestion, ExamSection } from '@/domain/examMode'
import { gradePawWrite, paw01, pawCorrection, pawLine, type Write } from '@/domain/paw01'
import { gradePaw02Write, paw02, paw02Example, type Paw02Write } from '@/domain/paw02'
import { gradeCoursePawWrite, type CoursePawWrite } from '@/domain/pawCourse'
import { pawCourseFull as pawCourse } from '@/domain/pawCourseFull'
import { seededRandom, shuffleIndexedChoices } from '@/domain/shuffle'
import { localeService } from '@/services/local/localeService'
import {
  allPawStageExams,
  fukuokaPaws,
  hiroshimaPaws,
  okayamaPaws,
  PAW_CITY_EXAM,
  PAW_HIROSHIMA_EXAM,
  PAW_OKAYAMA_EXAM,
  PAWS_PER_STAGE,
} from '@/domain/pawMap'
import { contentService } from '@/services'
import { hasClip } from '@/services/local/voicePack'
import { coursePawQuestions, paw01Questions, paw02Questions } from './pawQuestions'

const PASS = 0.8

type Pool = {
  listen: Question[]
  read: Question[]
  fill: Question[]
  kanji: Question[]
  sentences: Sentence[]
}
/** Kalimat dengar atau baca beserta pola yang dipakainya, untuk ujian kota. */
type Sentence = { question: Question; patterns: (string | null)[] }
type PoolStep = { key: string; questions: Question[]; exercises: readonly object[] }
const patternsOf = (exercise: object | undefined): (string | null)[] =>
  exercise && 'lines' in exercise && Array.isArray(exercise.lines)
    ? exercise.lines.map((line: { pattern: string | null }) => line.pattern)
    : []

const isKanjiCard = (question: Question) => question.items.some((id) => id.startsWith('kanji:'))

const sentenceOf = (question: Question) =>
  question.type === 'L02'
    ? question.audioText
    : question.type === 'L03'
      ? question.prompt.jp
      : question.id

/** Satu kalimat cukup diuji sekali, dengar atau baca, supaya jawabannya tidak bocor ke soal lain. */
function onceEach(questions: Question[]): Question[] {
  const seen = new Set<string>()
  return questions.filter((question) => {
    const key = sentenceOf(question)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

/**
 * Soal dengar dan baca dari langkah pelajaran dan telapak tiap Paw, tanpa ulasan yang mengulangnya. Kalimat ujian
 * kota hanya yang memakai kata baru Paw itu dan pola Paw itu sendiri (`own`), bukan ulangan Paw sebelumnya.
 */
function poolOf(id: string, steps: PoolStep[], own: readonly string[] | null): Pool {
  const tagged = steps
    .filter((step) => step.key !== 'review')
    .flatMap((step) =>
      step.questions.map((question, index) => ({
        question: { ...question, id: `${id}:${question.id}` },
        patterns: patternsOf(step.exercises[index]),
      })),
    )
  for (const entry of tagged) sentencePatterns.set(entry.question.id, entry.patterns)
  const unique = new Set(onceEach(tagged.map((entry) => entry.question)))
  const kept = tagged.filter((entry) => unique.has(entry.question))
  const questions = kept.map((entry) => entry.question)
  const read = questions.filter((question) => question.type === 'L03')
  return {
    listen: questions.filter((question) => question.type === 'L02'),
    read,
    fill: questions.filter((question) => question.type === 'L09'),
    kanji: read.filter(isKanjiCard),
    sentences: kept.filter(
      ({ question, patterns }) =>
        (question.type === 'L02' || question.type === 'L03') &&
        patterns.length > 0 &&
        patterns.every((pattern) => pattern !== null && (!own || own.includes(pattern))) &&
        question.items.some((item) => item.startsWith(`vocab:${id}:`)),
    ),
  }
}

const sentencePatterns = new Map<string, (string | null)[]>()
/** Pola kalimat yang dipakai satu soal bank Paw, untuk pemeriksaan cakupan ujian kota. */
export const patternsOfQuestion = (id: string) => sentencePatterns.get(id) ?? []

const pools = new Map<string, Pool>([
  [
    paw01.id,
    poolOf(
      paw01.id,
      paw01.steps.map((step) => ({
        key: step.key,
        questions: paw01Questions(step),
        exercises: step.exercises,
      })),
      null,
    ),
  ],
  [
    paw02.id,
    poolOf(
      paw02.id,
      paw02.steps.map((step) => ({
        key: step.key,
        questions: paw02Questions(step),
        exercises: step.exercises,
      })),
      null,
    ),
  ],
  ...pawCourse.map((paw): [string, Pool] => [
    paw.id,
    poolOf(
      paw.id,
      paw.steps.map((step) => ({
        key: step.key,
        questions: coursePawQuestions(paw, step),
        exercises: step.exercises,
      })),
      Object.keys(paw.patterns),
    ),
  ]),
])

const bare = (question: Question): Question => ({ ...question, bare: true })
const kanjiOf = (question: Question) =>
  question.items.filter((id) => id.startsWith('kanji:')).map((id) => id.slice('kanji:'.length))

/**
 * Ujian kota (juga tes penempatan), berurutan per kelompok Paw (satu tahap peta, `PAWS_PER_STAGE` Paw): tiap Paw
 * satu kalimat dengan bantuan (dengar dan baca bergantian) dan satu kalimat baca tanpa bantuan dengan pola lain,
 * keduanya memakai kata dan pola Paw itu sendiri, lalu satu kartu kanji tanpa bantuan dari Paw kelompok itu.
 */
function cityExam(id: string, pawIds: readonly string[]): ExamContent {
  // Paw yang berdekatan bisa berbagi kalimat, jadi tiap soal memakai kalimat yang belum dipakai soal lain.
  const said = new Set<string>()
  const fresh = (question: Question) => !said.has(sentenceOf(question))
  const take = (question: Question) => {
    said.add(sentenceOf(question))
    return question
  }
  const tested = new Set<string>()
  const groups = Array.from({ length: Math.ceil(pawIds.length / PAWS_PER_STAGE) }, (_, index) =>
    pawIds.slice(index * PAWS_PER_STAGE, (index + 1) * PAWS_PER_STAGE),
  )
  let turn = 0
  return {
    id,
    passScore: PASS,
    questions: groups.flatMap((group) => {
      const aided: Question[] = []
      const unaided: Question[] = []
      for (const pawId of group) {
        const sentences = pools.get(pawId)!.sentences.filter(({ question }) => fresh(question))
        const type = turn++ % 2 ? 'L03' : 'L02'
        const first = sentences.find(({ question }) => question.type === type) ?? sentences.at(0)
        if (!first) continue
        aided.push(take(first.question))
        const reads = sentences.filter(({ question }) => question.type === 'L03' && fresh(question))
        const second =
          reads.find(
            ({ patterns }) => !patterns.some((pattern) => first.patterns.includes(pattern)),
          ) ?? reads.at(-1)
        if (second) unaided.push(bare(take(second.question)))
      }
      const cards = group
        .flatMap((pawId) => pools.get(pawId)!.kanji)
        .filter(fresh)
        .map((question) => ({
          question,
          news: kanjiOf(question).filter((char) => !tested.has(char)).length,
        }))
      const card = cards.reduce<(typeof cards)[number] | undefined>(
        (best, entry) => (!best || entry.news > best.news ? entry : best),
        undefined,
      )
      if (card) for (const char of kanjiOf(card.question)) tested.add(char)
      return [...aided, ...unaided, ...(card ? [bare(take(card.question))] : [])]
    }),
  }
}

/** Bank ujian tingkat per tahap peta: soal dengar dengan bantuan, soal baca tanpa bantuan. */
const stageExam = ({ id, paws }: (typeof allPawStageExams)[number]): ExamContent => {
  const own = paws.map((paw) => pools.get(paw)!)
  return {
    id,
    passScore: PASS,
    // Paw kedua sering mengulang kalimat Paw pertama di sesinya; di bank tahap tetap sekali.
    questions: onceEach([
      ...own.flatMap((pool) => pool.listen),
      ...own.flatMap((pool) => pool.read.map(bare)),
    ]),
  }
}

export const pawExams: Record<string, ExamContent> = Object.fromEntries(
  [
    cityExam(
      PAW_CITY_EXAM,
      fukuokaPaws.map((paw) => paw.id),
    ),
    cityExam(
      PAW_HIROSHIMA_EXAM,
      hiroshimaPaws.map((paw) => paw.id),
    ),
    cityExam(
      PAW_OKAYAMA_EXAM,
      okayamaPaws.map((paw) => paw.id),
    ),
    ...allPawStageExams.map(stageExam),
  ].map((exam) => [exam.id, exam]),
)

/**
 * Tes lompat satu Paw dari lembar unit (Keputusan bagian 1, Lompat unit): soal dengar dengan bantuan dan soal baca
 * tanpa bantuan, hanya dari langkah Paw itu sendiri.
 */
export function pawSkipExam(pawId: string): ExamContent | null {
  const pool = pools.get(pawId)
  if (!pool) return null
  return {
    id: `${pawId}:lompat`,
    passScore: PASS,
    questions: onceEach([...pool.listen.slice(0, 6), ...pool.read.slice(0, 6).map(bare)]),
  }
}

export const loadExam = (id: string): Promise<ExamContent | null> =>
  pawExams[id] ? Promise.resolve(pawExams[id]) : contentService.getExam(id)

/** Soal tulis (ketik terjemahan) satu Paw beserta penilainya, untuk fase Tulis ujian tahap dan kota. */
interface WriteEntry {
  id: string
  paw: number
  ask: string
  context?: string
  model?: string
  check: (value: string) => boolean
}

const local = (text: { id: string; en: string }) => text[localeService.locale]
const pawNumber = (id: string) => Number(id.replace('paw-', ''))
const notReview = <T extends { key: string }>(step: T) => step.key !== 'review'

/** Contoh perkenalan diri: namanya milik pengguna, jadi ditulis sebagai tempat kosong. */
const INTRO_MODEL = 'わたしは〇〇です'

const writes = new Map<string, WriteEntry[]>([
  [
    paw01.id,
    paw01.steps.filter(notReview).flatMap((step) =>
      step.exercises
        .filter((exercise): exercise is Write => exercise.kind === 'write')
        .map((exercise) => ({
          id: `${paw01.id}:${exercise.key}`,
          paw: 1,
          ask: local(exercise.prompt),
          context: exercise.npc && pawLine(exercise.npc),
          // Contoh jawaban sama dengan yang ditunjukkan pelajaran Paw 1; perkenalan diri memakai tempat nama.
          model: pawCorrection(exercise, '')?.jp ?? INTRO_MODEL,
          check: (value: string) => gradePawWrite(exercise, value).status === 'correct',
        })),
    ),
  ],
  [
    paw02.id,
    paw02.steps.filter(notReview).flatMap((step) =>
      step.exercises
        .filter((exercise): exercise is Paw02Write => exercise.kind === 'write')
        .map((exercise) => ({
          id: `${paw02.id}:${exercise.key}`,
          paw: 2,
          ask: local(exercise.prompt),
          context: exercise.context?.jp,
          model: paw02Example(exercise),
          check: (value: string) => gradePaw02Write(exercise, value) === 'correct',
        })),
    ),
  ],
  ...pawCourse.map((paw): [string, WriteEntry[]] => [
    paw.id,
    paw.steps.filter(notReview).flatMap((step) =>
      step.exercises
        .filter((exercise): exercise is CoursePawWrite => exercise.kind === 'write')
        .map((exercise) => ({
          id: `${paw.id}:${exercise.key}`,
          paw: pawNumber(paw.id),
          ask: local(exercise.prompt),
          context: exercise.context?.jp,
          model: exercise.example,
          check: (value: string) => gradeCoursePawWrite(exercise, value) === 'correct',
        })),
    ),
  ]),
])

const writeById = new Map<string, WriteEntry>(
  [...writes.values()].flat().map((entry) => [entry.id, entry]),
)

/** Penilai soal ketik L07 yang berasal dari tes tiket kota berbasis Paw. */
export function gradePawTicketWrite(question: TypeQuestion, value: string) {
  const entry = writeById.get(question.id)
  return { correct: entry ? entry.check(value) : false }
}

/** Jumlah soal tes tiket kota berbasis Paw (Fukuoka -> Hiroshima, Hiroshima -> Okayama): 20 soal tanpa bantuan. */
const PAW_TICKET_PLAN = { listen: 6, read: 6, fill: 5, write: 3 } as const

/**
 * Soal tes tiket kota dari kurikulum Paw kota sebelumnya (tanpa bank unit lama): 20 soal tanpa bantuan yang tersebar
 * ke seluruh Paw kota itu, berisi dengar kalimat utuh, baca kalimat utuh, isian pola Paw, dan ketik kalimat Jepang.
 */
export function pawTicketQuestions(
  fromCityId: string,
  random: () => number = Math.random,
): Question[] | null {
  const paws =
    fromCityId === 'fukuoka' ? fukuokaPaws : fromCityId === 'hiroshima' ? hiroshimaPaws : null
  if (!paws) return null
  const pawIds = paws.map((paw) => paw.id)
  const own = pawIds.map((id) => pools.get(id)).filter((pool) => pool !== undefined)
  const said = new Set<string>()
  const pickUnique = (lists: Question[][], count: number) => {
    const queues = lists.map((list) => [...list].sort(() => random() - 0.5))
    const order = queues.map((_, index) => index).sort(() => random() - 0.5)
    const out: Question[] = []
    while (out.length < count && queues.some((queue) => queue.length)) {
      for (const index of order) {
        const queue = queues[index]!
        while (queue.length && out.length < count) {
          const next = queue.shift()!
          const key = sentenceOf(next)
          if (said.has(key)) continue
          said.add(key)
          out.push(next)
          break
        }
      }
    }
    return out
  }

  // Soal dengar kalimat tunggal di tes tiket menanggalkan `audioParts` supaya tombol putarnya tetap wajib tampil
  // meski autoplay dimatikan (ChoiceExercise menyembunyikan tombol audio per baris pada soal bare / NO_AID).
  const listen = pickUnique(
    own.map((pool) => onceEach(sentencesOf(pool, 'L02'))),
    PAW_TICKET_PLAN.listen,
  ).map((question) =>
    question.type === 'L02' ? { ...bare(question), audioParts: undefined } : bare(question),
  )
  const read = pickUnique(
    own.map((pool) => sentencesOf(pool, 'L03')),
    PAW_TICKET_PLAN.read,
  ).map((question) => bare(question))
  const fill = spread(
    own.map((pool) => pool.fill.filter((question) => question.type === 'L09')),
    PAW_TICKET_PLAN.fill,
    random,
  ).map((question) => bare(question))
  const typed = spread(
    pawIds.map((id) => writes.get(id) ?? []),
    PAW_TICKET_PLAN.write,
    random,
  ).map((entry): Question => ({
    id: entry.id,
    type: 'L07',
    items: [],
    instruction: entry.ask,
    prompt: { id: entry.ask },
    speakerLine: entry.context,
    accept: entry.model ? [entry.model] : [],
    bare: true,
  }))

  return [...listen, ...read, ...fill, ...typed]
}

const writeQuestion = (entry: WriteEntry): ExamQuestion => ({
  id: entry.id,
  kind: 'ketik',
  text: entry.context ?? '',
  ask: entry.ask,
  check: entry.check,
  model: entry.model,
  choices: [],
  answer: -1,
  paws: [entry.paw],
  source: {
    id: entry.id,
    type: 'L07',
    items: [],
    instruction: entry.ask,
    prompt: { id: entry.ask },
    accept: [],
  },
})

/** Jumlah soal per fase (Rancangan Ujian bagian 7) dan waktunya: sekitar satu menit per soal pilih, dua per soal ketik. */
export const PHASES = {
  stage: { dengar: 4, baca: 5, tulis: 3, minutes: { dengar: 4, baca: 5, tulis: 6 } },
  city: { dengar: 8, baca: 9, tulis: 7, minutes: { dengar: 8, baca: 9, tulis: 14 } },
} as const

/** Pengacak tetap dari benih: percobaan yang sama mendapat soal yang sama, percobaan berikutnya set lain. */
const seeded = seededRandom

/** Bergiliran antar-Paw (urutan Paw diacak) sampai `count`, supaya soal tersebar ke semua Paw. */
function spread<T>(lists: T[][], count: number, random: () => number): T[] {
  const queues = lists.map((list) => [...list].sort(() => random() - 0.5))
  const order = queues.map((_, index) => index).sort(() => random() - 0.5)
  const out: T[] = []
  while (out.length < count && queues.some((queue) => queue.length)) {
    for (const index of order) {
      const next = queues[index]!.shift()
      if (next !== undefined && out.length < count) out.push(next)
    }
  }
  return out
}

const SENTENCE_END =
  /(?:[。？?！!]|です|ます|ません|でした|ました|ませんでした|か|ください|ましょう)$/u
/** Kalimat utuh: berakhir tanda titik atau tanya, atau berakhir predikat sopan (です, ます, か). */
/** Satu kalimat utuh: berakhir dengan predikat atau tanda akhir, tanpa kalimat kedua (percakapan dua baris terlalu
 * panjang untuk satu layar ujian di 360 x 640). */
export const isExamSentence = (jp: string) =>
  SENTENCE_END.test(jp.trim()) && !/[。？?！!]./u.test(jp.trim())
/** Catatan gloss di pilihan, misalnya "senggang (sebelum とき)", tidak boleh ada di soal ujian. */
export const hasGloss = (choices: readonly string[]) =>
  choices.some((choice) => /[()（）]|\s\/\s/.test(choice))

const textOf = (question: Question) =>
  question.type === 'L02' ? question.audioText : question.type === 'L03' ? question.prompt.jp : ''

/**
 * Soal kalimat fase Dengar dan Baca: kalimat Paw berpola dengan kata Paw itu sendiri (bank ujian kota) lebih dulu,
 * lalu soal Paw lain yang juga kalimat utuh. Kata lepas, nama tempat, kartu kanji, dan pilihan bergloss tidak dipakai.
 */
const spokenOf = (question: ChoiceQuestionL03) => question.prompt.audioText ?? question.prompt.jp

/** Kalimat Dengar: soal dengar Paw lebih dulu, lalu kalimat baca Paw yang punya rekaman, untuk Paw yang soal dengarnya sedikit. */
const listenOf = (pool: Pool): Question[] => [
  ...sentencesOf(pool, 'L02'),
  ...sentencesOf(pool, 'L03').filter(
    (question) => question.type === 'L03' && hasClip(spokenOf(question)),
  ),
]

function sentencesOf(pool: Pool, type: 'L02' | 'L03'): Question[] {
  const usable = (question: Question) =>
    question.type === type &&
    isExamSentence(textOf(question)) &&
    !hasGloss('choices' in question ? (question.choices as string[]) : []) &&
    !isKanjiCard(question)
  const first = pool.sentences.map((entry) => entry.question).filter(usable)
  const rest = onceEach(type === 'L02' ? pool.listen : pool.read).filter(
    (question) => usable(question) && !first.includes(question),
  )
  return onceEach([...first, ...rest])
}

function choiceOf(
  question: ChoiceQuestionL02 | ChoiceQuestionL03,
  kind: 'dengarArti' | 'bacaArti',
  random: () => number,
): ExamQuestion | null {
  const answer = question.choices.indexOf(question.answer)
  if (answer < 0) return null
  const paw = pawNumber(question.id.split(':')[0] ?? '')
  return shuffleIndexedChoices<ExamQuestion>(
    {
      id: question.id,
      kind,
      text: kind === 'bacaArti' && question.type === 'L03' ? question.prompt.jp : '',
      audio:
        kind === 'dengarArti'
          ? [
              {
                who: 'guide',
                jp: question.type === 'L02' ? question.audioText : spokenOf(question),
              },
            ]
          : undefined,
      choices: question.choices,
      answer,
      native: true,
      paws: paw ? [paw] : [],
      items: question.items,
      // Kalimat baca yang dipakai di Dengar dicatat sebagai soal dengar, supaya rincian kemampuan menghitungnya di Menyimak.
      source:
        kind === 'dengarArti' && question.type === 'L03'
          ? {
              id: question.id,
              type: 'L02',
              items: question.items,
              audioText: spokenOf(question),
              choices: question.choices,
              answer: question.answer,
            }
          : question,
    },
    random,
  )
}

/**
 * Ujian tahap atau kota dalam mode ujian: fase Dengar (kalimat Paw diputar sekali, pilih artinya), Baca (kalimat Paw
 * tanpa furigana, pilih artinya), dan Tulis (ketik kalimat Jepang), dari Paw yang diuji saja. Kalimat yang sudah
 * dipakai di satu fase tidak muncul lagi di fase lain. `attempt` memilih set soal per percobaan.
 */
export function phaseExam(
  pawIds: readonly string[],
  kind: 'stage' | 'city',
  attempt: number,
): ExamSection[] {
  const plan = PHASES[kind]
  const random = seeded(`${pawIds.join(',')}:${attempt}`)
  const said = new Set<string>()
  const fresh = (question: Question) => !said.has(sentenceOf(question))
  const take = (question: Question) => {
    said.add(sentenceOf(question))
    return question
  }
  const own = pawIds.map((id) => pools.get(id)).filter((pool) => pool !== undefined)
  const listen = spread(
    own.map((pool) => onceEach(listenOf(pool))),
    plan.dengar,
    random,
  ).map(take)
  const read = spread(
    own.map((pool) => sentencesOf(pool, 'L03').filter(fresh)),
    plan.baca,
    random,
  ).map(take)
  const write = spread(
    pawIds.map((id) => writes.get(id) ?? []),
    plan.tulis,
    random,
  )
  const sections: ExamSection[] = [
    {
      id: 'dengar',
      minutes: plan.minutes.dengar,
      questions: listen.flatMap((question) =>
        question.type === 'L02' || question.type === 'L03'
          ? (choiceOf(question, 'dengarArti', random) ?? [])
          : [],
      ),
    },
    {
      id: 'baca',
      minutes: plan.minutes.baca,
      questions: read.flatMap((question) =>
        question.type === 'L03' ? (choiceOf(question, 'bacaArti', random) ?? []) : [],
      ),
    },
    {
      id: 'tulis',
      minutes: plan.minutes.tulis,
      questions: write.map(writeQuestion),
    },
  ]
  return sections.filter((section) => section.questions.length > 0)
}

/** Soal per Paw di tes Belajar di rumah: satu dengar, dua baca, satu tulis (kalau Paw itu punya soal tulis). */
const HOME_PER_PAW = { dengar: 1, baca: 2, tulis: 1 } as const

/**
 * Tes Belajar di rumah (docs/Rancangan_Belajar_di_Rumah_atum.md): 3 sampai 4 soal per Paw yang dicentang, dalam
 * mode ujian tiga fase. Paw tanpa soal tulis mendapat satu soal baca lagi. `attempt` memilih set soal.
 */
export function homeCheckExam(pawIds: readonly string[], attempt: number): ExamSection[] {
  const random = seeded(`rumah:${pawIds.join(',')}:${attempt}`)
  const pick = <T>(list: readonly T[], count: number) =>
    [...list].sort(() => random() - 0.5).slice(0, count)
  const listen: Question[] = []
  const read: Question[] = []
  const write: WriteEntry[] = []
  for (const id of pawIds) {
    const pool = pools.get(id)
    if (!pool) continue
    const said = new Set<string>()
    const heard = pick(onceEach(listenOf(pool)), HOME_PER_PAW.dengar)
    heard.forEach((question) => said.add(sentenceOf(question)))
    const written = pick(writes.get(id) ?? [], HOME_PER_PAW.tulis)
    const reads = pick(
      sentencesOf(pool, 'L03').filter((question) => !said.has(sentenceOf(question))),
      HOME_PER_PAW.baca + HOME_PER_PAW.tulis - written.length,
    )
    listen.push(...heard)
    read.push(...reads)
    write.push(...written)
  }
  const sections: ExamSection[] = [
    {
      id: 'dengar',
      minutes: Math.max(2, listen.length),
      questions: listen.flatMap((question) =>
        question.type === 'L02' || question.type === 'L03'
          ? (choiceOf(question, 'dengarArti', random) ?? [])
          : [],
      ),
    },
    {
      id: 'baca',
      minutes: Math.max(2, read.length),
      questions: read.flatMap((question) =>
        question.type === 'L03' ? (choiceOf(question, 'bacaArti', random) ?? []) : [],
      ),
    },
    {
      id: 'tulis',
      minutes: Math.max(2, write.length * 2),
      questions: write.map(writeQuestion),
    },
  ]
  return sections.filter((section) => section.questions.length > 0)
}
