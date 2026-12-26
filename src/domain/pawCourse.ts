import pawIndex from '../../content/paw-index.json' with { type: 'json' }
import type { PawDrill, PawSession } from './pawDrill'
import { cityPassedOver, ticketPassed } from './city'
import { paw01, pawEvidence, pawWordId } from './paw01'
import { paw02, paw02WordId } from './paw02'
import type { ProgressDoc } from './progressModel'
import { expandChoonpu, katakanaToHiragana, toKana } from './romaji'
import { acceptWrittenForms } from './writtenForms'

type Text = { id: string; en: string }
export type CoursePawWord = {
  key: string
  jp: string
  meaning: Text
  extension?: boolean
  spellings?: string[]
}
/** `pattern` null: kalimat ini hanya memakai pola lama, bukan uji pola Paw-nya. */
export type CoursePawLine = { pattern: string | null; words: string[]; jp: string; meaning: Text }
type Card =
  | { words: string[] }
  | { carrier: string }
  | { pattern: string; title: string; use?: Text; body: Text; examples: CoursePawLine[] }
export type CoursePawWrite = {
  key: string
  kind: 'write'
  target: string
  prompt: Text
  accept: string[]
  example: string
  words: string[]
  cue?: Text
  context?: CoursePawLine
}
type Exercise =
  | CoursePawWrite
  | { key: string; kind: 'match'; words: string[] }
  | { key: string; kind: 'carrier'; target: string; chars: string[]; choices: string[] }
  | {
      key: string
      kind: 'read' | 'listen'
      lines: CoursePawLine[]
      choices: CoursePawLine[][]
      focus?: 'first'
    }
  | PawDrill
export type CoursePawStep = {
  key: string
  title: Text
  cards: Card[]
  exercises: Exercise[]
  sessions?: PawSession<Card>[]
}
export type CoursePaw = {
  id: string
  prev: string
  title: Text
  words: CoursePawWord[]
  carriers: {
    char: string
    word: string
    jp: string
    reading: string
    example?: { jp: string; kana: string; meaning: Text }
  }[]
  patterns: Record<string, { title: string; reason: Text }>
  steps: CoursePawStep[]
}

/** Kartu tanpa contoh dan penjelasan pola, seperti di indeks ringkas. */
export type CoursePawCardSummary =
  { words: string[] } | { carrier: string } | { pattern: string; title: string }
export type CoursePawStepSummary = {
  key: string
  title: Text
  cards: CoursePawCardSummary[]
  sessions: { cards: CoursePawCardSummary[] }[]
}
/**
 * Ringkasan satu Paw dari content/paw-index.json: kata, kanji, pola, dan langkah tanpa soal. Isi soal lengkap
 * dimuat saat Paw dibuka (`loadCoursePaw` di pawCourseLoad.ts), supaya aplikasi tidak memuat semua Paw sejak awal.
 */
export type CoursePawSummary = Omit<CoursePaw, 'steps'> & { steps: CoursePawStepSummary[] }

const summaries = pawIndex.paws as unknown as CoursePawSummary[]
const pawNumber = (id: string) => Number(id.slice('paw-'.length))
const pawRange = (first: number, last: number) =>
  summaries
    .filter(({ id }) => {
      const n = pawNumber(id)
      return n >= first && n <= last
    })
    .sort((a, b) => pawNumber(a.id) - pawNumber(b.id))

/** Fukuoka 24 Paw (1–24; Paw 1–2 punya modul sendiri). */
export const fukuokaPawCourse = pawRange(3, 24)
/** Hiroshima 24 Paw (25–48). */
export const hiroshimaPawCourse = pawRange(25, 48)
/** Okayama 24 Paw (49–72). */
export const okayamaPawCourse = pawRange(49, 72)
/** Kobe 24 Paw (73–96). */
export const kobePawCourse = pawRange(73, 96)
/** Osaka 24 Paw (97–120), kota N3 pertama. */
export const osakaPawCourse = pawRange(97, 120)
/** Kyoto 24 Paw (121–144), kota N3 kedua. */
export const kyotoPawCourse = pawRange(121, 144)
/** Nagoya 24 Paw (145–168), kota N3 ketiga. */
export const nagoyaPawCourse = pawRange(145, 168)
/** Shizuoka 24 Paw (169–192), kota N2 pertama. */
export const shizuokaPawCourse = pawRange(169, 192)
/** Yokohama 24 Paw (193–216), kota N2 kedua. */
export const yokohamaPawCourse = pawRange(193, 216)
/** Tokyo 24 Paw (217–240), kota N2 ketiga. */
export const tokyoPawCourse = pawRange(217, 240)
/** Sendai 24 Paw (241–264), kota N2 keempat. */
export const sendaiPawCourse = pawRange(241, 264)

