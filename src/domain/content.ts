import type { FocusMeta } from './focus'

export type ItemType = 'kana' | 'vocab' | 'pattern' | 'kanji'

export interface Item {
  id: string
  type: ItemType
  jp: string
  kana?: string
  romaji?: string
  meaning?: string
  audioText: string
  mnemonic?: string
  emoji?: string
  /** Kanji: bacaan on (katakana), kun (hiragana), dan contoh kata. */
  on?: string
  kun?: string
  example?: string
  /** Kata yang dikenalkan dalam kana: bentuk kanjinya dan unit mulai dipakai di soal (tugas 19). */
  kanji?: string
  kanjiFrom?: string
  /** Kata baru dari surat Tegami (id surat). Tidak masuk unit mana pun dan tidak menggantikan petunjuk ketuk di pelajaran. */
  letter?: string
  /** Kanji: kata-kata yang memakainya, urut sesuai waktu muncul (paling banyak 6). */
  words?: KanjiWord[]
  jlpt?: string
  paw?: number
  carrier?: KanjiWord
  coverageOrder?: number
  /** Kata Paw: kelas kata kasar (wordClass.ts) untuk memilih pengecoh sejenis. */
  wordClass?: string
}

export interface KanjiWord {
  jp: string
  kana: string
  meaning: string
  /** Id butir kosakata, kalau kata itu kosakata (bukan gabungan seperti 四時). */
  id?: string
}

/** Tulisan di kota untuk soal baca papan (Kanji di Jalan). */
export interface CitySign {
  jp: string
  kana: string
  romaji: string
  meaning: string
  /** Tempat papan itu ditemui, misalnya "Papan di stasiun". */
  place: string
  kanji: string[]
}

export type RomajiMode = 'always' | 'tap' | 'never'

/** Pola yang dilatih soal Paw, untuk petunjuk di lembar jawaban salah (answerHint.ts). */
export interface PatternRef {
  paw: number
  key?: string
}

interface QuestionBase {
  id: string
  items: string[]
  trains?: PatternRef
  explanation?: string
  instruction?: string
  bare?: boolean
  /** Baris konteks kecil di atas prompt, misalnya `Jawaban untuk "Apakah ini payung?"`. */
  context?: string
}

export interface ChoiceQuestionL01 extends QuestionBase {
  type: 'L01'
  prompt: { jp: string }
  /** Arti kata pada soal baca kata, ditampilkan ringkas di lembar umpan balik sesudah menjawab. */
  meaning?: string
  choices: string[]
  answer: string
}

export interface ChoiceQuestionL02 extends QuestionBase {
  type: 'L02'
  audioText: string
  audioParts?: { text: string; label: string }[]
  /** Arti kalimatnya, untuk bentuk baca soal yang pilihannya kalimat Jepang. */
  meaning?: string
  /** Yang ditanyakan hanya kalimat pertama dialognya. */
  firstLine?: boolean
  choices: string[]
  answer: string
}

export interface ChoiceQuestionL03 extends QuestionBase {
  type: 'L03'
  showAudio?: boolean
  prompt: { jp: string; audioText?: string }
  choices: string[]
  answer: string
  /** Soal baca papan (Kanji di Jalan): tempat papan itu, tulisannya tampil sebagai papan tanpa furigana. */
  sign?: string
}

export interface ChoiceQuestionL04 extends QuestionBase {
  type: 'L04'
  /** `audioText` mengganti teks yang diputar bila `jp` bukan kata utuh (□明 diputar せつめい). */
  prompt: { id: string; jp?: string; audioText?: string }
  layout?: 'picture'
  /** Soal cara baca kanji: furigana pada soal disembunyikan. */
  reading?: boolean
  choices: string[]
  answer: string
}

export interface MatchQuestion extends QuestionBase {
  type: 'L05'
  pairs: [string, string][]
}

export interface ChoiceQuestionL09 extends QuestionBase {
  type: 'L09'
  /** `id`: arti kalimat utuh, tampil di atas supaya kata yang dikosongkan bisa ditentukan. */
  prompt: { before: string; after: string; id?: string }
  choices: string[]
  answer: string
}

