import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { checkLocale } from './i18n/check.mjs'
import { readingGaps } from './reading-audit.mjs'
import { sweepReadings } from './reading-sweep.mjs'
import { checkPaw01 } from './check-paw01.mjs'
import { checkPaw02 } from './check-paw02.mjs'
import { checkPawCourse } from './check-paw-course.mjs'
import { checkPawSessions } from './check-paw-sessions.mjs'
import { checkCities } from './city-metrics.mjs'
import { checkN5 } from './kanji/check-n5.mjs'
import { checkG44 } from './check-g44.mjs'
import { checkG46 } from './check-g46.mjs'
import { checkG47, loadFit } from './check-g47.mjs'
import { checkFillReading, loadFillReading } from './check-fill-reading.mjs'
import { checkParticles } from './check-partikel.mjs'
import { checkG45, loadKanaOf } from './check-g45.mjs'
import { checkLatsol } from './check-latsol.mjs'
import { checkKotobaN3 } from './check-kotoba-n3.mjs'
import { checkPractice, loadPractice } from './check-practice.mjs'
import { checkReadings } from './check-readings.mjs'

const read = (path) =>
  JSON.parse(readFileSync(new URL(`../content/${path}`, import.meta.url), 'utf8'))
const itemList = read('items.json')
const items = new Set(itemList.map((item) => item.id))
const byId = new Map(itemList.map((item) => [item.id, item]))
const paw = read('paw-01.json')
const problems = checkPaw01(paw)
const recordedClips = JSON.parse(
  readFileSync(new URL('../src/assets/voice/index.json', import.meta.url), 'utf8'),
).clips
// Kalimat berkanji tanpa klip sendiri diputar dari klip bacaan kananya (audioService, Pedoman G45).
const kanaOf = await loadKanaOf()
// Bacaan kana yang sama dengan pemutar suara (contentService); `kanaOf` di bagian klip suara di bawah lebih sederhana.
const playerKanaOf = kanaOf
const pilotClips = new Proxy(recordedClips, {
  get: (clips, text) =>
    typeof text !== 'string' ? undefined : (clips[text] ?? clips[kanaOf(text)]),
})
const paw02 = read('paw-02.json')
problems.push(...checkPaw02(paw02, paw, pilotClips, byId))
const pawKeys = new Set([...paw.words, ...paw02.words].map(({ key }) => key))
pawKeys.add('rina')
const priorLexicon = { jp: new Map(), spellings: new Map() }
const registerLexicon = (coursePaw) => {
  for (const entry of coursePaw.words) {
    if (!priorLexicon.jp.has(entry.jp))
      priorLexicon.jp.set(entry.jp, `${coursePaw.id}:${entry.key}`)
    for (const sp of entry.spellings ?? [])
      if (!priorLexicon.spellings.has(sp))
        priorLexicon.spellings.set(sp, `${coursePaw.id}:${entry.key}`)
  }
}
registerLexicon(paw)
registerLexicon(paw02)
let g3Checked = 0
let g3NewSense = 0
for (const file of readdirSync(new URL('../content/', import.meta.url))
  .filter((name) => /^paw-(0[3-9]|[1-9]\d{1,2})\.json$/.test(name))
  .sort((a, b) => Number(a.slice(4, -5)) - Number(b.slice(4, -5)))) {
  const course = read(file)
  const pawNum = Number(course.id.replace('paw-', ''))
  problems.push(...checkPawCourse(course, new Set(pawKeys), pilotClips, byId, priorLexicon))
  if (pawNum >= 49) {
    g3Checked += course.words.length
    g3NewSense += course.words.filter((entry) => entry.newSense).length
  }
  for (const { key } of course.words) pawKeys.add(key)
  registerLexicon(course)
}
{
  const files = readdirSync(new URL('../content/', import.meta.url))
    .filter((name) => /^paw-\d{2,3}\.json$/.test(name))
    .sort((a, b) => Number(a.slice(4, -5)) - Number(b.slice(4, -5)))
    .map(read)
  const allKeys = new Set(files.flatMap(({ words }) => words.map(({ key }) => key)))
  const prior = new Set()
  const priorPatterns = new Set()
  const words = new Map(files.flatMap(({ words }) => words.map((word) => [word.key, word])))
  let g10Sessions = 0
  let g10WordsTotal = 0
  let g10MaxNoPat = 0
  let g10MaxWithPat = 0
  let g10MaxPats = 0
  for (const course of files) {
    problems.push(
      ...checkPawSessions(
        course,
        allKeys,
        prior,
        pilotClips,
        (key) => words.get(key),
        priorPatterns,
      ),
    )
    for (const step of course.steps)
      for (const { pattern } of step.cards) if (pattern) priorPatterns.add(pattern)
    const pawNum = Number(course.id.replace('paw-', ''))
    if (pawNum >= 49) {
      for (const step of course.steps) {
        for (const sess of step.sessions ?? []) {
          g10Sessions += 1
          const nw = sess.cards.reduce((sum, card) => sum + (card.words?.length ?? 0), 0)
          const np = sess.cards.filter((card) => 'pattern' in card).length
          g10WordsTotal += nw
          g10MaxPats = Math.max(g10MaxPats, np)
          if (np > 0) g10MaxWithPat = Math.max(g10MaxWithPat, nw)
          else g10MaxNoPat = Math.max(g10MaxNoPat, nw)
        }
      }
    }
    for (const { key } of course.words) prior.add(key)
  }
  if (g3Checked > 0) {
    console.log(
      `Pemeriksaan G3 Paw N4 (49 ke atas): ${g3Checked} kata baru diperiksa, ${g3NewSense} arti baru (newSense), ${problems.filter((p) => p.includes('pelanggaran G3')).length} pelanggaran.`,
    )
  }
  if (g10Sessions > 0) {
    console.log(
      `Pemeriksaan G10 Paw N4 (49 ke atas): ${g10Sessions} sesi, rata-rata ${(g10WordsTotal / g10Sessions).toFixed(2)} kata/sesi, maks tanpa pola=${g10MaxNoPat}/3, maks dengan pola=${g10MaxWithPat}/2, maks pola=${g10MaxPats}/1, ${problems.filter((p) => p.includes(': G10 ')).length} pelanggaran.`,
    )
  }
}
const pawWords = new Map(paw.words.map(({ key, jp }) => [key, jp]))
for (const step of paw.steps) {
  const lines = [
    ...step.cards.flatMap((card) => card.examples ?? []),
    ...step.exercises.flatMap((q) => (q.kind === 'listen' ? q.lines : [])),
  ]
  for (const { pattern, topic, predicate } of lines) {
    const { topic: particle, ending } = paw.patterns[pattern] ?? {}
    const text = `${pawWords.get(topic)}${particle}${pawWords.get(predicate)}${ending}`
    if (!pilotClips[text]) problems.push(`paw-01: klip suara tidak ada: ${text}`)
  }
}

// Setiap kanji di items.json harus punya urutan goresan (content/strokes-kanji.json, dibuat scripts/kanji/build-strokes.mjs).
const kanjiStrokes = read('strokes-kanji.json').strokes
problems.push(...checkN5(itemList, kanjiStrokes))
for (const item of itemList.filter((entry) => entry.type === 'kanji'))
  if (!Array.isArray(kanjiStrokes[item.jp]) || kanjiStrokes[item.jp].length === 0)
    problems.push(`kanji ${item.jp} (${item.id}): tidak ada data goresan di strokes-kanji.json`)
const JAPANESE = /[぀-ヿ一-龯]/
const LESSON_BARE = 2
// Sama dengan isOneMora dan isSilent di src/domain/voice.ts; kata berkanji dinilai dari bacaannya. Satu suku
// kata terlalu singkat untuk soal dengar. Bacaan butir kanji (audioText) adalah contoh katanya, jadi tidak dipakai.
const ONE_MORA = /^[぀-ヿ][ゃゅょャュョァィゥェォ]?$/
const LONE_KANJI = /^[一-鿿]$/
const readings = new Map(
  itemList.filter((item) => item.type !== 'kanji').map((item) => [item.jp, item.audioText]),
)
const readingOf = (text) => (readings.get(text) ?? text).replace(/[。、？！?!\s]/g, '')
const isOneMora = (text) => ONE_MORA.test(readingOf(text))
const isSilent = (text) => isOneMora(text) || LONE_KANJI.test(readingOf(text))

// Sama dengan SCENES di src/domain/scene.ts.
const SCENES = new Set([
  'taman',
  'sekolah',
  'kantor',
  'rumah',
  'toko',
  'stasiun',
  'jalan',
  'restoran',
  'kafe',
  'kios',
  'klinik',
  'museum',
  'bandara',
])
// Sama dengan OUTFITS di src/domain/outfit.ts.
const OUTFITS = new Set(['jas', 'seragam', 'kemeja', 'celemek', 'jas-putih', 'petugas', 'koper'])

