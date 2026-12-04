import type { Item, KanaScript } from './content'

const HIRA_GROUPS = [
  'あおめぬ',
  'いりこ',
  'うらつ',
  'さきちら',
  'はほけま',
  'るろそ',
  'ねれわ',
  'しつん',
  'たなに',
  'まもほ',
] as const

const KATA_GROUPS = [
  'シツソンノ',
  'クケタ',
  'ウワフ',
  'アマヤ',
  'コユロ',
  'チテ',
  'ナメヌス',
  'ヲヨ',
] as const

/** Kelompok kanji kurikulum yang bentuknya mirip (dari pilot). */
export const KANJI_GROUPS = [
  '人入八',
  '大犬天',
  '日目白百自',
  '本木休体',
  '右左',
  '左友',
  '間聞問開閉',
  '言話語読説',
  '持待時',
  '東車',
  '小少',
  '名多外',
  '足走',
  '書昼',
  '今会',
  '先洗',
  '方万',
  '母毎',
  '西四',
  '国図園',
  '室屋',
  '族旅',
  '雨雪雲電',
  '曇雲',
  '親新',
  '帰掃',
  '心必',
  '食飲飯館',
  '公分',
  '使便',
  '貸借',
  '近遠',
  '送返',
  '者暑',
] as const

const GROUPS = [...HIRA_GROUPS, ...KATA_GROUPS]

/** Daftar kelompok huruf mirip untuk satu aksara (mis. さ/ち, ぬ/め, シ/ツ, ソ/ン). */
export function confusableGroupsFor(script: KanaScript): readonly string[] {
  return script === 'hira' ? HIRA_GROUPS : KATA_GROUPS
}

/** Huruf yang bentuknya mirip, dipakai sebagai pengecoh supaya latihan tidak terlalu mudah. */
export function confusablesOf(kana: string): string[] {
  if ([...kana].length !== 1) return []
  return GROUPS.filter((group) => group.includes(kana)).flatMap((group) =>
    [...group].filter((char) => char !== kana),
  )
}

export type ConfusableWordFeature = 'long-vowel' | 'sokuon' | 'dakuten' | 'yoon'

const YOON_TOGGLE: Record<string, string> = {
  や: 'ゃ',
  ゃ: 'や',
  ゆ: 'ゅ',
  ゅ: 'ゆ',
  よ: 'ょ',
  ょ: 'よ',
}

function toHiragana(text: string): string {
  return [...text]
    .map((char) => {
      const code = char.charCodeAt(0)
      return code >= 0x30a1 && code <= 0x30f6 ? String.fromCharCode(code - 0x60) : char
    })
    .join('')
}

function kanaVowel(char: string): 'a' | 'i' | 'u' | 'e' | 'o' | null {
  const base = char.normalize('NFD')[0] ?? ''
  if ('あかさたなはまやらわぁゃ'.includes(base)) return 'a'
  if ('いきしちにひみりぃ'.includes(base)) return 'i'
  if ('うくすつぬふむゆるぅゅ'.includes(base)) return 'u'
  if ('えけせてねへめれぇ'.includes(base)) return 'e'
  if ('おこそとのほもよろをぉょ'.includes(base)) return 'o'
  return null
}

function isLongVowelAfter(prev: string, next: string): boolean {
  if (next === 'ー') return true
  const vowel = kanaVowel(prev)
  return (
    (vowel === 'a' && next === 'あ') ||
    (vowel === 'i' && next === 'い') ||
    (vowel === 'u' && next === 'う') ||
    (vowel === 'e' && (next === 'い' || next === 'え')) ||
    (vowel === 'o' && (next === 'う' || next === 'お'))
  )
}

/**
 * Memeriksa apakah dua bacaan kana hanya berbeda satu ciri bunyi:
 * vokal panjang (おばさん/おばあさん), っ kecil (きて/きって), tenten/maru (かき/かぎ),
 * atau huruf kecil ゃゅょ (びょういん/びよういん).
 */
export function isConfusableKanaPair(rawA: string, rawB: string): ConfusableWordFeature | null {
  const a = toHiragana(rawA.trim())
  const b = toHiragana(rawB.trim())
  if (!a || !b || a === b) return null

  const charsA = [...a]
  const charsB = [...b]

  if (charsA.length === charsB.length) {
    let diff = -1
    for (let i = 0; i < charsA.length; i += 1) {
      if (charsA[i] !== charsB[i]) {
        if (diff >= 0) return null
        diff = i
      }
    }
    if (diff < 0) return null
    const ca = charsA[diff]!
    const cb = charsB[diff]!
    if (YOON_TOGGLE[ca] === cb) return 'yoon'
    if (ca.normalize('NFD')[0] === cb.normalize('NFD')[0]) return 'dakuten'
    return null
  }

  const [short, long] = charsA.length < charsB.length ? [charsA, charsB] : [charsB, charsA]
  if (long.length !== short.length + 1) return null
  let i = 0
  while (i < short.length && short[i] === long[i]) i += 1
  for (let k = i; k < short.length; k += 1) {
    if (short[k] !== long[k + 1]) return null
  }
  if (i === 0) return null
  const inserted = long[i]!
  if (inserted === 'っ') return 'sokuon'
  if (isLongVowelAfter(long[i - 1]!, inserted)) return 'long-vowel'
  return null
}

export interface ConfusableWordPair {
  a: Item
  b: Item
  feature: ConfusableWordFeature
}

/** Mencari pasangan kata kurikulum yang kananya hanya berbeda satu ciri. */
export function findConfusableWordPairs(words: readonly Item[]): ConfusableWordPair[] {
  const unique: Item[] = []
  const seen = new Set<string>()
  for (const item of words) {
    if (item.type !== 'vocab' || seen.has(item.id)) continue
    seen.add(item.id)
    unique.push(item)
  }
  const pairs: ConfusableWordPair[] = []
  for (let i = 0; i < unique.length; i += 1) {
    const a = unique[i]!
    const kanaA = a.kana ?? a.audioText
    if (!kanaA) continue
    for (let j = i + 1; j < unique.length; j += 1) {
      const b = unique[j]!
      if (a.jp === b.jp) continue
      const kanaB = b.kana ?? b.audioText
      if (!kanaB) continue
      const feature = isConfusableKanaPair(kanaA, kanaB)
      if (feature) pairs.push({ a, b, feature })
    }
  }
  return pairs
}
