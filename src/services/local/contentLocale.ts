import type {
  Card,
  CitySign,
  Course,
  ExamContent,
  Item,
  PlacementContent,
  Question,
  StageMeta,
  UnitContent,
  UnitMeta,
} from '@/domain/content'
import type { ChatScript } from '@/domain/chat'
import type { LetterScript } from '@/domain/letters'
import type { Story } from '@/domain/story'
import type { FocusMeta } from '@/domain/focus'
import type { LatsolContent, LatsolType } from '@/domain/latsol'

/** Kamus terjemahan isi pelajaran: teks bahasa Indonesia ke teks bahasa lain (content/i18n/*.json). */
export type Dictionary = Readonly<Record<string, string>>

const JAPANESE = /[぀-ヿ一-鿿]/

const words = (sentence: string) => sentence.split(/\s+/).filter(Boolean)
const sentences = (text: string) => text.split(' | ')

/**
 * Menerjemahkan isi pelajaran saat dimuat. Hanya bidang berbahasa Indonesia yang disentuh; teks Jepang,
 * id, dan romaji tetap. Teks yang belum ada di kamus dibiarkan dalam bahasa Indonesia. Bidang yang
 * diterjemahkan harus sama dengan yang dikumpulkan `scripts/i18n/strings.mjs`.
 */