function checkQuestion(question, where, known = (id) => items.has(id)) {
  const at = `${where} ${question.id}`
  for (const id of question.items ?? [])
    if (!known(id)) problems.push(`${at}: item ${id} tidak ada`)
  if (['L01', 'L02', 'L03', 'L04', 'L09'].includes(question.type)) {
    if (!Array.isArray(question.choices)) problems.push(`${at}: choices harus array`)
    else if (!question.choices.includes(question.answer))
      problems.push(`${at}: answer tidak ada di choices`)
    else {
      // Pilihan yang hanya beda tanda baca atau spasi terlihat kembar bagi pengguna.
      const keys = question.choices.map((choice) =>
        String(choice)
          .replace(/[\s。、．.,!！?？「」]/g, '')
          .toLowerCase(),
      )
      if (new Set(keys).size !== keys.length)
        problems.push(`${at}: pilihan kembar ${question.choices.join(' / ')}`)
    }
  }
  if (question.type === 'L05' && !Array.isArray(question.pairs))
    problems.push(`${at}: pairs harus array`)
  if (
    question.type === 'L09' &&
    (typeof question.prompt?.before !== 'string' || typeof question.prompt?.after !== 'string')
  )
    problems.push(`${at}: prompt.before dan prompt.after wajib ada`)
  if (question.type === 'L06') {
    if (!Array.isArray(question.tokens)) problems.push(`${at}: tokens harus array`)
    else if (question.prompt?.jp && question.tokens.some((token) => JAPANESE.test(token)))
      problems.push(`${at}: bank kata terjemahan harus berbahasa Indonesia`)
  }
  if (question.type === 'L07' && !Array.isArray(question.accept))
    problems.push(`${at}: accept harus array`)
  const letterOnly =
    (question.items ?? []).length > 0 && question.items.every((id) => id.startsWith('kana:'))
  if (question.type === 'L02' && isOneMora(question.audioText) && !letterOnly)
    problems.push(
      `${at}: soal dengar tidak boleh satu suku kata karena terlalu singkat untuk didengar`,
    )
  if (question.bare && (question.type === 'L02' || question.audioText))
    problems.push(`${at}: soal tanpa bantuan tidak boleh bergantung pada suara`)
}

function checkBareAtEnd(questions, where) {
  const first = questions.findIndex((question) => question.bare)
  if (first >= 0 && questions.slice(first).some((question) => !question.bare))
    problems.push(`${where}: soal tanpa bantuan harus dikumpulkan di akhir`)
}

for (const file of readdirSync(new URL('../content/units/', import.meta.url))) {
  const unit = read(`units/${file}`)
  for (const lesson of unit.lessons) {
    lesson.sessions.forEach((session, index) => {
      const ids = session.questions.map((question) => question.id)
      if (new Set(ids).size !== ids.length)
        problems.push(`${lesson.id}#${index + 1}: id soal ganda`)
      session.questions.forEach((question) => checkQuestion(question, `${lesson.id}#${index + 1}`))
      checkBareAtEnd(session.questions, `${lesson.id}#${index + 1}`)
      if (session.questions.filter((question) => question.bare).length < LESSON_BARE)
        problems.push(
          `${lesson.id}#${index + 1}: sesi harus diakhiri ${LESSON_BARE} soal tanpa bantuan`,
        )
    })
  }
  unit.test?.questions.forEach((question) => checkQuestion(question, `${unit.id} ujian`))
  if (unit.test) checkBareAtEnd(unit.test.questions, `${unit.id} ujian`)
}

// Sama dengan pictureOf di contentService: gambar juga dicari lewat bacaan kana kata berkanji.
const pictures = new Set(
  itemList
    .filter((item) => item.emoji)
    .flatMap((item) => [item.jp, item.kana, item.kanji].filter(Boolean)),
)
const isPicture = (question) =>
  question.layout === 'picture' && question.choices.every((choice) => pictures.has(choice))

const INTRO_TYPES = {
  kana: ['L01', 'L02'],
  vocab: ['L03', 'L04'],
  pattern: ['L03', 'L04'],
  kanji: ['L03', 'L04'],
}
const seen = new Set()
const unitFiles = new Set(readdirSync(new URL('../content/units/', import.meta.url)))

function teachOrder(question, where, teaching) {
  for (const id of question.items ?? []) {
    const item = byId.get(id)
    if (!item || seen.has(id)) continue
    const allowed = INTRO_TYPES[item.type] ?? []
    if (!teaching) problems.push(`${where} ${question.id}: ${id} diuji sebelum pernah dikenalkan`)
    else if (!allowed.includes(question.type)) {
      problems.push(
        `${where} ${question.id}: ${id} pertama muncul di ${question.type}, kenalkan dulu lewat ${allowed.join('/')}`,
      )
    } else if (question.type === 'L04' && item.type !== 'kana' && !isPicture(question)) {
      problems.push(
        `${where} ${question.id}: ${id} pertama muncul di L04 tanpa gambar, kenalkan lewat L03 atau soal gambar`,
      )
    }
  }
  for (const id of question.items ?? []) seen.add(id)
}

for (const stage of read('stages.json').stages) {
  for (const unitMeta of stage.units) {
    if (!unitFiles.has(`${unitMeta.id}.json`)) continue
    const unit = read(`units/${unitMeta.id}.json`)
    for (const lessonMeta of unitMeta.lessons) {
      const lesson = unit.lessons.find((entry) => entry.id === lessonMeta.id)
      lesson?.sessions.forEach((session, index) => {
        // Huruf dan kanji baru dikenalkan di awal sesi, sebelum soal kata atau kalimat apa pun.
        let afterOther = false
        session.questions.forEach((question) => {
          const where = `${lesson.id}#${index + 1}`
          const freshLetters = (question.items ?? []).filter(
            (id) => !seen.has(id) && ['kana', 'kanji'].includes(byId.get(id)?.type),
          )
          if (freshLetters.length && afterOther)
            problems.push(
              `${where} ${question.id}: ${freshLetters.join(', ')} dikenalkan sesudah soal lain, taruh di awal sesi`,
            )
          if (!freshLetters.length) afterOther = true
          teachOrder(question, where, true)
        })
      })
    }
    unit.test?.questions.forEach((question) => teachOrder(question, `${unit.id} ujian`, false))
  }
}

for (const file of readdirSync(new URL('../content/exams/', import.meta.url))) {
  const exam = read(`exams/${file}`)
  checkBareAtEnd(exam.questions, exam.id)
  exam.questions.forEach((question) => {
    checkQuestion(question, exam.id)
    teachOrder(question, exam.id, false)
  })
}

const stagesJson = read('stages.json')
const mainUnits = stagesJson.stages.flatMap((stage) => stage.units)
for (const focus of stagesJson.focus ?? []) {
  const upTo = mainUnits.slice(0, mainUnits.findIndex((unit) => unit.id === focus.requires) + 1)
  const known = new Set(upTo.flatMap((unit) => unit.items ?? []))
  const unit = read(`units/${focus.id}.json`)
  for (const lesson of unit.lessons) {
    lesson.sessions.forEach((session, index) => {
      for (const question of session.questions) {
        const at = `${lesson.id}#${index + 1} ${question.id}`
        for (const id of question.items ?? []) {
          const item = byId.get(id)
          if (!item || known.has(id)) continue
          if (!focus.items.includes(id))
            problems.push(`${at}: ${id} belum diajarkan sebelum ${focus.requires}`)
          else if (
            !INTRO_TYPES[item.type]?.includes(question.type) ||
            (question.type === 'L04' && !isPicture(question))
          )
            problems.push(
              `${at}: ${id} pertama muncul di ${question.type}, kenalkan lewat L03 atau soal gambar`,
            )
        }
        for (const id of question.items ?? []) known.add(id)
      }
    })
  }
}

const placement = read('placement.json')
for (const [script, words] of Object.entries(placement.readingWords ?? {})) {
  const pattern = script === 'hira' ? /^[ぁ-ゖー]+$/ : /^[ァ-ヺー]+$/
  for (const word of words)
    if (!pattern.test(word)) problems.push(`penempatan: kata baca ${word} bukan ${script}`)
}

for (const group of placement.kosakata) {
  const upTo = mainUnits.slice(0, mainUnits.findIndex((unit) => unit.id === group.unit) + 1)
  const allowed = new Set(upTo.flatMap((unit) => unit.items ?? []))
  if (upTo.length === 0) problems.push(`penempatan: unit ${group.unit} tidak ada`)
  for (const question of group.questions) {
    checkQuestion(question, `penempatan ${group.unit}`)
    for (const id of question.items ?? [])
      if (!allowed.has(id))
        problems.push(`penempatan ${group.unit} ${question.id}: ${id} belum diajarkan di unit ini`)
  }
}

