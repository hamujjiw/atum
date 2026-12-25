import type {
  ChoiceQuestionL02,
  ChoiceQuestionL03,
  ExamContent,
  Question,
  TypeQuestion,
} from '@/domain/content'
import type { ExamQuestion, ExamSection } from '@/domain/examMode'
import { isJapaneseChoice } from '@/domain/exerciseAudio'
import { gradePawWrite, paw01, pawCorrection, pawLine, type Write } from '@/domain/paw01'
import { gradePaw02Write, paw02, paw02Example, type Paw02Write } from '@/domain/paw02'
import {
  coursePawWordId,
  coursePawWords,
  gradeCoursePawWrite,
  particleSlip,
  type CoursePaw,
  type CoursePawWrite,
} from '@/domain/pawCourse'
import { pawCourseFull as pawCourse } from '@/domain/pawCourseFull'
import { seededRandom, shuffleIndexedChoices } from '@/domain/shuffle'
import { localeService } from '@/services/local/localeService'
import {
  allPawStageExams,
  fukuokaPaws,
  hiroshimaPaws,
  kobePaws,
  kyotoPaws,
  nagoyaPaws,
  okayamaPaws,
  osakaPaws,
  PAW_CITY_EXAM,
  PAW_HIROSHIMA_EXAM,
  PAW_KOBE_EXAM,
  PAW_KYOTO_EXAM,
  PAW_NAGOYA_EXAM,
  PAW_OKAYAMA_EXAM,
  PAW_OSAKA_EXAM,
  PAWS_PER_STAGE,
  PAW_SHIZUOKA_EXAM,
  shizuokaPaws,
  PAW_YOKOHAMA_EXAM,
  yokohamaPaws,
  PAW_TOKYO_EXAM,
  tokyoPaws,
  PAW_SENDAI_EXAM,
  sendaiPaws,
} from '@/domain/pawMap'
import { contentService } from '@/services'
import { voiceSource } from '@/services/local/audioService'
import { t } from '@/strings'
import { coursePawQuestions, paw01Questions, paw02Questions } from './pawQuestions'
import { ticketWriteDetail } from './pawWriteFeedback'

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
  // Langkah utama dulu, lalu review, lalu fallback kartu/drill sebagai cadangan terakhir.
  const ordered = [
    ...steps.filter((step) => step.key !== 'review' && step.key !== 'fallback'),
    ...steps.filter((step) => step.key === 'review'),
    ...steps.filter((step) => step.key === 'fallback'),
  ]
  const tagged = ordered.flatMap((step) =>
    step.questions.map((question, index) => ({
      question: { ...question, id: `${id}:${question.id}` },
      patterns: patternsOf(step.exercises[index]),
    })),
  )
  for (const entry of tagged) sentencePatterns.set(entry.question.id, entry.patterns)
  const listen = onceEach(
    tagged.map((entry) => entry.question).filter((question) => question.type === 'L02'),
  )
  const read = onceEach(
    tagged.map((entry) => entry.question).filter((question) => question.type === 'L03'),
  )
  const fill = onceEach(
    tagged.map((entry) => entry.question).filter((question) => question.type === 'L09'),
  )
  const keptSet = new Set<Question>([...listen, ...read, ...fill])
  return {
    listen,
    read,
    fill,
    kanji: onceEach(
      tagged
        .map((entry) => entry.question)
        .filter((question) => question.type === 'L03' && isKanjiCard(question)),
    ),
    sentences: tagged.filter(
      ({ question, patterns }) =>
        keptSet.has(question) &&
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

const local = (text: { id: string; en: string }) => text[localeService.locale]

const SENTENCE_END =
  /(?:[。？?！!]|です|ます|ません|でした|ました|ませんでした|ですか|ますか|のか|んか|ものか|ないか|だろうか|でしょうか|ください|ましょう|でしょう|だっけ)$/u
/** Satu kalimat utuh: berakhir dengan predikat atau tanda akhir, tanpa kalimat kedua (percakapan dua baris terlalu
 * panjang untuk satu layar ujian di 360 x 640). */
export const isExamSentence = (jp: string) =>
  SENTENCE_END.test(jp.trim()) && !/[。？?！!]./u.test(jp.trim())
/** Catatan gloss di pilihan, misalnya "senggang (sebelum とき)", tidak boleh ada di soal ujian. */
export const hasGloss = (choices: readonly string[]) =>
  choices.some((choice) => /[()（）]|\s\/\s/.test(choice))
const textOf = (question: Question) =>
  question.type === 'L02' ? question.audioText : question.type === 'L03' ? question.prompt.jp : ''

type RawSentence = {
  jp: string
  meaning: { id: string; en: string }
  pattern: string | null
  words: string[]
}

function collectPawSentences(paw: CoursePaw): RawSentence[] {
  const byJp = new Map<string, RawSentence>()
  const add = (
    jp: string | undefined,
    meaning: { id: string; en: string } | undefined,
    pattern: string | null | undefined,
    words: readonly string[] | undefined,
    curated = false,
  ) => {
    const clean = jp?.trim() ?? ''
    if (!clean || !meaning?.id || !meaning.en) return
    const valid = curated || (SENTENCE_END.test(clean) && (words?.length ?? 0) >= 2)
    if (!valid || hasGloss([meaning.id, meaning.en])) return
    const prev = byJp.get(clean)
    if (!prev || (!prev.pattern && pattern)) {
      byJp.set(clean, {
        jp: clean,
        meaning,
        pattern: pattern ?? prev?.pattern ?? null,
        words: [...new Set([...(prev?.words ?? []), ...(words ?? [])])],
      })
    }
  }
  for (const step of paw.steps) {
    for (const card of step.cards) {
      if ('examples' in card) {
        for (const example of card.examples)
          add(example.jp, example.meaning, example.pattern ?? card.pattern, example.words, true)
      }
    }
    for (const exercise of step.exercises) {
      if ((exercise.kind === 'listen' || exercise.kind === 'read') && exercise.lines.length === 1) {
        const line = exercise.lines[0]!
        add(line.jp, line.meaning, line.pattern, line.words, true)
      } else if (exercise.kind === 'drill' && exercise.type === 'L06' && exercise.tokens?.length) {
        add(exercise.tokens.join(''), exercise.meaning, exercise.trains, exercise.words)
      } else if (
        exercise.kind === 'drill' &&
        exercise.type === 'L04' &&
        typeof exercise.choices?.[0] === 'string'
      ) {
        add(exercise.choices[0], exercise.meaning, exercise.trains, exercise.words)
      }
    }
  }
  return [...byJp.values()]
}

const rawSentencesByPaw = pawCourse.map(collectPawSentences)

/**
 * Cadangan soal kalimat utuh dari contoh kartu pola dan drill L06/L04 Paw itu sendiri, dipakai sesudah soal
 * listen/read utama habis (terutama untuk Paw N4–N2 yang tidak lagi memakai dialog 2 pembicara buatan dan tahap
 * 2 Paw yang bank kalimat utamanya terbatas).
 */
function fallbackStepOf(pawIndex: number): PoolStep {
  const paw = pawCourse[pawIndex]!
  const own = rawSentencesByPaw[pawIndex]!
  const neighbors: RawSentence[] = []
  for (let delta = 1; delta <= 6; delta += 1) {
    if (pawIndex - delta >= 0) neighbors.push(...rawSentencesByPaw[pawIndex - delta]!)
    if (pawIndex + delta < pawCourse.length) neighbors.push(...rawSentencesByPaw[pawIndex + delta]!)
  }
  const random = seededRandom(`exam-fb:${paw.id}`)
  // Pengecoh harus mirip jawaban (G44): sepola atau berbagi kata dengan kalimat target, sejenis (tanya atau
  // bukan), dan panjang artinya seimbang. Kalimat tanpa pengecoh semacam itu tidak dijadikan soal.
  const isAsk = (item: RawSentence) => /[?？]$/.test(item.meaning.id)
  const similarity = (target: RawSentence, cand: RawSentence) => {
    const shared = cand.words.filter((word) => target.words.includes(word)).length
    return (target.pattern && cand.pattern === target.pattern ? 2 : 0) + shared
  }
  const sharedKanji = (target: RawSentence, cand: RawSentence) =>
    [...new Set(target.jp.match(/\p{Script=Han}/gu))].filter((char) => cand.jp.includes(char))
      .length
  const pickDistractors = (
    target: RawSentence,
    nearby: RawSentence[],
    draw: () => number,
    likeness = similarity,
  ): RawSentence[] => {
    const picked: RawSentence[] = []
    const seenId = new Set([target.meaning.id])
    const seenEn = new Set([target.meaning.en])
    const targetLen = Math.max(1, target.meaning.id.length)
    const ranked = [...own, ...nearby]
      .filter((cand) => cand.jp !== target.jp && isAsk(cand) === isAsk(target))
      .filter((cand) => {
        const ratio =
          Math.max(cand.meaning.id.length, targetLen) / Math.min(cand.meaning.id.length, targetLen)
        return ratio <= 1.5
      })
      .map((cand) => ({ cand, score: likeness(target, cand), tie: draw() }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score || a.tie - b.tie)
    for (const { cand } of ranked) {
      if (picked.length >= 2) break
      if (seenId.has(cand.meaning.id) || seenEn.has(cand.meaning.en)) continue
      seenId.add(cand.meaning.id)
      seenEn.add(cand.meaning.en)
      picked.push(cand)
    }
    return picked
  }
  const questions: Question[] = []
  const exercises: object[] = []
  const picks = own.map((entry) => pickDistractors(entry, neighbors, random))
  // Pola (dan kata baru Paw) yang semua kalimatnya kekurangan pengecoh di Paw sekitar mencari ke Paw lain di kursus,
  // supaya ujian kota tidak pernah melewatkan satu pola Paw. Pengecohnya hanya arti, jadi tidak membocorkan materi
  // yang belum dipelajari.
  const newWords = new Set(paw.words.map(({ key }) => key))
  const teaches = (entry: { words: readonly string[] }) =>
    entry.words.some((word) => newWords.has(word))
  const ready = [
    ...own.filter((_, index) => picks[index]!.length >= 2),
    ...paw.steps.flatMap((step) =>
      step.exercises.flatMap((exercise) =>
        (exercise.kind === 'listen' || exercise.kind === 'read') &&
        exercise.lines.every(({ pattern }) => pattern && pattern in paw.patterns)
          ? exercise.lines
          : [],
      ),
    ),
  ]
  const covered = new Set(ready.map(({ pattern }) => pattern))
  const taught = ready.some(teaches)
  own.forEach((entry, index) => {
    if (!entry.pattern || !(entry.pattern in paw.patterns) || picks[index]!.length >= 2) return
    if (covered.has(entry.pattern) && (taught || !teaches(entry))) return
    const wider = [...rawSentencesByPaw.keys()]
      .filter((other) => other !== pawIndex)
      .sort((a, b) => Math.abs(a - pawIndex) - Math.abs(b - pawIndex))
      .flatMap((other) => rawSentencesByPaw[other]!)
    const draw = seededRandom(`exam-wide:${paw.id}:${index}`)
    picks[index] = pickDistractors(entry, wider, draw)
    if (picks[index].length < 2)
      picks[index] = pickDistractors(
        entry,
        wider,
        draw,
        (target, cand) => similarity(target, cand) + sharedKanji(target, cand),
      )
  })
  own.forEach((entry, index) => {
    const distractors = picks[index]!
    if (distractors.length < 2) return
    const choices = [entry, ...distractors].map((item) => local(item.meaning))
    questions.push({
      id: `fb-${index}`,
      type: 'L03',
      items: entry.words.filter((key) => coursePawWords[key]).map(coursePawWordId),
      prompt: { jp: /[。？！?!]$/u.test(entry.jp) ? entry.jp : `${entry.jp}。` },
      choices,
      answer: choices[0]!,
    })
    exercises.push(entry.pattern ? { lines: [{ pattern: entry.pattern }] } : {})
  })
  return { key: 'fallback', questions, exercises }
}

const ownPatternsByPaw = new Map<string, readonly string[]>(
  pawCourse.map((paw) => [paw.id, Object.keys(paw.patterns)]),
)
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
  ...pawCourse.map((paw, pawIndex): [string, Pool] => [
    paw.id,
    poolOf(
      paw.id,
      [
        ...paw.steps.map((step) => ({
          key: step.key,
          questions: coursePawQuestions(paw, step),
          exercises: step.exercises,
        })),
        fallbackStepOf(pawIndex),
      ],
      Object.keys(paw.patterns),
    ),
  ]),
])

const asRead = (question: ChoiceQuestionL02 | ChoiceQuestionL03): ChoiceQuestionL03 =>
  question.type === 'L03'
    ? question
    : {
        id: question.id,
        type: 'L03',
        items: question.items,
        prompt: { jp: question.audioText },
        choices: question.choices,
        answer: question.answer,
      }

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
        const pool = pools.get(pawId)!
        const strict = pool.sentences.filter(({ question }) => fresh(question))
        const ownPatterns = ownPatternsByPaw.get(pawId) ?? null
        const fallbackRank = (entry: Sentence) => {
          const ownPat =
            entry.patterns.length > 0 &&
            entry.patterns.every((p) => p !== null && (!ownPatterns || ownPatterns.includes(p)))
          const ownWord = entry.question.items.some((item) => item.startsWith(`vocab:${pawId}:`))
          if (ownPat && ownWord) return 0
          if (ownPat) return 1
          if (entry.patterns.length > 0) return 2
          return 3
        }
        const fallback = onceEach([...pool.read, ...pool.listen])
          .map((question) => ({ question, patterns: sentencePatterns.get(question.id) ?? [] }))
          .filter(
            ({ question, patterns }) =>
              !isKanjiCard(question) &&
              fresh(question) &&
              (patterns.length > 0 ||
                (question.items.length > 1 && isExamSentence(textOf(question)))),
          )
          .sort((a, b) => fallbackRank(a) - fallbackRank(b))
        const sentences = strict.length > 0 ? strict : fallback
        const type = turn++ % 2 ? 'L03' : 'L02'
        const first = sentences.find(({ question }) => question.type === type) ?? sentences.at(0)
        if (!first) continue
        aided.push(take(first.question))
        const pickSecond = (list: Sentence[], distinctOnly = false) => {
          const isOther = ({ patterns }: Sentence) =>
            !patterns.some((pattern) => first.patterns.includes(pattern))
          const reads = list.filter(({ question }) => question.type === 'L03' && fresh(question))
          const otherReads = reads.find(isOther)
          if (otherReads) return otherReads.question
          if (!distinctOnly && reads.length > 0) return reads.at(-1)!.question
          const listens = list.filter(({ question }) => question.type === 'L02' && fresh(question))
          const otherListen = listens.find(isOther)
          if (otherListen) return otherListen.question
          return distinctOnly ? undefined : listens.at(-1)?.question
        }
        // Dahulukan pola kedua yang berbeda (berkosakata baru dulu, lalu kalimat pola Paw sendiri),
        // supaya Paw 2-pola yang pola keduanya hanya memakai kosakata lama tetap menguji kedua polanya.
        const ownPatFallback = fallback.filter((entry) => fallbackRank(entry) <= 1)
        const second =
          pickSecond(strict, true) ??
          pickSecond(ownPatFallback, true) ??
          pickSecond(strict) ??
          pickSecond(fallback)
        if (second && (second.type === 'L02' || second.type === 'L03')) {
          unaided.push(bare(asRead(take(second) as ChoiceQuestionL02 | ChoiceQuestionL03)))
        }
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
  const listen = own.flatMap((pool) => pool.listen)
  const read = own.flatMap((pool) => pool.read.map(bare))
  // Diselingi supaya bank tahap selalu punya soal dengan dan tanpa bantuan meski teks dengar dan baca beririsan.
  const mixed: Question[] = []
  for (let i = 0; i < Math.max(listen.length, read.length); i += 1) {
    if (listen[i]) mixed.push(listen[i]!)
    if (read[i]) mixed.push(read[i]!)
  }
  return {
    id,
    passScore: PASS,
    questions: onceEach(mixed),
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
    cityExam(
      PAW_KOBE_EXAM,
      kobePaws.map((paw) => paw.id),
    ),
    cityExam(
      PAW_OSAKA_EXAM,
      osakaPaws.map((paw) => paw.id),
    ),
    cityExam(
      PAW_KYOTO_EXAM,
      kyotoPaws.map((paw) => paw.id),
    ),
    cityExam(
      PAW_NAGOYA_EXAM,
      nagoyaPaws.map((paw) => paw.id),
    ),
    cityExam(
      PAW_SHIZUOKA_EXAM,
      shizuokaPaws.map((paw) => paw.id),
    ),
    cityExam(
      PAW_YOKOHAMA_EXAM,
      yokohamaPaws.map((paw) => paw.id),
    ),
    cityExam(
      PAW_TOKYO_EXAM,
      tokyoPaws.map((paw) => paw.id),
    ),
    cityExam(
      PAW_SENDAI_EXAM,
      sendaiPaws.map((paw) => paw.id),
    ),
    ...allPawStageExams.map(stageExam),
  ].map((exam) => [exam.id, exam]),
)

