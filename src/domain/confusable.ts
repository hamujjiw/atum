import type { Item, KanaScript } from './content'
import { hasKanji } from './hints'
import { shuffle } from './shuffle'
import type { SrsItem } from './srs'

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

/**
 * Kelompok tambahan khusus latihan Huruf mirip (dipisah dari HIRA_GROUPS/KATA_GROUPS agar pemeriksa G27
 * di generator konten tetap memakai daftar bentrok inti yang sama).
 */
const EXTRA_HIRA_GROUPS = [
  'くへし',
  'てそと',
  'のめぬ',
  'すむあ',
  'ゆよふ',
  'せさき',
  'みむよ',
  'えんそ',
  'ひにこ',
] as const

const EXTRA_KATA_GROUPS = [
  'チテナ',
  'ヲヨコ',
  'ヌスフ',
  'サセヒ',
  'レヘン',
  'イリト',
  'カヤタ',
  'ハホオ',
  'キセモ',
  'ミニエ',
  'ネホオ',
  'ラヲフ',
  'ルレム',
  'マムア',
  'ロコヨ',
] as const

/** Kelompok kanji kurikulum yang bentuknya mirip, masing-masing minimal tiga supaya soal Kanji mirip punya tiga pilihan. */
export const KANJI_GROUPS = [
  // Kelompok inti awal (34 kelompok)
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
  // N5 Fukuoka & Hiroshima
  '日月円',
  '千午半',
  '本半来',
  '上下中',
  '人八分',
  '右左名',
  '手千午',
  '大小少',
  '上下土',
  '口日中',
  '出入山',
  '水火木',
  '先生年',
  '今会金',
  '東西車',
  '四西国',
  '目見白',
  '女安子',
  '万友左',
  '校木休',
  '時曜朝',
  '毎母父',
  // N4 Okayama & Kobe
  '道通運',
  '作住休',
  '料科和',
  '味妹未',
  '音意暗',
  '病痛疲',
  '急忘念',
  '渡度席',
  '買売員',
  '重動働',
  '落着客',
  '頼顔願',
  '許計記',
  '考老者',
  '質買貸',
  '座庭広',
  '届屋居',
  '始妹姉',
  '助取最',
  '礼社祖',
  '次欠飲',
  '別列例',
  '発登祭',
  '町田界',
  '守字安',
  '所近折',
  '違遠達',
  '遅送進',
  '寝家室',
  '窓空究',
  '元完光',
  '悪悲思',
  '港洗泳',
  '続読売',
  '止正歩',
  '案安室',
  '明朝期',
  '転伝運',
  '地他池',
  '起走越',
  '忙忘心',
  '真直具',
  '仕住任',
  '私和秋',
  '洋海泳',
  '花草茶菜',
  '切初分',
  '神礼社',
  // N3 Osaka, Kyoto & Nagoya
  '員買負',
  '題顔願',
  '店広度',
  '台合治',
  '古右石',
  '鳥鳴島',
  '回因困',
  '連運遠',
  '米来半',
  '現見観',
  '受愛授',
  '指持待',
  '将特時',
  '面西両',
  '局屋居',
  '由申田',
  '葉菜薬',
  '失夫天',
  '差着美',
  '良食娘',
  '路格客',
  '速束遠',
  '苦若草',
  '込近迎',
  '宿室家',
  '覚学労',
  '散数放',
  '勤難漢',
  '絵給続',
  '夢草暮',
  '緒者都',
  '得待特',
  '関開聞',
  '交父文',
  '末未本',
  '寺持待',
  '件任住',
  '菓果草',
  '両満西',
  '流法泳',
  '竹行笑',
  '宅完室',
  '倒到例',
  '杯林村',
  '正止王',
  '耳目取',
  '笑竹答',
  '箱節答',
  '想相箱',
  '太犬大',
  '段投役',
  '値直置',
  '祖組礼',
  '昨作休',
  '構橋機',
  '婚娘婦',
  '絶色続',
  '対付村',
  '途通送',
  '備借働',
  '林森村',
  '追進退',
  '亡忙忘',
  '大天太',
  '青晴静',
  '金全会',
  '生先失',
  '行後待',
  '車東重',
  '女安好',
  '子字学',
] as const