// Pos tahap harus mewakili tiap unit di tahapnya: separuh soal menguji pola yang pertama diajarkan di unit itu.
for (const group of placement.kosakata) {
  const stage = stagesJson.stages.find((item) => item.id === group.stage)
  if (!stage) continue
  if (group.questions.length !== 6)
    problems.push(`penempatan tahap ${group.stage}: harus 6 soal, ada ${group.questions.length}`)
  for (const unit of stage.units) {
    // Unit ungkapan tanpa pola baru (salam, katakana) diwakili kata unit itu, sama dengan checkpoint() di core.py.
    const patterns = (unit.items ?? []).filter((id) => id.startsWith('pattern:'))
    const own = new Set(
      patterns.length > 0 ? patterns : (unit.items ?? []).filter((id) => id.startsWith('vocab:')),
    )
    const covered = group.questions.filter((question) =>
      (question.items ?? []).some((id) => own.has(id)),
    ).length
    const need = group.questions.length / stage.units.length
    if (covered < need)
      problems.push(
        `penempatan tahap ${group.stage}: ${unit.id} hanya diwakili ${covered} soal, butuh ${need}`,
      )
  }
}

// Kegiatan kota tanpa unit lama (Osaka) tersambung ke id Paw: butir unit lama dan butir Paw yang pertama diajarkan
// sampai Paw pemicu boleh dipakai. Batas pola, kanji, dan segmentasinya diperiksa generator (n3/kegiatan_osaka.py).
const pawNumber = (id) => Number(/^paw-(\d+)$/.exec(id)?.[1] ?? NaN)
const pawTag = (n) => `paw-${String(n).padStart(2, '0')}`
const PAW_STAGE_BASES = {
  fukuoka: 1000,
  hiroshima: 2000,
  okayama: 3000,
  kobe: 4000,
  osaka: 5000,
  kyoto: 6000,
  nagoya: 7000,
  yokohama: 8000,
  tokyo: 9000,
  shizuoka: 10000,
  sendai: 11000,
}
const pawStageCityOf = (stageId) =>
  Object.entries(PAW_STAGE_BASES).find(([, base]) => stageId > base && stageId <= base + 12)?.[0]
const pawFirst = new Map()
for (const name of readdirSync(new URL('../content/', import.meta.url))
  .filter((file) => /^paw-\d+\.json$/.test(file))
  .sort((a, b) => pawNumber(a.slice(0, -5)) - pawNumber(b.slice(0, -5)))) {
  const paw = read(name)
  const n = pawNumber(paw.id)
  const first = (tag) => {
    if (!pawFirst.has(tag)) pawFirst.set(tag, n)
  }
  for (const { key } of paw.words ?? []) first(`vocab:${key}`)
  for (const { char } of paw.carriers ?? []) first(`kanji:${char}`)
  for (const key of Object.keys(paw.patterns ?? {})) first(`pattern:${key}`)
}
const pawKnown = (id) => {
  const word = /^vocab:paw-\d+:(.+)$/.exec(id)
  return pawFirst.has(word ? `vocab:${word[1]}` : id)
}
// Tahap tanpa unit lama (Osaka): suratnya tersambung ke tahap peta Paw, jadi butir Paw boleh dipakai.
const pawOnlyStages = new Set(
  stagesJson.stages.filter((stage) => stage.units.length === 0).map((stage) => stage.id),
)
const legacyItems = new Set(mainUnits.flatMap((unit) => unit.items ?? []))
const pawActivityAllowed = (unitId) => {
  const limit = pawNumber(unitId)
  if (!existsSync(new URL(`../content/${unitId}.json`, import.meta.url))) return null
  return (id) => {
    if (legacyItems.has(id)) return true
    const word = /^vocab:paw-\d+:(.+)$/.exec(id)
    const first = pawFirst.get(word ? `vocab:${word[1]}` : id)
    return first !== undefined && first <= limit
  }
}

// Naskah obrolan: satu per unit, hanya memakai butir yang sudah diajarkan sampai unit itu.
const chatUnits = new Set()
for (const chat of read('chats.json').chats) {
  const at = `obrolan ${chat.unit}`
  const upTo = mainUnits.slice(0, mainUnits.findIndex((unit) => unit.id === chat.unit) + 1)
  const unitItems = new Set(upTo.flatMap((unit) => unit.items ?? []))
  const onPaw = pawActivityAllowed(chat.unit)
  const allowed = { has: (id) => (onPaw ? onPaw(id) : unitItems.has(id)) }
  if (upTo.length === 0 && !onPaw) problems.push(`${at}: unit tidak ada`)
  if (chatUnits.has(chat.unit)) problems.push(`${at}: naskah ganda`)
  chatUnits.add(chat.unit)
  if (!SCENES.has(chat.scene)) problems.push(`${at}: latar ${chat.scene} tidak dikenal`)
  if (typeof chat.intro !== 'string' || !chat.intro)
    problems.push(`${at}: pembuka situasi wajib ada`)
  for (const [who, outfit] of Object.entries(chat.outfits ?? {}))
    if (!['me', 'them'].includes(who) || !OUTFITS.has(outfit))
      problems.push(`${at}: pakaian ${who}=${outfit} tidak dikenal`)
  const ids = chat.turns.map((turn) => turn.id)
  if (new Set(ids).size !== ids.length) problems.push(`${at}: id giliran ganda`)
  for (const turn of chat.turns) {
    if (turn.type !== 'L04' || !turn.prompt?.jp || typeof turn.prompt.id !== 'string')
      problems.push(`${at} ${turn.id}: giliran harus L04 dengan kalimat lawan bicara`)
    checkQuestion(turn, at, onPaw ? (id) => items.has(id) || pawKnown(id) : undefined)
    if (turn.accept && (!turn.typed || !turn.accept.every((text) => JAPANESE.test(text))))
      problems.push(`${at} ${turn.id}: balasan lain hanya untuk giliran ketik, dalam bahasa Jepang`)
    for (const id of turn.items ?? [])
      if (!allowed.has(id)) problems.push(`${at} ${turn.id}: ${id} belum diajarkan di unit ini`)
  }
}
// Ritme kegiatan per tahap (PRD Tegami 5.3): unit pertama tahap hanya ngobrol dan unit kedua hanya cerita.
const storyUnits = new Set(read('stories.json').stories.map((story) => story.unit))
// Kota tanpa unit lama: tiap obrolan di Paw pertama tahap diikuti cerita di Paw kedua tahap yang sama.
for (const unit of chatUnits)
  if (pawNumber(unit) && !storyUnits.has(pawTag(pawNumber(unit) + 1)))
    problems.push(`ritme: obrolan ${unit} harus diikuti cerita di ${pawTag(pawNumber(unit) + 1)}`)
for (const unit of storyUnits)
  if (pawNumber(unit) && !chatUnits.has(pawTag(pawNumber(unit) - 1)))
    problems.push(`ritme: cerita ${unit} harus didahului obrolan di ${pawTag(pawNumber(unit) - 1)}`)
for (const stage of stagesJson.stages) {
  stage.units.forEach((unit, index) => {
    const wantChat = index === 0
    const wantStory = index === 1
    if (wantChat !== chatUnits.has(unit.id))
      problems.push(
        `ritme: unit ${unit.id} ${wantChat ? 'harus punya' : 'tidak boleh punya'} naskah obrolan`,
      )
    if (wantStory !== storyUnits.has(unit.id))
      problems.push(
        `ritme: unit ${unit.id} ${wantStory ? 'harus punya' : 'tidak boleh punya'} cerita`,
      )
  })
}

// Cerita bergambar (tugas 22): 4-6 panel, 2-3 pertanyaan dengan tepat satu jawaban, butirnya sudah diajarkan.
const STORY_CATS = new Set(['me', 'atum', 'miko', 'ace', 'mochi'])
for (const story of read('stories.json').stories) {
  const at = `cerita ${story.unit}`
  const index = mainUnits.findIndex((unit) => unit.id === story.unit)
  const onPaw = pawActivityAllowed(story.unit)
  if (index < 0 && !onPaw) {
    problems.push(`${at}: unit tidak dikenal`)
    continue
  }
  const unitItems = new Set(mainUnits.slice(0, index + 1).flatMap((unit) => unit.items ?? []))
  const allowed = { has: (id) => (onPaw ? onPaw(id) : unitItems.has(id)) }
  if (story.panels.length < 4 || story.panels.length > 6) problems.push(`${at}: harus 4-6 panel`)
  if (story.questions.length < 2 || story.questions.length > 3)
    problems.push(`${at}: harus 2-3 pertanyaan`)
  story.panels.forEach((panel, n) => {
    if (!SCENES.has(panel.scene))
      problems.push(`${at} panel ${n + 1}: latar ${panel.scene} tidak dikenal`)
    for (const cat of panel.cats)
      if (!STORY_CATS.has(cat.who))
        problems.push(`${at} panel ${n + 1}: kucing ${cat.who} tidak dikenal`)
    for (const entry of panel.lines)
      for (const id of entry.items)
        if (!allowed.has(id)) problems.push(`${at} panel ${n + 1}: ${id} belum diajarkan`)
  })
  for (const question of story.questions)
    if (question.choices.filter((choice) => choice === question.answer).length !== 1)
      problems.push(`${at}: pertanyaan "${question.prompt}" harus punya tepat satu jawaban benar`)
}

