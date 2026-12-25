// Pemeriksa suara: teks Jepang yang benar-benar diputar pemutar Paw, obrolan kucing, dan papan kanji tidak boleh tanpa
// rekaman, dan setiap teks di texts.json harus sudah punya klip. Dijalankan bersama npm run check:content.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { createServer } from 'vite'
import { classifyVoiceClip, VOICE_BUCKETS, VOICE_BUCKET_SET } from './buckets.mjs'

const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'error',
})
const { setVoiceIndex } = await server.ssrLoadModule('/src/services/local/voicePack.ts')
setVoiceIndex(JSON.parse(readFileSync('src/assets/voice/index.json', 'utf8')))
const { voiceSource } = await server.ssrLoadModule('/src/services/local/audioService.ts')
const { coursePawWords } = await server.ssrLoadModule('/src/domain/pawCourse.ts')
const { pawCourseFull } = await server.ssrLoadModule('/src/domain/pawCourseFull.ts')
const { pawExams } = await server.ssrLoadModule('/src/screens/lesson/pawExam.ts')
const { coursePawQuestions, paw01Questions, paw02Questions } = await server.ssrLoadModule(
  '/src/screens/lesson/pawQuestions.ts',
)
const { paw01 } = await server.ssrLoadModule('/src/domain/paw01.ts')
const { paw02 } = await server.ssrLoadModule('/src/domain/paw02.ts')
const { readingVersion } = await server.ssrLoadModule('/src/domain/quietMode.ts')
const { speaksChoices } = await server.ssrLoadModule('/src/domain/exerciseAudio.ts')
const { isOneMora, isSilent, moraLetter, voiceKey } =
  await server.ssrLoadModule('/src/domain/voice.ts')
const { listenSteps } = await server.ssrLoadModule('/src/domain/examMode.ts')
const { bucketsForCity, bucketsForLevel, bucketsForStage, bucketsForUnitOrPaw } =
  await server.ssrLoadModule('/src/domain/voiceBuckets.ts')
const { itemSound } = await server.ssrLoadModule('/src/domain/itemSound.ts')
const { sentenceTiles, tileSpeech } = await server.ssrLoadModule(
  '/src/services/local/contentService.ts',
)
await server.close()

const read = (file) => JSON.parse(readFileSync(file, 'utf8'))
const JP = /[぀-ヿ一-鿿]/
const missing = new Map()
let checked = 0
const add = (where, text, from, speaker) => {
  if (typeof text !== 'string' || !JP.test(text) || /[A-Za-z〜~]/.test(text)) return
  checked++
  if (voiceSource(text, speaker) === 'missing') missing.set(`${where}: ${text}`, from)
}

// Mode tanpa suara: setiap soal dengar di Paw harus punya bentuk bacanya.
const soundOnly = []
const checkReadable = (id, questions) => {
  for (const q of questions)
    if (q.type === 'L02' && !readingVersion(q, {})) soundOnly.push(`${id} ${q.id}: ${q.audioText}`)
}
for (const step of paw01.steps) checkReadable('paw-01', paw01Questions(step))
for (const step of paw02.steps) checkReadable('paw-02', paw02Questions(step))

for (const paw of pawCourseFull) {
  for (const step of paw.steps) {
    const questions = coursePawQuestions(paw, step)
    checkReadable(paw.id, questions)
    for (const q of questions) {
      const prompt = q.prompt ?? {}
      add(`${q.type} soal`, prompt.audioText ?? prompt.jp, paw.id)
      add(`${q.type} audio`, q.audioText, paw.id)
      // Isian yang menutup bagian pola (G47) tidak dibacakan saat diketuk, jadi pilihannya tidak butuh klip.
      if (speaksChoices(q))
        for (const choice of q.choices ?? []) add(`${q.type} pilihan`, choice, paw.id)
      if (q.type === 'L06' && !('jp' in prompt)) {
        const tiles = sentenceTiles(q.tokens)
        for (const tile of [...q.tokens, ...(q.distractors ?? [])]) {
          add('L06 ubin', tileSpeech(tile, tiles), paw.id)
        }
      }
      for (const pair of q.pairs ?? []) for (const side of pair) add('L05 pasangan', side, paw.id)
      for (const line of q.lines ?? []) add(`${q.type} baris`, line.audioText ?? line.jp, paw.id)
    }
    for (const card of step.cards) {
      if ('words' in card)
        for (const key of card.words)
          add('kartu kata', coursePawWords[key]?.audioText ?? coursePawWords[key]?.jp, paw.id)
      if ('examples' in card)
        for (const example of card.examples)
          add('contoh pola', example.audioText ?? example.jp, paw.id)
    }
  }
}
for (const exam of Object.values(pawExams)) {
  for (const q of exam.questions) {
    if (q.type === 'L02') add('ujian L02', q.audioText, exam.id)
    else if (q.type === 'L03' && !q.sign)
      add('ujian L03', q.prompt?.audioText ?? q.prompt?.jp, exam.id)
  }
}
for (const chat of read('content/chats.json').chats)
  for (const turn of chat.turns ?? []) {
    add('obrolan', turn.prompt?.jp, chat.unit, 'atum')
    for (const choice of turn.choices ?? [])
      add('obrolan pilihan', typeof choice === 'string' ? choice : choice.jp, chat.unit, 'me')
  }