export const pawCourse: CoursePawSummary[] = [
  ...fukuokaPawCourse,
  ...hiroshimaPawCourse,
  ...okayamaPawCourse,
  ...kobePawCourse,
  ...osakaPawCourse,
  ...kyotoPawCourse,
  ...nagoyaPawCourse,
  ...shizuokaPawCourse,
  ...yokohamaPawCourse,
  ...tokyoPawCourse,
  ...sendaiPawCourse,
]

const HIROSHIMA_FIRST_PAW = hiroshimaPawCourse[0]!.id
const OKAYAMA_FIRST_PAW = okayamaPawCourse[0]!.id
const KOBE_FIRST_PAW = kobePawCourse[0]!.id
const OSAKA_FIRST_PAW = osakaPawCourse[0]!.id
const KYOTO_FIRST_PAW = kyotoPawCourse[0]!.id
const NAGOYA_FIRST_PAW = nagoyaPawCourse[0]!.id
const SHIZUOKA_FIRST_PAW = shizuokaPawCourse[0]?.id ?? 'paw-169'
const YOKOHAMA_FIRST_PAW = yokohamaPawCourse[0]?.id ?? 'paw-193'
const TOKYO_FIRST_PAW = tokyoPawCourse[0]?.id ?? 'paw-217'
const SENDAI_FIRST_PAW = sendaiPawCourse[0]?.id ?? 'paw-241'

const wordIds = new Map<string, string>()
for (const { key } of [...paw01.words, ...paw02.words]) wordIds.set(key, paw02WordId(key))
for (const paw of pawCourse)
  for (const { key } of paw.words) wordIds.set(key, `vocab:${paw.id}:${key}`)

export const coursePawWords: Record<string, CoursePawWord> = Object.fromEntries(
  [...paw01.words, ...paw02.words, ...pawCourse.flatMap(({ words }) => words)].map((word) => [
    word.key,
    word,
  ]),
)
export const coursePawWordId = (key: string) => wordIds.get(key) ?? pawWordId(key)
export const coursePaw = (id: string) => pawCourse.find((paw) => paw.id === id)
export const nextPaw = (id: string) =>
  id === paw02.id ? pawCourse[0] : pawCourse[pawCourse.findIndex((paw) => paw.id === id) + 1]
/**
 * Paw pertama Hiroshima (`paw-25`) terbuka begitu pengguna punya akses ke Hiroshima (lulus `paw-24`,
 * lulus tes tiket `tiket-hiroshima`, selesai unit terakhir Fukuoka lama, atau sudah punya progres
 * Hiroshima dari tes penempatan/migrasi).
 */
export const hiroshimaPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', fukuokaPawCourse.at(-1)!.id)) ||
  ticketPassed(progress, 'hiroshima') ||
  progress.units['f-u16']?.status === 'completed' ||
  Object.keys(progress.units).some((id) => id.startsWith('h-u'))
/**
 * Paw pertama Okayama (`paw-49`) terbuka begitu pengguna punya akses ke Okayama (lulus `paw-48`,
 * lulus tes tiket `tiket-okayama`, selesai unit terakhir Hiroshima lama `h-u18`, atau sudah punya
 * progres Okayama lama `k2-u*` dari tes penempatan/migrasi).
 */
export const okayamaPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', hiroshimaPawCourse.at(-1)!.id)) ||
  ticketPassed(progress, 'okayama') ||
  progress.units['h-u18']?.status === 'completed' ||
  Object.keys(progress.units).some((id) => id.startsWith('k2-u'))