const ALL_HIRA_GROUPS = [...HIRA_GROUPS, ...EXTRA_HIRA_GROUPS]
const ALL_KATA_GROUPS = [...KATA_GROUPS, ...EXTRA_KATA_GROUPS]
const GROUPS = [...ALL_HIRA_GROUPS, ...ALL_KATA_GROUPS]

/** Daftar kelompok huruf mirip untuk satu aksara (mis. さ/ち, ぬ/め, シ/ツ, ソ/ン). */
export function confusableGroupsFor(script: KanaScript): readonly string[] {
  return script === 'hira' ? ALL_HIRA_GROUPS : ALL_KATA_GROUPS
}

/**
 * Kelompok huruf yang bunyinya mirip bagi pemula (laporan pengguna: susah membedakan r, h, g, k saat mendengar):
 * berat dan ringan (か/が), baris は dengan ば dan ぱ, r Jepang yang terdengar seperti d atau n, は yang dibaca wa,
 * serta し/ひ dan つ/す. Hanya dipakai soal dengar di latihan Huruf mirip; katakana memakai pasangan yang sama.
 */
const SOUND_HIRA_GROUPS = [
  'かが',
  'きぎ',
  'くぐ',
  'けげ',
  'こご',
  'さざ',
  'しじ',
  'すず',
  'せぜ',
  'そぞ',
  'ただ',
  'てで',
  'とど',
  'はばぱ',
  'ひびぴ',
  'ふぶぷ',
  'へべぺ',
  'ほぼぽ',
  'らだな',
  'れでね',
  'ろどの',
  'るぬ',
  'はわ',
  'しひ',
  'つす',
] as const

