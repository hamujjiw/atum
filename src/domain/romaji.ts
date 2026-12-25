const BASE: Record<string, string> = {
  a: 'あ',
  i: 'い',
  u: 'う',
  e: 'え',
  o: 'お',
  ka: 'か',
  ki: 'き',
  ku: 'く',
  ke: 'け',
  ko: 'こ',
  ga: 'が',
  gi: 'ぎ',
  gu: 'ぐ',
  ge: 'げ',
  go: 'ご',
  sa: 'さ',
  si: 'し',
  shi: 'し',
  su: 'す',
  se: 'せ',
  so: 'そ',
  za: 'ざ',
  zi: 'じ',
  ji: 'じ',
  zu: 'ず',
  ze: 'ぜ',
  zo: 'ぞ',
  ta: 'た',
  ti: 'ち',
  thi: 'てぃ',
  chi: 'ち',
  tu: 'つ',
  tsu: 'つ',
  te: 'て',
  to: 'と',
  da: 'だ',
  di: 'ぢ',
  dhi: 'でぃ',
  du: 'づ',
  de: 'で',
  do: 'ど',
  na: 'な',
  ni: 'に',
  nu: 'ぬ',
  ne: 'ね',
  no: 'の',
  ha: 'は',
  hi: 'ひ',
  hu: 'ふ',
  fu: 'ふ',
  he: 'へ',
  ho: 'ほ',
  ba: 'ば',
  bi: 'び',
  bu: 'ぶ',
  be: 'べ',
  bo: 'ぼ',
  pa: 'ぱ',
  pi: 'ぴ',
  pu: 'ぷ',
  pe: 'ぺ',
  po: 'ぽ',
  ma: 'ま',
  mi: 'み',
  mu: 'む',
  me: 'め',
  mo: 'も',
  ya: 'や',
  yu: 'ゆ',
  yo: 'よ',
  ra: 'ら',
  ri: 'り',
  ru: 'る',
  re: 'れ',
  ro: 'ろ',
  la: 'ら',
  li: 'り',
  lu: 'る',
  le: 'れ',
  lo: 'ろ',
  wa: 'わ',
  wi: 'うぃ',
  we: 'うぇ',
  wo: 'を',
  fa: 'ふぁ',
  fi: 'ふぃ',
  fe: 'ふぇ',
  fo: 'ふぉ',
  va: 'ゔぁ',
  vi: 'ゔぃ',
  vu: 'ゔ',
  ve: 'ゔぇ',
  vo: 'ゔぉ',
  xa: 'ぁ',
  xi: 'ぃ',
  xu: 'ぅ',
  xe: 'ぇ',
  xo: 'ぉ',
  xya: 'ゃ',
  xyu: 'ゅ',
  xyo: 'ょ',
  xtu: 'っ',
  xtsu: 'っ',
  xwa: 'ゎ',
  nn: 'ん',
  "n'": 'ん',
  "nn'": 'ん',
  '-': 'ー',
  '.': '。',
  ',': '、',
  '?': '？',
  '!': '！',
}

const YOON_ROWS: Record<string, string> = {
  ky: 'き',
  gy: 'ぎ',
  sy: 'し',
  sh: 'し',
  shy: 'し',
  zy: 'じ',
  jy: 'じ',
  ty: 'ち',
  cy: 'ち',
  ch: 'ち',
  chy: 'ち',
  dy: 'ぢ',
  ny: 'に',
  hy: 'ひ',
  by: 'び',
  py: 'ぴ',
  my: 'み',
  ry: 'り',
}
const SMALL: Record<string, string> = { a: 'ゃ', u: 'ゅ', o: 'ょ', e: 'ぇ' }

const TABLE: Record<string, string> = { ...BASE }
for (const [head, kana] of Object.entries(YOON_ROWS)) {
  for (const [vowel, small] of Object.entries(SMALL)) {
    if (vowel === 'e' && !['sh', 'ch', 'j'].includes(head)) continue
    TABLE[head + vowel] = kana + small
  }
}
for (const vowel of ['a', 'u', 'o'] as const) TABLE['j' + vowel] = 'じ' + SMALL[vowel]
TABLE.je = 'じぇ'

const MAX_KEY = Math.max(...Object.keys(TABLE).map((key) => key.length))
const CONSONANTS = new Set('bcdfghjklmpqrstvwxyz'.split(''))
const PENDING_FOLLOW = /^[ぁ-ゖァ-ヶ\p{Script=Han}]/u
const PENDING_NN = /^nn(?:$|[ぁ-ゖァ-ヶ\p{Script=Han}])/u

