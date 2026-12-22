// Mengumpulkan semua teks bahasa Indonesia di content/ yang diterjemahkan untuk versi bahasa lain.
// Bidangnya harus sama dengan yang diterjemahkan src/services/local/contentLocale.ts.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const JAPANESE = /[぀-ヿ一-鿿]/
const LATIN = /[a-z]/i
const LATSOL_BUCKETS = [
  ['latsol-n5', 'latsol-n5.json'],
  ['latsol-n4', 'latsol-n4.json'],
  ['latsol-n3', 'latsol-n3.json'],
  ['latsol-n2', 'latsol-n2.json'],
]

function walkContentStrings(root, visit) {
  const read = (path) => JSON.parse(readFileSync(join(root, path), 'utf8'))
  const inBucket = (bucket) => {
    const add = (text, kind) => {
      if (typeof text === 'string' && LATIN.test(text)) visit(bucket, text, kind)
    }
    const choice = (text) => {
      if (typeof text === 'string' && !JAPANESE.test(text)) add(text, 'choice')
    }
    return { add, choice }
  }

  function question(q, { add, choice }) {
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

  function card(c, { add }) {
    if (c.kind === 'kana') return add(c.example.meaning, 'example')
    add(c.title, 'card')
    add(c.body, 'card')
    for (const example of c.examples ?? []) add(example.meaning, 'example')
  }

  function unitMeta(unit, { add }) {
    add(unit.title, 'title')
    add(unit.goal, 'title')
    add(unit.test?.title, 'title')
    for (const lesson of unit.lessons) add(lesson.title, 'title')
  }

  const core = inBucket('core')
  const stories = inBucket('stories')
  for (const item of read('items.json')) {
    core.add(item.meaning, 'meaning')
    core.add(item.mnemonic, 'meaning')
    if (item.type === 'pattern') core.add(item.jp, 'meaning')
    for (const word of item.words ?? []) core.add(word.meaning, 'meaning')
    core.add(item.carrier?.meaning, 'meaning')
  }
  for (const story of read('stories.json').stories) {
    // Judulnya tampil di lembar Aktivitas; isinya baru dimuat saat cerita dibuka.
    core.add(story.title, 'title')
    for (const panel of story.panels) {
      stories.add(panel.caption, 'prompt')
      for (const entry of panel.lines) stories.add(entry.meaning, 'example')
    }
    for (const entry of story.questions) {
      stories.add(entry.prompt, 'prompt')
      entry.choices.forEach(stories.choice)
    }
  }
  for (const sign of read('signs.json').signs) {
    core.add(sign.meaning, 'meaning')
    core.add(sign.place, 'title')
  }
  for (const entry of read('glossary.json')) core.add(entry.meaning, 'meaning')

  const course = read('stages.json')
  for (const city of course.cities ?? []) {
    core.add(city.summary, 'title')
    if (city.level) core.add(city.level, 'title')
    for (const line of city.canDo ?? []) core.add(line, 'title')
  }
  for (const stage of course.stages) {
    core.add(stage.title, 'title')
    core.add(stage.summary, 'title')
    core.add(stage.exam?.title, 'title')
    for (const planned of stage.plannedUnits ?? []) core.add(planned.title, 'title')
    for (const unit of stage.units) unitMeta(unit, core)
  }
  for (const focus of course.focus ?? []) {
    unitMeta(focus, core)
    core.add(focus.code, 'title')
  }

  const units = inBucket('units')
  for (const file of readdirSync(join(root, 'units'))) {
    const unit = read(join('units', file))
    for (const lesson of unit.lessons) {
      for (const session of lesson.sessions) {
        for (const q of session.questions) question(q, units)
        for (const c of session.cards ?? []) card(c, units)
      }
    }
    for (const q of unit.test?.questions ?? []) question(q, units)
  }

  const exams = inBucket('exams')
  for (const file of readdirSync(join(root, 'exams')))
    for (const q of read(join('exams', file)).questions) question(q, exams)

  const tickets = inBucket('tickets')
  for (const file of readdirSync(root).filter((name) => /^tiket-.+\.json$/.test(name)))
    for (const q of read(file).questions) question(q, tickets)

  const placement = inBucket('placement')
  for (const group of read('placement.json').kosakata)
    for (const q of group.questions) question(q, placement)

  // Latihan soal JLPT: penjelasan dan pilihan arti (pilihan Jepang dilewati `choice`).
  for (const [bucket, file] of LATSOL_BUCKETS) {
    const scope = inBucket(bucket)
    for (const pool of Object.values(read(file).pools))
      for (const q of pool) {
        scope.add(q.why, 'explanation')
        q.choices.forEach(scope.choice)
      }
  }

  // Obrolan hanya menerjemahkan pembuka dan catatan situasi; pilihannya selalu kalimat Jepang.
  const chats = inBucket('chats')
  for (const chat of read('chats.json').chats) {
    chats.add(chat.intro, 'prompt')
    for (const turn of chat.turns) chats.add(turn.prompt.id, 'prompt')
  }

  // Surat Tegami: judul, arti tiap paragraf, soal paham, dan petunjuk balasan.
  const letters = inBucket('letters')
  for (const letter of read('letters.json').letters) {
    letters.add(letter.title, 'title')
    for (const sheet of letter.sheets)
      for (const entry of sheet.paras) letters.add(entry.meaning, 'example')
    for (const entry of letter.questions) {
      letters.add(entry.prompt, 'prompt')
      entry.choices.forEach(letters.choice)
    }
    letters.add(letter.reply?.prompt, 'prompt')
  }

  // Paket Kotoba N3 tematik: judul tema, arti kata, dan arti contoh kalimat (dimuat malas).
  if (existsSync(join(root, 'kotoba-n3.json'))) {
    const kn3 = inBucket('kotoba-n3')
    for (const theme of read('kotoba-n3.json').themes ?? []) {
      kn3.add(theme.title, 'title')
      for (const word of theme.words ?? []) {
        kn3.add(word.meaning, 'meaning')
        kn3.add(word.example?.meaning, 'example')
      }
    }
  }
}

/** Teks bahasa Indonesia di content/ yang dikelompokkan menurut ember fitur untuk pemecahan kamus. */
export function collectContentBuckets(root = 'content') {
  const buckets = {
    core: new Set(),
    units: new Set(),
    exams: new Set(),
    tickets: new Set(),
    chats: new Set(),
    letters: new Set(),
    stories: new Set(),
    'latsol-n5': new Set(),
    'latsol-n4': new Set(),
    'latsol-n3': new Set(),
    'latsol-n2': new Set(),
    placement: new Set(),
    'kotoba-n3': new Set(),
  }
  walkContentStrings(root, (bucket, text) => {
    buckets[bucket].add(text)
  })
  return buckets
}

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
  walkContentStrings(root, (_bucket, text, kind) => {
    if (!strings.has(text)) strings.set(text, new Set())
    strings.get(text).add(kind)
  })
  return strings
}

/** Teks yang belum ada di kamus bahasa `locale`. */
export function missingStrings(locale, root = 'content') {
  const dictionary = JSON.parse(readFileSync(join(root, 'i18n', `${locale}.json`), 'utf8'))
  return [...collectContentStrings(root)].filter(([text]) => !Object.hasOwn(dictionary, text))
}