/** Kelompok huruf yang bunyinya mirip untuk satu aksara (mis. か/が, ら/だ/な, ハ/ワ). */
export function soundGroupsFor(script: KanaScript): readonly string[] {
  return script === 'hira' ? SOUND_HIRA_GROUPS : SOUND_HIRA_GROUPS.map((group) => toKatakana(group))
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

const PURE_HIRA = /^[\u3040-\u309fー]+$/
const PURE_KATA = /^[\u30a0-\u30ffー]+$/

/** Bentuk kana yang ditampilkan pada pilihan Kata mirip (kata berkanji ditampilkan dalam bacaan kananya). */
export function confusableWordDisplay(item: Item): string {
  const raw = hasKanji(item.jp) ? item.kana || item.audioText || '' : item.jp
  return raw.trim()
}

/**
 * Mengelompokkan kata kurikulum yang sudah dipelajari menjadi gugus pasangan minimal 1 huruf kana
 * (panjang >= 2, aksara sama, hanya berbeda pada tepat satu posisi, mis. ひと/そと/こと/おと atau
 * あなた/あした/あった). Setiap gugus minimal 3 kata nyata dengan bunyi (`soundKey`) berbeda.
 */
export function findConfusableWordClusters(words: readonly Item[]): Item[][] {
  const uniqueBySound = new Map<string, { item: Item; display: string; script: 'hira' | 'kata' }>()
  for (const item of words) {
    if (item.type !== 'vocab') continue
    const display = confusableWordDisplay(item)
    if (!display) continue
    const script = PURE_HIRA.test(display) ? 'hira' : PURE_KATA.test(display) ? 'kata' : null
    if (!script) continue
    if ([...display].length < 2) continue
    const key = soundKey(display)
    if (!uniqueBySound.has(key)) uniqueBySound.set(key, { item, display, script })
  }

  const buckets = new Map<string, Item[]>()
  for (const { item, display, script } of uniqueBySound.values()) {
    const chars = [...display]
    for (let i = 0; i < chars.length; i += 1) {
      const pattern = `${script}:${chars.slice(0, i).join('')}\0${chars.slice(i + 1).join('')}`
      const list = buckets.get(pattern)
      if (list) list.push(item)
      else buckets.set(pattern, [item])
    }
  }

  const clusters: Item[][] = []
  const seen = new Set<string>()
  for (const list of buckets.values()) {
    if (list.length < 3) continue
    const sig = list
      .map((item) => item.id)
      .sort()
      .join('|')
    if (seen.has(sig)) continue
    seen.add(sig)
    clusters.push(list)
  }
  return clusters
}

const recentConfusableHistory = new Map<string, string[]>()

/** Kosongkan riwayat sesi latihan mirip dalam memori (dipakai pengujian). */
export function resetConfusableHistory(): void {
  recentConfusableHistory.clear()
}

const confusableErrorRate = (item?: SrsItem) =>
  item ? item.ng / Math.max(1, item.ok + item.ng) : 0

/**
 * Mengurutkan kandidat latihan mirip agar tidak mengulang soal yang sama terus-menerus antar sesi:
 * 1. Utamakan kandidat yang belum muncul di riwayat sesi terakhir pada mode yang sama.
 * 2. Di antara kandidat baru, beri porsi kecil untuk butir yang masih lemah (lvl rendah / sering salah),
 *    sisanya urutkan dari yang paling lama tidak dilatih (`last`), dengan urutan acak untuk nilai setara.
 * 3. Jika pool lebih kecil dari ukuran sesi, kandidat lama didaur ulang dari yang paling lama muncul.
 */
export function orderConfusableTargets<T>(
  bucket: string,
  candidates: readonly T[],
  srs: Record<string, SrsItem>,
  count: number,
  getId: (entry: T) => string,
): T[] {
  if (candidates.length <= 1) return [...candidates]
  const history = recentConfusableHistory.get(bucket) ?? []
  const recencyIndex = new Map(history.map((id, idx) => [id, idx]))
  const randomized = shuffle(candidates)
  const fresh: T[] = []
  const recent: T[] = []
  for (const entry of randomized) {
    if (recencyIndex.has(getId(entry))) recent.push(entry)
    else fresh.push(entry)
  }

  const weakQuota = Math.min(Math.floor(count / 3), fresh.length)
  const weakPool = fresh.filter((entry) => {
    const rec = srs[getId(entry)]
    return rec !== undefined && (rec.ng > 0 || rec.lvl === 0)
  })
  const weak = [...weakPool]
    .sort((a, b) => {
      const left = srs[getId(a)]
      const right = srs[getId(b)]
      return (
        (left?.lvl ?? 0) - (right?.lvl ?? 0) ||
        confusableErrorRate(right) - confusableErrorRate(left) ||
        (left?.last ?? 0) - (right?.last ?? 0)
      )
    })
    .slice(0, weakQuota)
  const weakIds = new Set(weak.map(getId))
  const restFresh = fresh
    .filter((entry) => !weakIds.has(getId(entry)))
    .sort((a, b) => (srs[getId(a)]?.last ?? 0) - (srs[getId(b)]?.last ?? 0))
  const orderedRecent = recent.sort(
    (a, b) => (recencyIndex.get(getId(a)) ?? 0) - (recencyIndex.get(getId(b)) ?? 0),
  )

  return [...weak, ...restFresh, ...orderedRecent]
}

/** Catat butir yang benar-benar tampil di sesi agar sesi berikutnya berputar ke butir lain dulu. */
export function rememberConfusableTargets(
  bucket: string,
  ids: readonly string[],
  poolSize: number,
  sessionSize: number,
): void {
  if (ids.length === 0) return
  const maxWindow = Math.min(
    Math.max(sessionSize, Math.floor(poolSize * 0.7)),
    Math.max(sessionSize * 2, 16),
  )
  const prev = recentConfusableHistory.get(bucket) ?? []
  const merged = [...prev.filter((id) => !ids.includes(id)), ...ids]
  recentConfusableHistory.set(bucket, merged.slice(-maxWindow))
}