/**
 * Paw pertama Kobe (`paw-73`) terbuka begitu pengguna punya akses ke Kobe (lulus `paw-72`, lulus tes
 * tiket `tiket-kobe`, selesai unit terakhir Okayama lama `k2-u16`, atau sudah punya progres Kobe lama
 * `k4-u*` dari tes penempatan/migrasi).
 */
export const kobePawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', okayamaPawCourse.at(-1)!.id)) ||
  ticketPassed(progress, 'kobe') ||
  progress.units['k2-u16']?.status === 'completed' ||
  Object.keys(progress.units).some((id) => id.startsWith('k4-u'))
/** Paw pertama Osaka (`paw-97`) terbuka begitu pengguna lulus `paw-96` atau lulus tes tiket `tiket-osaka`. */
export const osakaPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', kobePawCourse.at(-1)!.id)) ||
  ticketPassed(progress, 'osaka')
/** Paw pertama Kyoto (`paw-121`) terbuka begitu pengguna lulus `paw-120` atau lulus tes tiket `tiket-kyoto`. */
export const kyotoPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', osakaPawCourse.at(-1)!.id)) ||
  ticketPassed(progress, 'kyoto')
/** Paw pertama Nagoya (`paw-145`) terbuka begitu pengguna lulus `paw-144` atau lulus tes tiket `tiket-nagoya`. */
export const nagoyaPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', kyotoPawCourse.at(-1)!.id)) ||
  ticketPassed(progress, 'nagoya')
/** Paw pertama Shizuoka (`paw-169`) terbuka begitu pengguna lulus `paw-168` atau lulus tes tiket `tiket-shizuoka`. */
export const shizuokaPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', nagoyaPawCourse.at(-1)!.id)) ||
  ticketPassed(progress, 'shizuoka')
/** Paw pertama Yokohama (`paw-193`) terbuka begitu pengguna lulus `paw-192` atau lulus tes tiket `tiket-yokohama`. */
export const yokohamaPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', shizuokaPawCourse.at(-1)?.id ?? 'paw-192')) ||
  ticketPassed(progress, 'yokohama')
/** Paw pertama Tokyo (`paw-217`) terbuka begitu pengguna lulus `paw-216` atau lulus tes tiket `tiket-tokyo`. */
export const tokyoPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', yokohamaPawCourse.at(-1)?.id ?? 'paw-216')) ||
  ticketPassed(progress, 'tokyo')
/** Paw pertama Sendai (`paw-241`) terbuka begitu pengguna lulus `paw-240` atau lulus tes tiket `tiket-sendai`. */
export const sendaiPawUnlocked = (progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', tokyoPawCourse.at(-1)?.id ?? 'paw-240')) ||
  ticketPassed(progress, 'sendai')
const FIRST_PAWS = [
  ['hiroshima', HIROSHIMA_FIRST_PAW],
  ['okayama', OKAYAMA_FIRST_PAW],
  ['kobe', KOBE_FIRST_PAW],
  ['osaka', OSAKA_FIRST_PAW],
  ['kyoto', KYOTO_FIRST_PAW],
  ['nagoya', NAGOYA_FIRST_PAW],
  ['shizuoka', SHIZUOKA_FIRST_PAW],
  ['yokohama', YOKOHAMA_FIRST_PAW],
  ['tokyo', TOKYO_FIRST_PAW],
  ['sendai', SENDAI_FIRST_PAW],
] as const
export const coursePawReady = (paw: { id: string; prev: string }, progress: ProgressDoc) =>
  Boolean(pawEvidence(progress, 'palm', paw.prev)) ||
  (paw.id === HIROSHIMA_FIRST_PAW && hiroshimaPawUnlocked(progress)) ||
  (paw.id === OKAYAMA_FIRST_PAW && okayamaPawUnlocked(progress)) ||
  (paw.id === KOBE_FIRST_PAW && kobePawUnlocked(progress)) ||
  (paw.id === OSAKA_FIRST_PAW && osakaPawUnlocked(progress)) ||
  (paw.id === KYOTO_FIRST_PAW && kyotoPawUnlocked(progress)) ||
  (paw.id === NAGOYA_FIRST_PAW && nagoyaPawUnlocked(progress)) ||
  (paw.id === SHIZUOKA_FIRST_PAW && shizuokaPawUnlocked(progress)) ||
  (paw.id === YOKOHAMA_FIRST_PAW && yokohamaPawUnlocked(progress)) ||
  (paw.id === TOKYO_FIRST_PAW && tokyoPawUnlocked(progress)) ||
  (paw.id === SENDAI_FIRST_PAW && sendaiPawUnlocked(progress)) ||
  FIRST_PAWS.some(([city, id]) => id === paw.id && cityPassedOver(progress, city))
export const coursePawStepItemIds = (step: { cards: readonly (Card | CoursePawCardSummary)[] }) =>
  step.cards.flatMap((card) => {
    if ('words' in card) return card.words.map(coursePawWordId)
    if ('carrier' in card) return [`kanji:${card.carrier}`]
    return []
  })

const japanese = /^[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}々ー・0-9]+$/u
const IGNORED_MARKS = /[\s、,「」『』"“”]/gu
const normalizeRaw = (text: string) =>
  katakanaToHiragana(text.normalize('NFKC'))
    .replace(
      // Tangkap karakter Jepang sebelumnya tanpa lookbehind agar aman di Safari < 16.4.
      /([\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}])nn?(?=$|[。.!！？?])/gu,
      '$1ん',
    )
    .replace(IGNORED_MARKS, '')