/**
 * Tes lompat satu Paw dari lembar unit (Keputusan bagian 1, Lompat unit): soal dengar dengan bantuan dan soal baca
 * tanpa bantuan, hanya dari langkah Paw itu sendiri.
 */
function pickRandom<T>(list: readonly T[], count: number, random: () => number): T[] {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy.slice(0, count)
}

export function pawSkipExam(pawId: string, random: () => number = Math.random): ExamContent | null {
  const pool = pools.get(pawId)
  if (!pool) return null
  const listen = pickRandom(pool.listen, 6, random)
  const seen = new Set(listen.map(sentenceOf))
  const uniqueRead = pool.read.filter((question) => !seen.has(sentenceOf(question)))
  const read = pickRandom(uniqueRead, 6, random).map(bare)
  return {
    id: `${pawId}:lompat`,
    passScore: PASS,
    questions: onceEach([...listen, ...read]),
  }
}

export const loadExam = (id: string): Promise<ExamContent | null> =>
  pawExams[id] ? Promise.resolve(pawExams[id]) : contentService.getExam(id)

interface WriteGrade {
  correct: boolean
  fragment?: string
  reason?: string
  model?: string
}

/** Soal tulis (ketik terjemahan) satu Paw beserta penilainya, untuk fase Tulis ujian tahap dan kota. */
interface WriteEntry {
  id: string
  paw: number
  prompt: { id: string; en: string }
  cue?: { id: string; en: string }
  context?: string
  model?: string
  check: (value: string) => boolean
  grade: (value: string) => WriteGrade
}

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
        .map((exercise) => {
          // Contoh jawaban sama dengan yang ditunjukkan pelajaran Paw 1; perkenalan diri memakai tempat nama.
          const model = pawCorrection(exercise, '')?.jp ?? INTRO_MODEL
          return {
            id: `${paw01.id}:${exercise.key}`,
            paw: 1,
            prompt: exercise.prompt,
            context: exercise.npc && pawLine(exercise.npc),
            model,
            check: (value: string) => gradePawWrite(exercise, value).status === 'correct',
            grade: (value: string): WriteGrade => {
              const result = gradePawWrite(exercise, value)
              if (result.status === 'correct') return { correct: true }
              const fragment =
                'fragment' in result && /^(?:role|wrongTopic)$/.test(result.reason)
                  ? result.fragment
                  : undefined
              const reason =
                !fragment && result.reason !== 'wrongTopic'
                  ? t.paw01.reasons[result.reason]
                  : undefined
              const corrected =
                result.status === 'retry' ? pawCorrection(exercise, value)?.jp : undefined
              return { correct: false, fragment, reason, model: corrected ?? model }
            },
          }
        }),
    ),
  ],
  [
    paw02.id,
    paw02.steps.filter(notReview).flatMap((step) =>
      step.exercises
        .filter((exercise): exercise is Paw02Write => exercise.kind === 'write')
        .map((exercise) => {
          const model = paw02Example(exercise)
          return {
            id: `${paw02.id}:${exercise.key}`,
            paw: 2,
            prompt: exercise.prompt,
            cue: exercise.cue,
            context: exercise.context?.jp,
            model,
            check: (value: string) => gradePaw02Write(exercise, value) === 'correct',
            grade: (value: string): WriteGrade => {
              const result = gradePaw02Write(exercise, value)
              if (result === 'correct') return { correct: true }
              return { correct: false, reason: t.paw02.reasons[result], model }
            },
          }
        }),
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
          prompt: exercise.prompt,
          cue: exercise.cue,
          context: exercise.context?.jp,
          model: exercise.example,
          check: (value: string) => gradeCoursePawWrite(exercise, value) === 'correct',
          grade: (value: string): WriteGrade => {
            const result = gradeCoursePawWrite(exercise, value)
            if (result === 'correct') return { correct: true }
            const slip = result === 'particle' ? particleSlip(exercise, value) : undefined
            const patternReason = paw.patterns[exercise.target]?.reason
            const reason =
              result === 'clarify'
                ? t.pawCourse.clarify
                : slip
                  ? t.pawCourse.particle(slip)
                  : patternReason && local(patternReason)
            return { correct: false, reason, model: exercise.example }
          },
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
  if (entry) {
    const result = entry.grade(value)
    if (result.correct) return { correct: true }
    const detail = ticketWriteDetail(
      result.reason,
      result.model ?? entry.model ?? question.accept[0],
    )
    return {
      correct: false,
      ...(result.fragment ? { fragment: result.fragment } : {}),
      ...(detail ? { detail } : {}),
    }
  }
  const detail = ticketWriteDetail(undefined, question.accept[0])
  return { correct: false, ...(detail ? { detail } : {}) }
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
  ).map((entry): Question => {
    const ask = local(entry.prompt)
    return {
      id: entry.id,
      type: 'L07',
      items: [],
      instruction: ask,
      prompt: { id: ask, ...(entry.cue ? { hint: local(entry.cue) } : {}) },
      speakerLine: entry.context,
      accept: entry.model ? [entry.model] : [],
      bare: true,
    }
  })

  return [...listen, ...read, ...fill, ...typed]
}