for (const item of read('content/items.json'))
  if (item.type === 'kanji') {
    const sound = itemSound(item)
    add('papan kanji', sound.text, item.id, sound.speaker)
    for (const word of item.words ?? []) add('kata kanji', word.kana, item.id)
  }
if (existsSync('content/kotoba-n3.json')) {
  for (const theme of read('content/kotoba-n3.json').themes ?? []) {
    for (const word of theme.words ?? []) {
      add('kotoba-n3 kata', word.audioText ?? word.kana, `${theme.id}/${word.key}`)
      if (word.example?.kana) add('kotoba-n3 contoh', word.example.kana, `${theme.id}/${word.key}`)
    }
  }
}
for (const entry of read('src/domain/bukuPawManifest.json')) {
  for (const word of entry.vocab ?? []) {
    const speaker =
      word.kanji && isOneMora(word.jp) && moraLetter(word.jp, true) !== word.jp ? 'kana' : undefined
    if (!speaker && isSilent(word.jp)) continue
    add('buku paw kata', word.jp, entry.pawId, speaker)
  }
  for (const pattern of entry.patterns ?? [])
    for (const example of pattern.examples ?? []) add('buku paw contoh', example.jp, entry.pawId)
  for (const line of entry.dialog?.lines ?? []) add('buku paw dialog', line.jp, entry.pawId)
}
for (const book of read('src/domain/bukuJftManifest.json')) {
  const words = book.groups.flatMap((group) => group.words)
  for (const line of [...words, ...words.map((word) => word.example), ...book.phrases])
    add('buku jft', line.kana, book.id)
  for (const line of [...book.dialog, ...book.listening.flatMap((question) => question.lines)])
    add('buku jft', line.kana, book.id, line.who === 'guide' ? undefined : line.who)
}
for (const file of ['contoh-jft', 'simulasi-jft']) {
  const exam = read(`content/${file}.json`)
  for (const section of exam.sections ?? exam.sets.flatMap((set) => set.sections))
    for (const q of section.questions)
      for (const step of listenSteps(q)) add(file, step.text, q.id, step.speaker)
}

const clips = read('src/assets/voice/index.json').clips
// Pastikan setiap klip yang diputar sebuah rute berada di ember indeks yang benar-benar dimuat rute tersebut
// (termasuk pilihan bersuara simulasi/latsol seperti `me|おだいじに` di `simulasi-n5`).
const bucketMisses = []
const checkBucket = (route, allowed, text, speaker, allowSlow = true) => {
  if (typeof text !== 'string' || !JP.test(text) || isSilent(text)) return
  const own = speaker && speaker !== 'kana' ? speaker : undefined
  for (const slow of allowSlow ? [false, true] : [false]) {
    let key = own ? voiceKey(text, slow, own) : voiceKey(text, slow)
    if (!(key in clips) && own) key = voiceKey(text, slow)
    const range = clips[key]
    if (!range) continue
    const bucket = classifyVoiceClip(key, range[0])
    if (!VOICE_BUCKET_SET.has(bucket) || !allowed.includes(bucket)) {
      bucketMisses.push(`${route} [${key} -> ${bucket}]`)
    }
  }
}

for (const section of [
  ...read('content/contoh-jft.json').sections,
  ...read('content/simulasi-jft.json').sets.flatMap((set) => set.sections),
])
  for (const q of section.questions)
    for (const step of listenSteps(q))
      checkBucket(`jft:${q.id}`, bucketsForLevel('N4', 'simulasi'), step.text, step.speaker, false)