// Surat Tegami: satu per tahap pemicu, butirnya ada, lembar muat, soal paham punya satu jawaban. Pemeriksaan butir yang
// belum diajarkan dilakukan generator (tools/content-generator/letters.py).
const LETTER_SENDERS = new Set(['atum', 'miko', 'ace', 'mochi', 'bersama'])
const LETTER_SHEET_MAX = 110
const letterChars = (text) => text.replace(/[。、？！「」…\s]|\{nama\}/g, '').length
const lettersJson = read('letters.json').letters
const letterStages = new Set()
const letterIds = new Set()
for (const letter of lettersJson) {
  const at = `surat ${letter.id}`
  if (letterIds.has(letter.id)) problems.push(`${at}: id surat kembar`)
  letterIds.add(letter.id)
  const stage = stagesJson.stages.find((item) => item.id === letter.stage)
  const pawStageCity = pawStageCityOf(letter.stage)
  if (!stage && !pawStageCity) problems.push(`${at}: tahap ${letter.stage} tidak dikenal`)
  if (letterStages.has(letter.stage)) problems.push(`${at}: dua surat untuk tahap ${letter.stage}`)
  letterStages.add(letter.stage)
  if (!LETTER_SENDERS.has(letter.sender))
    problems.push(`${at}: pengirim ${letter.sender} tidak dikenal`)
  if (!LETTER_SENDERS.has(letter.paper))
    problems.push(`${at}: kertas ${letter.paper} tidak dikenal`)
  if (!(stagesJson.cities ?? []).some((city) => city.id === letter.place))
    problems.push(`${at}: kota pengirim ${letter.place} tidak dikenal`)
  if ((letter.newItems ?? []).length > 5) problems.push(`${at}: lebih dari 5 kata baru`)
  const last = letter.sheets.at(-1)?.paras.at(-1)
  if (last?.kind !== 'from') problems.push(`${at}: tanda tangan harus di lembar terakhir`)
  for (const sheet of letter.sheets) {
    const size = sheet.paras.reduce((sum, entry) => sum + letterChars(entry.jp), 0)
    if (size > LETTER_SHEET_MAX)
      problems.push(`${at}: lembar ${size} karakter, lebih dari ${LETTER_SHEET_MAX}`)
    for (const entry of sheet.paras)
      for (const id of entry.items ?? [])
        if (!items.has(id) && !((pawOnlyStages.has(letter.stage) || pawStageCity) && pawKnown(id)))
          problems.push(`${at}: item ${id} tidak ada`)
  }
  for (const id of letter.newItems ?? []) {
    if (!items.has(id)) problems.push(`${at}: kata baru ${id} tidak ada`)
    else if (byId.get(id).letter !== letter.id)
      problems.push(`${at}: ${id} bukan berasal dari surat ini`)
  }
  if (letter.questions.length < 2 || letter.questions.length > 3)
    problems.push(`${at}: soal paham harus 2 sampai 3`)
  for (const question of letter.questions) {
    if (new Set(question.choices).size !== question.choices.length)
      problems.push(`${at}: pilihan kembar di "${question.prompt}"`)
    if (!Number.isInteger(question.answer) || !question.choices[question.answer])
      problems.push(`${at}: jawaban di luar rentang di "${question.prompt}"`)
  }
}

const english = checkLocale('en', fileURLToPath(new URL('../content', import.meta.url)))
// お待ち (おまちください) pernah tertulis お町 karena まち (kota) punya bentuk kanji. Teks Jepang yang memuat お町 ditolak;
// soal atau obrolannya disebut lewat id terdekat. Kamus terjemahan (i18n) tidak diperiksa.
function findOMachi(value, where, file) {
  if (typeof value === 'string') {
    if (value.includes('お町'))
      problems.push(`${file} ${where}: teks Jepang memuat お町 ("${value}"), seharusnya おまち`)
  } else if (Array.isArray(value)) value.forEach((item) => findOMachi(item, where, file))
  else if (value && typeof value === 'object') {
    const here = typeof value.id === 'string' ? value.id : where
    for (const item of Object.values(value)) findOMachi(item, here, file)
  }
}
// Kata bantu tetap kana: 書いておきます (bukan 書いて起きます), わかりやすい (bukan わかり安い). Kata kerja kanji sesudah
// bentuk te dan 安い sesudah pangkal kata kerja hampir pasti salah pilih (generator: core.py _is_auxiliary).
const AUXILIARY_MISUSE = [
  [
    /[てで](?:起き|上げ|貰|呉れ|仕舞|有り|居ま|居る)/,
    'kata bantu ておく/てあげる/てもらう/てくれる/てしまう/ている ditulis kanji',
  ],
  [
    /(?<![らよ])[いきぎしじちにひびみり]安(?:い|く|かっ|さ|そう)/,
    '〜やすい (mudah) ditulis 安い (murah)',
  ],
]
function findAuxiliaryKanji(value, where, file) {
  if (typeof value === 'string') {
    for (const [pattern, why] of AUXILIARY_MISUSE)
      if (pattern.test(value)) problems.push(`${file} ${where}: ${why} di "${value}"`)
  } else if (Array.isArray(value)) value.forEach((item) => findAuxiliaryKanji(item, where, file))
  else if (value && typeof value === 'object') {
    const here = typeof value.id === 'string' ? value.id : where
    for (const [key, item] of Object.entries(value))
      if (key !== 'meaning') findAuxiliaryKanji(item, here, file)
  }
}
const contentFiles = (dir) =>
  readdirSync(new URL(`../content/${dir}`, import.meta.url), { withFileTypes: true }).flatMap(
    (entry) =>
      entry.isDirectory()
        ? entry.name === 'i18n'
          ? []
          : contentFiles(`${dir}${entry.name}/`)
        : entry.name.endsWith('.json') && !entry.name.startsWith('strokes')
          ? [`${dir}${entry.name}`]
          : [],
  )
for (const file of contentFiles('')) {
  findOMachi(read(file), '', file)
  findAuxiliaryKanji(read(file), '', file)
}

// Daftar dasar kata tab Kata (Pedoman G39): kata yang pernah ada di tab Kata tidak boleh hilang saat kurikulum dirombak.
// Kata yang tidak lagi dikenalkan di pelajaran ditulis ulang sebagai collect() di unit baru.
{
  const baseline = read('migrations/words-baseline.json').words
  const present = new Set(mainUnits.flatMap((unit) => unit.words ?? []))
  const lost = baseline.filter((id) => !present.has(id))
  if (lost.length)
    problems.push(
      `${lost.length} kata hilang dari tab Kata (words-baseline.json): ${lost.slice(0, 8).join(', ')}`,
    )
}

problems.push(...english.problems.map((problem) => `terjemahan Inggris: ${problem}`))

// Setiap kata di teks yang tampil dengan bacaan harus punya bacaan.
for (const gap of readingGaps())
  problems.push(
    `${gap.where}: 「${gap.piece}」 di 「${gap.text}」 tanpa bacaan (tambahkan ke kamus generator)`,
  )

// Data bacaan tetap lengkap untuk materi belajar dan audio, meski soal tidak menampilkan bacaan.
const sweep = sweepReadings()
for (const failure of sweep.failures)
  problems.push(
    `${failure.where}: 「${failure.unit}」 di 「${failure.text}」 tanpa bacaan per huruf`,
  )
console.log(
  `Bacaan per huruf: ${sweep.texts} teks, ${sweep.letters} huruf, ${sweep.failures.length} tanpa bacaan.`,
)

