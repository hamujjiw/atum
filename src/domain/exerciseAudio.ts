import type { ChoiceQuestion, MatchQuestion, OrderQuestion, TypeQuestion } from './content'
import { isOneMora } from './voice'

/**
 * Pilihan berbahasa Jepang. Arti Indonesia yang memuat potongan Jepang ("memotret (bentuk て)") bukan pilihan Jepang:
 * tidak dipecah sebagai kalimat Jepang dan tidak dibacakan. Satu huruf Latin di kata Jepang (Tシャツ) tetap Jepang.
 */
export const isJapaneseChoice = (text: string): boolean =>
  /[぀-ヿ一-龯]/.test(text) && !/[A-Za-z]{2,}/.test(text)

/** Potongan teks campuran: bagian Jepang ditandai supaya bisa diberi `lang="ja"`. */
export const mixedParts = (text: string): { text: string; jp: boolean }[] =>
  text
    .split(/([぀-ヿ一-龯ー]+)/u)
    .filter(Boolean)
    .map((part) => ({ text: part, jp: /[぀-ヿ一-龯]/.test(part) }))

/** Partikel yang jadi pilihan soal isian (L09) sebagai satu huruf atau kata pendek; semuanya punya klip. */
const PARTICLE_CHOICES = new Set([
  'は',
  'が',
  'を',
  'に',
  'で',
  'へ',
  'と',
  'も',
  'の',
  'や',
  'か',
  'から',
  'まで',
  'より',
])

/**
 * Pilihan soal yang dibacakan saat diketuk. Soal isian (L09) yang menutup bagian pola (にたいして, ばかり; Pedoman G47)
 * bukan soal partikel: potongan polanya tidak diputar dan tidak perlu klip, jadi tidak ada di daftar suara.
 */
export const speaksChoices = (question: { type: string; choices: readonly unknown[] }): boolean =>
  question.type !== 'L09' ||
  question.choices.every((choice) => PARTICLE_CHOICES.has(choice as string))

export interface ChoiceAudioDecision {
  text: string
  speaker?: 'kana'
}

/**
 * Menentukan apakah audio otomatis soal pilihan harus diputar saat soal tampil,
 * serta teks & pembicara mana yang diputar.
 */
export function resolveChoiceAutoAudio(params: {
  question: ChoiceQuestion
  autoAudio: boolean
  aidAudio: boolean
  introducing: boolean
  kanaDrill: boolean
  letterAudio: boolean
  meaningAudio?: string
  wordAudioText?: string
  hasVoice?: (text: string) => boolean
}): ChoiceAudioDecision | null {
  const {
    question,
    autoAudio,
    aidAudio,
    introducing,
    kanaDrill,
    letterAudio,
    meaningAudio,
    wordAudioText,
    hasVoice,
  } = params
  const sound = autoAudio && aidAudio

  if (question.type === 'L01' && sound && introducing && !kanaDrill) {
    return { text: question.prompt.jp }
  }
  // Soal dengar (L02) wajib autoplay saat `autoAudio` menyala, termasuk bila `aidAudio` dimatikan (no-hint/bare).
  if (question.type === 'L02' && autoAudio) {
    const firstPart = question.audioParts?.[0]?.text
    const text =
      question.audioParts && hasVoice && !hasVoice(question.audioText) && firstPart
        ? firstPart
        : question.audioText
    return { text, ...(letterAudio ? { speaker: 'kana' as const } : {}) }
  }
  if (sound && meaningAudio) {
    return { text: meaningAudio }
  }
  if (question.type === 'L04' && question.prompt.jp && !question.reading && sound) {
    return { text: question.prompt.audioText ?? question.prompt.jp }
  }
  if (question.type === 'L10' && question.face !== 'emoji' && sound && wordAudioText) {
    return { text: wordAudioText }
  }
  return null
}

/**
 * Menentukan audio saat pengguna mengetuk/memilih sebuah opsi pada soal pilihan ganda.
 * Pengecualian wajib:
 * - Soal tanpa bantuan (`aidAudio === false` / `NO_AID`) -> diam
 * - Mode Tes JLPT (`muteChoiceAudio === true`) -> diam
 * - Soal dengar (`L02`) -> diam agar tidak membocorkan jawaban
 * - Pilihan non-Jepang (arti ID/EN) -> diam (kecuali romaji di soal huruf L01)
 */
export function resolveChoiceClickAudio(params: {
  question: ChoiceQuestion
  choice: string
  aidAudio: boolean
  muteChoiceAudio: boolean
  isKanaText: (text: string) => boolean
  kanaOfRomaji?: (romaji: string, promptJp: string) => string | undefined
}): ChoiceAudioDecision | null {
  const { question, choice, aidAudio, muteChoiceAudio, isKanaText, kanaOfRomaji } = params
  if (!aidAudio || muteChoiceAudio || question.type === 'L02') return null

  if (!speaksChoices(question)) return null
  const particleDrill = question.type === 'L09' && question.choices.every((c) => isOneMora(c))
  if (isJapaneseChoice(choice)) {
    if (particleDrill) return { text: choice }
    if (isKanaText(choice)) return { text: choice, speaker: 'kana' }
    return { text: choice }
  }
  if (question.type === 'L01' && isKanaText(question.prompt.jp) && kanaOfRomaji) {
    const kana = kanaOfRomaji(choice, question.prompt.jp)
    if (kana) return { text: kana, speaker: 'kana' }
  }
  return null
}

/** Menentukan apakah kartu sisi Jepang di `MatchExercise` (L05) boleh berbunyi saat diketuk. */
export function shouldSpeakMatchTile(params: {
  question: MatchQuestion
  side: 'left' | 'right'
  text: string
  matched: boolean
  aidAudio: boolean
  muteChoiceAudio: boolean
}): ChoiceAudioDecision | null {
  const { question, side, text, matched, aidAudio, muteChoiceAudio } = params
  if (side !== 'left' || !aidAudio || muteChoiceAudio || !isJapaneseChoice(text)) return null
  const letters = question.items.every((id) => id.startsWith('kana:'))
  if (letters) return matched ? { text, speaker: 'kana' } : null
  return { text }
}

/** Menentukan apakah audio otomatis soal susun kalimat (`L06`) harus diputar. */
export function resolveOrderAutoAudio(params: {
  question: OrderQuestion
  autoAudio: boolean
  aidAudio: boolean
}): string | null {
  const { question, autoAudio, aidAudio } = params
  if (!autoAudio || !aidAudio) return null
  return 'jp' in question.prompt ? (question.prompt.audioText ?? question.prompt.jp) : null
}

/** Menentukan apakah audio otomatis soal ketik dengar (`L07`) harus diputar. */
export function resolveTypeAutoAudio(params: {
  question: TypeQuestion
  autoAudio: boolean
  aidAudio: boolean
}): string | null {
  const { question, autoAudio, aidAudio } = params
  if (!autoAudio || !aidAudio) return null
  return question.audioText ?? null
}