for (const level of ['N5', 'N4', 'N3', 'N2']) {
  const simBuckets = bucketsForLevel(level, 'simulasi')
  const sim = read(`content/simulasi-${level.toLowerCase()}.json`)
  for (const set of sim.sets ?? [])
    for (const section of Object.values(set.sections ?? {}))
      if (Array.isArray(section))
        for (const q of section)
          for (const step of listenSteps(q))
            checkBucket(
              `simulasi-${level.toLowerCase()}:${q.id}`,
              simBuckets,
              step.text,
              step.speaker,
              false,
            )
  for (const section of Object.values(sim.samples ?? {}))
    for (const q of Array.isArray(section) ? section : [section])
      if (q && typeof q === 'object')
        for (const step of listenSteps(q))
          checkBucket(
            `contoh-${level.toLowerCase()}:${q.id ?? 'sample'}`,
            simBuckets,
            step.text,
            step.speaker,
            false,
          )

  const latsolBuckets = bucketsForLevel(level, 'latsol')
  const latsol = read(`content/latsol-${level.toLowerCase()}.json`)
  for (const pool of Object.values(latsol.pools ?? {}))
    if (Array.isArray(pool))
      for (const q of pool)
        for (const step of listenSteps(q))
          checkBucket(
            `latsol-${level.toLowerCase()}:${q.id}`,
            latsolBuckets,
            step.text,
            step.speaker,
            false,
          )
}
for (const paw of pawCourseFull) {
  const allowed = bucketsForUnitOrPaw(paw.id)
  for (const step of paw.steps) {
    for (const q of coursePawQuestions(paw, step)) {
      const prompt = q.prompt ?? {}
      checkBucket(paw.id, allowed, prompt.audioText ?? prompt.jp)
      checkBucket(paw.id, allowed, q.audioText)
      if (speaksChoices(q))
        for (const choice of q.choices ?? []) checkBucket(paw.id, allowed, choice)
      if (q.type === 'L06' && !('jp' in prompt))
        for (const tile of [...q.tokens, ...(q.distractors ?? [])])
          checkBucket(paw.id, allowed, tile)
      for (const pair of q.pairs ?? []) for (const side of pair) checkBucket(paw.id, allowed, side)
      for (const line of q.lines ?? []) checkBucket(paw.id, allowed, line.audioText ?? line.jp)
    }
    for (const card of step.cards) {
      if ('words' in card)
        for (const key of card.words)
          checkBucket(paw.id, allowed, coursePawWords[key]?.audioText ?? coursePawWords[key]?.jp)
      if ('examples' in card)
        for (const example of card.examples)
          checkBucket(paw.id, allowed, example.audioText ?? example.jp)
    }
  }
}
for (const exam of Object.values(pawExams)) {
  const cityMatch = /^paw-([a-z]+)-tahap-\d+/.exec(exam.id)
  const allowed = cityMatch ? [...bucketsForCity(cityMatch[1]), 'exams'] : VOICE_BUCKETS
  for (const q of exam.questions ?? []) {
    if (q.type === 'L02') checkBucket(exam.id, allowed, q.audioText, undefined, false)
    else if (q.type === 'L03' && !q.sign)
      checkBucket(exam.id, allowed, q.prompt?.audioText ?? q.prompt?.jp, undefined, false)
  }
}
for (const file of readdirSync('content/exams')) {
  const exam = read(`content/exams/${file}`)
  const match = /tahap-(\d+)/.exec(file)
  const allowed = match ? bucketsForStage(match[1]) : VOICE_BUCKETS
  for (const q of exam.questions ?? []) {
    checkBucket(file, allowed, q.audioText ?? q.prompt?.audioText ?? q.prompt?.jp, undefined, false)
    if (speaksChoices(q))
      for (const choice of q.choices ?? []) checkBucket(file, allowed, choice, undefined, false)
  }
}
for (const chat of read('content/chats.json').chats) {
  const allowed = bucketsForUnitOrPaw(chat.unit)
  for (const turn of chat.turns ?? []) {
    for (const mascot of ['atum', 'miko', 'ace', 'mochi'])
      checkBucket(`chat:${chat.unit}`, allowed, turn.prompt?.jp, mascot)
    for (const choice of turn.choices ?? [])
      checkBucket(
        `chat:${chat.unit}`,
        allowed,
        typeof choice === 'string' ? choice : choice.jp,
        'me',
      )
  }
}
for (const story of read('content/stories.json').stories) {
  const allowed = bucketsForUnitOrPaw(story.unit)
  for (const panel of story.panels ?? story.pages ?? []) {
    checkBucket(`story:${story.unit}`, allowed, panel.audioText ?? panel.jp, panel.speaker)
    for (const line of panel.lines ?? [])
      checkBucket(`story:${story.unit}`, allowed, line.audioText ?? line.jp, line.speaker)
  }
}
for (const entry of read('src/domain/bukuPawManifest.json')) {
  const allowed = bucketsForUnitOrPaw(entry.pawId)
  for (const word of entry.vocab ?? []) checkBucket(`buku:${entry.pawId}`, allowed, word.jp)
  for (const pattern of entry.patterns ?? [])
    for (const example of pattern.examples ?? [])
      checkBucket(`buku:${entry.pawId}`, allowed, example.jp)
  for (const line of entry.dialog?.lines ?? []) checkBucket(`buku:${entry.pawId}`, allowed, line.jp)
}
for (const file of readdirSync('content/units')) {
  const unit = read(`content/units/${file}`)
  const allowed = bucketsForUnitOrPaw(unit.id ?? file.replace(/\.json$/, ''))
  for (const lesson of unit.lessons ?? []) {
    for (const q of lesson.questions ?? []) {
      const prompt = q.prompt ?? {}
      checkBucket(`unit:${file}`, allowed, prompt.audioText ?? prompt.jp)
      checkBucket(`unit:${file}`, allowed, q.audioText)
      if (speaksChoices(q))
        for (const choice of q.choices ?? []) checkBucket(`unit:${file}`, allowed, choice)
    }
  }
}
for (const item of read('content/items.json')) {
  if (item.type !== 'hiragana' && item.type !== 'katakana' && item.type !== 'kana') continue
  for (const text of [
    item.jp,
    item.kana,
    item.audioText,
    ...(item.words ?? []).map((w) => w.kana ?? w.jp),
  ])
    checkBucket(`kana:${item.id}`, ['core'], text)
}
if (existsSync('content/kotoba-n3.json')) {
  const kn3Allowed = bucketsForLevel('N3', 'kotoba-n3')
  for (const theme of read('content/kotoba-n3.json').themes ?? []) {
    for (const word of theme.words ?? []) {
      const spokenWord = word.audioText ?? word.kana
      checkBucket(`kotoba-n3:${theme.id}/${word.key}`, kn3Allowed, spokenWord)
      if (word.example?.kana)
        checkBucket(`kotoba-n3:${theme.id}/${word.key}:ex`, kn3Allowed, word.example.kana)
    }
  }
}