// Kata soal kana (tahap kana, tes bagian, tes penempatan): pendek, dan katakana hanya kata serapan yang akrab
// (Pedoman G24a; daftar di tools/content-generator/kana_stage.py).
{
  const familiar = read('kana-loanwords.json')
  const small = /[ゃゅょぁぃぅぇぉャュョァィゥェォ]/gu
  const mora = (word) => [...word.replace(small, '')].length
  const kanaWords = [
    ...Object.entries(read('kana-stage.json')).flatMap(([group, banks]) =>
      banks.flat().map(([word]) => [group, word]),
    ),
    ...Object.entries(read('placement.json').readingWords).flatMap(([script, words]) =>
      words.map((word) => [`penempatan-${script}`, word]),
    ),
  ]
  for (const [group, word] of kanaWords) {
    if (mora(word) > familiar.maxMora)
      problems.push(`${group}: kata kana ${word} lebih dari ${familiar.maxMora} mora`)
    if (/^(kata|penempatan-kata)/.test(group) && !familiar.words.includes(word))
      problems.push(`${group}: ${word} bukan kata serapan akrab (kana-loanwords.json)`)
  }
}

// Cetak Biru Kota (docs/Cetak_Biru_Kota_atum.md): kota baru di dalam patokan Fukuoka dan Hiroshima.
const blueprint = checkCities()
// Tag soal tes tiket harus id yang dikenal app: butir items.json, kata Paw (`vocab:paw-XX:<kunci>`, aturan
// paw-01/02 sama dengan paw02WordId), kanji pembawa, atau pola Paw. Tag lain diam-diam dilewati applyAnswers.
{
  const known = new Set(items)
  const paw01Keys = new Set(paw.words.map(({ key }) => key))
  for (const { key } of paw.words) known.add(`vocab:${paw.id}:${key}`)
  for (const { key } of paw02.words)
    known.add(`vocab:${paw01Keys.has(key) ? paw.id : paw02.id}:${key}`)
  for (const file of readdirSync(new URL('../content/', import.meta.url)).filter((name) =>
    /^paw-\d+\.json$/.test(name),
  )) {
    const course = read(file)
    for (const { key } of course.words ?? []) known.add(`vocab:${course.id}:${key}`)
    for (const { char } of course.carriers ?? []) known.add(`kanji:${char}`)
    for (const key of Object.keys(course.patterns ?? {})) known.add(`pattern:${key}`)
  }
  for (const file of readdirSync(new URL('../content/', import.meta.url)).filter((name) =>
    /^tiket-.+\.json$/.test(name),
  ))
    for (const question of read(file).questions)
      for (const tag of question.items ?? [])
        if (!known.has(tag)) problems.push(`${file} ${question.id}: tag "${tag}" tidak dikenal app`)
}

// Bentuk kata sifat い yang mustahil (ながいかった, ながいくない): akhiran lampau/sangkal ditempel ke bentuk kamus.
// かわいかった tetap benar karena bentuk kamusnya かわいい.
{
  const adjectives = new Set()
  for (const name of readdirSync(new URL('../content/', import.meta.url)))
    if (/^paw-\d+\.json$/.test(name))
      for (const word of read(name).words ?? [])
        if (word.jp?.length > 1 && word.jp.endsWith('い')) adjectives.add(word.jp)
  for (const item of itemList)
    if (item.type === 'vocab' && item.jp?.length > 1 && item.jp.endsWith('い'))
      adjectives.add(item.jp)
  const bad = new RegExp(`(${[...adjectives].join('|')})(かった|くない|くなかった)`)
  const found = new Set()
  const scan = (value, where) => {
    if (typeof value === 'string') {
      const hit = value.match(bad)
      if (hit) found.add(`${where}: ${value}`)
    } else if (Array.isArray(value)) value.forEach((v) => scan(v, where))
    else if (value && typeof value === 'object') Object.values(value).forEach((v) => scan(v, where))
  }
  const files = (dir) =>
    readdirSync(new URL(`../content/${dir}`, import.meta.url), { withFileTypes: true }).flatMap(
      (entry) =>
        entry.isDirectory()
          ? files(`${dir}${entry.name}/`)
          : entry.name.endsWith('.json') && entry.name !== 'strokes.json' && !dir.startsWith('i18n')
            ? [`${dir}${entry.name}`]
            : [],
    )
  for (const file of files('')) scan(read(file), file)
  for (const hit of found) problems.push(`Bentuk kata sifat い mustahil: ${hit}`)
  console.log(`Bentuk kata sifat い mustahil: ${found.size}.`)

  // Ungkapan sangkal tetap (なければなりません, てはいけません, かもしれません) tidak punya bentuk positif: pengecoh
  // boleh salah arti, tetapi bukan bahasa Jepang yang tidak ada (G44).
  const fixed =
    /(なければ|なくては)(なり|いけ)(ます|ました)|(て|(?<=ん)で)はいけ(ます|ました)|かもしれ(ます|ました)/
  const fixedFound = new Set()
  const scanFixed = (value, where) => {
    if (typeof value === 'string') {
      if (fixed.test(value)) fixedFound.add(`${where}: ${value}`)
    } else if (Array.isArray(value)) value.forEach((v) => scanFixed(v, where))
    else if (value && typeof value === 'object')
      Object.values(value).forEach((v) => scanFixed(v, where))
  }
  for (const file of files('')) scanFixed(read(file), file)
  for (const hit of fixedFound) problems.push(`Bentuk sangkal tetap mustahil: ${hit}`)
  console.log(`Bentuk sangkal tetap mustahil: ${fixedFound.size}.`)
}

// Urutan lain soal susun kalimat (L06) tidak boleh memindah kepingan melewati klausa bawahan (〜たあとで、/〜て、):
// isi setiap klausa (sampai keping bertanda koma) harus sama dengan urutan bakunya.
{
  const clauses = (tokens) => {
    const out = []
    let current = []
    for (const token of tokens) {
      current.push(token)
      if (token.includes('、')) {
        out.push(current.toSorted().join('|'))
        current = []
      }
    }
    return out.join('/')
  }
  // Urutan yang ditinjau satu per satu (Paw N2) boleh memindah topik atau keterangan melewati koma. Selain itu gagal.
  const curated = JSON.parse(
    readFileSync(new URL('../tools/content-generator/urutan_sah.json', import.meta.url), 'utf8'),
  )
  const listed = (name, exercise, order) =>
    Number(name.slice(4, -5)) >= curated.mulai_paw &&
    curated.kalimat[exercise.tokens.join('')]?.includes(order.join(''))
  const tiles = (tokens) => tokens.toSorted().join('|')
  // Kata waktu tanpa partikel boleh di depan topik (毎朝母は…) atau sesudah objek (水を毎日…). Urutan itu juga benar,
  // jadi soal susun harus menerimanya; tulis di urutan_sah.json.
  const TIME =
    /^(毎朝|まいあさ|まいばん|毎晩|毎日|まいにち|毎週|まいしゅう|毎月|明日|あした|今日|きょう|きのう|昨日|今朝|けさ|今晩|こんばん|来週|先週|来月|先月|来年|らいねん|去年|きょねん|ときどき|いつも)$/
  // Kata seberapa sering boleh sebelum atau sesudah objeknya: あまり魚を食べません dan 魚をあまり食べません.
  const OFTEN = /^(あまり|よく|ときどき|いつも)$/
  const missingTimeOrder = (tokens, orders) => {
    if (tokens.some((token) => token.includes('、'))) return null
    const often = tokens.findIndex((token, i) => OFTEN.test(token) && tokens[i + 2] === 'を')
    if (often >= 0 && !orders.some((order) => order.includes(`を${tokens[often]}`)))
      return `${tokens[often]} sesudah objek`
    const topic = tokens.indexOf('は')
    const at = tokens.findIndex((token) => TIME.test(token))
    if (
      at < 0 ||
      /^(は|が|に|の|も|を|から|まで|です|でした|だ|だった|だっけ)$/.test(tokens[at + 1] ?? 'だ')
    )
      return null
    if (topic >= 0 && topic < at && !/時$/.test(tokens[topic - 1]))
      return orders.some((order) => order.startsWith(tokens[at])) ? null : `${tokens[at]} di depan`
    return at === 0 && topic < 0 && tokens.includes('を') && !orders.length
      ? `${tokens[at]} sesudah objek`
      : null
  }
  const lines = new Set()
  const crossed = new Set()
  for (const name of readdirSync(new URL('../content/', import.meta.url)))
    if (/^paw-\d+\.json$/.test(name))
      for (const step of read(name).steps ?? [])
        for (const exercise of step.exercises ?? [])
          for (const order of exercise.alternatives ?? [])
            if (
              exercise.tokens &&
              clauses(order) !== clauses(exercise.tokens) &&
              !listed(name, exercise, order)
            )
              crossed.add(`${name} ${exercise.key}: ${order.join('')}`)
  for (const hit of crossed) problems.push(`Urutan lain lintas klausa: ${hit}`)
  for (const name of readdirSync(new URL('../content/', import.meta.url)))
    if (/^paw-\d+\.json$/.test(name) && Number(name.slice(4, -5)) >= curated.mulai_paw)
      for (const step of read(name).steps ?? [])
        for (const exercise of step.exercises ?? []) {
          if (!exercise.tokens) continue
          const jp = exercise.tokens.join('')
          lines.add(jp)
          const orders = (exercise.alternatives ?? []).map((order) => order.join(''))
          for (const order of exercise.alternatives ?? [])
            if (tiles(order) !== tiles(exercise.tokens))
              problems.push(`Urutan lain memakai keping berbeda: ${name} ${exercise.key}`)
          for (const order of curated.kalimat[jp] ?? [])
            if (!orders.includes(order))
              problems.push(`Urutan sah belum diterima: ${name} ${exercise.key}: ${order}`)
          const missing =
            Number(name.slice(4, -5)) <= 168 && missingTimeOrder(exercise.tokens, orders)
          if (missing)
            problems.push(`Urutan waktu belum diterima: ${name} ${exercise.key}: ${missing}`)
        }
  for (const jp of Object.keys(curated.kalimat))
    if (!lines.has(jp)) problems.push(`urutan_sah.json: kalimat tidak dipakai soal susun: ${jp}`)
  console.log(`Urutan lain lintas klausa: ${crossed.size}.`)
}

