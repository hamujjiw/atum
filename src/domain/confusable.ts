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

/** Kelompok kanji kurikulum yang bentuknya mirip (dari pilot), masing-masing minimal tiga supaya soal Kanji mirip punya tiga pilihan. */
export const KANJI_GROUPS = [
  '人入八',
  '大犬天',
  '日目白百自',
  '本木休体',
  '右左石',
  '左友在',
  '間聞問開閉',
  '言話語読説',
  '持待時',
  '東車束',
  '小少示',
  '名多外',
  '足走定',
  '書昼建',
  '今会合',
  '先洗光',
  '方万力',
  '母毎海',
  '西四要',
  '国図園',
  '室屋居',
  '族旅遊',
  '雨雪雲電',
  '曇雲雪',
  '親新観',
  '帰掃婦',
  '心必忘',
  '食飲飯館',
  '公分父',
  '使便更',
  '貸借代',
  '近遠迎',
  '送返迷',
  '者暑都',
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

const SMALL = new Set([...'ゃゅょぁぃぅぇぉっ'])
const LONG_OF = { a: 'あ', i: 'い', u: 'う', e: 'い', o: 'う' } as const

function toKatakana(text: string): string {
  return [...text]
    .map((char) => {
      const code = char.charCodeAt(0)
      return code >= 0x3041 && code <= 0x3096 ? String.fromCharCode(code + 0x60) : char
    })
    .join('')
}

/**
 * Bentuk lain sebuah kata kana yang hanya beda satu ciri bunyi (こと: こっと, ことう, ごと), untuk melengkapi soal
 * Kata mirip yang pasangan aslinya cuma satu. Bukan kata sungguhan, tapi suaranya yang menentukan jawaban.
 */
export function kanaVariants(word: string): string[] {
  const katakana = /^[\u30a0-\u30ff]+$/.test(word)
  const base = toHiragana(word)
  if (!/^[\u3040-\u309fー]+$/.test(base)) return []
  const chars = [...base]
  const out = new Set<string>()
  const put = (list: string[]) => out.add(list.join(''))
  chars.forEach((char, i) => {
    const bare = char.normalize('NFD')[0] ?? char
    for (const mark of ['', '\u3099', '\u309a']) {
      const next = (bare + mark).normalize('NFC')
      if (next !== char && [...next].length === 1 && !'あいうえお'.includes(bare))
        put([...chars.slice(0, i), next, ...chars.slice(i + 1)])
    }
    const yoon = YOON_TOGGLE[char]
    if (yoon && i > 0) put([...chars.slice(0, i), yoon, ...chars.slice(i + 1)])
    if (char === 'っ' || (i > 0 && isLongVowelAfter(chars[i - 1]!, char)))
      put([...chars.slice(0, i), ...chars.slice(i + 1)])
    if (
      i > 0 &&
      !SMALL.has(char) &&
      kanaVowel(char) &&
      !'あいうえおん'.includes(char) &&
      !'っーん'.includes(chars[i - 1]!)
    )
      put([...chars.slice(0, i), 'っ', ...chars.slice(i)])
    const vowel = kanaVowel(char)
    if (
      vowel &&
      char !== 'ん' &&
      !SMALL.has(chars[i + 1] ?? '') &&
      !(chars[i + 1] && isLongVowelAfter(char, chars[i + 1]!)) &&
      !(i > 0 && isLongVowelAfter(chars[i - 1]!, char))
    )
      put([...chars.slice(0, i + 1), katakana ? 'ー' : LONG_OF[vowel], ...chars.slice(i + 1)])
  })
  return [...out]
    .filter((variant) => isConfusableKanaPair(base, variant) !== null)
    .map((variant) => (katakana ? toKatakana(variant) : variant))
}

/** Bunyi sebuah kata kana: こうと, こおと, dan コート sama bunyinya, jadi tidak boleh jadi dua pilihan. */
export function soundKey(word: string): string {
  const chars = [...toHiragana(word)]
  return chars
    .map((char, i) => {
      const prev = chars[i - 1] ?? ''
      const vowel = kanaVowel(prev)
      if (char === 'ー' && vowel) return LONG_OF[vowel]
      if (char === 'お' && vowel === 'o') return 'う'
      if (char === 'え' && vowel === 'e') return 'い'
      return char
    })
    .join('')
}

/**
 * Jawaban soal dengar ketahuan tanpa suara kalau ia satu-satunya pilihan yang mirip dengan semua pilihan lain
 * (こと di antara コート, ごと, こうと), atau satu-satunya yang paling sedikit miripnya.
 */
export function centralChoice(answer: string, choices: readonly string[]): boolean {
  const degree = (word: string) =>
    choices.filter((other) => other !== word && isConfusableKanaPair(word, other) !== null).length
  const own = degree(answer)
  const rest = choices.filter((choice) => choice !== answer).map(degree)
  return rest.every((value) => value < own) || rest.every((value) => value > own)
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

  // Indeks O(N * L) berdasarkan bacaan hiragana: menghindari perbandingan kuadrat O(N^2) pada ribuan kata.
  const entries = unique.map((item, index) => {
    const raw = item.kana ?? item.audioText ?? ''
    const hira = toHiragana(raw.trim())
    return { item, index, raw, hira, chars: hira ? [...hira] : [] }
  })

  const byHira = new Map<string, number[]>()
  const buckets = new Map<string, number[]>()
  const push = (map: Map<string, number[]>, key: string, idx: number) => {
    const list = map.get(key)
    if (list) list.push(idx)
    else map.set(key, [idx])
  }

  for (const entry of entries) {
    if (!entry.hira) continue
    push(byHira, entry.hira, entry.index)
    const { chars } = entry
    for (let p = 0; p < chars.length; p += 1) {
      const char = chars[p]!
      const prefix = chars.slice(0, p).join('')
      const suffix = chars.slice(p + 1).join('')
      const bare = char.normalize('NFD')[0] ?? char
      push(buckets, `d:${p}:${prefix}\0${bare}\0${suffix}`, entry.index)
      if (YOON_TOGGLE[char]) {
        const big = char === 'ゃ' ? 'や' : char === 'ゅ' ? 'ゆ' : char === 'ょ' ? 'よ' : char
        push(buckets, `y:${p}:${prefix}\0${big}\0${suffix}`, entry.index)
      }
    }
  }

  const found = new Map<string, { lo: number; hi: number; feature: ConfusableWordFeature }>()
  const record = (idxA: number, idxB: number) => {
    if (idxA === idxB) return
    const lo = idxA < idxB ? idxA : idxB
    const hi = idxA < idxB ? idxB : idxA
    const key = `${lo}:${hi}`
    if (found.has(key)) return
    const a = entries[lo]!
    const b = entries[hi]!
    if (a.item.jp === b.item.jp || !a.raw || !b.raw) return
    const feature = isConfusableKanaPair(a.raw, b.raw)
    if (feature) found.set(key, { lo, hi, feature })
  }

  // Pasangan sama panjang (dakuten dan yoon).
  for (const list of buckets.values()) {
    if (list.length < 2) continue
    for (let i = 0; i < list.length; i += 1) {
      for (let j = i + 1; j < list.length; j += 1) record(list[i]!, list[j]!)
    }
  }

  // Pasangan selisih satu huruf (sokuon っ dan vokal panjang): cari bentuk pendek langsung di indeks.
  for (const entry of entries) {
    const { chars } = entry
    if (chars.length < 2) continue
    for (let i = 1; i < chars.length; i += 1) {
      const char = chars[i]!
      if (char !== 'っ' && !isLongVowelAfter(chars[i - 1]!, char)) continue
      const shorter = `${chars.slice(0, i).join('')}${chars.slice(i + 1).join('')}`
      const matches = byHira.get(shorter)
      if (!matches) continue
      for (const other of matches) record(entry.index, other)
    }
  }

  return [...found.values()]
    .sort((left, right) => left.lo - right.lo || left.hi - right.hi)
    .map(({ lo, hi, feature }) => ({ a: unique[lo]!, b: unique[hi]!, feature }))
}
