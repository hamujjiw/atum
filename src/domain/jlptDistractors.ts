import type { Item } from './content'

/** Partikel dasar yang sering dikontraskan di latihan tata bahasa terstruktur (は/が/を/に/で/へ/と/も/の/か). */
export const CONTRAST_PARTICLES = [
  'は',
  'が',
  'を',
  'に',
  'で',
  'へ',
  'と',
  'も',
  'の',
  'か',
] as const

const PARTICLE_RE = /([はがをにでへとも])/g
const SENTENCE_MARK_RE = /[。、？！?!]|\S\s+\S/
const QUESTION_RE = /[？?]|ですか[。？?]?$|ますか[。？?]?$|のか[。？?]?$/
const NEGATIVE_RE =
  /じゃない|ではない|ありません|ません|くない|じゃないです|ではありません|ない[。？?]?$/
const PAST_RE = /でした[。？?]?$|ました[。？?]?$|かった[。？?]?$|だった[。？?]?$/
const POLITE_VERB_RE =
  /ます[。？?]?$|ません[。？?]?$|ました[。？?]?$|ましょう[。？?]?$|ください[。？?]?$/
const POLITE_COPULA_RE = /です[。？?]?$|ですか[。？?]?$|でした[。？?]?$|じゃないです[。？?]?$/

const ID_QUESTION_RE =
  /^(apakah|siapa|apa|berapa|di mana|ke mana|kapan|bagaimana|kenapa|mengapa)\b|\?$/i
const ID_NEGATIVE_RE = /\b(tidak|bukan|belum|jangan)\b/i

const cleanJp = (text: string) => text.replace(/[\s。、．.,!！?？「」]/g, '')

