import type {
  CitySign,
  Course,
  ExamContent,
  Item,
  KanaTable,
  KanaHint,
  KanjiHint,
  StrokeData,
  UnitContent,
} from '@/domain/content'
import type { ChatScript } from '@/domain/chat'
import type { Story } from '@/domain/story'
import type { ExamQuestion, ExamSectionId, JftSample, SimulationContent } from '@/domain/examMode'
import type { LatsolContent } from '@/domain/latsol'
import { hasKanji, tokenize, type Gloss } from '@/domain/hints'
import { tileDictionary } from '@/domain/fillReading'
import { kanaToRomaji } from '@/domain/romaji'
import { paw01, pawWordId } from '@/domain/paw01'
import { paw02, paw02WordId } from '@/domain/paw02'
import { coursePawWordId, pawCourse } from '@/domain/pawCourse'
import { taughtReading } from '@/domain/kanjiMeaningAudio'
import { kanjiReadingMap } from '@/domain/readingLetters'
import { isOneMora, moraLetter } from '@/domain/voice'
import glossaryJson from '../../../content/glossary.json'
import courseJson from '../../../content/stages.json'
import itemsJson from '../../../content/items.json'
import kanaJson from '../../../content/kana.json'
import signsJson from '../../../content/signs.json'
import chatUnitsJson from '../../../content/chat-units.json'
import storyTitlesById from 'virtual:atum-story-titles'
import type { LetterScript } from '@/domain/letters'
import type { ContentService } from '../types'
import { contentTranslator, type ContentTranslator, type Dictionary } from './contentLocale'
import { localeService } from './localeService'

const unitFiles = import.meta.glob<{ default: UnitContent }>('../../../content/units/*.json')
const examFiles = import.meta.glob<{ default: ExamContent }>('../../../content/exams/*.json')

export type EnDictBucket =
  | 'units'
  | 'exams'
  | 'tickets'
  | 'chats'
  | 'letters'
  | 'stories'
  | 'latsol-n5'
  | 'latsol-n4'
  | 'latsol-n3'
  | 'latsol-n2'
  | 'kotoba-n3'

/** Isi pelajaran ditulis dalam bahasa Indonesia; bahasa lain diterjemahkan dari kamusnya saat dimuat. */
const mergedDict: Record<string, string> | null =
  localeService.locale === 'en' ? { ...(await import('virtual:atum-en-dict/core')).default } : null

const translator: ContentTranslator | null = mergedDict ? contentTranslator(mergedDict) : null
const loadedBuckets = new Set<EnDictBucket>()
const loadingBuckets = new Map<EnDictBucket, Promise<boolean>>()

function loadEnDictBucket(bucket: EnDictBucket): Promise<{ default: Dictionary }> {
  switch (bucket) {
    case 'units':
      return import('virtual:atum-en-dict/units')
    case 'exams':
      return import('virtual:atum-en-dict/exams')
    case 'tickets':
      return import('virtual:atum-en-dict/tickets')
    case 'chats':
      return import('virtual:atum-en-dict/chats')
    case 'letters':
      return import('virtual:atum-en-dict/letters')
    case 'stories':
      return import('virtual:atum-en-dict/stories')
    case 'latsol-n5':
      return import('virtual:atum-en-dict/latsol-n5')
    case 'latsol-n4':
      return import('virtual:atum-en-dict/latsol-n4')
    case 'latsol-n3':
      return import('virtual:atum-en-dict/latsol-n3')
    case 'latsol-n2':
      return import('virtual:atum-en-dict/latsol-n2')
    case 'kotoba-n3':
      return import('virtual:atum-en-dict/kotoba-n3')
  }
}

export async function ensureEnDict(bucket: EnDictBucket): Promise<boolean> {
  if (!mergedDict) return false
  if (loadedBuckets.has(bucket)) return true
  const pending = loadingBuckets.get(bucket)
  if (pending) return pending
  const work = loadEnDictBucket(bucket)
    .then((mod) => {
      Object.assign(mergedDict, mod.default)
      loadedBuckets.add(bucket)
      return true
    })
    .catch(() => false)
    .finally(() => {
      loadingBuckets.delete(bucket)
    })
  loadingBuckets.set(bucket, work)
  return work
}

export function translateContentText(text: string): string {
  if (!mergedDict) return text
  return Object.hasOwn(mergedDict, text) ? mergedDict[text] || text : text
}

export async function translateExam(
  exam: ExamContent,
  bucket: 'tickets' | 'exams' = 'tickets',
): Promise<ExamContent> {
  if (!translator) return exam
  return (await ensureEnDict(bucket)) ? translator.exam(exam) : exam
}

