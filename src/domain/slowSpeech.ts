import { hasKanji, tokenize, type Gloss, type Segment } from './hints'
import { kanaToRomaji } from './romaji'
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

/**
 * Penggalan yang keliru di sekitar partikel: がっこうへいきます jadi へい・きます (塀) dan わたしはははに jadi
 * はは・は・に. Partikelnya dipisah lagi supaya ditulis わ/え di tempat yang benar.
 */
function splitParticles(segments: Segment[]): Segment[] {
  const out: Segment[] = []
  for (let i = 0; i < segments.length; i += 1) {
    const segment = segments[i]!
    const next = segments[i + 1]
    if (i > 0 && segment.text === 'へい' && next && /^[きくけこっ]/.test(next.text)) {
      out.push({ text: 'へ' }, { text: `い${next.text}` })
      i += 1
    } else if (
      i > 0 &&
      segment.text === 'はは' &&
      next?.text === 'は' &&
      /^[にのがをともか]/.test(segments[i + 2]?.text ?? '')
    ) {
      out.push(next, segment)
      i += 1
    } else out.push(segment)
  }
  return out
}

const foldRomaji = (romaji: string) =>
  romaji
    .normalize('NFD')
    .replace(/[^a-z]/gi, '')
    .toLowerCase()
    .replace(/([aiueo])\1+|(o)u/g, '$1$2')

/** Ungkapan berpartikel yang romajinya di glosarium ditulis seperti kata biasa. */
const PARTICLE_PHRASE = /^(?:はさておき|かれは|ほどではありません)$/

/**
 * Hanya partikel yang ditulis sesuai bunyinya: は dan へ yang berdiri sendiri di tengah frasa, atau yang di
 * glosarium memang berbunyi wa/e (では, どこへ, とはいえ). は dan へ di dalam kata (おはよう, へや) atau di awal
 * frasa (はかる yang tidak dikenal kamus) tetap ditulis apa adanya supaya tidak terbaca "wakaru" atau "eya".
 */
function isParticle(unit: Mora, { text, gloss }: Segment, opening: boolean, alone: boolean) {
  const sound = PARTICLE_READING[unit.text]
  if (!sound || unit.text === 'を') return Boolean(sound)
  if (text === unit.text) return !opening
  if (PARTICLE_PHRASE.test(text)) return !alone
  if (unit.text === 'は' && unit.romaji === 'wa') return true
  return (
    gloss !== undefined &&
    text.split(unit.text).length === 2 &&
    foldRomaji(gloss.romaji) === foldRomaji(kanaToRomaji(text.replace(unit.text, sound)))
  )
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
  const units = (segment: Segment, index: number, count: number) => {
    const { text, gloss } = segment
    const alone = count === 1
    return wordMora(hasKanji(text) ? (gloss?.kana ?? text) : text, gloss?.romaji).map((unit) =>
      isParticle(unit, segment, index === 0 && !alone, alone)
        ? { ...unit, text: PARTICLE_READING[unit.text] ?? unit.text }
        : unit,
    )
  }
  const parsed = phrases.map((phrase) => ({
    mark: phrase.mark,
    segments: splitParticles(
      tokenize(phrase.text, glossary).filter((segment) => !/^[、]*$/.test(segment.text)),
    ),
  }))
  const perSegment = (segments: Segment[]) =>
    segments.map((segment, index) => units(segment, index, segments.length))
  const count = parsed.reduce((sum, phrase) => sum + perSegment(phrase.segments).flat().length, 0)
  if (count <= 1) return text
  const join = (render: (segments: Segment[]) => string) =>
    parsed
      .map(
        (phrase, index) => render(phrase.segments) + (index < parsed.length - 1 ? phrase.mark : ''),
      )
      .join('')
  if (count <= SLOW_MORAE)
    return join((segments) => perSegment(segments).flatMap(speechUnits).join('、'))
  return join((segments) => {
    const words: string[] = []
    for (const [index, segment] of segments.entries()) {
      const word = units(segment, index, segments.length)
        .map((unit) => unit.text)
        .join('')
      if (ATTACH.test(segment.text) && words.length > 0) words[words.length - 1] += word
      else words.push(word)
    }
    return words.join('、')
  })
}