const cleanId = (text: string) =>
  text
    .replace(/[.,!?;:「」"'()]/g, '')
    .trim()
    .toLowerCase()

export type LexicalClass =
  'katakana' | 'verb-masu' | 'verb-dict' | 'adj-i' | 'copula' | 'phrase' | 'noun'

/** Klasifikasi morfologis ringan untuk teks Jepang, dipakai menyelaraskan distraktor. */
export function lexicalClassOf(jp: string): LexicalClass {
  const clean = cleanJp(jp)
  if (!clean) return 'noun'
  if (SENTENCE_MARK_RE.test(jp.trim()) || POLITE_COPULA_RE.test(clean)) {
    if (POLITE_VERB_RE.test(clean)) return 'verb-masu'
    if (POLITE_COPULA_RE.test(clean)) return 'copula'
    return 'phrase'
  }
  if (/^[ァ-ヶー・]+$/.test(clean)) return 'katakana'
  if (/(ます|ません|ました|ましょう|ください)$/.test(clean)) return 'verb-masu'
  if (/(くない|かった|しい|たい|ない|いい|よい)$/.test(clean)) return 'adj-i'
  if (
    clean.length >= 2 &&
    /[い]$/.test(clean) &&
    !/(せい|けい|てい|ねい|めい|れい|さい|かい|たい|まい|だい|はい|ない)$/.test(clean)
  ) {
    return 'adj-i'
  }
  if (
    clean.length >= 2 &&
    /[うくすつぬふむゆるぐずぶ]$/.test(clean) &&
    !/[ぁ-ん]$/.test(clean.slice(-2, -1))
  ) {
    return 'verb-dict'
  }
  if (clean.length >= 2 && /[るくすつむぶぬぐう]$/.test(clean) && /[ぁ-ん]$/.test(clean)) {
    return 'verb-dict'
  }
  return 'noun'
}

/** Himpunan partikel penanda fungsi yang muncul di dalam kalimat Jepang. */
export function particlesOf(jp: string): Set<string> {
  const clean = cleanJp(jp)
  const found = new Set<string>()
  // Hindari mengambil karakter pertama atau akhir sebagai partikel kalau teks hanya kata tunggal pendek.
  if (clean.length <= 3) return found
  for (const match of clean.slice(1, -1).matchAll(PARTICLE_RE)) {
    if (match[1]) found.add(match[1])
  }
  return found
}

const endingSignature = (jp: string): string => {
  const clean = cleanJp(jp)
  for (const suffix of [
    'じゃないですか',
    'じゃないです',
    'ではありません',
    'ありません',
    'ませんでした',
    'ませんか',
    'ましたか',
    'ましょう',
    'ください',
    'ですか',
    'でした',
    'ますか',
    'ません',
    'ました',
    'です',
    'ます',
    'ない',
    'たい',
  ]) {
    if (clean.endsWith(suffix)) return suffix
  }
  return clean.slice(-1)
}

interface JpFeatures {
  clean: string
  length: number
  sentence: boolean
  lexicalClass: LexicalClass
  ending: string
  question: boolean
  negative: boolean
  past: boolean
  particles: Set<string>
  chars: Set<string>
}

// Skor dihitung untuk setiap pasangan target dan calon (ulangan bisa ribuan pasangan), jadi ciri tiap teks
// dihitung sekali saja. Teksnya berasal dari konten yang terbatas.
const jpCache = new Map<string, JpFeatures>()

/** Kalimat atau kata/frasa tunggal, menurut ciri yang sama dengan skor pengecoh. */
export const isJpSentence = (jp: string) => jpFeatures(jp).sentence

function jpFeatures(jp: string): JpFeatures {
  let found = jpCache.get(jp)
  if (!found) {
    const clean = cleanJp(jp)
    found = {
      clean,
      length: [...clean].length,
      sentence: SENTENCE_MARK_RE.test(jp.trim()) || clean.length >= 8,
      lexicalClass: lexicalClassOf(jp),
      ending: endingSignature(jp),
      question: QUESTION_RE.test(jp),
      negative: NEGATIVE_RE.test(jp),
      past: PAST_RE.test(jp),
      particles: particlesOf(jp),
      chars: new Set(clean),
    }
    jpCache.set(jp, found)
  }
  return found
}

/**
 * Skor kemiripan linguistik antara jawaban target dan calon pengecoh berbahasa Jepang.
 * Skor lebih tinggi berarti pengecoh lebih masuk akal untuk melatih diskriminasi bentuk, partikel, dan struktur:
 * - Sama-sama kalimat atau sama-sama kata tunggal (tidak mencampur kata dengan kalimat panjang).
 * - Panjang karakter berdekatan (menghindari tebakan dari panjang tombol, Pedoman Tata Letak bagian 1.7).
 * - Struktur sintaksis mirip: tanya vs pernyataan, negatif vs positif, lampau vs non-lampau, akhiran serupa.
 * - Kontras partikel (sama-sama mengandung partikel fungsional, terutama pasangan kontras seperti は/が, に/で, を/に).
 * - Kemiripan morfologis / kelas kata atau berbagi butir kurikulum yang sama.
 */
export function scoreJpDistractor(
  targetJp: string,
  candidateJp: string,
  targetItems: readonly string[] = [],
  candidateItems: readonly string[] = [],
): number {
  const t = jpFeatures(targetJp)
  const c = jpFeatures(candidateJp)
  if (!t.clean || !c.clean) return 0

  let score = 0

  // 1. Kesetaraan satuan: kalimat vs kata/frasa tunggal.
  score += t.sentence === c.sentence ? 30 : -35

  // 2. Kesetaraan panjang (selisih karakter kecil mencegah bocoran visual).
  const lenDiff = Math.abs(t.length - c.length)
  const maxLen = Math.max(t.length, c.length, 1)
  const lenRatio = lenDiff / maxLen
  score += Math.round((1 - Math.min(lenRatio, 1)) * 24) - Math.min(lenDiff * 2, 16)

  // 3. Kesesuaian kelas kata / pola akhiran (kata kerja -ます, kopula -です, kata sifat, katakana).
  if (t.lexicalClass === c.lexicalClass) score += 16
  if (t.ending && t.ending === c.ending) score += 12

  // 4. Kesesuaian modalitas dan polaritas (kalimat tanya vs berita, negatif vs positif, lampau).
  if (t.sentence && c.sentence) {
    score += t.question === c.question ? 12 : -6
    // Kontras positif vs negatif atau sama-sama negatif keduanya kuat sebagai distraktor serius.
    if (t.negative === c.negative) score += 6
    else if (t.ending.slice(-2) === c.ending.slice(-2) || t.negative || c.negative) score += 4
    if (t.past === c.past) score += 6
  }

  // 5. Kontras partikel: kalimat dengan partikel serupa atau kontras partikel pada kerangka mirip.
  if (t.particles.size > 0 && c.particles.size > 0) {
    let sharedParticles = 0
    for (const p of t.particles) if (c.particles.has(p)) sharedParticles += 1
    // Berbagi partikel (struktur setara) atau kontras partikel (beda partikel di panjang dekat) sama-sama bernilai.
    if (sharedParticles > 0) score += 8 + Math.min(sharedParticles * 3, 6)
    else if (lenDiff <= 3) score += 10
  }

  // 6. Berbagi karakter / stem (mis. せんせい vs がくせい, たなかさんは... vs やまださんは...) → distraktor minimal-pair.
  let sharedChars = 0
  for (const ch of c.chars) if (t.chars.has(ch)) sharedChars += 1
  const overlapRatio = sharedChars / Math.max(t.chars.size, 1)
  if (overlapRatio > 0 && overlapRatio < 0.95) score += Math.round(overlapRatio * 14)

  // 7. Berbagi pola tata bahasa (pattern:*) atau sebagian kata yang sama → menguji pemahaman bagian yang berbeda.
  if (targetItems.length > 0 && candidateItems.length > 0) {
    const tSet = new Set(targetItems)
    const sharedPatterns = candidateItems.filter(
      (id) => id.startsWith('pattern:') && tSet.has(id),
    ).length
    const sharedVocab = candidateItems.filter(
      (id) => id.startsWith('vocab:') && tSet.has(id),
    ).length
    score += Math.min(sharedPatterns * 10, 20)
    score += Math.min(sharedVocab * 6, 12)
  }

  return score
}

interface MeaningFeatures {
  clean: string
  wordCount: number
  words: Set<string>
  sentence: boolean
  question: boolean
  negative: boolean
}

const meaningCache = new Map<string, MeaningFeatures>()

function meaningFeatures(meaning: string): MeaningFeatures {
  let found = meaningCache.get(meaning)
  if (!found) {
    const clean = cleanId(meaning)
    const words = clean.split(/\s+/).filter(Boolean)
    found = {
      clean,
      wordCount: words.length,
      words: new Set(words),
      sentence: words.length >= 3 || /[.?!]$/.test(meaning.trim()),
      question: ID_QUESTION_RE.test(meaning.trim()),
      negative: ID_NEGATIVE_RE.test(clean),
    }
    meaningCache.set(meaning, found)
  }
  return found
}

/**
 * Skor kemiripan untuk pilihan arti (bahasa Indonesia / Inggris) pada soal L03:
 * menyelaraskan panjang frasa/kalimat, bentuk tanya vs pernyataan, polaritas, serta pola tata bahasa.
 */
export function scoreMeaningDistractor(
  targetMeaning: string,
  candidateMeaning: string,
  targetItems: readonly string[] = [],
  candidateItems: readonly string[] = [],
): number {
  const t = meaningFeatures(targetMeaning)
  const c = meaningFeatures(candidateMeaning)
  if (!t.clean || !c.clean) return 0

  let score = 0

  // 1. Satuan kata tunggal vs kalimat.
  score += t.sentence === c.sentence ? 28 : -32

  // 2. Panjang jumlah kata berdekatan.
  const wordDiff = Math.abs(t.wordCount - c.wordCount)
  score += Math.max(0, 20 - wordDiff * 5)

  // 3. Kalimat tanya vs pernyataan & negatif vs positif.
  if (t.sentence && c.sentence) {
    score += t.question === c.question ? 14 : -8
    if (t.negative === c.negative) score += 6
  }

  // 4. Berbagi kata kunci (mis. "Saya adalah ..." vs "Pak Tanaka adalah ...") → memaksa baca utuh.
  let sharedWords = 0
  for (const word of c.words) if (t.words.has(word)) sharedWords += 1
  if (sharedWords > 0 && sharedWords < t.words.size) score += Math.min(sharedWords * 6, 18)

  // 5. Pola tata bahasa yang sama.
  if (targetItems.length > 0 && candidateItems.length > 0) {
    const tSet = new Set(targetItems)
    const sharedPatterns = candidateItems.filter(
      (id) => id.startsWith('pattern:') && tSet.has(id),
    ).length
    score += Math.min(sharedPatterns * 10, 20)
  }

  return score
}

/**
 * Skor kemiripan butir kosakata (`Item`) untuk soal ulangan / latihan otomatis (`reviewQuestions.ts`):
 * memilih distraktor satu kelas kata, panjang mora/huruf dekat, dan arti sebanding.
 */
export function scoreItemDistractor(target: Item, candidate: Item, mode: 'jp' | 'meaning'): number {
  if (target.type !== 'vocab' || candidate.type !== 'vocab') return 0
  let score = scoreJpDistractor(target.jp, candidate.jp)
  if (mode === 'meaning' && target.meaning && candidate.meaning) {
    score = Math.round(score * 0.4 + scoreMeaningDistractor(target.meaning, candidate.meaning))
  }
  // Kata dari paw / tahap berdekatan cenderung berada di ranah tematik serupa.
  if (target.paw !== undefined && candidate.paw !== undefined) {
    const pawDiff = Math.abs(target.paw - candidate.paw)
    score += pawDiff === 0 ? 12 : pawDiff <= 2 ? 6 : 0
  }
  if (target.jlpt && candidate.jlpt && target.jlpt === candidate.jlpt) score += 4
  return score
}

/**
 * Mengurutkan kandidat pengecoh dari skor linguistik tertinggi dengan variasi acak ringan di antara skor dekat,
 * sehingga soal tetap terasa segar antar-percobaan namun tidak pernah mengambil pengecoh acak yang timpang.
 */
export function rankDistractors<T>(
  candidates: readonly T[],
  scoreOf: (candidate: T) => number,
  jitter = 4,
): T[] {
  return candidates
    .map((candidate) => ({
      candidate,
      // Jitter kecil hanya memecah seri antar-kandidat yang kualitas linguistiknya sebanding.
      score: scoreOf(candidate) + Math.random() * jitter,
    }))
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.candidate)
}