export const course = (
  translator ? translator.course(courseJson as unknown as Course) : courseJson
) as Course
const isParticleHomograph = (reading: string) =>
  isOneMora(reading) && moraLetter(reading, true) !== reading

export const itemList = (itemsJson as unknown as Item[]).map((raw) => {
  const item = translator ? translator.item(raw) : raw
  // Kanji dengan bacaan satu suku kata yang homograf partikel (mis. 歯 → は) diputar lewat kanjinya agar tidak dibaca わ.
  if (
    item.type === 'kanji' &&
    item.audioText &&
    hasKanji(item.jp) &&
    isParticleHomograph(item.audioText)
  ) {
    return { ...item, kana: item.kana ?? item.audioText, audioText: item.jp }
  }
  return item
})
/** Paw terakhir kota N5 (Hiroshima). */
const N5_LAST_PAW = 48
/** Paw pertama kota N3 (Osaka). */
const N3_FIRST_PAW = 97
const n5PawWordIds = new Set<string>([
  ...paw01.words.map((word) => pawWordId(word.key)),
  ...paw02.words.map((word) => paw02WordId(word.key)),
  ...pawCourse
    .filter(({ id: pawId }) => Number(pawId.slice('paw-'.length)) <= N5_LAST_PAW)
    .flatMap(({ words }) => words.map((word) => coursePawWordId(word.key))),
])
const pawItems = [
  ...paw01.words.map((word) => ({ word, id: pawWordId(word.key) })),
  ...paw02.words.map((word) => ({ word, id: paw02WordId(word.key) })),
  ...pawCourse.flatMap(({ id: pawId, words }) =>
    words.map((word) => ({
      word,
      id: coursePawWordId(word.key),
      // Kartu kata N3 & N2 (Paw 97–264) memakai bentuk kanji dengan furigana untuk kanji yang belum dipelajari (Pedoman G45).
      kanji:
        Number(pawId.slice('paw-'.length)) >= N3_FIRST_PAW
          ? word.spellings?.find((spelling) => hasKanji(spelling))
          : undefined,
    })),
  ),
].map(
  ({
    word,
    id,
    kanji,
  }: {
    word: { jp: string; meaning: { id: string; en: string } }
    id: string
    kanji?: string
  }): Item => {
    const disambiguate = Boolean(kanji) && isParticleHomograph(word.jp)
    return {
      id,
      type: 'vocab',
      jp: word.jp,
      audioText: disambiguate ? kanji! : word.jp,
      ...(disambiguate ? { kana: word.jp } : {}),
      meaning: word.meaning[localeService.locale],
      ...(kanji ? { kanji } : {}),
    }
  },
)
export const kanaTable = kanaJson as unknown as KanaTable
/** Judul cerita bergambar unit (tugas 22), tersedia tanpa memuat isi ceritanya. */
export function storyTitleOf(unitId: string): string | undefined {
  const title = Object.hasOwn(storyTitlesById, unitId) ? storyTitlesById[unitId] : undefined
  return title && translateContentText(title)
}

let stories: Story[] = []
let loadingStories: Promise<void> | null = null

/** Memuat isi semua cerita; rute cerita menunggunya sebelum tampil, dan `storyOf` membacanya. */
export function loadStories(): Promise<void> {
  loadingStories ??= Promise.all([import('../../../content/stories.json'), ensureEnDict('stories')])
    .then(([content, dictReady]) => {
      const source = content.default.stories as unknown as Story[]
      stories = translator && dictReady ? source.map(translator.story) : source
      // Kamus yang gagal dimuat dicoba lagi saat cerita dibuka berikutnya.
      if (translator && !dictReady) loadingStories = null
    })
    .catch((error: unknown) => {
      loadingStories = null
      throw error
    })
  return loadingStories
}

/** Id unit yang punya naskah obrolan (content/chat-units.json). */
export const chatUnitIds: ReadonlySet<string> = new Set(chatUnitsJson.units)

export function storyOf(unitId: string): Story | undefined {
  return stories.find((story) => story.unit === unitId)
}

/** Papan kota untuk soal baca papan di tab Huruf (Kanji di Jalan). */
export const citySigns: CitySign[] = signsJson.signs.map((sign) =>
  translator ? translator.sign(sign) : sign,
)

export const itemsById: Record<string, Item> = Object.fromEntries(
  [...itemList, ...pawItems].map((item) => [item.id, item]),
)