// G44 (Pedoman): soal cacat tidak pernah boleh lolos, di kota mana pun dan tanpa pengecualian Cetak Biru.
{
  const { stale, stray, given, near } = checkG44()
  const label = (q) => `${q.pawId} ${q.step}#${q.session + 1} ${q.exercise.key}`
  for (const q of stale)
    problems.push(`G44 soal isian materi lama (lebih dari 6 Paw sebelumnya): ${label(q)}`)
  for (const q of stray)
    problems.push(`G44 pengecoh tidak mirip jawaban: ${label(q)} (${q.pair.join(' / ')})`)
  for (const q of given)
    problems.push(`G44 jawaban ketahuan dari satu kata: ${label(q)} (${q.reason})`)
  for (const q of near)
    problems.push(`G44 dua pilihan artinya hampir sama: ${label(q)} (${q.pair.join(' / ')})`)
  console.log(
    `Pemeriksaan G44: ${stale.length} soal isian lama, ${stray.length} pengecoh tidak mirip, ${given.length} jawaban ketahuan dari satu kata, ${near.length} pilihan yang artinya hampir sama.`,
  )
}

// G46 (Pedoman): soal pilih kalimat rapi dan konsisten (butir 1 sampai 5), gagal keras seperti G44.
{
  const found = checkG46()
  for (const f of found)
    problems.push(`G46 butir ${f.rule}: ${f.paw} ${f.step} ${f.key} (${f.detail})`)
  console.log(`Pemeriksaan G46: ${found.length} soal pilih kalimat tidak rapi.`)
}

// G47 (Pedoman): soal isian Paw menutup bagian pola yang dilatih, dari tabel kurasi pola_isian.json, gagal keras.
const fillFit = await loadFit()
const fillReadingOf = await loadFillReading()
{
  const found = checkG47(fillFit)
  for (const f of found.problems) problems.push(`G47 ${f}`)
  console.log(
    `Pemeriksaan G47: ${found.rows} baris tabel, ${found.checked} soal isian Paw ${found.fromPaw} ke atas dari tabel, ${found.problems.length} masalah; ${found.legacy} soal isian sebelum Paw ${found.fromPaw} belum bertabel.`,
  )
}

// G47 (Pedoman), bacaan potongan kalimat: bagian sebelum dan sesudah rumpang soal isian Paw dan soal pilih Latihan soal
// dibaca seperti kalimat utuhnya, bukan seperti kanji tunggal (買っ dari 買って tampil か, bukan ばい), gagal keras.
{
  const found = checkFillReading(fillReadingOf)
  for (const f of found.problems) problems.push(`G47 bacaan potongan: ${f}`)
  console.log(
    `Pemeriksaan G47 bacaan potongan: ${found.checked} soal berkanji di sekitar rumpang, ${found.problems.length} bacaan salah.`,
  )
}

// Latihan partikel di Ulangan > Pola: kalimat Paw N5 dengan satu partikel ditutup, gagal keras.
{
  const found = checkParticles({
    fit: fillFit,
    reading: fillReadingOf,
    kanaOf,
    clips: recordedClips,
  })
  for (const f of found.problems) problems.push(`Latihan partikel ${f}`)
  console.log(
    `Pemeriksaan Latihan partikel: ${found.rows} soal, ${found.particles} partikel, ${found.problems.length} masalah.`,
  )
}

// Bacaan kanji di semua teks (kana, furigana, dan suara) sudah dicocokkan dengan kamus lewat tools/voice/bacaan.py.
{
  const found = await checkReadings()
  problems.push(...found.problems)
  console.log(
    `Pemeriksaan bacaan: ${found.checked} teks berkanji, ${found.problems.length} belum dicocokkan.`,
  )
}

// G44 (Pedoman) untuk soal tab Huruf dan Kata yang disusun saat sesi dibuka: tanpa pengecoh yang ikut benar.
{
  for (const locale of ['id', 'en']) {
    const found = checkPractice(await loadPractice(locale))
    for (const f of found.problems) problems.push(`G44 latihan Huruf/Kata (${locale}): ${f}`)
    console.log(
      `Pemeriksaan latihan Huruf dan Kata (${locale}): ${found.checked} soal pilihan dari sesi kana, kanji, dan kata, ${found.problems.length} masalah.`,
    )
  }
}

// G45 (Pedoman): kalimat Paw berkanji seperti tulisan Jepang biasa, dengan bacaan yang pasti.
{
  const { misread, unread, kana } = checkG45(kanaOf)
  for (const q of unread) problems.push(`G45 kanji tanpa bacaan: ${q.pawId} ${q.jp} (${q.reading})`)
  for (const q of misread)
    problems.push(
      `G45 bacaan berbeda: ${q.pawId} ${q.jp} dibaca ${q.reading}, seharusnya ${q.expected}`,
    )
  for (const q of kana)
    problems.push(
      `G45 kanji yang sudah diajarkan ditulis kana: ${q.pawId} ${q.jp} (${q.word}, seharusnya ${q.spelling})`,
    )
  console.log(
    `Pemeriksaan G45: ${unread.length} kanji tanpa bacaan, ${misread.length} bacaan berbeda, ${kana.length} kanji ditulis kana.`,
  )
}

// Keping soal susun dibacakan sendiri saat diketuk, jadi bacaannya harus sama dengan bacaan di kalimat utuhnya
// (日は berdiri sendiri terbaca にちは, di 寒い日は terbaca ひ). Mulai Paw N2; keping kanji tanpa bacaan dilewati.
{
  const plain = (text) => text.replace(/[、。？！\s]/g, '')
  const wrong = new Set()
  for (const name of readdirSync(new URL('../content/', import.meta.url)))
    if (/^paw-\d+\.json$/.test(name) && Number(name.slice(4, -5)) >= 169)
      for (const step of read(name).steps ?? [])
        for (const { tokens } of step.exercises ?? []) {
          if (!tokens) continue
          const parts = tokens.map((token) => plain(kanaOf(token)))
          if (parts.some((part) => /[一-鿿々]/.test(part))) continue
          if (parts.join('') !== plain(kanaOf(tokens.join(''))))
            wrong.add(`${name} ${tokens.join(' ')}`)
        }
  for (const hit of wrong) problems.push(`Bacaan keping susun berbeda dari kalimatnya: ${hit}`)
  console.log(`Bacaan keping susun N2: ${wrong.size} berbeda dari kalimatnya.`)
}

for (const problem of blueprint.problems) problems.push(`Cetak biru kota: ${problem}`)
console.log(`Cetak biru kota: ${blueprint.problems.length} pelanggaran.`)

{
  // Kata sifat い yang tetap memakai い sebelum く (大きいくなります): bentuknya harus 大きくなります.
  const adjKu = /\p{Script=Han}いく(?:な[りるっかい]|て)/u
  const found = new Set()
  const walk = (value, file) => {
    if (typeof value === 'string') {
      if (adjKu.test(value)) found.add(`${file}: ${value}`)
    } else if (Array.isArray(value)) value.forEach((entry) => walk(entry, file))
    else if (value && typeof value === 'object')
      Object.values(value).forEach((entry) => walk(entry, file))
  }
  for (const file of readdirSync(new URL('../content/', import.meta.url)).filter((name) =>
    name.endsWith('.json'),
  ))
    walk(read(file), file)
  for (const entry of found) problems.push(`Kata sifat い salah bentuk (いく): ${entry}`)
}

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log('Konten valid.')

