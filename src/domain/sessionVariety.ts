import type { ChoiceQuestionL02, ChoiceQuestionL03, ChoiceQuestionL04, Question } from './content'
import { shuffle } from './shuffle'
import { isOneMora } from './voice'

/**
 * Peluang soal latihan diganti bentuknya. Soal kembar (bentuk dan butir sama) selalu diganti. Soal susun kalimat
 * tidak diganti selain kembar, karena latihan menyusun kalimat sengaja diperbanyak.
 */
const RESHAPE_CHANCE = 0.4

interface Entry {
  jp: string
  meaning: string
  items: string[]
}

type Format = 'meaning' | 'pick' | 'listen'

const sameItems = (a: string[], b: string[]) =>
  a.length === b.length && a.every((id) => b.includes(id))

const authored = (question: Question) =>
  !!(question.instruction || question.context || question.explanation)

/** Pasangan kalimat Jepang dan artinya dari soal yang isinya bisa dibentuk ulang. */
function entryOf(question: Question): Entry | null {
  if (authored(question) || question.items.every((id) => id.startsWith('kanji:'))) return null
  if (question.type === 'L03')
    return { jp: question.prompt.jp, meaning: question.answer, items: question.items }
  if (question.type === 'L04' && !question.layout && !question.reading && !question.prompt.jp)
    return { jp: question.answer, meaning: question.prompt.id, items: question.items }
  if (question.type === 'L06' && 'id' in question.prompt && !question.kana)
    return { jp: question.tokens.join(''), meaning: question.prompt.id, items: question.items }
  return null
}

/** Kunci pembanding pilihan: tanda baca dan spasi diabaikan, jadi こんにちは dan こんにちは。 dianggap sama. */
const choiceKey = (text: string) => text.replace(/[\s。、．.,!！?？「」]/g, '').toLowerCase()