/** Kamus khusus sesi dan kilat kana: semua huruf plus kosakata N5 saja (`paw-01` sampai `paw-48`). */
export const kanaItemsById: Record<string, Item> = Object.fromEntries(
  [...itemList, ...pawItems]
    .filter((item) => item.type !== 'vocab' || n5PawWordIds.has(item.id))
    .map((item) => [item.id, item]),
)

const glossary = new Map<string, Gloss>([
  ...(glossaryJson as (Gloss & { jp: string })[]).map((entry): [string, Gloss] => [
    entry.jp,
    translator ? translator.gloss(entry) : entry,
  ]),
  ...itemList
    .filter((item) => item.type === 'vocab' && !item.letter)
    .flatMap((item): [string, Gloss][] =>
      [item.jp, ...(item.kanji ? [item.kanji] : [])].map((jp) => [
        jp,
        {
          romaji: item.romaji ?? '',
          meaning: item.meaning ?? '',
          id: item.id,
          ...(item.kana && item.kana !== jp ? { kana: item.kana } : {}),
        },
      ]),
    ),
])

// Kata yang kini ditulis dengan kanji tetap muncul dalam kana di unit sebelum kanjinya diajarkan
// (げつようび untuk 月曜日), jadi bentuk kananya juga dikenali sebagai kata. Satu huruf dilewati karena
// bentrok dengan partikel.
for (const item of itemList) {
  if (item.type !== 'vocab' || item.letter || !item.kana || item.kana.length < 2) continue
  if (glossary.has(item.kana) || !hasKanji(item.jp)) continue
  glossary.set(item.kana, { romaji: item.romaji ?? '', meaning: item.meaning ?? '', id: item.id })
}

/**
 * Bentuk kanji dari kata yang dikenalkan dalam kana (今日 dari きょう, 好きです dari すきです), panjang dulu.
 * Rekaman suara dibuat dari teks aslinya, jadi teks berkanji dicari lagi lewat bentuk kananya.
 */
const kanaForms = [
  ...itemList
    .filter((item) => item.kanjiFrom && item.kana)
    .map((item) => [item.kanji ?? item.jp, item.kana ?? ''] as const),
  ...(glossaryJson as { jp: string; kana?: string; form?: boolean }[])
    .filter((entry) => entry.form && entry.kana)
    .map((entry) => [entry.jp, entry.kana ?? ''] as const),
].sort((a, b) => b[0].length - a[0].length)

/** Teks dengan bentuk kanji dikembalikan ke kana aslinya (今日は休みです jadi きょうはやすみです). */
export function plainOf(text: string): string {
  if (!hasKanji(text)) return text
  return kanaForms.reduce(
    (out, [jp, kana]) => (out.includes(jp) ? out.split(jp).join(kana) : out),
    text,
  )
}

export function wordReadingOf(word: string): string | undefined {
  return glossary.get(word)?.kana
}

/**
 * Mendaftarkan bacaan kata paket malas (seperti Kotoba N3) ke glosarium suara (`kanaOf`) dan tampilan
 * (`displayGlossary`) tanpa menimpa entri kurikulum inti yang sudah ada.
 */
export function registerWordReading(jp: string, gloss: Gloss): void {
  if (!glossary.has(jp)) glossary.set(jp, gloss)
  if (!displayGlossary.has(jp)) displayGlossary.set(jp, gloss)
}

/** Bacaan on dan kun tiap kanji, untuk membagi furigana kelompok kanji per huruf. */
export const kanjiReadings = kanjiReadingMap(itemList)

/** Kamus tampilan juga memuat bacaan kanji tunggal, bukan bacaan kata contohnya. */
export const displayGlossary = new Map<string, Gloss>([
  ...itemList
    .filter((item) => item.type === 'kanji' && kanjiReadings.get(item.jp)?.length)
    .map((item): [string, Gloss] => [
      item.jp,
      {
        romaji: '',
        meaning: item.meaning ?? '',
        id: item.id,
        kana: kanjiReadings.get(item.jp)?.[0],
      },
    ]),
  ...glossary,
  ...(course.cities ?? []).map((city): [string, Gloss] => [
    city.kanji,
    { romaji: '', meaning: city.name, kana: city.kana },
  ]),
])

/** Bacaan untuk satu kanji yang tampil sendirian: ikut kata yang mengajarkannya. Potongan kalimat tetap memakai kamus. */
export function loneKanjiReading(text: string): string | undefined {
  const id = displayGlossary.get(text)?.id
  const item = id?.startsWith('kanji:') ? itemsById[id] : undefined
  return item && taughtReading(item)?.kana
}

