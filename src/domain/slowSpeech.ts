import { hasKanji, tokenize, type Gloss } from './hints'
import { wordMora, type Mora } from './ruby'

const SLOW_MORAE = 8
const PARTICLE_READING: Record<string, string> = { は: 'わ', を: 'お', へ: 'え' }
const ATTACH = /^(は|を|へ|の|と|か|が|に|で|も|です|ます|ください|ございます)$/
const VOWEL = /[aiueo]$/
// Vokal yang menyatu dengan suku kata sebelumnya: a setelah a, i setelah i atau e, u setelah u atau o.
const LONG: Record<string, string> = { a: 'a', i: 'ie', u: 'uo', e: 'e', o: 'o' }

/**
 * Suku kata untuk dipenggal: っ ikut suku kata sebelumnya (がっ、こう, bukan が、っこ) dan vokal panjang
 * menyatu (こう, せい, おお), supaya jeda tidak jatuh di tengah bunyi.
 */
function speechUnits(units: Mora[]): string[] {
  const out: { text: string; romaji: string }[] = []
  for (const unit of units) {
    const previous = out.at(-1)
    if (!previous) {
      out.push({ ...unit })
      continue
    }
    if (/^[っッ]/.test(unit.text)) {
      previous.text += unit.text.slice(0, 1)
      const rest = unit.text.slice(1)
      if (rest) out.push({ text: rest, romaji: unit.romaji.replace(/^(.)\1/, '$1') })
      continue
    }
    const vowel = previous.romaji.match(VOWEL)?.[0]
    if (vowel && /^[aiueo]$/.test(unit.romaji) && LONG[unit.romaji]?.includes(vowel)) {
      previous.text += unit.text
      continue
    }
    out.push({ ...unit })
  }
  return out.map((unit) => unit.text)
}

const REAL_MARK = /([、。？！?!])/
const MARK_OUT: Record<string, string> = { '、': '，', '?': '？', '!': '！' }
const markOf = (mark = '') => MARK_OUT[mark] ?? mark

/**
 * Teks untuk suara pelan: kata pendek dipenggal per suku kata, kalimat panjang per kata.
 * Partikel ditulis sesuai bunyinya (は jadi わ) supaya tidak terbaca "ha" saat dipenggal.
 * Kata berkanji dipenggal dari bacaan kananya.
 * Tanda baca di tengah kalimat dipertahankan (、 jadi ，) supaya pembuat suara bisa memberi jeda yang lebih
 * panjang dari jeda antarsuku kata (、); tanda baca di ujung dibuang.
 */
export function slowSpeechText(text: string, glossary: Map<string, Gloss>): string {
  const pieces = text.split(REAL_MARK)
  const phrases: { text: string; mark: string }[] = []
  for (let i = 0; i < pieces.length; i += 2) {
    const phrase = (pieces[i] ?? '').replace(/[\s\u3000]/g, '')
    const mark = markOf(pieces[i + 1])
    if (phrase) phrases.push({ text: phrase, mark })
    else if (mark && phrases.length) phrases[phrases.length - 1]!.mark = mark
  }
  const units = (text: string, gloss?: Gloss) =>
    wordMora(hasKanji(text) ? (gloss?.kana ?? text) : text, gloss?.romaji).map((unit) =>
      unit.romaji.length <= 2 && PARTICLE_READING[unit.text] && unit.romaji !== 'ha'
        ? { ...unit, text: PARTICLE_READING[unit.text] ?? unit.text }
        : unit,
    )
  const parsed = phrases.map((phrase) => ({
    mark: phrase.mark,
    segments: tokenize(phrase.text, glossary).filter((segment) => !/^[、]*$/.test(segment.text)),
  }))
  const perSegment = (segments: ReturnType<typeof tokenize>) =>
    segments.map((segment) => units(segment.text, segment.gloss))
  const count = parsed.reduce((sum, phrase) => sum + perSegment(phrase.segments).flat().length, 0)
  if (count <= 1) return text
  const join = (render: (segments: ReturnType<typeof tokenize>) => string) =>
    parsed
      .map(
        (phrase, index) => render(phrase.segments) + (index < parsed.length - 1 ? phrase.mark : ''),
      )
      .join('')
  if (count <= SLOW_MORAE)
    return join((segments) => perSegment(segments).flatMap(speechUnits).join('、'))
  return join((segments) => {
    const words: string[] = []
    for (const segment of segments) {
      const word = units(segment.text, segment.gloss)
        .map((unit) => unit.text)
        .join('')
      if (ATTACH.test(segment.text) && words.length > 0) words[words.length - 1] += word
      else words.push(word)
    }
    return words.join('、')
  })
}
