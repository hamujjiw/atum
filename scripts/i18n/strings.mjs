// Mengumpulkan semua teks bahasa Indonesia di content/ yang diterjemahkan untuk versi bahasa lain.
// Bidangnya harus sama dengan yang diterjemahkan src/services/local/contentLocale.ts.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const JAPANESE = /[぀-ヿ一-鿿]/
const LATIN = /[a-z]/i

/**
 * Teks yang perlu diterjemahkan, dengan jenisnya:
 * - bank: kalimat soal terjemahan (L06), ditulis tanpa tanda baca di akhir karena dipecah per kata
 * - word: kata pengecoh di bank kata L06
 * - choice: pilihan jawaban dan pasangan
 * - prompt, instruction, explanation, context: teks soal
 * - card, example: kartu penjelasan pola dan contohnya
 * - meaning: arti kata, kanji, dan glosarium
 * - title: judul dan tujuan tahap, unit, dan pelajaran
 */
export function collectContentStrings(root = 'content') {
  const strings = new Map()
  const add = (text, kind) => {
    if (typeof text !== 'string' || !LATIN.test(text)) return
    if (!strings.has(text)) strings.set(text, new Set())
    strings.get(text).add(kind)
  }
  const choice = (text) => {
    if (typeof text === 'string' && !JAPANESE.test(text)) add(text, 'choice')
  }
  const read = (path) => JSON.parse(readFileSync(join(root, path), 'utf8'))

  function question(q) {
    add(q.instruction, 'instruction')
    add(q.explanation, 'explanation')
    add(q.context, 'context')
    switch (q.type) {
      case 'L06':
        if (!q.prompt.jp) add(q.prompt.id, 'prompt')
        else if (!q.kana) {
          add(q.tokens.join(' '), 'bank')
          for (const option of q.alternatives ?? []) add(option.join(' '), 'bank')
          for (const word of q.distractors ?? []) add(word, 'word')
        }
        return
      case 'L05':
        for (const pair of q.pairs) pair.forEach(choice)
        return
      case 'L07':
        add(q.prompt.id, 'prompt')
        add(q.prompt.hint, 'prompt')
        return
      case 'L08':
      case 'L01':
        return
      case 'L04':
      case 'L09':
        add(q.prompt.id, 'prompt')
        q.choices.forEach(choice)
        choice(q.answer)
        return
      default:
        q.choices.forEach(choice)
        choice(q.answer)
    }
  }

  function card(c) {
    if (c.kind === 'kana') return add(c.example.meaning, 'example')
    add(c.title, 'card')
    add(c.body, 'card')
    for (const example of c.examples ?? []) add(example.meaning, 'example')
  }

  function unitMeta(unit) {
    add(unit.title, 'title')
    add(unit.goal, 'title')
    add(unit.test?.title, 'title')
    for (const lesson of unit.lessons) add(lesson.title, 'title')
  }

  for (const item of read('items.json')) {
    add(item.meaning, 'meaning')
    add(item.mnemonic, 'meaning')
    if (item.type === 'pattern') add(item.jp, 'meaning')
    for (const word of item.words ?? []) add(word.meaning, 'meaning')
    add(item.carrier?.meaning, 'meaning')
  }
  for (const story of read('stories.json').stories) {
    add(story.title, 'title')
    for (const panel of story.panels) {
      add(panel.caption, 'prompt')
      for (const entry of panel.lines) add(entry.meaning, 'example')
    }
    for (const question of story.questions) {
      add(question.prompt, 'prompt')
      question.choices.forEach(choice)
    }
  }
  for (const sign of read('signs.json').signs) {
    add(sign.meaning, 'meaning')
    add(sign.place, 'title')
  }
  for (const entry of read('glossary.json')) add(entry.meaning, 'meaning')

  const course = read('stages.json')
  for (const city of course.cities ?? []) {
    add(city.summary, 'title')
    if (city.level) add(city.level, 'title')
    for (const line of city.canDo ?? []) add(line, 'title')
  }
  for (const stage of course.stages) {
    add(stage.title, 'title')
    add(stage.summary, 'title')
    add(stage.exam?.title, 'title')
    for (const planned of stage.plannedUnits ?? []) add(planned.title, 'title')
    stage.units.forEach(unitMeta)
  }
  for (const focus of course.focus ?? []) {
    unitMeta(focus)
    add(focus.code, 'title')
  }

  for (const file of readdirSync(join(root, 'units'))) {
    const unit = read(join('units', file))
    for (const lesson of unit.lessons) {
      for (const session of lesson.sessions) {
        session.questions.forEach(question)
        ;(session.cards ?? []).forEach(card)
      }
    }
    ;(unit.test?.questions ?? []).forEach(question)
  }
  for (const file of readdirSync(join(root, 'exams')))
    read(join('exams', file)).questions.forEach(question)
  for (const file of readdirSync(root).filter((name) => /^tiket-.+\.json$/.test(name)))
    read(file).questions.forEach(question)
  for (const group of read('placement.json').kosakata) group.questions.forEach(question)
  // Latihan soal JLPT: penjelasan dan pilihan arti (pilihan Jepang dilewati `choice`).
  for (const file of ['latsol-n5.json', 'latsol-n4.json', 'latsol-n3.json', 'latsol-n2.json'])
    for (const pool of Object.values(read(file).pools))
      for (const q of pool) {
        add(q.why, 'explanation')
        q.choices.forEach(choice)
      }
  // Obrolan hanya menerjemahkan pembuka dan catatan situasi; pilihannya selalu kalimat Jepang.
  for (const chat of read('chats.json').chats) {
    add(chat.intro, 'prompt')
    for (const turn of chat.turns) add(turn.prompt.id, 'prompt')
  }

  // Surat Tegami: judul, arti tiap paragraf, soal paham, dan petunjuk balasan.
  for (const letter of read('letters.json').letters) {
    add(letter.title, 'title')
    for (const sheet of letter.sheets)
      for (const entry of sheet.paras) add(entry.meaning, 'example')
    for (const question of letter.questions) {
      add(question.prompt, 'prompt')
      question.choices.forEach(choice)
    }
    add(letter.reply?.prompt, 'prompt')
  }

  return strings
}

/** Teks yang belum ada di kamus bahasa `locale`. */
export function missingStrings(locale, root = 'content') {
  const dictionary = JSON.parse(readFileSync(join(root, 'i18n', `${locale}.json`), 'utf8'))
  return [...collectContentStrings(root)].filter(([text]) => !Object.hasOwn(dictionary, text))
}