/**
 * Kamus untuk suara: ditambah bacaan kana kata berkanji (かようび untuk 火曜日) supaya teks kana di
 * `audioText` tidak dipotong jadi partikel. Bacaan satu huruf dilewati karena bentrok dengan partikel. Entri `display`
 * hanya untuk furigana: kalau ikut memotong, rekaman suara pelan yang sudah diperiksa jadi tidak cocok lagi.
 */
const displayOnly = new Set(
  (glossaryJson as { jp: string; display?: boolean }[])
    .filter((entry) => entry.display)
    .map((entry) => entry.jp),
)
const spokenGlossary = [...glossary].filter(([jp]) => !displayOnly.has(jp))
export const speechGlossary = new Map<string, Gloss>([
  ...spokenGlossary.flatMap(([, gloss]): [string, Gloss][] =>
    gloss.kana && gloss.kana.length > 1 && !glossary.has(gloss.kana) ? [[gloss.kana, gloss]] : [],
  ),
  ...spokenGlossary,
])

/** Kanji yang diajarkan, dari huruf ke id butir SRS-nya. */
export const kanjiChars = new Map(
  itemList.filter((item) => item.type === 'kanji').map((item) => [item.jp, item.id]),
)

/** Bacaan kana sebuah teks: kata berkanji diganti bacaannya, untuk suara dan romaji. */
export function kanaOf(text: string): string {
  if (!hasKanji(text)) return text
  return tokenize(text, glossary)
    .map((segment) => segment.gloss?.kana ?? segment.text)
    .join('')
}

const kanaByJp = new Map(
  itemList.filter((item) => item.type === 'kana').map((item) => [item.jp, item]),
)

export function romajiOf(kana: string): string | undefined {
  return kanaByJp.get(kana)?.romaji
}

/** Huruf beraksara sama dengan `like` yang bunyinya `romaji`, misalnya "zu" untuk soal み menjadi ず. */
export function kanaOfRomaji(romaji: string, like: string): string | undefined {
  const script = kanaByJp.get(like)?.id.split(':')[1]
  for (const item of kanaByJp.values())
    if (item.romaji === romaji && item.id.split(':')[1] === script) return item.jp
  return undefined
}

const PUNCTUATION = /^[.,?!]+$/

export function readingOf(text: string): string {
  const single = romajiOf(text)
  if (single) return single
  let out = ''
  for (const segment of tokenize(text, glossary)) {
    const piece = (segment.gloss?.romaji ?? kanaToRomaji(segment.text)).trim()
    if (!piece) continue
    out += PUNCTUATION.test(piece) || !out ? piece : ` ${piece}`
  }
  return out.replace(/\s*([.,?!])/g, '$1').replace(/([,])(?=\S)/g, '$1 ')
}

export const kanaTexts = new Set(
  itemList.filter((item) => item.type === 'kana').map((item) => item.jp),
)

export const kanaChars = new Map(
  itemList
    .filter((item) => item.type === 'kana' && [...item.jp].length === 1)
    .map((item) => [item.jp, item.id]),
)

const pictured = itemList.filter((item) => item.type === 'vocab' && item.emoji)
// Kata yang kemudian ditulis dengan kanji (がっこう jadi 学校) tetap bergambar di soal lama yang memakai kananya.
const pictureByJp = new Map([
  ...pictured.flatMap((item) =>
    item.kana && item.kana !== item.jp && !pictured.some((other) => other.jp === item.kana)
      ? [[item.kana, item.emoji ?? ''] as const]
      : [],
  ),
  ...pictured.map((item) => [item.jp, item.emoji ?? ''] as const),
  ...pictured.flatMap((item) => (item.kanji ? [[item.kanji, item.emoji ?? ''] as const] : [])),
])

export function pictureOf(jp: string): string | undefined {
  return pictureByJp.get(jp)
}

type Dua = { id: string; en: string }
type JftFile = {
  id: string
  sections: {
    id: ExamSectionId
    questions: (Omit<ExamQuestion, 'ask' | 'why' | 'labels' | 'pictureLabel'> & {
      ask?: Dua
      why: Dua
      labels?: Dua[]
      pictureLabel?: Dua
    })[]
  }[]
}

/** Soal JFT-Basic menyimpan kedua bahasa di berkasnya, tanpa kamus terjemahan. */
function localJft(file: JftFile): JftSample {
  const { locale } = localeService
  return {
    id: file.id,
    sections: file.sections.map((section) => ({
      ...section,
      questions: section.questions.map((question) => ({
        ...question,
        ask: question.ask?.[locale],
        why: question.why[locale],
        labels: question.labels?.map((label) => label[locale]),
        pictureLabel: question.pictureLabel?.[locale],
      })),
    })),
  }
}