// Tahap Hiroshima 3 ke atas dan Okayama diharapkan punya surat; sisanya ditambah bertahap (PRD Tegami langkah 8).
const noLetter = stagesJson.stages.filter(
  (stage) =>
    (stage.city === 'okayama' || (stage.city === 'hiroshima' && stage.number >= 3)) &&
    !letterStages.has(stage.id),
)
if (noLetter.length)
  console.warn(
    `Peringatan: ${noLetter.length} tahap belum punya surat (${noLetter.map((stage) => stage.id).join(', ')}).`,
  )

// Teks yang belum diterjemahkan tetap tampil dalam bahasa Indonesia, jadi cukup peringatan.
if (english.missing.length)
  console.warn(
    `Peringatan: ${english.missing.length} teks belum ada di content/i18n/en.json (${english.missing
      .slice(0, 5)
      .map(([text]) => text)
      .join(', ')}).`,
  )

// Pertemuan kata (landasan kurikulum bagian 7): kata baru dipakai di minimal 3 sesi (pelajaran atau ulangan
// unit) dalam 12 sesi sejak dikenalkan, sama dengan RECYCLE_WINDOW di generator. Masih peringatan.
const seenAt = new Map()
let clock = 0
for (const meta of mainUnits) {
  const unit = read(`units/${meta.id}.json`)
  const sessions = [...unit.lessons.flatMap((lesson) => lesson.sessions), unit.test]
  for (const session of sessions) {
    for (const question of session?.questions ?? [])
      for (const id of question.items ?? []) {
        if (!id.startsWith('vocab:')) continue
        const seen = seenAt.get(id) ?? []
        if (seen.at(-1) !== clock) seen.push(clock)
        seenAt.set(id, seen)
      }
    clock += 1
  }
}
const thinWords = [...seenAt]
  .filter(([, seen]) => seen.filter((at) => at - seen[0] <= 12).length < 3)
  .map(([id]) => id.slice(6))
if (thinWords.length)
  console.warn(
    `Peringatan: ${thinWords.length} kata muncul di kurang dari 3 sesi dalam 12 sesi sejak dikenalkan (${thinWords.slice(0, 6).join(', ')}).`,
  )

// Pedoman G20 (docs/Pedoman_Kurikulum_atum.md): kata tunjuk setia, prompt satu frasa untuk 〜です, dan satu teks
// Indonesia satu kalimat Jepang per kota. Masih peringatan; generator menolak kota `strict` (tools/content-generator/pedoman.py).
{
  const KOSOADO = /これ|それ|あれ|この|その|あの|ここ(?!のつ)|そこ|あそこ|こちら|そちら|あちら/
  const KOSOADO_ID = /\b(ini|itu|sini|situ|sana)\b/i
  const pairs = []
  const cityOf = new Map(
    stagesJson.stages.flatMap((stage) => stage.units.map((u) => [u.id, stage.city])),
  )
  const oneWord = []
  for (const meta of mainUnits) {
    const unit = read(`units/${meta.id}.json`)
    for (const session of unit.lessons.flatMap((lesson) => lesson.sessions)) {
      for (const q of session.questions ?? []) {
        const p = q.prompt ?? {}
        let jp, id
        if (q.type === 'L06' && p.id && !p.jp) {
          jp = (q.tokens ?? []).join('')
          id = p.id
          if (id.split(/\s+/).length <= 2 && q.tokens?.at(-1) === 'です' && !q.context)
            oneWord.push(`${meta.id}: ${id} → ${jp}`)
        } else if (q.type === 'L03' && p.jp && q.answer && /[ぁ-んァ-ヶ一-龯]{3,}/.test(p.jp)) {
          jp = p.jp
          id = q.answer
        } else if (
          q.type === 'L04' &&
          p.id &&
          !p.jp &&
          q.layout !== 'picture' &&
          !q.instruction?.startsWith('Ubah')
        ) {
          jp = q.answer
          id = p.id
        }
        if (jp && id && /[。？]$/.test(jp)) pairs.push([meta.id, jp, id])
      }
    }
  }
  const mismatched = pairs.filter(([, jp, id]) => KOSOADO.test(jp) !== KOSOADO_ID.test(id))
  const texts = new Map()
  for (const [unit, jp, id] of pairs) {
    const key = `${cityOf.get(unit)}|${id.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '')}`
    texts.set(key, new Set([...(texts.get(key) ?? []), jp]))
  }
  const dupes = [...texts].filter(([, set]) => set.size > 1)
  if (mismatched.length)
    console.warn(
      `Peringatan: ${mismatched.length} soal dengan kata tunjuk tidak setia (contoh: ${mismatched
        .slice(0, 2)
        .map(([, jp, id]) => `${jp} / ${id}`)
        .join('; ')}).`,
    )
  if (oneWord.length)
    console.warn(
      `Peringatan: ${oneWord.length} soal susun dengan prompt satu frasa untuk 〜です (contoh: ${oneWord[0]}).`,
    )
  if (dupes.length)
    console.warn(
      `Peringatan: ${dupes.length} teks Indonesia dipakai untuk lebih dari satu kalimat Jepang per kota.`,
    )
}

const latsolProblems = checkLatsol()
if (latsolProblems.length) {
  console.error(
    `Galat Latihan soal (${latsolProblems.length}):\n  ${latsolProblems.slice(0, 20).join('\n  ')}`,
  )
  process.exitCode = 1
}

const kotobaN3Problems = checkKotobaN3(recordedClips)
if (kotobaN3Problems.length) {
  console.error(
    `Galat Kotoba N3 (${kotobaN3Problems.length}):\n  ${kotobaN3Problems.slice(0, 20).join('\n  ')}`,
  )
  process.exitCode = 1
}