// texts.json hanya ada setelah npm run voice (tidak ikut git), jadi bagian ini dilewati di CI.
const unvoiced = existsSync('scripts/voice/texts.json')
  ? read('scripts/voice/texts.json').filter((entry) => !(entry.key in clips))
  : []

if (missing.size) {
  console.error(
    `Galat: ${missing.size} teks yang diputar tidak punya rekaman (${[...missing]
      .slice(0, 5)
      .map(([text, from]) => `${from} ${text}`)
      .join(
        ' | ',
      )}). Daftarkan di scripts/voice/pawPlayed.ts atau texts.mjs, lalu jalankan npm run voice.`,
  )
  process.exitCode = 1
}
if (unvoiced.length) {
  console.error(
    `Galat: ${unvoiced.length} teks di texts.json belum punya klip (${unvoiced
      .slice(0, 5)
      .map((entry) => entry.key)
      .join(', ')}). Jalankan npm run voice.`,
  )
  process.exitCode = 1
}
if (bucketMisses.length) {
  console.error(
    `Galat: ${bucketMisses.length} klip berada di luar ember rute (${bucketMisses.slice(0, 8).join(' | ')}). Tambahkan ke VOICE_CLIP_BUCKET_OVERRIDES di scripts/voice/buckets.mjs.`,
  )
  process.exitCode = 1
}
if (soundOnly.length) {
  console.error(
    `Galat: ${soundOnly.length} soal dengar tidak punya bentuk baca untuk mode tanpa suara (${soundOnly.slice(0, 8).join(' | ')}). Artinya diisi listen_meanings di tools/content-generator/build.py.`,
  )
  process.exitCode = 1
}
if (!process.exitCode)
  console.log(
    `Suara: ${checked} teks yang diputar semuanya punya klip dan cocok dengan ember rutenya.`,
  )
