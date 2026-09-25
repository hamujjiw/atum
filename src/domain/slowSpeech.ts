import { tokenize, type Gloss } from './hints'
import { wordMora } from './ruby'

const SLOW_MORAE = 8
const PARTICLE_READING: Record<string, string> = { は: 'わ', を: 'お', へ: 'え' }
const ATTACH = /^(は|を|へ|の|と|か|が|に|で|も|です|ます|ください|ございます)$/

/**
 * Teks untuk suara pelan: kata pendek dipenggal per suku kata, kalimat panjang per kata.
 * Partikel ditulis sesuai bunyinya (は jadi わ) supaya tidak terbaca "ha" saat dipenggal.
 */
export function slowSpeechText(text: string, glossary: Map<string, Gloss>): string {
  const segments = tokenize(text.replace(/[。？！?!]/g, ''), glossary).filter(
    (segment) => !/^[、\s]*$/.test(segment.text),
  )
  const spoken = (text: string, romaji?: string) =>
    wordMora(text, romaji).map((unit) =>
      unit.romaji.length <= 2 && PARTICLE_READING[unit.text] && unit.romaji !== 'ha'
        ? (PARTICLE_READING[unit.text] ?? unit.text)
        : unit.text,
    )
  const morae = segments.flatMap((segment) => spoken(segment.text, segment.gloss?.romaji))
  if (morae.length <= 1) return text
  if (morae.length <= SLOW_MORAE) return morae.join('、')
  const words: string[] = []
  for (const segment of segments) {
    const word = spoken(segment.text, segment.gloss?.romaji).join('')
    if (ATTACH.test(segment.text) && words.length > 0) words[words.length - 1] += word
    else words.push(word)
  }
  return words.join('、')
}