/**
 * Huruf Latin lebar dari keyboard Jepang (ｋａ) dan petik melengkung dari iPhone (n’) disamakan dengan huruf biasa;
 * panjang teksnya tetap.
 */
export function halfWidthLatin(text: string): string {
  return text
    .replace(/[‘’`´′]/g, "'")
    .replace(/[Ａ-Ｚａ-ｚ＇－]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0xfee0))
}

export function hiraganaToKatakana(text: string): string {
  return text.replace(/[ぁ-ゖ]/g, (char) => String.fromCharCode(char.charCodeAt(0) + 0x60))
}

export function katakanaToHiragana(text: string): string {
  return text.replace(/[ァ-ヶ]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60))
}

const CHOONPU_VOWEL_ROWS: readonly (readonly [string, string])[] = [
  ['あかさたなはまやらわがざだばぱぁゃ', 'あ'],
  ['いきしちにひみりぎじぢびぴぃ', 'い'],
  ['うくすつぬふむゆるぐずづぶぷぅゅ', 'う'],
  ['えけせてねへめれげぜでべぺぇ', 'え|い'],
  ['おこそとのほもよろをごぞどぼぽぉょ', 'お|う'],
]

const CHOONPU_BY_KANA = new Map<string, string>()
for (const [row, vowels] of CHOONPU_VOWEL_ROWS) {
  for (const ch of row) CHOONPU_BY_KANA.set(ch, vowels)
}

/**
 * Memperluas tanda bunyi panjang `ー` pada pola hiragana/regex agar ejaan vokal ganda alami dari romaji
 * (mis. `apaato` -> `あぱあと`, `koohii` -> `こおひい`, `juusu` -> `じゅうす`, `erebeetaa` -> `えれべえたあ`)
 * diterima sejajar dengan `ー` tanpa menyentuh kata Jepang asli yang tidak memakai `ー`.
 */
export function expandChoonpu(pattern: string): string {
  if (!pattern.includes('ー')) return pattern
  return pattern.replace(/([\u3041-\u3096])ー/gu, (match, prev: string) => {
    const vowels = CHOONPU_BY_KANA.get(prev)
    return vowels ? `${prev}(?:ー|${vowels})` : match
  })
}

export function toKana(
  input: string,
  options: { final?: boolean; katakana?: boolean; preserveKana?: boolean } = {},
): string {
  const text = halfWidthLatin(input).toLowerCase()
  const generated = (kana: string) =>
    options.katakana && options.preserveKana ? hiraganaToKatakana(kana) : kana
  let out = ''
  let i = 0
  while (i < text.length) {
    const char = text[i] ?? ''
    const next = text[i + 1]

    if (
      !options.final &&
      (PENDING_NN.test(text.slice(i)) ||
        (char === 'n' && next !== undefined && PENDING_FOLLOW.test(text.slice(i + 1))))
    ) {
      out += char
      i += 1
      continue
    }

    if (char === 'n' && next === 'n' && text[i + 2] === 'n') {
      // Buang n berlebih agar "nnn" tidak menjadi "んn" (atau "んン"), sambil menjaga "nn" + "na" tetap "んな".
      i += 1
      continue
    }

    if (
      char === 'n' &&
      next !== undefined &&
      next !== 'n' &&
      next !== "'" &&
      next !== 'y' &&
      !'aiueo'.includes(next)
    ) {
      out += generated('ん')
      i += 1
      continue
    }
    if (char === 'n' && next === 'n' && 'aiueoy'.includes(text[i + 2] ?? '-')) {
      out += generated('ん')
      i += 1
      continue
    }
    if (char === 'n' && next === undefined) {
      out += options.final ? generated('ん') : 'n'
      i += 1
      continue
    }
    // Ejaan Hepburn: shimbun, sampo, dan hamma dibaca ん; matcha dibaca まっちゃ.
    if (char === 'm' && next !== undefined && 'bpm'.includes(next)) {
      out += generated('ん')
      i += 1
      continue
    }
    if (char === 't' && next === 'c') {
      out += generated('っ')
      i += 1
      continue
    }
    if (CONSONANTS.has(char) && char === next && char !== 'n') {
      out += generated('っ')
      i += 1
      continue
    }

    let matched = false
    for (let size = Math.min(MAX_KEY, text.length - i); size > 0; size -= 1) {
      const kana = TABLE[text.slice(i, i + size)]
      if (kana) {
        out += generated(kana)
        i += size
        matched = true
        break
      }
    }
    if (!matched) {
      out += char
      i += 1
    }
  }
  return options.katakana && !options.preserveKana ? hiraganaToKatakana(out) : out
}

/** Huruf yang ejaan romajinya lazim dipakai untuk huruf lain, berpasangan dengan huruf yang mungkin dimaksud. */
const MEANT: Record<string, string> = {
  な: 'んあ',
  に: 'んい',
  ぬ: 'んう',
  ね: 'んえ',
  の: 'んお',
  にゃ: 'んや',
  にゅ: 'んゆ',
  にょ: 'んよ',
  ず: 'づ',
  ち: 'てぃ',
}
const AMBIGUOUS =
  /[んン]?(?:[にニ][ゃゅょャュョ]|[なにぬねのナニヌネノ])|[ずズ]|[ちチ](?![ゃゅょェぇャュョ])/gu
/** Batas letak yang dicoba berpasangan, supaya kalimat panjang tidak dinilai ribuan kali. */
const MAX_PAIRED = 12

/**
 * "kinyoubi" terbaca きにょうび karena n-nya menyatu dengan huruf sesudahnya, "tsuzuku" terbaca つずく, dan "paatii"
 * terbaca ぱあちい. Ejaan itu lazim, jadi hurufnya dikembalikan (きんようび, つづく, ぱあてぃい), tetapi hanya kalau
 * hasilnya memang jawaban yang diterima.
 */
export function restoreSpelling(text: string, accepted: (text: string) => boolean): string {
  if (accepted(text)) return text
  const spots = [...text.matchAll(AMBIGUOUS)].map((match) => {
    const [found] = match
    const start = match.index
    const last = found.at(-1)!
    const meant = MEANT[katakanaToHiragana(found).replace(/^ん/u, '')]!
    return {
      start,
      end: start + found.length,
      meant: last === katakanaToHiragana(last) ? meant : hiraganaToKatakana(meant),
    }
  })
  for (const spot of spots) {
    const one = text.slice(0, spot.start) + spot.meant + text.slice(spot.end)
    if (accepted(one)) return one
  }
  if (spots.length > MAX_PAIRED) return text
  for (const [at, first] of spots.entries()) {
    for (const second of spots.slice(at + 1)) {
      const two =
        text.slice(0, first.start) +
        first.meant +
        text.slice(first.end, second.start) +
        second.meant +
        text.slice(second.end)
      if (accepted(two)) return two
    }
  }
  return text
}

const CANONICAL = [
  'a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no',
  'ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wo',
  'ga gi gu ge go za ji zu ze zo da de do ba bi bu be bo pa pi pu pe po',
  'kya kyu kyo sha shu sho cha chu cho nya nyu nyo hya hyu hyo mya myu myo rya ryu ryo',
  'gya gyu gyo ja ju jo bya byu byo pya pyu pyo fa fi fe fo she che je',
]
  .join(' ')
  .split(' ')

const READING: Record<string, string> = {
  ぢ: 'ji',
  づ: 'zu',
  ん: 'n',
  てぃ: 'ti',
  でぃ: 'di',
  とぅ: 'tu',
  うぃ: 'wi',
  うぇ: 'we',
  うぉ: 'wo',
  ゔ: 'vu',
  '。': '.',
  '、': ',',
  '？': '?',
  '！': '!',
}
for (const syllable of CANONICAL) READING[toKana(syllable)] ??= syllable

export function kanaToRomaji(text: string): string {
  const kana = katakanaToHiragana(text)
  let out = ''
  let double = false
  let i = 0
  while (i < kana.length) {
    const char = kana[i] ?? ''
    if (char === 'っ') {
      double = true
      i += 1
      continue
    }
    if (char === 'ー') {
      out += out.match(/[aiueo](?=[^aiueo]*$)/)?.[0] ?? ''
      i += 1
      continue
    }
    const pair = READING[kana.slice(i, i + 2)]
    const syllable = pair ?? READING[char] ?? char
    out +=
      double && /^[a-z]/.test(syllable)
        ? (syllable.startsWith('ch') ? 't' : syllable[0]) + syllable
        : syllable
    double = false
    i += pair ? 2 : 1
  }
  return out
}