export interface OrderQuestion extends QuestionBase {
  type: 'L06'
  prompt: { id: string } | { jp: string; audioText?: string }
  tokens: string[]
  distractors?: string[]
  alternatives?: string[][]
  /** Jawaban Jepang setara untuk soal susun dari arti: kalimat utuh yang boleh jadi jawaban lain yang benar. */
  alternatives_jp?: string[]
  kana?: boolean
}

/** Pola yang diuji soal tulis Paw, beserta jawabannya supaya catatan pola tidak membocorkannya. */
export interface PatternNoteRef {
  pawId: string
  pattern: string
  title: string
  prompt: { id: string; en: string }
  answers: string[]
}

export interface TypeQuestion extends QuestionBase {
  type: 'L07'
  note?: PatternNoteRef
  /**
   * Jawabannya bebas (nama atau peran apa saja), jadi ejaan romaji tidak ditebak: huruf yang diganti selalu cocok, dan
   * jawaban salah jadi terbaca benar.
   */
  freeAnswer?: boolean
  /**
   * `startsWith`: awal bacaan kana, membedakan kata yang artinya sama dengan kata lain. `polite`: yang diminta
   * bentuk sopan, karena artinya saja juga cocok untuk bentuk santainya (行かなかった).
   */
  prompt: { id: string; hint?: string; startsWith?: string; polite?: boolean }
  speakerLine?: string
  audioText?: string
  accept: string[]
  scriptInsensitive?: boolean
  script?: 'hira' | 'kata'
}

/**
 * Kartu kata di tab Kata: muka depan emoji dan kata berfurigana, muka belakang arti dan romaji. `face` menentukan
 * yang tampil di depan: keduanya (kata baru), kata saja (pilih arti), atau emoji dengan artinya (pilih kata Jepang).
 */
export interface ChoiceQuestionL10 extends QuestionBase {
  type: 'L10'
  face: 'both' | 'word' | 'emoji'
  fresh?: boolean
  choices: string[]
  answer: string
}

export type ChoiceQuestion =
  | ChoiceQuestionL01
  | ChoiceQuestionL02
  | ChoiceQuestionL03
  | ChoiceQuestionL04
  | ChoiceQuestionL09
  | ChoiceQuestionL10

export interface TraceQuestion extends QuestionBase {
  type: 'L08'
  kana: string
  guided: boolean
  /** Arti kanji. Kosong untuk kana. */
  label?: string
}

export interface StrokeData {
  viewBox: string
  strokes: Record<string, string[]>
}

/** Gambar cara ingat satu huruf kana: judul dan keterangan per bahasa, latar SVG atau huruf kembarannya. */
export interface KanaHint {
  id: [title: string, note: string]
  en: [title: string, note: string]
  art?: string
  ghost?: string
}

/**
 * Cara ingat satu kanji: gambar (judul dan kalimat) atau susunan bagian (kalimat saja). `map` berisi satu huruf per
 * goresan: a, b, c untuk bagian ke-1 sampai ke-3, titik untuk goresan netral.
 */
export type KanjiHint =
  | {
      id: [title: string, note: string]
      en: [title: string, note: string]
      art: string
      map?: string
    }
  | {
      id: string
      en: string
      map: string
      parts: [glyph: string, id: string, en: string][]
    }

export type Question = ChoiceQuestion | MatchQuestion | OrderQuestion | TypeQuestion | TraceQuestion

export type Card =
  | { kind: 'text'; title: string; body: string }
  | { kind: 'word'; itemId: string }
  | { kind: 'kana'; itemId: string; example: { jp: string; meaning: string } }
  | {
      kind: 'pattern'
      title: string
      /** Kapan pola dipakai, dalam satu kalimat biasa; tampil sebelum cara membentuknya. */
      use?: string
      body: string
      inline?: boolean
      examples: { jp: string; meaning: string; audioText: string }[]
    }