export const contentService: ContentService = {
  async getCourse() {
    return course
  },
  async getUnit(unitId) {
    const loader = unitFiles[`../../../content/units/${unitId}.json`]
    if (!loader) return null
    const [{ default: unit }, dictReady] = await Promise.all([loader(), ensureEnDict('units')])
    return translator && dictReady ? translator.unit(unit) : unit
  },
  async getItems() {
    return itemsById
  },
  async getKanaTable() {
    return kanaTable
  },
  async getStrokes(kind = 'kana') {
    const data =
      kind === 'kanji'
        ? await import('../../../content/strokes-kanji.json')
        : await import('../../../content/strokes.json')
    return data.default as StrokeData
  },
  async getKanaHints() {
    const data = await import('../../../content/kana-hints.json')
    return data.default as unknown as Record<string, KanaHint>
  },
  async getKanjiHints() {
    const data = await import('../../../content/kanji-hints.json')
    return data.default as unknown as Record<string, KanjiHint>
  },
  async getExam(examId) {
    const loader = examFiles[`../../../content/exams/${examId}.json`]
    if (!loader) return null
    const [{ default: exam }, dictReady] = await Promise.all([loader(), ensureEnDict('exams')])
    return translator && dictReady ? translator.exam(exam) : exam
  },
  async getSimulation(level = 'N5') {
    const content =
      level === 'N2'
        ? await import('../../../content/simulasi-n2.json')
        : level === 'N3'
          ? await import('../../../content/simulasi-n3.json')
          : level === 'N4'
            ? await import('../../../content/simulasi-n4.json')
            : await import('../../../content/simulasi-n5.json')
    return content.default as SimulationContent
  },
  async getJftSample() {
    const { default: sample } = await import('../../../content/contoh-jft.json')
    return localJft(sample as JftFile)
  },
  async getJftSimulation() {
    const { default: simulation } = await import('../../../content/simulasi-jft.json')
    return { ...simulation, sets: (simulation.sets as JftFile[]).map(localJft) }
  },
  async getLatsol(level = 'N5') {
    const loader =
      level === 'N2'
        ? import('../../../content/latsol-n2.json')
        : level === 'N3'
          ? import('../../../content/latsol-n3.json')
          : level === 'N4'
            ? import('../../../content/latsol-n4.json')
            : import('../../../content/latsol-n5.json')
    const bucket: EnDictBucket =
      level === 'N2'
        ? 'latsol-n2'
        : level === 'N3'
          ? 'latsol-n3'
          : level === 'N4'
            ? 'latsol-n4'
            : 'latsol-n5'
    // Dalam mode bahasa Indonesia, `whyEn` tidak ditampilkan, jadi kamus bahasa Inggris tidak dimuat.
    const [content, dictReady] = await Promise.all([loader, ensureEnDict(bucket)])
    const latsol = content.default as unknown as LatsolContent
    return translator && dictReady ? translator.latsol(latsol, true) : latsol
  },
  async getChats() {
    const [content, dictReady] = await Promise.all([
      import('../../../content/chats.json'),
      ensureEnDict('chats'),
    ])
    const { chats } = content.default as unknown as {
      chats: ChatScript[]
    }
    return translator && dictReady ? chats.map(translator.chat) : chats
  },
  async getLetters() {
    const [content, dictReady] = await Promise.all([
      import('../../../content/letters.json'),
      ensureEnDict('letters'),
    ])
    const { letters } = content.default as unknown as {
      letters: LetterScript[]
    }
    return translator && dictReady ? letters.map(translator.letter) : letters
  },
}

const TILE_END = /[。？！?!]+$/

/** Kamus ubin soal susun dari kalimat jawabannya, termasuk ubin yang tanda akhirnya dipindah ke garis jawaban. */
export const sentenceTiles = (tokens: readonly string[]): ReadonlyMap<string, Gloss> =>
  tileDictionary(
    tokens.map((token) => token.replace(TILE_END, '')),
    tileDictionary(tokens, displayGlossary, kanjiReadings),
    kanjiReadings,
  )

/** Teks yang dibunyikan saat ubin diketuk: sama dengan furigananya, jadi 人 di 五人 berbunyi にん, bukan ひと. */
export function tileSpeech(token: string, tiles: ReadonlyMap<string, Gloss>): string {
  const bare = token.replace(TILE_END, '')
  const kana = hasKanji(bare) ? tiles.get(bare)?.kana : undefined
  return kana && kana !== kanaOf(bare) ? kana : token
}
