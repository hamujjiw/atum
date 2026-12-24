import { gradeCoursePawWrite, type CoursePawWrite } from './pawCourse'

/** Paw pertama yang jawaban santainya diterima: sejak N4 bentuk biasa sudah diajarkan. */
export const CASUAL_FROM_PAW = 49

const A_ROW = 'わかがさただなはばまら'
const I_ROW = 'いきぎしちぢにひびみり'
const U_ROW = 'うくぐすつづぬふぶむる'
const O_ROW = 'おこごそとどのほぼもろ'
/** Kata kerja golongan 2 yang berakhir bunyi i (みる, おきる); selain ini のみた atau のみない tetap salah. */
const I_STEM =
  /(?:見|起き|でき|出来|借り|着|足り|降り|信じ|感じ|過ぎ|すぎ|落ち|閉じ|浴び|生き|似|伸び|(?:^|[をがはにでともく])(?:み|おき|かり|き|たり|おり|しんじ|かんじ|おち|とじ|あび|い|に|のび))$|[てで]い$/u
const KANJI_END = /\p{Script=Han}$/u
const E_END = /[えけげせてでねへべめれ]$/u
/** Kata benda dan sifat berakhiran い yang memang memakai だ. */
const I_NOUN =
  /(?:きれい|綺麗|きらい|嫌い|ぐらい|くらい|みたい|せい|おかげ|ていねい|丁寧|ゆうめい|有名)$/u

const stemOf = (text: string) => E_END.test(text) || KANJI_END.test(text) || I_STEM.test(text)

/** Bentuk sopan yang mungkin dari kalimat berakhiran santai; yang bukan bahasa Jepang gugur saat dicocokkan ke kunci. */
export function politeForms(text: string): string[] {
  const out = new Set<string>()
  const cut = (ending: string) => (text.endsWith(ending) ? text.slice(0, -ending.length) : null)
  const shift = (stem: string, from: string, to: string, tail: string) => {
    const at = from.indexOf(stem.slice(-1))
    if (stem && at >= 0) out.add(stem.slice(0, -1) + to[at] + tail)
  }

  // Kata benda, sifat, dan akhiran い: です tinggal ditambahkan.
  if (!/(?:です|ます|ません|だ|か)$/u.test(text)) out.add(`${text}です`)
  const noun = cut('だ')
  if (noun && (!noun.endsWith('い') || I_NOUN.test(noun))) out.add(`${noun}です`)
  const wasNoun = cut('だった')
  if (wasNoun) out.add(`${wasNoun}でした`)

  // Negatif: ではない, くない, dan がない menjadi ありません; kata kerja memakai ません.
  for (const [plain, exists, verb] of [
    ['ない', 'ありません', 'ません'],
    ['なかった', 'ありませんでした', 'ませんでした'],
  ] as const) {
    const stem = cut(plain)
    if (!stem) continue
    if (/[はがもくゃ]$/u.test(stem)) out.add(stem + exists)
    shift(stem, A_ROW, I_ROW, verb)
    if (stemOf(stem) || stem.endsWith('し')) out.add(stem + verb)
    if (stem.endsWith('こ')) out.add(`${stem.slice(0, -1)}き${verb}`)
  }

  shift(text, U_ROW, I_ROW, 'ます')
  const plain = cut('る')
  if (plain) {
    if (stemOf(plain)) out.add(`${plain}ます`)
    if (plain.endsWith('す') || plain.endsWith('ず')) out.add(`${plain.slice(0, -1)}します`)
    if (plain.endsWith('く')) out.add(`${plain.slice(0, -1)}きます`)
  }

  const past = cut('た')
  if (past) {
    if (stemOf(past) || past.endsWith('し')) out.add(`${past}ました`)
    if (past.endsWith('っ'))
      for (const sound of /(?:行|い)っ$/u.test(past) ? 'いちりき' : 'いちり')
        out.add(`${past.slice(0, -1)}${sound}ました`)
    if (past.endsWith('い') && !/(?:行|い)い$/u.test(past)) out.add(`${past.slice(0, -1)}きました`)
  }
  const soft = cut('んだ')
  if (soft) for (const sound of 'みびに') out.add(`${soft}${sound}ました`)
  const gu = cut('いだ')
  if (gu) out.add(`${gu}ぎました`)

  const lets = cut('う')
  if (lets) {
    shift(lets, O_ROW, I_ROW, 'ましょう')
    if (lets.endsWith('よ')) {
      const stem = lets.slice(0, -1)
      if (stemOf(stem) || stem.endsWith('し')) out.add(`${stem}ましょう`)
    }
  }
  out.delete(text)
  return [...out]
}

/** Jawaban soal tulis yang benar tetapi memakai bentuk santai, padahal soalnya tidak meminta bentuk sopan. */
export function isCasualWrite(question: CoursePawWrite, value: string): boolean {
  if (/sopan|hormat|polite|respect/iu.test(`${question.prompt.id} ${question.prompt.en}`))
    return false
  const asked = /[？?]\s*$/u.test(value)
  const text = value.trim().replace(/[。.!！？?\s]+$/u, '')
  if (/(?:です|ます|ません|でした|ました)か?$/u.test(text)) return false
  return politeForms(text).some(
    (form) => gradeCoursePawWrite(question, asked ? `${form}か` : form) === 'correct',
  )
}
