import { kanaToRomaji } from './romaji'

export interface Mora {
  text: string
  romaji: string
}

const KANA = /[ぁ-ゖァ-ヺー]/
const ATTACH_BACK = /[ゃゅょぁぃぅぇぉゎャュョァィゥェォヮー]/
const SOKUON = /[っッ]/

export function moraUnits(text: string): Mora[] {
  const units: string[] = []
  let pending = ''
  for (const char of text) {
    if (!KANA.test(char)) {
      if (pending) units.push(pending)
      pending = ''
      units.push(char)
      continue
    }
    if (SOKUON.test(char)) {
      pending += char
      continue
    }
    const last = units.at(-1)
    if (ATTACH_BACK.test(char) && !pending && last && KANA.test(last.slice(-1))) {
      units[units.length - 1] = last + char
      continue
    }
    units.push(pending + char)
    pending = ''
  }
  if (pending) units.push(pending)
  return units.map((unit) => ({ text: unit, romaji: KANA.test(unit) ? kanaToRomaji(unit) : '' }))
}

const plain = (romaji: string) =>
  romaji.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[\s-]/g, '').toLowerCase()

/** Menyesuaikan bacaan partikel: は dibaca wa, を dibaca o, へ dibaca e. */
export function wordMora(text: string, glossRomaji?: string): Mora[] {
  const units = moraUnits(text)
  if (!glossRomaji) return units
  const reading = plain(glossRomaji)
  const last = units.at(-1)
  if (units.length === 1 && last) return [{ ...last, romaji: reading }]
  if (last?.text === 'は' && reading.endsWith('wa')) {
    return [...units.slice(0, -1), { ...last, romaji: 'wa' }]
  }
  return units
}