// Klip suara: hanya peringatan, karena membuat klip butuh kunci Azure Speech (npm run voice).
// Aturan kunci sama dengan voiceKey di src/domain/voice.ts.
const voiceIndex = 'src/assets/voice/index.json'
if (existsSync(voiceIndex)) {
  const clips = JSON.parse(readFileSync(voiceIndex, 'utf8')).clips
  // Teks berkanji tanpa klip sendiri diputar dari klip teks kana aslinya (plainOf) atau bacaannya (kanaOf),
  // sama dengan contentService.
  const pairs = (list) =>
    list.filter(([jp, kana]) => kana && jp !== kana).sort((a, b) => b[0].length - a[0].length)
  const swap = (list) => (text) => list.reduce((out, [jp, kana]) => out.split(jp).join(kana), text)
  const plainOf = swap(
    pairs([
      ...itemList
        .filter((item) => item.kanjiFrom)
        .map((item) => [item.kanji ?? item.jp, item.kana]),
      ...read('glossary.json')
        .filter((entry) => entry.form)
        .map((entry) => [entry.jp, entry.kana]),
    ]),
  )
  const kanaOf = swap(
    pairs([
      ...read('glossary.json').map((entry) => [entry.jp, entry.kana]),
      ...itemList.map((item) => [item.kanji ?? item.jp, item.kana]),
    ]),
  )
  // Baris cerita bergambar hanya punya klip suara kucing yang mengucapkannya (kunci berawalan `atum|` dan sejenisnya).
  // `audioText` cerita ditulis tanpa tanda baca, sedangkan klipnya dibuat dari kalimat aslinya, jadi 、 dan 。 diabaikan.
  const bare = (key) => key.replace(/^[a-z]+\|/, '').replace(/[、。]/g, '')
  const voiced = new Set(Object.keys(clips).flatMap((key) => [bare(key), bare(kanaOf(key))]))
  const hasClip = (key) =>
    voiced.has(bare(key)) || voiced.has(bare(plainOf(key))) || voiced.has(bare(kanaOf(key)))
  const missing = new Set()
  const walk = (value, field) => {
    // Nama kota hanya untuk papan stasiun, tidak dibacakan.
    if (field === 'on' || field === 'kun' || field === 'cities') return
    // Huruf di tab Huruf tidak diberi suara (sama dengan scripts/voice/texts.mjs).
    if (value && typeof value === 'object' && !Array.isArray(value) && value.type === 'kana') return
    if (typeof value === 'string') {
      const text = value.trim()
      if (!/[\u3040-\u30ff\u4e00-\u9fff]/.test(text) || /[A-Za-z〜~]/.test(text)) return
      // Kata satu suku kata dan kanji tunggal tanpa bacaan sengaja tanpa suara (sama dengan scripts/voice/texts.mjs).
      if (/^[っッー]+$/.test(text) || isSilent(text)) return
      const key = text.replace(/\s+/g, '').replace(/[。．.！!]+$/, '')
      if (!hasClip(key)) missing.add(text)
    } else if (Array.isArray(value)) value.forEach((item) => walk(item, field))
    else if (value && typeof value === 'object')
      Object.entries(value).forEach(([key, item]) => walk(item, key))
  }
  const files = (dir) =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory()
        ? entry.name === 'i18n'
          ? []
          : files(`${dir}/${entry.name}`)
        : // Papan kota sengaja tidak dibacakan, seperti papan sungguhan.
          entry.name.endsWith('.json') &&
            !entry.name.startsWith('strokes') &&
            entry.name !== 'signs.json'
          ? [`${dir}/${entry.name}`]
          : [],
    )
  // Surat dibacakan per kalimat isi (bukan per paragraf utuh) dengan suara pengirimnya, dan {nama}さん direkam
  // sebagai あなた (spokenSentence di src/domain/letters.ts, sama dengan scripts/voice/texts.mjs). Bagian surat lain
  // (pembuka, tanda tangan, soal) tidak bersuara. Kalimat surat tanpa klip suara pengirimnya adalah galat: pemutar
  // surat akan melompatinya.
  const letterMissing = []
  const walkLetters = (letters) => {
    for (const letter of letters) {
      const speaker =
        letter.id === 'surat-h9' ? 'mochi' : letter.sender === 'bersama' ? 'atum' : letter.sender
      for (const sheet of letter.sheets)
        for (const para of sheet.paras) {
          if (para.kind !== 'body') continue
          for (const sentence of para.jp.match(/[^。？！]+[。？！]?/g) ?? []) {
            const spoken = sentence.replaceAll('{nama}さん', 'あなた').trim()
            // Sama dengan clipFor di audioService: teks asli, teks kana aslinya, lalu bacaannya.
            const keys = [spoken, plainOf(spoken), kanaOf(spoken)].map(
              (text) => `${speaker}|${text.replace(/\s+/g, '').replace(/[。．.！!]+$/, '')}`,
            )
            if (!keys.some((key) => key in clips)) letterMissing.push(`${letter.id}: ${spoken}`)
          }
        }
    }
  }
  for (const file of files('content'))
    if (file.endsWith('letters.json')) walkLetters(JSON.parse(readFileSync(file, 'utf8')).letters)
    else if (file.endsWith('stories.json'))
      // Cerita memutar `jp` dengan suara kucing; audioText tidak dibunyikan, jadi tidak diperiksa.
      walk(
        JSON.parse(readFileSync(file, 'utf8'), (key, value) =>
          key === 'audioText' ? undefined : value,
        ),
      )
    // Daftar kata serapan hanya acuan pemeriksa; simulasi dan latsol diperiksa bagian mendengarnya secara ketat di bawah
    // (pilihan pengecoh baca/tulis kanji di sana memang tidak pernah dibacakan).
    else if (
      !file.endsWith('kana.json') &&
      !file.endsWith('paw-01.json') &&
      !file.endsWith('kana-loanwords.json') &&
      !file.endsWith('kotoba-n3.json') &&
      !/\/(?:simulasi-n\d|latsol-n\d|contoh-jft|simulasi-jft)\.json$/.test(file)
    )
      walk(JSON.parse(readFileSync(file, 'utf8')))
  // Bagian mendengar simulasi N5, N4, dan N3 diputar sekali tanpa teks, jadi setiap baris rekaman dan pilihan yang diucapkan wajib
  // punya klip dengan suara pembicaranya (sama dengan scripts/voice/texts.mjs); `guide` memakai suara soal pelajaran.
  const clipKey = (text, who) => {
    const key = text.replace(/\s+/g, '').replace(/[。．.！!]+$/, '')
    return who === 'guide' ? key : `${who}|${key}`
  }
  for (const set of [
    'simulasi-n5.json',
    'simulasi-n4.json',
    'simulasi-n3.json',
    'simulasi-n2.json',
  ].flatMap((file) => read(file).sets))
    for (const question of set.sections.mendengar ?? []) {
      const lines = [
        ...(question.audio ?? []).map((line) => clipKey(line.jp, line.who)),
        ...(question.spoken ? question.choices.map((choice) => clipKey(choice, 'me')) : []),
      ]
      for (const key of lines) if (!(key in clips)) letterMissing.push(`${question.id}: ${key}`)
    }
  for (const section of [
    ...read('contoh-jft.json').sections,
    ...read('simulasi-jft.json').sets.flatMap((set) => set.sections),
  ])
    for (const question of section.questions)
      for (const { who, jp } of question.audio ?? [])
        if (!(clipKey(jp, who) in clips)) letterMissing.push(`${question.id}: ${clipKey(jp, who)}`)
  // Latihan soal mendengar bisa diulang dan diperlambat: tiap kalimat wajib punya klip biasa dan pelan.
  for (const file of ['latsol-n5.json', 'latsol-n4.json', 'latsol-n3.json', 'latsol-n2.json'])
    for (const question of read(file).pools.mendengar)
      for (const line of question.audio ?? [])
        for (const slow of [false, true]) {
          // Sama dengan clipFor di audioService: teks asli, teks kana aslinya, lalu bacaan kananya.
          const keys = [line.jp, playerKanaOf(line.jp)].map(
            (text) => `${slow ? 'slow:' : ''}${clipKey(text, line.who)}`,
          )
          if (!keys.some((key) => key in clips || hasClip(key)))
            letterMissing.push(`${question.id}: ${keys[0]}`)
        }
  if (letterMissing.length) {
    console.error(
      `Galat: ${letterMissing.length} kalimat surat atau rekaman mendengar tanpa klip suara (${letterMissing.slice(0, 5).join(' | ')}). Jalankan npm run voice.`,
    )
    process.exitCode = 1
  }
  if (missing.size)
    console.warn(
      `Peringatan: ${missing.size} teks belum punya klip suara (${[...missing].slice(0, 5).join(', ')}). Jalankan npm run voice.`,
    )
}

// Papan jalan tidak boleh punya duplikat jp dan artinya harus wajar dalam bahasa Indonesia.
{
  const signs = JSON.parse(readFileSync('content/signs.json', 'utf8')).signs ?? []
  const seenSigns = new Set()
  const dupSigns = []
  for (const sign of signs) {
    if (seenSigns.has(sign.jp)) dupSigns.push(sign.jp)
    seenSigns.add(sign.jp)
  }
  if (dupSigns.length) {
    console.error(`Galat: duplikat papan di content/signs.json (${dupSigns.join(', ')}).`)
    process.exitCode = 1
  }
}

// Salinan lisensi yang disajikan halaman Tentang harus sama dengan berkas sumbernya di akar repo.
for (const [source, copy] of [
  ['LICENSE', 'public/licenses/atum-code.txt'],
  ['LICENSE-ASSETS.md', 'public/licenses/atum-assets.txt'],
]) {
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
  if (read(source) !== read(copy)) {
    console.error(`Galat: ${copy} berbeda dari ${source}. Salin ulang: cp ${source} ${copy}`)
    process.exitCode = 1
  }
}

// Titik tengah tidak dipakai di konten dan teks antarmuka: maksudnya kabur dan ikut diucapkan mesin suara. Dua pilihan
// dipisah koma (なな、しち). N2 yang masih terkunci dikecualikan sampai dibuka.
{
  const LOCKED = /^(paw-(169|1[7-9]\d|2\d\d)|simulasi-n2)\.json$/
  const lockedTitles = new Set()
  const dotted = []
  const scan = (value, where, sink) => {
    if (typeof value === 'string') {
      if (/[・·]/.test(value)) sink(value, where)
    } else if (value && typeof value === 'object')
      for (const [key, inner] of Object.entries(value)) {
        if (/[・·]/.test(key)) sink(key, where)
        scan(inner, where, sink)
      }
  }
  const all = readdirSync('content', { recursive: true }).filter((name) => name.endsWith('.json'))
  const load = (name) => JSON.parse(readFileSync(`content/${name}`, 'utf8'))
  for (const name of all.filter((name) => LOCKED.test(name)))
    scan(load(name), name, (text) => lockedTitles.add(text))
  for (const name of all.filter((name) => !LOCKED.test(name)))
    scan(load(name), `content/${name}`, (text, where) => {
      if (!lockedTitles.has(text)) dotted.push(`${where}: ${text}`)
    })
  for (const name of ['src/strings/id.ts', 'src/strings/en.ts'])
    scan(readFileSync(name, 'utf8').split('\n'), name, (text, where) =>
      dotted.push(`${where}: ${text.trim()}`),
    )
  if (dotted.length) {
    console.error(`Galat: ${dotted.length} teks memakai titik tengah, ganti dengan koma:`)
    for (const line of dotted.slice(0, 20)) console.error(`  ${line}`)
    process.exitCode = 1
  }
}