export const normalizePawAnswer = (text: string) =>
  katakanaToHiragana(toKana(text.normalize('NFKC'), { final: true })).replace(IGNORED_MARKS, '')

const SENTENCE_SEP = /[。.!！？?]+/gu

const KANJI_DIGITS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九']
const toKanjiNum = (raw: string) => {
  const n = Number(raw)
  if (!Number.isInteger(n) || n < 1 || n > 99) return raw
  const tens = Math.floor(n / 10)
  const ones = n % 10
  return `${tens > 1 ? KANJI_DIGITS[tens] : ''}${tens >= 1 ? '十' : ''}${KANJI_DIGITS[ones]}`
}

const COUNTER_DIGITS = /([1-9]\d?)(?=[時分日人円月年歳個枚本冊杯回番階台匹頭軒着足組通])/gu
const MOTION_VERB =
  '(?:いく|行く|いきます|行きます|いきません|行きません|いきました|行きました|いきたい|行きたい|いきたが|行きたが|いった|行った|いって|行って|くる|来る|きます|きません|きました|きませんでした|来ま|きた|来た|かえる|帰る|かえり|帰り|かえっ|帰っ)'
const HE_MOTION = new RegExp(`へ(?=${MOTION_VERB})`, 'gu')
const NI_MOTION = new RegExp(`([^には])に(?=${MOTION_VERB})`, 'gu')
const PURPOSE_STEMS = [
  '買い物',
  'かいもの',
  '遊び',
  'あそび',
  '食べ',
  'たべ',
  '見',
  'み',
  '飲み',
  'のみ',
  '取り',
  'とり',
  '会い',
  'あい',
  '聞き',
  'きき',
  '迎え',
  'むかえ',
  '探し',
  'さがし',
  '借り',
  'かり',
  '返し',
  'かえし',
  '勉強',
  'べんきょう',
  '旅行',
  'りょこう',
  '散歩',
  'さんぽ',
]
const POLITE_NEG_GROUPS: readonly (readonly string[])[] = [
  ['くありませんでした', 'くなかったです'],
  ['くありません', 'くないです'],
  ['ではありませんでした', 'じゃありませんでした', 'ではなかったです', 'じゃなかったです'],
  ['ではありません', 'じゃありません', 'ではないです', 'じゃないです'],
  ['なければなりません', 'なければいけません', 'なくてはいけません', 'なくてはなりません'],
]
const GRAMMAR_KANJI_RULES: readonly {
  marker: string
  pattern: RegExp
  replace: string
  test?: RegExp
}[] = [
  {
    marker: 'こと',
    pattern: /([\p{Script=Hiragana}])事(?=さえ|から|か$|[にがをはもでだ]|$)/gu,
    replace: '$1こと',
  },
  { marker: 'ほう', pattern: /方(?=[がをにへ]|$)/gu, replace: 'ほう', test: /ほう[がをにへ]/u },
  { marker: 'いい', pattern: /(ても|でも|ほうが|と)(?:よい|良い)/gu, replace: '$1いい' },
  { marker: 'とき', pattern: /([\p{Script=Hiragana}])時(?=[にはがも]|$)/gu, replace: '$1とき' },
  { marker: 'わけ', pattern: /([\p{Script=Hiragana}])訳(?=[でじゃがはに]|$)/gu, replace: '$1わけ' },
  { marker: 'つもり', pattern: /積もり/gu, replace: 'つもり' },
  { marker: 'はず', pattern: /([\p{Script=Hiragana}])筈(?=[でだがは]|$)/gu, replace: '$1はず' },
  { marker: 'でき', pattern: /出来(?=立て|[るまてたな])/gu, replace: 'でき' },
  { marker: 'という', pattern: /と言う/gu, replace: 'という' },
  { marker: 'もの', pattern: /([\p{Script=Hiragana}])物(?=[だで])/gu, replace: '$1もの' },
  { marker: 'ため', pattern: /([\p{Script=Hiragana}])為(?=[にだでの]|$)/gu, replace: '$1ため' },
  { marker: 'ほしい', pattern: /欲しい/gu, replace: 'ほしい' },
  { marker: 'かわりに', pattern: /代わりに/gu, replace: 'かわりに' },
  { marker: 'ように', pattern: /([\p{Script=Hiragana}])様に/gu, replace: '$1ように' },
  { marker: 'うちに', pattern: /([\p{Script=Hiragana}])内に/gu, replace: '$1うちに' },
  { marker: 'とおり', pattern: /通り(?=[にだで]|$)/gu, replace: 'とおり' },
  { marker: 'たびに', pattern: /([\p{Script=Hiragana}])度に/gu, replace: '$1たびに' },
  { marker: 'てお', pattern: /て置(?=[きくいけこ])/gu, replace: 'てお' },
  { marker: 'でお', pattern: /で置(?=[きくいけこ])/gu, replace: 'でお' },
]
/** Kata yang setara makna: berlaku bila jawaban soal memuat `test` tapi tidak memuat `skip`. */
const SYNONYM_RULES: readonly { test: RegExp; skip?: RegExp; pattern: RegExp; replace: string }[] =
  [
    // お店 sama sopannya dengan 店 di kalimat です/ます.
    {
      test: /みせ|店/u,
      skip: /お\(\?:みせ|お店|おみせ/u,
      pattern: /お(店|みせ)(?=[はがをにでもへのやとだな]|$)/gu,
      replace: '$1',
    },
    // 大好き = とても好き; すごく/とっても = とても.
    { test: /とても/u, pattern: /(?:だいすき|大好き)/gu, replace: 'とてもすき' },
    {
      test: /とても/u,
      pattern: /(?:すごく|凄く|とっても)(?=[\p{Script=Han}\p{Script=Hiragana}])/gu,
      replace: 'とても',
    },
    { test: /もみじ/u, pattern: /紅葉(?=饅頭|まんじゅう)/gu, replace: 'もみじ' },
  ]
/** Pencacah lain yang sama benarnya dengan ～つ untuk benda ini (お皿は五枚です = お皿は五つです). */
const COUNTER_CHOICES: readonly { test: RegExp; counters: readonly string[] }[] = [
  { test: /さら|皿/u, counters: ['枚'] },
  { test: /はこ|箱|こっぷ|ぱん/u, counters: ['個'] },
  { test: /じゅーす/u, counters: ['杯', '本'] },
]
/** Bacaan angka 1 sampai 10 dengan tiap pencacah; bacaan kedua yang juga lazim dipisah garis miring. */
const COUNTER_READINGS: Record<string, readonly string[]> = {
  枚: 'いちまい にまい さんまい よんまい/よまい ごまい ろくまい ななまい/しちまい はちまい きゅうまい じゅうまい'.split(
    ' ',
  ),
  個: 'いっこ にこ さんこ よんこ ごこ ろっこ ななこ はっこ/はちこ きゅうこ じゅっこ/じっこ'.split(
    ' ',
  ),
  杯: 'いっぱい にはい さんばい よんはい ごはい ろっぱい ななはい はっぱい/はちはい きゅうはい じゅっぱい/じっぱい'.split(
    ' ',
  ),
  本: 'いっぽん にほん さんぼん よんほん ごほん ろっぽん ななほん はっぽん/はちほん きゅうほん じゅっぽん/じっぽん'.split(
    ' ',
  ),
}
/** Pencacah yang juga lazim ditulis dalam kana sesudah angka kanji atau Arab (五まい, 3こ). */
const COUNTER_KANA: Record<string, string> = {
  枚: 'まい',
  個: '[こ箇ヶケ]',
  杯: '[はばぱ]い',
  本: '[ほぼぽ]ん',
}
const COUNTER_QUESTION: Record<string, string> = {
  枚: 'なんまい',
  個: 'なんこ',
  杯: 'なんばい',
  本: 'なんぼん',
}
const TSU_ANSWER = /[一二三四五六七八九]つ|いくつ/u
const TSU_KANA = 'ひとつ ふたつ みっつ よっつ いつつ むっつ ななつ やっつ ここのつ とお'.split(' ')
/** Bentuk "ada" untuk kalimat jumlah: お皿が五枚あります = お皿は五枚です. */
const COUNT_EXISTS: Record<string, RegExp> = {
  tsu: /^(.+?)[はが](.+)あります(か?)$/u,
  counter: /^(.+?)[はが](.+)あります(か?)$/u,
  people: /^(.+?)[はが](.+)います(か?)$/u,
}

function tsuForm(counter: string, text: string) {
  let out = text.replace(new RegExp(`何${counter}|${COUNTER_QUESTION[counter]}`, 'u'), 'いくつ')
  COUNTER_READINGS[counter]!.forEach((readings, index) => {
    const digit = index === 9 ? '十' : KANJI_DIGITS[index + 1]!
    const written = `(?:${digit}|${index + 1})(?:${counter}|${COUNTER_KANA[counter]})`
    out = out.replace(
      new RegExp(
        `(^|[はがをも])(?:${written}|${readings.replaceAll('/', '|')})(?=です|くだ|しか|$)`,
        'u',
      ),
      `$1${TSU_KANA[index]}`,
    )
  })
  return out
}

const FIRST_PERSON_PREFIX = /^(?:わたし|私|ぼく|僕)は(.+)$/u
const TIME_TOKEN =
  '(?:きょう|今日|あした|明日|きのう|昨日|こんしゅう|今週|らいしゅう|来週|せんしゅう|先週|まいにち|毎日|まいあさ|毎朝|まいばん|毎晩|らいねん|来年|きょねん|去年|ことし|今年)'
const TIME_LEAD_WA = new RegExp(`^(${TIME_TOKEN})は(.+)$`, 'u')
const ACCEPT_STANDALONE_TIME = new RegExp(
  `^\\^(?:\\(\\?:\\(\\?:[^)]+\\)は\\)\\?)?(?:\\(\\?:${TIME_TOKEN}(?:\\|${TIME_TOKEN})*\\)|${TIME_TOKEN})(?!は|まで|から|の|に|も|より|中|じゅう(?!じ|時))`,
  'u',
)
const BOUND_TIME_FOLLOW = /^(?:まで|から|の|に|も|より|中|じゅう(?!じ|時))/u
// Kata waktu dan kata seberapa sering juga benar sesudah objeknya: 本をあまり読みません = あまり本を読みません.
const MOVED_ADVERB = new RegExp(
  `^((?:[^はを]+は)?)(.+?を)(${TIME_TOKEN}|あまり|よく|ときどき|時々|いつも|けさ|今朝|こんばん|今晩)(.+)$`,
  'u',
)
const FIRST_PERSON_PROMPT_ID = /(?:^|[“"])Saya (?!dan\b|punya\b)/i
const FIRST_PERSON_PROMPT_EN = /(?:^|[“"])I(?:'m|'ve|'d|'ll|\s)/i
const TOPIC_TARGETS = new Set(['wa', 'topic', 'self', 'ha', 'mo'])

const isFirstPersonPrompt = (question: CoursePawWrite) =>
  FIRST_PERSON_PROMPT_ID.test(question.prompt?.id ?? '') ||
  FIRST_PERSON_PROMPT_EN.test(question.prompt?.en ?? '')

function addVariant(set: Set<string>, next: string) {
  if (next && !set.has(next)) set.add(next)
}

/**
 * Variasi ejaan dan tata bahasa Jepang yang setara secara alami lintas semua soal tulis Paw
 * (mis. へ↔に sebelum kata kerja gerak, bentuk negatif sopan setara, 下さい↔ください, angka Arab↔kanji,
 * subjek opsional 私は pada soal "Saya...", dan は opsional sesudah kata waktu di awal kalimat).
 */
function equivalentForms(question: CoursePawWrite, text: string): Set<string> {
  const forms = new Set<string>([text])
  const acceptJoined = question.accept.join(' ')
  let seed = text.replace(/下さい/gu, 'ください')
  for (const rule of GRAMMAR_KANJI_RULES) {
    if (rule.test ? rule.test.test(acceptJoined) : acceptJoined.includes(rule.marker)) {
      seed = seed.replace(rule.pattern, rule.replace)
    }
  }
  for (const rule of SYNONYM_RULES) {
    if (rule.test.test(acceptJoined) && !rule.skip?.test(acceptJoined)) {
      seed = seed.replace(rule.pattern, rule.replace)
    }
  }
  addVariant(forms, seed)
  addVariant(
    forms,
    seed.replace(COUNTER_DIGITS, (_, digits: string) => toKanjiNum(digits)),
  )

  const expand = (fn: (item: string) => string[]) => {
    for (const item of [...forms]) {
      for (const next of fn(item)) addVariant(forms, next)
    }
  }

  expand((item) => {
    const [, topic = '', object = '', adverb = '', rest = ''] = MOVED_ADVERB.exec(item) ?? []
    return adverb && !BOUND_TIME_FOLLOW.test(rest) ? [`${topic}${adverb}${object}${rest}`] : []
  })

  expand((item) => {
    const out: string[] = []
    if (HE_MOTION.test(item)) {
      HE_MOTION.lastIndex = 0
      const swapped = item.replace(HE_MOTION, (match, offset: number) => {
        const before = item.slice(0, offset)
        if (PURPOSE_STEMS.some((stem) => before.endsWith(stem))) return match
        return 'に'
      })
      if (swapped !== item) out.push(swapped)
    }
    HE_MOTION.lastIndex = 0
    if (NI_MOTION.test(item)) {
      NI_MOTION.lastIndex = 0
      const swapped = item.replace(NI_MOTION, (match, prev: string, offset: number) => {
        const before = item.slice(0, offset + prev.length)
        if (PURPOSE_STEMS.some((stem) => before.endsWith(stem))) return match
        return `${prev}へ`
      })
      if (swapped !== item) out.push(swapped)
    }
    NI_MOTION.lastIndex = 0
    return out
  })

  expand((item) => {
    const out: string[] = []
    for (const group of POLITE_NEG_GROUPS) {
      for (const source of group) {
        const re = source.endsWith('ません')
          ? new RegExp(`${source}(?!でした)`, 'gu')
          : new RegExp(source, 'gu')
        if (!re.test(item)) continue
        re.lastIndex = 0
        for (const target of group) {
          if (target !== source) out.push(item.replace(re, target))
        }
      }
    }
    return out
  })

  const firstPerson = isFirstPersonPrompt(question)
  if (firstPerson) {
    const exampleHasSelf = /^(?:わたし|私|ぼく|僕)は/u.test(question.example ?? '')
    expand((item) => {
      const out: string[] = []
      const stripped = FIRST_PERSON_PREFIX.exec(item)
      if (stripped?.[1]) out.push(stripped[1])
      if (
        exampleHasSelf &&
        !TOPIC_TARGETS.has(question.target) &&
        !/^(?:わたし|私|ぼく|僕)/u.test(item)
      ) {
        out.push(`私は${item}`)
      }
      return out
    })
  }

  const exists = COUNT_EXISTS[question.target]
  if (exists && question.accept.some((source) => /ですか?\$$/u.test(source))) {
    expand((item) => {
      const match = exists.exec(item)
      return match ? [`${match[1]}は${match[2]}です${match[3]}`] : []
    })
  }

  if (TSU_ANSWER.test(acceptJoined)) {
    const counters = COUNTER_CHOICES.filter(({ test }) => test.test(acceptJoined)).flatMap(
      (choice) => choice.counters,
    )
    expand((item) => counters.map((counter) => tsuForm(counter, item)))
  }

  if (question.accept.some((source) => ACCEPT_STANDALONE_TIME.test(source))) {
    expand((item) => {
      const match = TIME_LEAD_WA.exec(item)
      if (match?.[1] && match[2] && !BOUND_TIME_FOLLOW.test(match[2])) {
        return [`${match[1]}${match[2]}`]
      }
      return []
    })
  }

  if (acceptJoined.includes('んです')) {
    expand((item) => {
      const next = item.replace(/のです(?=か|よ|ね|が|けど|から|$)/gu, 'んです')
      return next !== item ? [next] : []
    })
  }

  if (question.target === 'koto-ni-suru' && acceptJoined.includes('ことにしました')) {
    expand((item) =>
      item.endsWith('ことにします') ? [item.replace(/ことにします$/u, 'ことにしました')] : [],
    )
  }

  return forms
}

export function gradeCoursePawWrite(
  question: CoursePawWrite,
  value: string,
): 'correct' | 'particle' | 'pattern' | 'clarify' {
  const allowed = Math.max(1, (question.example ?? '').split(SENTENCE_SEP).filter(Boolean).length)
  const rawParts = normalizeRaw(value).split(SENTENCE_SEP).filter(Boolean)
  const raw = rawParts.length <= allowed ? rawParts.join('') : ''
  if (raw && fits(question, raw)) return 'correct'
  const parts = normalizePawAnswer(value).split(SENTENCE_SEP).filter(Boolean)
  const clause = parts.length <= allowed ? parts.join('') : ''
  if (clause && fits(question, clause)) return 'correct'
  if (!clause || !japanese.test(clause)) return 'clarify'
  return particleSlip(question, value) ? 'particle' : 'pattern'
}

const expandAccept = (source: string) => {
  const withChoonpu = source.includes('ー') ? expandChoonpu(source) : source
  if (
    !withChoonpu.includes(')へ') ||
    /に\(\?:[^)]*(?:のる|乗る|のれ|乗れ|のり|乗り)/u.test(withChoonpu)
  ) {
    return withChoonpu
  }
  return withChoonpu.replace(/\)へ(?=\(|も|い|行|お|泳|$)/gu, ')[へに]')
}

const acceptPatterns = new Map<string, RegExp>()
function acceptPattern(source: string) {
  let pattern = acceptPatterns.get(source)
  if (!pattern) {
    pattern = new RegExp(acceptWrittenForms(expandAccept(source)), 'u')
    acceptPatterns.set(source, pattern)
  }
  return pattern
}
const fitsExact = (question: CoursePawWrite, text: string) =>
  question.accept.some((source) => acceptPattern(source).test(text))
const fits = (question: CoursePawWrite, text: string) => {
  if (fitsExact(question, text)) return true
  for (const variant of equivalentForms(question, text)) {
    if (variant !== text && fitsExact(question, variant)) return true
  }
  return false
}
const SOUNDS: Record<string, string> = { わ: 'は', お: 'を', え: 'へ' }

function findParticleSlip(question: CoursePawWrite, clause: string) {
  const chars = [...clause]
  for (const [at, char] of chars.entries()) {
    const right = SOUNDS[char]
    if (right && fits(question, [...chars.slice(0, at), right, ...chars.slice(at + 1)].join('')))
      return { wrong: char, right }
  }
  return undefined
}

/** Partikel yang ditulis sesuai bunyinya (わ untuk は): jawaban benar kalau satu huruf itu diganti. */
export function particleSlip(question: CoursePawWrite, value: string) {
  return (
    findParticleSlip(question, normalizeRaw(value).replace(SENTENCE_SEP, '')) ??
    findParticleSlip(question, normalizePawAnswer(value).replace(SENTENCE_SEP, ''))
  )
}