interface Session {
  cards?: Card[]
  questions: Question[]
  fixedOrder?: boolean
}

export interface LessonContent {
  id: string
  sessions: Session[]
}

export interface UnitTestContent {
  id: string
  passScore: number
  questions: Question[]
}

export interface UnitContent {
  id: string
  lessons: LessonContent[]
  test?: UnitTestContent
  cafe?: CafeScript
}

export interface CafeScript {
  practice: CafeOrder
  delayed: CafeOrder
  drinks: string[]
}

interface CafeOrder {
  audioText: string
  line: string
  drink: string
}

export type LessonKind = 'huruf' | 'kata' | 'pola' | 'dengar' | 'cerita' | 'campur'

export interface LessonMeta {
  id: string
  title: string
  kind: LessonKind
  glyph?: string
  /** Satu atau dua kata Jepang contoh isi pelajaran, tampil di popover peta. */
  examples?: string[]
  sessions: number
  playableSessions: number
}

export interface UnitMeta {
  id: string
  stage: number
  order: number
  code: string
  title: string
  goal: string
  romajiMode: RomajiMode
  items: string[]
  /** Kata benda bergambar untuk tab Kata, urut sesuai waktu dikenalkan. */
  words?: string[]
  lessons: LessonMeta[]
  test: { id: string; title: string; playable: boolean }
}

export interface StageMeta {
  /** Id global (Kota 2 mulai dari 9); nomor yang tampil ada di `number`. */
  id: number
  /** Gerbang kana: id ujian tahap yang harus lulus dulu sebelum tahap ini (tempat kanji dimulai) terbuka. */
  kanaGate?: string
  /** Kota tempat tahap ini, dan nomornya di dalam kota itu. */
  city?: string
  number?: number
  /** Tingkat JLPT, supaya N4 dan N3 nanti bisa ditambahkan sebagai bagian baru. */
  level?: string
  title: string
  units: UnitMeta[]
  summary?: string
  exam?: { id: string; title: string; badge: string }
}

export interface CityMeta {
  id: string
  name: string
  /** Nama kota dalam kanji dan kana, untuk papan nama stasiun. */
  kanji: string
  kana: string
  summary: string
  /** Nama tingkat kota, misalnya "Mulai dari nol". */
  level?: string
  /** Tingkat JLPT yang diikuti materi kota, terpisah dari nama tingkat deskriptif. */
  jlptLevel?: string
  /** 3 sampai 5 kemampuan "setelah kota ini kamu bisa ...". */
  canDo?: string[]
  /** Id tahap kota ini, berurutan. */
  stages: number[]
}

export interface Course {
  contentVersion: number
  cities?: CityMeta[]
  stages: StageMeta[]
  focus?: FocusMeta[]
}

export interface KanaCell {
  id: string
  kana: string
  romaji: string
}

export type KanaSection = 'gojuon' | 'dakuten' | 'yoon'
export type KanaScript = 'hira' | 'kata'
export type KanaTable = Record<KanaScript, Record<KanaSection, (KanaCell | null)[][]>>

/** Pos kosakata satu tahap. `unit` adalah unit terakhir tahap itu: soalnya hanya memakai butir sampai unit ini. */
export interface PlacementGroup {
  stage: number
  unit: string
  questions: Question[]
}

export interface PlacementContent {
  readingWords: Record<KanaScript, string[]>
  kosakata: PlacementGroup[]
}

export interface ExamContent {
  id: string
  passScore: number
  questions: Question[]
}

export function isChoiceQuestion(question: Question): question is ChoiceQuestion {
  return (
    question.type === 'L01' ||
    question.type === 'L02' ||
    question.type === 'L03' ||
    question.type === 'L04' ||
    question.type === 'L09' ||
    question.type === 'L10'
  )
}

/** L06 dengan kalimat Jepang di atas dan bank kata bahasa Indonesia. */
export function isTranslateOrder(
  question: OrderQuestion,
): question is OrderQuestion & { prompt: { jp: string; audioText?: string } } {
  return 'jp' in question.prompt
}