const writeQuestion = (entry: WriteEntry): ExamQuestion => {
  const ask = local(entry.prompt)
  return {
    id: entry.id,
    kind: 'ketik',
    text: entry.context ?? '',
    ask,
    check: entry.check,
    model: entry.model,
    choices: [],
    answer: -1,
    paws: [entry.paw],
    source: {
      id: entry.id,
      type: 'L07',
      items: [],
      instruction: ask,
      prompt: { id: ask, ...(entry.cue ? { hint: local(entry.cue) } : {}) },
      speakerLine: entry.context,
      accept: entry.model ? [entry.model] : [],
    },
  }
}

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

/**
 * Soal kalimat fase Dengar dan Baca: kalimat Paw berpola dengan kata Paw itu sendiri (bank ujian kota) lebih dulu,
 * lalu soal Paw lain yang juga kalimat utuh. Kata lepas, nama tempat, kartu kanji, dan pilihan bergloss tidak dipakai.
 */
const spokenOf = (question: ChoiceQuestionL03) => question.prompt.audioText ?? question.prompt.jp

/**
 * Bank tes penempatan setelah ember suara siap: bila kota (mis. Kyoto/Nagoya) belum punya soal dengar
 * (`L02`) bawaan yang cukup, konversi soal baca berbantuan yang punya rekaman asli menjadi `L02` tanpa
 * mengubah urutan soal atau jawaban.
 */