export function contentTranslator(dictionary: Dictionary) {
  const tr = (text: string) => (Object.hasOwn(dictionary, text) ? (dictionary[text] ?? text) : text)
  /** Pilihan jawaban bisa berupa teks Jepang atau Indonesia; yang Jepang tidak diterjemahkan. */
  const choice = (text: string) => (JAPANESE.test(text) ? text : tr(text))

  function question(source: Question): Question {
    const q = {
      ...source,
      ...(source.instruction ? { instruction: tr(source.instruction) } : {}),
      ...(source.explanation ? { explanation: tr(source.explanation) } : {}),
      ...(source.context ? { context: tr(source.context) } : {}),
    }
    switch (q.type) {
      case 'L06': {
        if (!('jp' in q.prompt)) return { ...q, prompt: { id: tr(q.prompt.id) } }
        if (q.kana) return q
        // Bank kata terjemahan disusun ulang dari kalimat utuhnya, karena urutan kata tiap bahasa berbeda.
        // Terjemahan kalimat bank boleh memuat urutan lain yang juga benar, dipisah " | ".
        const [main = '', ...orders] = sentences(tr(q.tokens.join(' ')))
        const tokens = words(main)
        const used = new Set(tokens.map((word) => word.toLowerCase()))
        const distractors = [
          ...new Set((q.distractors ?? []).flatMap((word) => words(tr(word)))),
        ].filter((word) => !used.has(word.toLowerCase()))
        const alternatives = [
          ...(q.alternatives ?? []).flatMap((option) => sentences(tr(option.join(' ')))),
          ...orders,
        ].map(words)
        return { ...q, tokens, distractors, ...(alternatives.length ? { alternatives } : {}) }
      }
      case 'L05':
        return { ...q, pairs: q.pairs.map(([left, right]) => [choice(left), choice(right)]) }
      case 'L07':
        return {
          ...q,
          prompt: {
            ...q.prompt,
            id: tr(q.prompt.id),
            ...(q.prompt.hint ? { hint: tr(q.prompt.hint) } : {}),
          },
        }
      case 'L08':
        return q
      case 'L04':
        return {
          ...q,
          prompt: { ...q.prompt, id: tr(q.prompt.id) },
          choices: q.choices.map(choice),
          answer: choice(q.answer),
        }
      case 'L09':
        return {
          ...q,
          prompt: { ...q.prompt, ...(q.prompt.id ? { id: tr(q.prompt.id) } : {}) },
          choices: q.choices.map(choice),
          answer: choice(q.answer),
        }
      default:
        return { ...q, choices: q.choices.map(choice), answer: choice(q.answer) }
    }
  }

  function card(source: Card): Card {
    switch (source.kind) {
      case 'word':
        return source
      case 'text':
        return { ...source, title: tr(source.title), body: tr(source.body) }
      case 'kana':
        return { ...source, example: { ...source.example, meaning: tr(source.example.meaning) } }
      case 'pattern':
        return {
          ...source,
          title: tr(source.title),
          body: tr(source.body),
          examples: source.examples.map((example) => ({
            ...example,
            meaning: tr(example.meaning),
          })),
        }
    }
  }

  function unitMeta<T extends UnitMeta>(unit: T): T {
    return {
      ...unit,
      title: tr(unit.title),
      goal: tr(unit.goal),
      test: { ...unit.test, title: tr(unit.test.title) },
      lessons: unit.lessons.map((lesson) => ({ ...lesson, title: tr(lesson.title) })),
    }
  }

  function stage(source: StageMeta): StageMeta {
    return {
      ...source,
      title: tr(source.title),
      ...(source.summary ? { summary: tr(source.summary) } : {}),
      ...(source.exam ? { exam: { ...source.exam, title: tr(source.exam.title) } } : {}),
      units: source.units.map(unitMeta),
    }
  }

  return {
    item(source: Item): Item {
      return {
        ...source,
        ...(source.meaning ? { meaning: tr(source.meaning) } : {}),
        ...(source.mnemonic ? { mnemonic: tr(source.mnemonic) } : {}),
        ...(source.words
          ? { words: source.words.map((word) => ({ ...word, meaning: tr(word.meaning) })) }
          : {}),
        ...(source.carrier
          ? { carrier: { ...source.carrier, meaning: tr(source.carrier.meaning) } }
          : {}),
        // Nama pola yang ditulis dengan huruf Latin (misalnya "bentuk te kelompok 1").
        ...(source.type === 'pattern' && /[a-z]/i.test(source.jp) ? { jp: tr(source.jp) } : {}),
      }
    },
    gloss<T extends { meaning: string }>(source: T): T {
      return { ...source, meaning: tr(source.meaning) }
    },
    story(source: Story): Story {
      return {
        ...source,
        title: tr(source.title),
        panels: source.panels.map((panel) => ({
          ...panel,
          caption: tr(panel.caption),
          lines: panel.lines.map((entry) => ({ ...entry, meaning: tr(entry.meaning) })),
        })),
        questions: source.questions.map((question) => ({
          prompt: tr(question.prompt),
          choices: question.choices.map(tr),
          answer: tr(question.answer),
        })),
      }
    },
    sign(source: CitySign): CitySign {
      return { ...source, meaning: tr(source.meaning), place: tr(source.place) }
    },
    course(source: Course): Course {
      return {
        ...source,
        ...(source.cities
          ? {
              cities: source.cities.map((city) => ({
                ...city,
                summary: tr(city.summary),
                ...(city.level ? { level: tr(city.level) } : {}),
                ...(city.canDo ? { canDo: city.canDo.map(tr) } : {}),
              })),
            }
          : {}),
        stages: source.stages.map(stage),
        ...(source.focus
          ? {
              focus: source.focus.map((focus): FocusMeta => ({
                ...unitMeta(focus),
                code: tr(focus.code),
              })),
            }
          : {}),
      }
    },
    unit(source: UnitContent): UnitContent {
      return {
        ...source,
        lessons: source.lessons.map((lesson) => ({
          ...lesson,
          sessions: lesson.sessions.map((session) => ({
            ...session,
            questions: session.questions.map(question),
            ...(session.cards ? { cards: session.cards.map(card) } : {}),
          })),
        })),
        ...(source.test
          ? { test: { ...source.test, questions: source.test.questions.map(question) } }
          : {}),
      }
    },
    exam(source: ExamContent): ExamContent {
      return { ...source, questions: source.questions.map(question) }
    },
    chat(source: ChatScript): ChatScript {
      return {
        ...source,
        intro: tr(source.intro),
        turns: source.turns.map((turn) => ({
          ...turn,
          prompt: { ...turn.prompt, ...(turn.prompt.id ? { id: tr(turn.prompt.id) } : {}) },
        })),
      }
    },
    letter(source: LetterScript): LetterScript {
      return {
        ...source,
        title: tr(source.title),
        sheets: source.sheets.map((sheet) => ({
          paras: sheet.paras.map((para) =>
            para.meaning ? { ...para, meaning: tr(para.meaning) } : para,
          ),
        })),
        questions: source.questions.map((question) => ({
          ...question,
          prompt: tr(question.prompt),
          choices: question.choices.map(tr),
        })),
        ...(source.reply ? { reply: { ...source.reply, prompt: tr(source.reply.prompt) } } : {}),
      }
    },
    /** Penjelasan tetap bahasa Indonesia dengan pasangan Inggrisnya (`whyEn`); pilihan ikut bahasa tampilan. */
    latsol(source: LatsolContent, choices: boolean): LatsolContent {
      const pools = Object.fromEntries(
        Object.entries(source.pools).map(([type, pool]) => [
          type,
          pool.map((q) => ({
            ...q,
            whyEn: tr(q.why),
            choices: choices ? q.choices.map(choice) : q.choices,
          })),
        ]),
      ) as Record<LatsolType, LatsolContent['pools'][LatsolType]>
      return { ...source, pools }
    },
    placement(source: PlacementContent): PlacementContent {
      return {
        ...source,
        kosakata: source.kosakata.map((group) => ({
          ...group,
          questions: group.questions.map(question),
        })),
      }
    },
  }
}

export type ContentTranslator = ReturnType<typeof contentTranslator>