/** Teks unik menurut kuncinya, tanpa yang sama dengan jawaban. */
function distinct(texts: string[], answer: string) {
  const seen = new Set([choiceKey(answer)])
  return texts.filter((text) => {
    const key = choiceKey(text)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function reshape(question: Question, entry: Entry, bank: Entry[]): Question | null {
  const others = shuffle(
    bank.filter(
      (other) =>
        choiceKey(other.jp) !== choiceKey(entry.jp) &&
        choiceKey(other.meaning) !== choiceKey(entry.meaning),
    ),
  )
  const jps = distinct(
    others.map((other) => other.jp),
    entry.jp,
  ).slice(0, 3)
  const meanings = distinct(
    others.map((other) => other.meaning),
    entry.meaning,
  ).slice(0, 3)
  const formats: Format[] = []
  if (question.type !== 'L03' && meanings.length >= 2) formats.push('meaning')
  if (question.type !== 'L04' && jps.length >= 2) formats.push('pick')
  if (!question.bare && jps.length >= 2 && !isOneMora(entry.jp)) formats.push('listen')
  const format = formats[Math.floor(Math.random() * formats.length)]
  const base = { id: `${question.id}~${format}`, items: entry.items }
  if (format === 'meaning')
    return {
      ...base,
      type: 'L03',
      prompt: { jp: entry.jp },
      choices: shuffle([entry.meaning, ...meanings]),
      answer: entry.meaning,
    } satisfies ChoiceQuestionL03
  if (format === 'pick')
    return {
      ...base,
      type: 'L04',
      prompt: { id: entry.meaning },
      choices: shuffle([entry.jp, ...jps]),
      answer: entry.jp,
    } satisfies ChoiceQuestionL04
  if (format === 'listen')
    return {
      ...base,
      type: 'L02',
      audioText: entry.jp,
      choices: shuffle([entry.jp, ...jps]),
      answer: entry.jp,
    } satisfies ChoiceQuestionL02
  return null
}

/** Jumlah soal minimal di antara dua kemunculan kalimat yang sama (Pedoman G16). */
export const SENTENCE_GAP = 3
/** Batas soal per kata atau pola lama dalam satu sesi, dan per pola di sesi perkenalannya (Pedoman G16). */
export const ITEM_CAP = 4
export const NEW_PATTERN_CAP = 6

/** Hanya kata dan pola yang dibatasi; huruf dan kanji punya aturan sendiri. */
const isCounted = (id: string) => id.startsWith('vocab:') || id.startsWith('pattern:')

export function itemCap(id: string, known: ReadonlySet<string>): number {
  return id.startsWith('pattern:') && !known.has(id) ? NEW_PATTERN_CAP : ITEM_CAP
}

/** Golongan soal menurut Pedoman G19, dipakai untuk menjaga proporsi saat soal diganti. */
export function category(question: Question): string {
  if (question.type === 'L01' || question.type === 'L08') return 'huruf'
  if (question.instruction) return 'tugas'
  if (question.type === 'L06' || question.type === 'L07' || question.type === 'L09')
    return 'produksi'
  if (question.type === 'L05') return 'pengenalan'
  return isSentence(question) ? 'pemahaman' : 'pengenalan'
}

/** Kalimat dari soal, atau string kosong untuk soal yang bukan kalimat. */
export function sentenceKey(question: Question): string {
  return isSentence(question) ? textOf(question) : ''
}

/**
 * Apakah `question` boleh disisipkan di `index` tanpa melanggar G16: satu kata atau pola tidak melewati batas, dan
 * kalimat yang sama paling banyak dua kali dengan minimal `SENTENCE_GAP` soal di antaranya.
 */
export function fitsAt(
  list: readonly Question[],
  question: Question,
  index: number,
  known: ReadonlySet<string>,
): boolean {
  for (const id of new Set(question.items.filter(isCounted))) {
    const used = list.filter((other) => other.items.includes(id)).length
    if (used + 1 > itemCap(id, known)) return false
  }
  const key = sentenceKey(question)
  if (!key) return true
  const near = list
    .map((other, at) => ({ at, same: sentenceKey(other) === key }))
    .filter((entry) => entry.same)
  if (near.length >= 2) return false
  // Posisi sesudah sisipan bergeser satu, jadi jarak dihitung dari indeks sisipan.
  return near.every((entry) => {
    const position = entry.at >= index ? entry.at + 1 : entry.at
    return Math.abs(position - index) > SENTENCE_GAP
  })
}

/** Jumlah pasangan soal berkalimat sama yang jaraknya kurang dari `SENTENCE_GAP` soal di antaranya. */
function crowdedPairs(list: readonly Question[]): number {
  const keys = list.map(sentenceKey)
  let pairs = 0
  keys.forEach((key, index) => {
    if (!key) return
    for (let next = index + 1; next < Math.min(keys.length, index + SENTENCE_GAP + 1); next += 1)
      if (keys[next] === key) pairs += 1
  })
  return pairs
}

/** Soal pertama yang menyentuh tiap butir yang belum dikenal; urutan "kenalkan dulu, baru uji" harus tetap sama. */
function firstUse(list: readonly Question[], known: ReadonlySet<string>): string {
  const seen = new Set(known)
  const first: string[] = []
  list.forEach((question) =>
    question.items.forEach((id) => {
      if (seen.has(id)) return
      seen.add(id)
      first.push(`${id}@${question.id}`)
    }),
  )
  return first.join('|')
}

/**
 * Menjauhkan kalimat yang sama yang berdempetan (kurang dari `SENTENCE_GAP` soal di antaranya) dengan memindahkan
 * satu soalnya. Pemindahan dipilih hanya kalau jumlah pasangan berdempet turun dan soal yang pertama kali
 * mengenalkan tiap butir tidak berubah. Soal tanpa bantuan tetap di akhir.
 */
export function settleRepeats(questions: Question[], known: ReadonlySet<string>): Question[] {
  const main = questions.filter((question) => !question.bare)
  const ending = questions.filter((question) => question.bare)
  let list = main
  const base = firstUse(questions, known)
  // Soal pengenalan (kartu huruf, kenalan kata, penjelasan pola) tidak dipindah, dan soal lain tidak dipindah
  // melewatinya: pengenalan tetap di posisi generator, dan pemindahan hanya antar-soal latihan.
  const anchors = new Set(base.split('|').map((entry) => entry.slice(entry.lastIndexOf('@') + 1)))
  const crossesAnchor = (from: number, to: number) =>
    list.slice(Math.min(from, to), Math.max(from, to) + 1).some((entry) => anchors.has(entry.id))
  const keyAt = (at: number) => sentenceKey(list[at]!)
  for (let pass = 0; pass < 3 && crowdedPairs([...list, ...ending]) > 0; pass += 1) {
    for (let index = 0; index < list.length; index += 1) {
      const key = keyAt(index)
      if (!key) continue
      const mates: number[] = []
      for (let other = Math.max(0, index - SENTENCE_GAP); other <= index + SENTENCE_GAP; other += 1)
        if (other !== index && other < list.length && keyAt(other) === key) mates.push(other)
      if (mates.length === 0) continue
      const current = crowdedPairs([...list, ...ending])
      let moved = false
      for (const from of [index, ...mates]) {
        for (let distance = 1; distance < list.length && !moved; distance += 1)
          for (const to of [from + distance, from - distance]) {
            if (to < 0 || to >= list.length || crossesAnchor(from, to)) continue
            const trial = [...list]
            trial.splice(to, 0, ...trial.splice(from, 1))
            if (
              crowdedPairs([...trial, ...ending]) < current &&
              firstUse([...trial, ...ending], known) === base
            ) {
              list = trial
              moved = true
              break
            }
          }
        if (moved) break
      }
    }
  }
  return [...list, ...ending]
}

/**
 * Mengacak urutan sambil menghindari jenis soal atau butir yang sama berdempetan, dan kalimat yang sama
 * (`prior` adalah soal yang sudah ada di depannya).
 */
function spread(questions: Question[], prior: Question[] = [], after: Question[] = []): Question[] {
  // Soal yang kalimatnya sama dengan salah satu soal tanpa bantuan didahulukan, supaya tidak terjebak di ujung.
  const afterKeys = new Set(after.map(sentenceKey).filter(Boolean))
  const urgent = (question: Question) => (afterKeys.has(sentenceKey(question)) ? 1 : 0)
  const rest = shuffle(questions).sort((a, b) => urgent(b) - urgent(a))
  const out: Question[] = []
  const recent = () => [...prior, ...out].slice(-SENTENCE_GAP)
  while (rest.length > 0) {
    const last = out.at(-1) ?? prior.at(-1)
    const apart = (question: Question) => {
      const key = sentenceKey(question)
      if (!key) return true
      // `after` (soal tanpa bantuan) menempel di belakang, jadi kalimat yang sama tidak boleh jatuh terlalu dekat.
      const behind = after.every(
        (other, at) =>
          sentenceKey(other) !== key || questions.length - out.length + at > SENTENCE_GAP,
      )
      return behind && recent().every((other) => sentenceKey(other) !== key)
    }
    const strict = rest.findIndex(
      (question) =>
        apart(question) &&
        (!last || (question.type !== last.type && !sameItems(question.items, last.items))),
    )
    const spaced = rest.findIndex(apart)
    const fallback = rest.findIndex((question) => !last || question.type !== last.type)
    const [next] = rest.splice(
      strict >= 0 ? strict : spaced >= 0 ? spaced : Math.max(0, fallback),
      1,
    )
    if (next) out.push(next)
  }
  return out
}

/** Satu kata paling banyak muncul sekian kali di bagian utama sesi; kelebihannya diganti soal kalimat. */
export const MAX_REPEAT = 3
/** Porsi soal kalimat yang dikejar di bagian latihan. */
const SENTENCE_SHARE = 0.4

/** Soal yang berupa kalimat: susun kalimat, isi bagian kosong, atau soal yang teks Jepangnya kalimat. */
export function isSentence(question: Question): boolean {
  if (question.type === 'L06' || question.type === 'L09') return true
  const jp =
    question.type === 'L03'
      ? question.prompt.jp
      : question.type === 'L04'
        ? (question.prompt.jp ?? question.answer)
        : question.type === 'L02'
          ? question.audioText
          : ''
  return /[。、？！]|\S\s+\S/.test(jp.trim())
}

/** Kalimat Jepang di dalam soal, tanpa spasi dan tanda baca, supaya kalimat yang sama tidak muncul dua kali. */
function textOf(question: Question): string {
  const text =
    question.type === 'L06'
      ? 'jp' in question.prompt
        ? question.prompt.jp
        : question.tokens.join('')
      : question.type === 'L09'
        ? `${question.prompt.before}${question.answer}${question.prompt.after}`
        : question.type === 'L03'
          ? question.prompt.jp
          : question.type === 'L04'
            ? (question.prompt.jp ?? question.answer)
            : question.type === 'L02'
              ? question.audioText
              : question.id
  return text.replace(/[\s。、？！?!.,]/g, '')
}

/** Batas soal perkenalan: soal terakhir yang mengenalkan butir yang belum dikenal. */
function introLength(main: Question[], known: ReadonlySet<string>): number {
  const seen = new Set(known)
  let boundary = -1
  main.forEach((question, index) => {
    if (question.items.some((id) => !seen.has(id))) boundary = index
    question.items.forEach((id) => seen.add(id))
  })
  return boundary + 1
}

/**
 * Supaya sesi tidak mengulang satu kata dan satu konteks terus-menerus: soal yang pertama kali mengenalkan
 * kata tetap di tempatnya, sedangkan soal kata lain yang katanya sudah muncul cukup sering diganti soal kalimat
 * lain dari unit ini atau unit sebelumnya, lalu soal kata ditukar dengan soal kalimat sampai porsi kalimat cukup. Kalimat
 * pengganti hanya memakai butir yang sudah dikenal sebelum posisinya, dan soal dengar hanya kalau ada
 * rekamannya. Pasangkan tidak dihitung karena memang memuat banyak kata sekaligus.
 */
export function diversifyLesson(
  questions: Question[],
  pool: Question[],
  known: ReadonlySet<string>,
  voiced: (text: string) => boolean,
): Question[] {
  const main = questions.filter((question) => !question.bare)
  const ending = questions.filter((question) => question.bare)
  const counts = new Map<string, number>()
  // Kata dibatasi MAX_REPEAT; pola hanya dijaga supaya kalimat pengganti tidak melewati batas G16.
  const capped = (question: Question) => question.items.filter((id) => id.startsWith('vocab:'))
  const count = (question: Question, step = 1) => {
    question.items.filter(isCounted).forEach((id) => counts.set(id, (counts.get(id) ?? 0) + step))
  }
  // Jumlah seluruh sesi (soal di depan yang belum dilewati ikut), untuk menimbang kalimat pengganti.
  const total = new Map<string, number>()
  const bump = (question: Question, step: number) =>
    question.items.filter(isCounted).forEach((id) => total.set(id, (total.get(id) ?? 0) + step))
  // Selisih golongan G19 terhadap sesi asli; pengisian porsi kalimat tidak boleh menggesernya lebih dari satu.
  const shift = new Map<string, number>()
  const moveShift = (from: Question, to: Question) => {
    shift.set(category(from), (shift.get(category(from)) ?? 0) - 1)
    shift.set(category(to), (shift.get(category(to)) ?? 0) + 1)
  }
  const shiftOk = (from: Question, to: Question) => {
    const a = category(from)
    const b = category(to)
    return a === b || ((shift.get(a) ?? 0) - 1 >= -1 && (shift.get(b) ?? 0) + 1 <= 1)
  }
  const texts = new Set(questions.map(textOf))
  const sessionItems = new Set(main.flatMap((question) => question.items))
  const candidates = shuffle(
    pool.filter(
      (question) =>
        isSentence(question) &&
        !questions.includes(question) &&
        question.type !== 'L05' &&
        question.type !== 'L08' &&
        (question.type !== 'L02' || voiced(question.audioText)),
    ),
  )
  const fits = (question: Question, usable: ReadonlySet<string>) =>
    !texts.has(textOf(question)) &&
    question.items.every((id) => usable.has(id)) &&
    capped(question).every((id) => (total.get(id) ?? 0) < MAX_REPEAT) &&
    question.items
      .filter((id) => id.startsWith('pattern:'))
      .every((id) => (total.get(id) ?? 0) < itemCap(id, known))
  // Kalimat yang memuat kata soal itu didahulukan, lalu kata lain di sesi ini, lalu kalimat pengingat.
  const replacement = (wanted: string[], usable: ReadonlySet<string>) =>
    candidates.find(
      (question) => fits(question, usable) && question.items.some((id) => wanted.includes(id)),
    ) ??
    candidates.find(
      (question) => fits(question, usable) && question.items.some((id) => sessionItems.has(id)),
    ) ??
    candidates.find((question) => fits(question, usable))
  // Id soal hanya unik di dalam satu sesi, jadi soal pengganti diberi id baru.
  let swaps = 0
  const take = (question: Question): Question => {
    candidates.splice(candidates.indexOf(question), 1)
    texts.add(textOf(question))
    count(question)
    bump(question, 1)
    swaps += 1
    return { ...question, id: `mix${swaps}-${question.id}`, bare: false }
  }

  // Bagian tanpa bantuan di akhir ikut dihitung, karena katanya juga muncul di sesi yang sama.
  ending.forEach((question) => {
    count(question)
    bump(question, 1)
  })
  main.forEach((question) => bump(question, 1))
  const seen = new Set(known)
  const usableAt: ReadonlySet<string>[] = []
  const fixed: boolean[] = []
  const out = main.map((question) => {
    const introduces = question.items.some((id) => !seen.has(id))
    question.items.forEach((id) => seen.add(id))
    usableAt.push(new Set(seen))
    const keep = introduces || question.type === 'L05' || authored(question)
    fixed.push(keep)
    if (!keep && !isSentence(question)) {
      const over = capped(question).some((id) => (counts.get(id) ?? 0) >= MAX_REPEAT)
      const swap = over ? replacement(question.items, seen) : undefined
      if (swap) {
        moveShift(question, swap)
        bump(question, -1)
        return take(swap)
      }
    }
    count(question)
    return question
  })

  const free = out.filter((_, index) => !fixed[index])
  let sentences = free.filter(isSentence).length
  const target = Math.ceil(free.length * SENTENCE_SHARE)
  for (let index = out.length - 1; index >= 0 && sentences < target; index -= 1) {
    const question = out[index]!
    if (fixed[index] || isSentence(question)) continue
    bump(question, -1)
    const swap = replacement(question.items, usableAt[index]!)
    if (!swap || !shiftOk(question, swap)) {
      bump(question, 1)
      continue
    }
    moveShift(question, swap)
    out[index] = take(swap)
    sentences += 1
  }
  return [...out, ...ending]
}

/**
 * Membuat sesi pelajaran tidak terasa itu-itu saja: soal perkenalan tetap di depan dan bagian tanpa bantuan
 * tetap di akhir, sedangkan soal latihan di antaranya diacak dan sebagian diganti bentuknya (arti, pilih
 * kalimat, atau dengar) dengan isi yang sama. Hanya kalimat yang punya rekaman yang dipakai.
 */
export function varyLesson(
  questions: Question[],
  known: ReadonlySet<string>,
  voiced: (text: string) => boolean,
  reference: Question[] = questions,
): Question[] {
  const main = questions.filter((question) => !question.bare)
  const ending = questions.filter((question) => question.bare)
  // Selisih golongan G19 terhadap `reference` (sesi asli): penggantian bentuk tidak boleh menggesernya lebih dari satu.
  const shift = new Map<string, number>()
  const tally = (list: Question[], step: number) =>
    list.forEach((question) =>
      shift.set(category(question), (shift.get(category(question)) ?? 0) + step),
    )
  tally(questions, 1)
  tally(reference, -1)
  const boundary = introLength(main, known)
  const intro = main.slice(0, boundary)
  const practice = main.slice(boundary)
  const bank = questions
    .map(entryOf)
    .filter((entry): entry is Entry => entry !== null && voiced(entry.jp))
  const varied = practice.map((question, index) => {
    const entry = entryOf(question)
    if (!entry || !voiced(entry.jp)) return question
    const twin = [...intro, ...practice.slice(0, index)].some(
      (other) => other.type === question.type && sameItems(other.items, question.items),
    )
    if (!twin && (question.type === 'L06' || Math.random() >= RESHAPE_CHANCE)) return question
    const changed = reshape(question, entry, bank)
    if (!changed) return question
    const from = category(question)
    const to = category(changed)
    if (from !== to) {
      if ((shift.get(from) ?? 0) - 1 < -1 || (shift.get(to) ?? 0) + 1 > 1) return question
      shift.set(from, (shift.get(from) ?? 0) - 1)
      shift.set(to, (shift.get(to) ?? 0) + 1)
    }
    return changed
  })
  return [...intro, ...spread(varied, intro, ending), ...ending]
}

/** Ulangan unit dan ujian tahap tidak mengenalkan butir baru, jadi semua soal selain tanpa bantuan ikut diacak. */
export function varyTest(questions: Question[], voiced: (text: string) => boolean): Question[] {
  return varyLesson(questions, new Set(questions.flatMap((question) => question.items)), voiced)
}
