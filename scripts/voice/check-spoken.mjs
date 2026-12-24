// Pemeriksa bunyi: teks Jepang yang diketuk harus berbunyi sama dengan bacaan yang tampil. Punya rekaman saja tidak
// cukup: ubin 人 di 五人 tertulis にん tetapi dulu memutar klip ひと, dan 歯 yang diketuk memutar partikel は (wa).
// Yang dibandingkan: bacaan tampil (furigana dan kana di layar) dengan bacaan klip yang dipilih audioService.
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'

const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'error',
})
const load = (path) => server.ssrLoadModule(path)
const read = (file) => JSON.parse(readFileSync(file, 'utf8'))
const { setVoiceIndex } = await load('/src/services/local/voicePack.ts')
setVoiceIndex(read('src/assets/voice/index.json'))
const { resolveVoiceClip } = await load('/src/services/local/audioService.ts')
const {
  displayGlossary,
  itemsById,
  kanaOf,
  kanaOfRomaji,
  kanaTexts,
  kanjiReadings,
  loneKanjiReading,
  sentenceTiles,
  tileSpeech,
} = await load('/src/services/local/contentService.ts')
const { readingLetters } = await load('/src/domain/readingLetters.ts')
const { resolveChoiceClickAudio } = await load('/src/domain/exerciseAudio.ts')
const { itemSound, wordSound } = await load('/src/domain/itemSound.ts')
const { kanjiMeaningPrompt } = await load('/src/domain/kanjiMeaningAudio.ts')
const { pawCourseFull } = await load('/src/domain/pawCourseFull.ts')
const { paw01 } = await load('/src/domain/paw01.ts')
const { paw02 } = await load('/src/domain/paw02.ts')
const { pawExams } = await load('/src/screens/lesson/pawExam.ts')
const { coursePawQuestions, paw01Questions, paw02Questions } = await load(
  '/src/screens/lesson/pawQuestions.ts',
)
await server.close()

const JP = /[ぁ-ヶ一-龯]/
const KANJI = /[一-龯々]/
const VOWELS = [
  ['あ', 'あかさたなはまやらわがざだばぱゃぁ'],
  ['い', 'いきしちにひみりぎじぢびぴぃ'],
  ['う', 'うくすつぬふむゆるぐずづぶぷゅぅ'],
  ['え', 'えけせてねへめれげぜでべぺぇ'],
  ['お', 'おこそとのほもよろをごぞどぼぽょぉ'],
]
/** Kana hiragana tanpa tanda baca, dengan ー ditulis sebagai vokalnya. */
const plain = (text) => {
  const kana = text
    .replace(/[ァ-ヶ]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 96))
    .replace(/[^ぁ-ゖー一-龯々]/g, '')
  let out = ''
  for (const char of kana)
    out +=
      char === 'ー' ? (VOWELS.find(([, row]) => row.includes(out.at(-1) ?? '-'))?.[0] ?? '') : char
  return out
}
/** Partikel は, へ, dan を memang berbunyi wa, e, dan o. */
const particle = (kana) => kana.replace('は', 'わ').replace('へ', 'え').replace('を', 'お')

const lettersOf = (words) =>
  words
    .flatMap((word) => word.units)
    .map((unit) => (unit.kind === 'kanji' ? (unit.kana ?? '？') : unit.text))
    .join('')
const shownOf = (text, dictionary = displayGlossary) =>
  loneKanjiReading(text) ?? lettersOf(readingLetters(text, dictionary, kanjiReadings))

let checked = 0
const problems = new Map()
function check(where, text, shown, played, speaker) {
  if (typeof played !== 'string' || !JP.test(played)) return
  checked++
  const clip = resolveVoiceClip(played, false, speaker)
  // Teks tanpa klip diperiksa check-played.mjs; dialog gabungan diputar per kalimat dari teks yang sama.
  const sound =
    clip === 'silent' ? '(diam)' : clip === 'missing' ? kanaOf(played) : kanaOf(clip.text)
  const wanted = plain(shown)
  const heard = plain(sound)
  const same = heard === wanted || (!KANJI.test(text) && heard === particle(wanted))
  if (!same) problems.set(`${text} tertulis ${shown}, berbunyi ${sound}`, where)
}

/** Kata di kalimat bisa diketuk satu per satu (HintText dan surat). */
function checkTaps(where, text) {
  if (typeof text !== 'string') return
  for (const word of readingLetters(text, displayGlossary, kanjiReadings)) {
    const { gloss, text: surface } = word.segment
    if (!gloss || !KANJI.test(surface)) continue
    const sound = wordSound(surface, gloss.kana)
    check(where, surface, lettersOf([word]), sound.text, sound.speaker)
  }
}

