// Pemeriksa suara: teks Jepang yang benar-benar diputar pemutar Paw, obrolan kucing, dan papan kanji tidak boleh jatuh
// ke suara perangkat, dan setiap teks di texts.json harus sudah punya klip. Dijalankan bersama npm run check:content.
import { existsSync, readFileSync } from 'node:fs'
import { createServer } from 'vite'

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
const { coursePawQuestions } = await server.ssrLoadModule('/src/screens/lesson/pawQuestions.ts')
const { speaksChoices } = await server.ssrLoadModule('/src/domain/exerciseAudio.ts')
const { isOneMora, isSilent, moraLetter } = await server.ssrLoadModule('/src/domain/voice.ts')
await server.close()

const read = (file) => JSON.parse(readFileSync(file, 'utf8'))
const JP = /[぀-ヿ一-鿿]/
const device = new Map()
let checked = 0
const add = (where, text, from, speaker) => {
  if (typeof text !== 'string' || !JP.test(text) || /[A-Za-z〜~]/.test(text)) return
  checked++
  if (voiceSource(text, speaker) === 'device') device.set(`${where}: ${text}`, from)
}

for (const paw of pawCourseFull) {
  for (const step of paw.steps) {
    for (const q of coursePawQuestions(paw, step)) {
      const prompt = q.prompt ?? {}
      add(`${q.type} soal`, prompt.audioText ?? prompt.jp, paw.id)
      add(`${q.type} audio`, q.audioText, paw.id)
      // Isian yang menutup bagian pola (G47) tidak dibacakan saat diketuk, jadi pilihannya tidak butuh klip.
      if (speaksChoices(q))
        for (const choice of q.choices ?? []) add(`${q.type} pilihan`, choice, paw.id)
      if (q.type === 'L06' && !('jp' in prompt))
        for (const tile of [...q.tokens, ...(q.distractors ?? [])]) add('L06 ubin', tile, paw.id)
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
  if (item.type === 'kanji') add('papan kanji', item.words?.[0]?.kana ?? item.audioText, item.id)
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

const clips = read('src/assets/voice/index.json').clips
// texts.json hanya ada setelah npm run voice (tidak ikut git), jadi bagian ini dilewati di CI.
const unvoiced = existsSync('scripts/voice/texts.json')
  ? read('scripts/voice/texts.json').filter((entry) => !(entry.key in clips))
  : []

if (device.size) {
  console.error(
    `Galat: ${device.size} teks yang diputar jatuh ke suara perangkat (${[...device]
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
if (!process.exitCode) console.log(`Suara: ${checked} teks yang diputar semuanya punya klip.`)