export function placementExam(id: string): ExamContent {
  const base = pawExams[id]!
  const aidedIndices = base.questions
    .map((question, index) => ({ question, index }))
    .filter(({ question }) => !question.bare && !isKanjiCard(question))
  const target = Math.ceil(aidedIndices.length / 2)
  let listens = aidedIndices.filter(({ question }) => question.type === 'L02').length
  if (listens >= target) return base
  const convert = new Set<number>()
  for (const pass of [0, 1] as const) {
    for (let slot = 0; slot < aidedIndices.length && listens < target; slot += 1) {
      if (pass === 0 && slot % 2 !== 0) continue
      const { question, index } = aidedIndices[slot]!
      if (convert.has(index) || question.type !== 'L03') continue
      if (voiceSource(spokenOf(question)) !== 'clip') continue
      convert.add(index)
      listens += 1
    }
  }
  if (convert.size === 0) return base
  return {
    ...base,
    questions: base.questions.map((question, index) => {
      if (!convert.has(index) || question.type !== 'L03') return question
      return {
        id: question.id,
        type: 'L02',
        items: question.items,
        audioText: spokenOf(question),
        choices: question.choices,
        answer: question.answer,
      }
    }),
  }
}

/** Kalimat Dengar: soal dengar Paw lebih dulu, lalu kalimat baca Paw yang punya rekaman, untuk Paw yang soal dengarnya sedikit. */
const listenOf = (pool: Pool): Question[] => [
  ...sentencesOf(pool, 'L02'),
  ...sentencesOf(pool, 'L03').filter(
    (question) => question.type === 'L03' && voiceSource(spokenOf(question)) === 'clip',
  ),
]