function checkQuestion(where, question) {
  const prompt = question.prompt ?? {}
  if (prompt.jp) {
    const item = itemsById[question.items?.[0]]
    const kanji =
      question.type === 'L03' && item?.type === 'kanji' && item.jp === prompt.jp
        ? kanjiMeaningPrompt(
            item,
            displayGlossary.get(prompt.jp)?.kana,
            (text) => typeof resolveVoiceClip(text) === 'object',
          )
        : undefined
    // Soal arti kanji sengaja memutar kata contohnya (今日 untuk 日); selain itu bunyinya bacaan hurufnya.
    if (!kanji)
      check(where, prompt.jp, prompt.kana ?? shownOf(prompt.jp), prompt.audioText ?? prompt.jp)
    checkTaps(where, prompt.jp)
  }
  for (const choice of question.choices ?? []) {
    if (typeof choice !== 'string' || !JP.test(choice)) continue
    const sound = resolveChoiceClickAudio({
      question,
      choice,
      aidAudio: true,
      muteChoiceAudio: false,
      isKanaText: (text) => kanaTexts.has(text),
      kanaOfRomaji,
    })
    if (sound) check(where, choice, shownOf(choice), sound.text, sound.speaker)
  }
  for (const [left] of question.pairs ?? [])
    if (JP.test(left))
      check(where, left, shownOf(left), left, kanaTexts.has(left) ? 'kana' : undefined)
  if (question.type === 'L06' && !prompt.jp) {
    const tiles = sentenceTiles(question.tokens)
    for (const tile of [...question.tokens, ...(question.distractors ?? [])])
      check(where, tile, shownOf(tile, tiles), tileSpeech(tile, tiles))
  }
}

for (const step of paw01.steps)
  for (const question of paw01Questions(step)) checkQuestion(`paw-01 ${question.id}`, question)
for (const step of paw02.steps)
  for (const question of paw02Questions(step)) checkQuestion(`paw-02 ${question.id}`, question)
for (const paw of pawCourseFull)
  for (const step of paw.steps) {
    for (const question of coursePawQuestions(paw, step))
      checkQuestion(`${paw.id} ${question.id}`, question)
    for (const card of step.cards)
      for (const example of card.examples ?? []) {
        check(paw.id, example.jp, shownOf(example.jp), example.audioText ?? example.jp)
        checkTaps(paw.id, example.jp)
      }
  }
for (const exam of Object.values(pawExams))
  for (const question of exam.questions) checkQuestion(question.id, question)
for (const item of Object.values(itemsById)) {
  if (item.type === 'pattern') continue
  const sound = itemSound(item)
  const shown = item.type === 'vocab' ? (item.kana ?? shownOf(item.jp)) : sound.text
  check(item.id, item.kanji ?? item.jp, shown, sound.text, sound.speaker)
}
for (const chat of read('content/chats.json').chats)
  for (const turn of chat.turns ?? []) {
    if (turn.prompt?.jp) check(chat.unit, turn.prompt.jp, shownOf(turn.prompt.jp), turn.prompt.jp)
    checkTaps(chat.unit, turn.prompt?.jp)
    for (const choice of turn.choices ?? []) {
      const text = typeof choice === 'string' ? choice : choice.jp
      if (JP.test(text)) check(chat.unit, text, shownOf(text), text, 'me')
    }
  }
for (const story of read('content/stories.json').stories)
  for (const line of story.panels.flatMap((panel) => panel.lines ?? [])) {
    check(story.unit, line.jp, shownOf(line.jp), line.jp, line.who)
    checkTaps(story.unit, line.jp)
  }
for (const letter of read('content/letters.json').letters)
  for (const para of letter.sheets.flatMap((sheet) => sheet.paras)) {
    for (const sentence of para.jp.match(/[^。？！]+[。？！]?/g) ?? [])
      check(letter.id, sentence, shownOf(sentence), sentence, letter.sender)
    checkTaps(letter.id, para.jp)
  }

if (problems.size) {
  console.error(
    `Galat: ${problems.size} teks berbunyi lain dari bacaan yang tampil (${[...problems]
      .slice(0, 8)
      .map(([text, where]) => `${where}: ${text}`)
      .join(' | ')}). Lihat tileSpeech di contentService.ts dan wordSound di itemSound.ts.`,
  )
  process.exitCode = 1
} else console.log(`Bunyi: ${checked} teks berbunyi sama dengan bacaan yang tampil.`)
