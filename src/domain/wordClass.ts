import kelasKata from '../../tools/content-generator/kelas_kata.json' with { type: 'json' }

/** Kelas kata kasar untuk memilih pengecoh sejenis (sama dengan `word_class` di sessions.py dan check-g44.mjs). */
export type WordClass =
  'form' | 'marker' | 'question' | 'time' | 'verb' | 'adjective' | 'adverb' | 'noun'

type Text = { id: string; en: string }

const QUESTION_JP = new Set([
  'なに',
  'なん',
  'いつ',
  'どこ',
  'だれ',
  'どなた',
  'どう',
  'どれ',
  'どの',
  'いくら',
  'いくつ',
  'どうして',
  'なぜ',
  'どちら',
  'どっち',
  'どんな',
  'なんで',
  'どのくらい',
  'どうやって',
])
const QUESTION_EN = ['what', 'when', 'where', 'who', 'how', 'which', 'why']
const TIME_EN =
  /\b(day|days|week|month|year|morning|noon|afternoon|evening|night|today|tomorrow|yesterday|now|o'clock|minute|minutes|hour|hours|monday|tuesday|wednesday|thursday|friday|saturday|sunday|spring|summer|autumn|winter|every|weekend|holiday|later|soon|already|still|before|after)\b/
const ADJECTIVE_KEYS = new Set([...kelasKata.adjective, ...kelasKata.adjectiveExtra])
const ADVERB_KEYS = new Set(kelasKata.adverb)
const VERB_KEYS = new Set(kelasKata.verb)

/** Kelas kata Paw dari kunci, arti Inggris, dan tanda bentuk. */
export function pawWordClass(word: {
  key: string
  jp: string
  meaning: Text
  form?: boolean
}): WordClass {
  const mid = word.meaning.id
  const en = word.meaning.en.toLowerCase()
  if (word.form) return 'form'
  if (/\.\.\.|…/.test(mid) || /\.\.\.|…/.test(en)) return 'marker'
  if (QUESTION_JP.has(word.jp) || QUESTION_EN.includes(en.split(' ')[0] ?? '')) return 'question'
  if (en.startsWith('to ') || word.key.endsWith('-v') || VERB_KEYS.has(word.key)) return 'verb'
  if (ADVERB_KEYS.has(word.key)) return 'adverb'
  if (word.key.endsWith('-t') || TIME_EN.test(en)) return 'time'
  if (word.key.endsWith('-a') || word.key.endsWith('-na') || ADJECTIVE_KEYS.has(word.key))
    return 'adjective'
  return 'noun'
}

const NUMERALS = new Set([...'一二三四五六七八九十百千万幾何'])
const VERB_END = new Set([...'うくぐすつぬぶむる'])

/**
 * Kelas kata berkanji dari okuriganya: 食べる dan 行きます kata kerja, 高い kata sifat, sisanya (学校, 静か, 一つ)
 * kata benda.
 */
export function kanjiWordClass(jp: string): 'verb' | 'adjective' | 'noun' {
  const chars = [...jp]
  const last = chars.at(-1) ?? ''
  const prev = chars.at(-2) ?? ''
  if (/(ます|ません|ました|ましょう)$/.test(jp)) return 'verb'
  if (chars.length < 2 || NUMERALS.has(prev)) return 'noun'
  if (last === 'い' && prev !== 'い' && /[一-鿿しかさたなまらくぶきるろ]/.test(prev))
    return 'adjective'
  if (VERB_END.has(last) && /[一-鿿぀-ゟ]/.test(prev) && !'ほょゅゃ'.includes(prev)) return 'verb'
  return 'noun'
}