/** Kalimat Baca: soal baca Paw lebih dulu, lalu kalimat dengar Paw sebagai cadangan agar kuota fase Baca terpenuhi. */
const readOf = (pool: Pool): Question[] => [
  ...sentencesOf(pool, 'L03'),
  ...sentencesOf(pool, 'L02'),
]

function sentencesOf(pool: Pool, type: 'L02' | 'L03'): Question[] {
  const usable = (question: Question) => {
    if (question.type !== type || !isExamSentence(textOf(question)) || isKanjiCard(question))
      return false
    const choices = 'choices' in question ? (question.choices as string[]) : []
    return !hasGloss(choices) && !choices.some(isJapaneseChoice)
  }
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
      text:
        kind === 'bacaArti'
          ? question.type === 'L03'
            ? question.prompt.jp
            : question.audioText
          : '',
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
      // Kalimat yang dikonversi antar-fase dicatat sesuai fase barunya supaya rincian kemampuan akurat.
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
          : kind === 'bacaArti' && question.type === 'L02'
            ? asRead(question)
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
    own.map((pool) => readOf(pool).filter(fresh)),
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
        question.type === 'L03' || question.type === 'L02'
          ? (choiceOf(question, 'bacaArti', random) ?? [])
          : [],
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
 * Tes Belajar di rumah (docs/arsip/Rancangan_Belajar_di_Rumah_atum.md): 3 sampai 4 soal per Paw yang dicentang, dalam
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
      readOf(pool).filter((question) => !said.has(sentenceOf(question))),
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
        question.type === 'L03' || question.type === 'L02'
          ? (choiceOf(question, 'bacaArti', random) ?? [])
          : [],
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
