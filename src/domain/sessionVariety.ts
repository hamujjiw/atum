import type {
  ChoiceQuestionL02,
  ChoiceQuestionL03,
  ChoiceQuestionL04,
  ChoiceQuestionL09,
  Question,
} from './content'
import {
  CONTRAST_PARTICLES,
  isJpSentence,
  rankDistractors,
  scoreJpDistractor,
  scoreMeaningDistractor,
} from './jlptDistractors'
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

type Format = 'meaning' | 'pick' | 'listen' | 'particle'

const sameItems = (a: string[], b: string[]) =>
  a.length === b.length && a.every((id) => b.includes(id))

/**
 * Butir target kosakata utama sebuah soal: dipakai untuk mencegah kata yang sama diuji dua kali berturut-turut
 * (anti-bosan) meski bentuk soalnya berbeda.
 */
export function targetVocabIds(question: Question): string[] {
  return [...new Set(question.items.filter((id) => id.startsWith('vocab:')))]
}

/** Apakah dua soal berbagi setidaknya satu kata kosakata target (`vocab:*`). */
export function sharesTargetVocab(a: Question, b: Question): boolean {
  const left = targetVocabIds(a)
  if (left.length === 0) return false
  const right = targetVocabIds(b)
  if (right.length === 0) return false
  return left.some((id) => right.includes(id))
}

/** Soal pilihan ganda pasif (dengar/pilih arti/pilih kalimat) tanpa produksi aktif. */
export const isPassiveChoice = (question: Question): boolean =>
  question.type === 'L02' || question.type === 'L03' || question.type === 'L04'

/** Soal produksi aktif atau terbimbing (susun kalimat, ketik, isi rumpang). */
export const isActiveProduction = (question: Question): boolean =>
  question.type === 'L06' || question.type === 'L07' || question.type === 'L09'

/** Batas deretan maksimal soal pilihan ganda pasif berurutan sebelum dipecah oleh soal aktif/berbeda. */
export const MAX_PASSIVE_RUN = 2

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

/**
 * Kontras partikel khas tata bahasa Jepang terstruktur: setiap partikel dipasangkan dengan pengecoh yang
 * benar-benar memaksa pemelajar membedakan fungsi gramatikal (topik vs subjek, tujuan vs lokasi aksi, objek, dll.).
 */
const PARTICLE_CONTRASTS: Record<string, readonly string[]> = {
  は: ['が', 'を', 'に', 'で', 'も'],
  が: ['は', 'を', 'に', 'で', 'の'],
  を: ['に', 'で', 'は', 'が', 'へ'],
  に: ['で', 'へ', 'を', 'は', 'と'],
  で: ['に', 'を', 'へ', 'は', 'と'],
  へ: ['に', 'で', 'を', 'は', 'と'],
  と: ['に', 'で', 'を', 'の', 'も'],
  も: ['は', 'が', 'を', 'に', 'で'],
  の: ['は', 'に', 'と', 'が', 'で'],
}

/**
 * Pemetaan pola tata bahasa (`pattern:*`) ke partikel inti yang secara eksplisit dilatih oleh pola tersebut.
 * Hanya pola yang memang berpusat pada partikel yang dibelah menjadi rumpang partikel (L09), supaya huruf kana
 * biasa di dalam kata seperti `ありがとう` tidak pernah terpotong menjadi rumpang keliru.
 */
const PATTERN_PARTICLES: Record<string, readonly string[]> = {
  'pattern:wa-desu': ['は'],
  'pattern:ja-arimasen': ['は'],
  'pattern:ikura': ['は'],
  'pattern:koko': ['は'],
  'pattern:doko': ['は'],
  'pattern:youbi': ['は'],
  'pattern:i-desu': ['は'],
  'pattern:na-desu': ['は'],
  'pattern:dou-desuka': ['は'],
  'pattern:yori': ['は'],
  'pattern:mo': ['も'],
  'pattern:wo-kudasai': ['を'],
  'pattern:wo-tabemasu': ['を'],
  'pattern:kazoeru': ['を'],
  'pattern:ji-ni': ['に'],
  'pattern:ni-ga-arimasu': ['に', 'が'],
  'pattern:wa-ni-arimasu': ['は', 'に'],
  'pattern:ni-imasu': ['に'],
  'pattern:ni-arimasu': ['に'],
  'pattern:ni-ikimasu': ['へ', 'に'],
  'pattern:ni-narimasu': ['に'],
  'pattern:de-basho': ['で'],
  'pattern:de-ikimasu': ['で'],
  'pattern:de-shudan': ['で'],
  'pattern:ichiban': ['で', 'が'],
  'pattern:e-ikimasu': ['へ'],
  'pattern:to': ['と'],
  'pattern:to-ikimasu': ['と'],
  'pattern:ga-arimasu': ['が'],
  'pattern:ga-imasu': ['が'],
  'pattern:ga-suki': ['が'],
  'pattern:ga-jouzu': ['が'],
  'pattern:hoshii': ['が'],
  'pattern:ga-hoshii': ['が'],
  'pattern:ga-dekimasu': ['が'],
  'pattern:ga-wakarimasu': ['が'],
  'pattern:no': ['の'],
  'pattern:ichi': ['の'],
  'pattern:no-wa': ['は'],
  'pattern:no-ga-suki': ['が'],
}

/** Daftar partikel yang sudah diajarkan ke pengguna berdasarkan himpunan `known` dan `items` soal. */
function knownParticlePool(known: ReadonlySet<string>, items: readonly string[]): string[] {
  const pool = new Set<string>()
  const inspect = (id: string) => {
    const mapped = PATTERN_PARTICLES[id]
    if (mapped) mapped.forEach((p) => pool.add(p))
  }
  known.forEach(inspect)
  items.forEach(inspect)
  return [...pool]
}

/**
 * Mencoba membangun soal rumpang partikel (L09) dari kalimat lengkap bila soal tersebut memang melatih pola
 * partikel yang diketahui, kemunculan partikelnya unik & aman dibelah, serta tersedia ≥ 2 partikel kontras.
 */
function buildParticleCloze(
  question: Question,
  entry: Entry,
  known: ReadonlySet<string>,
  bank: readonly Entry[],
): ChoiceQuestionL09 | null {
  const text = entry.jp.trim()
  if (!isSentence(question) || text.length < 6) return null

  // Hanya ambil partikel yang secara eksplisit menjadi bagian dari pola tata bahasa soal ini.
  const targetParticles = [...new Set(entry.items.flatMap((id) => PATTERN_PARTICLES[id] ?? []))]
  if (targetParticles.length === 0) return null

  let split: { before: string; particle: string; after: string } | null = null
  for (const particle of targetParticles) {
    // Cari kemunculan yang aman dan hindari ambiguitas (jika muncul berkali-kali, pilih posisi partikel valid pertama).
    let index = text.indexOf(particle, 2)
    while (index >= 2 && index <= text.length - 4) {
      const before = text.slice(0, index)
      const after = text.slice(index + 1)
      const invalid =
        (particle === 'は' &&
          (before.endsWith('で') ||
            before.endsWith('に') ||
            before.endsWith('と') ||
            before.endsWith('こんにち') ||
            before.endsWith('こんばん'))) ||
        (particle === 'で' &&
          (after.startsWith('す') || after.startsWith('は') || after.startsWith('した'))) ||
        (particle === 'に' && (before.endsWith('おく') || before.endsWith('にほん'))) ||
        (particle === 'が' &&
          (before.endsWith('あり') || after.startsWith('とう') || before.endsWith('ち'))) ||
        (particle === 'と' &&
          (before.endsWith('ありが') || after.startsWith('う') || after.startsWith('ても'))) ||
        (particle === 'の' &&
          (before.endsWith('こ') || before.endsWith('そ') || before.endsWith('あ')))
      if (!invalid) {
        split = { before, particle, after }
        break
      }
      index = text.indexOf(particle, index + 1)
    }
    if (split) break
  }
  if (!split) return null

  // Pedoman G20.9: utamakan pengecoh partikel yang sudah dikenal di kurikulum / muncul di bank sesi.
  const bankText = bank.map((item) => item.jp).join('')
  const taughtParticles = new Set(knownParticlePool(known, entry.items))
  const contrasts = PARTICLE_CONTRASTS[split.particle] ?? CONTRAST_PARTICLES
  const learnedContrasts = contrasts.filter(
    (p) => p !== split.particle && (taughtParticles.has(p) || bankText.includes(p)),
  )
  const fallbackContrasts = contrasts.filter(
    (p) => p !== split.particle && !learnedContrasts.includes(p),
  )
  // Minimal 1 partikel kontras sudah benar-benar dikenal; lengkapi maksimal 3 pengecoh (total 4 pilihan).
  if (learnedContrasts.length === 0) return null
  const decoys = [...learnedContrasts, ...fallbackContrasts].slice(0, 3)
  if (decoys.length < 2) return null

  return {
    id: `${question.id}~particle`,
    type: 'L09',
    prompt: { before: split.before, after: split.after, id: entry.meaning },
    choices: shuffle([split.particle, ...decoys]),
    answer: split.particle,
    items: entry.items,
  }
}

/**
 * Tingkat tantangan format soal (untuk eskalasi bertahap antar kemunculan kata/butir):
 * 1 = pengenalan pasif arti (L03 kata / L04 gambar / L05), 2 = pemahaman kalimat & dengar (L02, L03 kalimat, L04),
 * 3 = diskriminasi gramatika / rumpang (L09), 4 = produksi aktif penuh (L06, L07).
 */
export function challengeTier(question: Question): number {
  if (question.type === 'L01' || question.type === 'L05' || question.type === 'L08') return 1
  if (question.type === 'L03') return isSentence(question) ? 2 : 1
  if (question.type === 'L02') return 2
  if (question.type === 'L04') return question.layout === 'picture' ? 1 : 2
  if (question.type === 'L09') return 3
  if (question.type === 'L06' || question.type === 'L07') return 4
  return 2
}

/**
 * Memilih pengecoh cerdas dari bank sesi berdasarkan kemiripan linguistik: satuan (kalimat vs kata),
 * panjang teks, kelas kata/akhiran, modalitas (tanya/negatif/lampau), kontras partikel, dan pola bersama.
 */
export function selectSmartDistractors(
  entry: Entry,
  bank: readonly Entry[],
  mode: 'jp' | 'meaning',
  count = 3,
): string[] {
  // Pedoman G44: pilihan sejajar bentuknya. Kata lepas tidak pernah jadi pengecoh kalimat, dan sebaliknya; kalau
  // pengecoh sebangun kurang, bentuk soal itu tidak dipakai.
  const sentence = isJpSentence(entry.jp)
  const others = bank.filter(
    (other) =>
      choiceKey(other.jp) !== choiceKey(entry.jp) &&
      choiceKey(other.meaning) !== choiceKey(entry.meaning) &&
      isJpSentence(other.jp) === sentence,
  )
  const ranked = rankDistractors(others, (other) =>
    mode === 'jp'
      ? scoreJpDistractor(entry.jp, other.jp, entry.items, other.items)
      : scoreMeaningDistractor(entry.meaning, other.meaning, entry.items, other.items),
  )
  const texts = ranked.map((other) => (mode === 'jp' ? other.jp : other.meaning))
  const answer = mode === 'jp' ? entry.jp : entry.meaning
  return distinct(texts, answer).slice(0, count)
}

interface ReshapeContext {
  /** Berapa kali butir utama soal ini sudah muncul sebelumnya di sesi. */
  priorAppearances: number
  /** Apakah semua butir soal ini sudah dikenal sebelumnya (SRS / sesi sebelumnya). */
  allKnown: boolean
  /** Himpunan butir yang sudah dikenal pengguna. */
  known: ReadonlySet<string>
  /** Apakah kategori boleh bergeser dari pemahaman ke produksi (menjaga batas G19 ±1). */
  canEscalateToProduction: boolean
  /** Apakah soal-soal terakhir terlalu banyak memakai jalur baca (butuh pendengaran L02). */
  preferListening: boolean
}

function reshape(
  question: Question,
  entry: Entry,
  bank: Entry[],
  context?: ReshapeContext,
): Question | null {
  const jps = selectSmartDistractors(entry, bank, 'jp', 3)
  const meanings = selectSmartDistractors(entry, bank, 'meaning', 3)
  const formats: Format[] = []
  if (question.type !== 'L03' && meanings.length >= 2) formats.push('meaning')
  if (question.type !== 'L04' && jps.length >= 2) formats.push('pick')
  if (!question.bare && jps.length >= 2 && !isOneMora(entry.jp)) formats.push('listen')

  // Eskalasi bertahap berbasis kemunculan & penguasaan:
  // - Kemunculan ulang (≥ 2) pada butir yang sudah dikenal atau sudah sering muncul di sesi -> prioritaskan
  //   diskriminasi partikel (L09) bila G19 mengizinkan dan pola partikelnya eksplisit, atau pendengaran (L02) / pilih JP (L04).
  const canParticle =
    !question.bare &&
    Boolean(context?.canEscalateToProduction) &&
    ((context?.priorAppearances ?? 0) >= 2 ||
      (context?.allKnown && (context?.priorAppearances ?? 0) >= 1))
  const particleQuestion =
    canParticle && context ? buildParticleCloze(question, entry, context.known, bank) : null
  if (particleQuestion && context && context.priorAppearances >= 2) {
    return particleQuestion
  }

  let format: Format | undefined
  if (context) {
    const escalated = context.priorAppearances >= 1 || context.allKnown
    if (particleQuestion && escalated && Math.random() < 0.55) {
      return particleQuestion
    }
    if (context.preferListening && formats.includes('listen')) {
      format = 'listen'
    } else if (escalated) {
      // Utamakan recall makna→JP (L04) dan pendengaran aktif (L02) daripada pengenalan pasif JP→ID (L03).
      const harder = formats.filter((item) => item === 'pick' || item === 'listen')
      if (harder.length > 0) format = harder[Math.floor(Math.random() * harder.length)]
    }
  }
  if (!format) format = formats[Math.floor(Math.random() * formats.length)]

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

/** Jumlah pasangan soal bersebelahan yang menguji target kata (`vocab:*`) yang sama. */
function adjacentVocabOverlaps(list: readonly Question[]): number {
  let overlaps = 0
  for (let index = 1; index < list.length; index += 1) {
    if (sharesTargetVocab(list[index - 1]!, list[index]!)) overlaps += 1
  }
  return overlaps
}

/** Skor kekakuan ritme: pengulangan tipe soal persis sama atau deretan panjang pilihan ganda pasif (≥ 3). */
function rhythmPenalty(list: readonly Question[]): number {
  let penalty = 0
  let passiveRun = 0
  for (let index = 0; index < list.length; index += 1) {
    const current = list[index]!
    if (index > 0 && list[index - 1]!.type === current.type) {
      penalty += current.type === 'L06' ? 6 : 2
    }
    if (isPassiveChoice(current)) {
      passiveRun += 1
      if (passiveRun > MAX_PASSIVE_RUN) penalty += 3
    } else {
      passiveRun = 0
    }
  }
  return penalty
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
 * Menjauhkan kalimat yang sama yang berdempetan (kurang dari `SENTENCE_GAP` soal di antaranya), lalu memisahkan
 * pasangan soal latihan yang mengulang target kata (`vocab:*`) secara berurutan atau menumpuk format pasif identik.
 * Soal pengenalan butir baru tetap menjadi jangkar dan soal tanpa bantuan tetap di akhir.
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

  // Tahap 1: jauhkan kalimat identik yang lebih dekat dari SENTENCE_GAP (Pedoman G16).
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

  // Tahap 2: pecah pengulangan kata target berurutan dan deretan panjang format pasif tanpa melanggar G16/anchor.
  const qualityOf = (candidate: readonly Question[]) => {
    const full = [...candidate, ...ending]
    return {
      crowded: crowdedPairs(full),
      overlaps: adjacentVocabOverlaps(full),
      rhythm: rhythmPenalty(full),
    }
  }

  for (let pass = 0; pass < 2; pass += 1) {
    let improved = false
    for (let index = 0; index < list.length; index += 1) {
      const prev = index > 0 ? list[index - 1] : undefined
      const next = index + 1 < list.length ? list[index + 1] : ending[0]
      const currentQ = list[index]!
      const needsMove =
        (prev && (sharesTargetVocab(prev, currentQ) || prev.type === currentQ.type)) ||
        (next && (sharesTargetVocab(currentQ, next) || currentQ.type === next.type)) ||
        (index >= MAX_PASSIVE_RUN &&
          list.slice(index - MAX_PASSIVE_RUN, index + 1).every(isPassiveChoice))
      if (!needsMove) continue

      const before = qualityOf(list)
      let bestTrial: Question[] | null = null
      let bestScore = before.overlaps * 100 + before.rhythm

      for (let to = 0; to < list.length; to += 1) {
        if (to === index || crossesAnchor(index, to)) continue
        const trial = [...list]
        trial.splice(to, 0, ...trial.splice(index, 1))
        const full = [...trial, ...ending]
        if (firstUse(full, known) !== base) continue
        const after = qualityOf(trial)
        if (after.crowded > before.crowded) continue
        const score = after.overlaps * 100 + after.rhythm
        if (score < bestScore) {
          bestScore = score
          bestTrial = trial
        }
      }
      if (bestTrial) {
        list = bestTrial
        improved = true
      }
    }
    if (!improved) break
  }

  return [...list, ...ending]
}

/** Panjang deretan soal pilihan ganda pasif tepat di ekor `sequence`. */
function trailingPassiveRun(sequence: readonly Question[]): number {
  let run = 0
  for (let i = sequence.length - 1; i >= 0; i -= 1) {
    if (isPassiveChoice(sequence[i]!)) run += 1
    else break
  }
  return run
}

/**
 * Mengurutkan soal latihan secara sadar-konteks:
 * - Memisahkan kalimat identik minimal `SENTENCE_GAP` soal (G16).
 * - Menghindari pengulangan target kata (`vocab:*`) berurutan apabila ada kandidat lain.
 * - Menghindari tipe soal persis sama berturut-turut dan memecah deretan panjang pilihan ganda pasif (`L02`/`L03`/`L04`)
 *   dengan menyelingi produksi aktif (`L06`/`L07`/`L09`) atau format berbeda.
 * - Mendorong eskalasi bertahap: ketika sebuah butir muncul lebih dari sekali di sesi, kemunculan yang lebih menantang
 *   cenderung jatuh setelah kemunculan yang lebih ringan.
 */
function spread(questions: Question[], prior: Question[] = [], after: Question[] = []): Question[] {
  // Soal yang kalimatnya sama dengan salah satu soal tanpa bantuan didahulukan, supaya tidak terjebak di ujung.
  const afterKeys = new Set(after.map(sentenceKey).filter(Boolean))
  const urgent = (question: Question) => (afterKeys.has(sentenceKey(question)) ? 1 : 0)
  const rest = shuffle(questions).sort((a, b) => urgent(b) - urgent(a))
  const out: Question[] = []
  const seenCounts = new Map<string, number>()
  const recordSeen = (question: Question) => {
    for (const id of targetVocabIds(question)) seenCounts.set(id, (seenCounts.get(id) ?? 0) + 1)
  }
  prior.forEach(recordSeen)

  const recent = () => [...prior, ...out].slice(-SENTENCE_GAP)

  while (rest.length > 0) {
    const history = [...prior, ...out]
    const last = history.at(-1)
    const passiveRun = trailingPassiveRun(history)
    const activeLeft = rest.some(isActiveProduction)
    const remainingSlots = rest.length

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

    let bestIndex = 0
    let bestScore = -Infinity

    for (let i = 0; i < rest.length; i += 1) {
      const candidate = rest[i]!
      let score = 0

      // 1. Prioritas tertinggi: jarak kalimat G16 & soal urgent yang kalimatnya muncul di ending bare.
      const isApart = apart(candidate)
      if (isApart) score += 1000
      if (urgent(candidate) && isApart) score += 900

      // 2. Anti-repetisi kata target berurutan (bukan hanya himpunan items yang persis identik).
      if (last) {
        if (!sharesTargetVocab(candidate, last)) score += 320
        if (!sameItems(candidate.items, last.items)) score += 120
        // Jika ini slot terakhir sebelum `ending`, hindari tumpang-tindih kata dengan soal bare pertama.
        if (remainingSlots === 1 && after[0] && !sharesTargetVocab(candidate, after[0]))
          score += 120
        if (remainingSlots === 1 && after[0] && candidate.type !== after[0].type) score += 60
      }

      // 3. Rotasi format: hindari tipe persis sama berturut-turut, terutama L06 berturut-turut (G19).
      if (last) {
        if (candidate.type !== last.type) score += 180
        else if (candidate.type === 'L06') score -= 220
      }

      // 4. Ritme aktif vs pasif: setelah 2 soal pasif (L02/L03/L04), dorong soal aktif (L06/L07/L09) bila ada.
      if (passiveRun >= MAX_PASSIVE_RUN && activeLeft) {
        if (isActiveProduction(candidate)) score += 210
        else if (isPassiveChoice(candidate)) score -= 140
      } else if (last && isActiveProduction(last) && isPassiveChoice(candidate)) {
        // Setelah produksi aktif, menyelingi dengan pemahaman/pendengaran menjaga tempo tetap terarah.
        score += 40
      }

      // 5. Eskalasi bertahap: butir yang belum banyak muncul lebih cocok dengan tantangan ringan dulu,
      // sedangkan butir yang sudah muncul lagi cocok dengan tantangan lebih tinggi (L09/L06/L07).
      const vocabIds = targetVocabIds(candidate)
      const minSeen =
        vocabIds.length > 0 ? Math.min(...vocabIds.map((id) => seenCounts.get(id) ?? 0)) : 0
      const tier = challengeTier(candidate)
      if (minSeen === 0 && tier <= 2) score += 45
      if (minSeen >= 1 && tier >= 3) score += 55
      if (minSeen >= 2 && tier >= 3) score += 35

      // 6. Sedikit prioritas untuk menjaga urutan acak yang sudah di-shuffle saat skor setara.
      score -= i * 0.01

      if (score > bestScore) {
        bestScore = score
        bestIndex = i
      }
    }

    const [next] = rest.splice(bestIndex, 1)
    if (next) {
      out.push(next)
      recordSeen(next)
    }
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
  // Kalimat yang memuat kata soal itu didahulukan (bila berbeda format/lebih aktif), lalu kata lain di sesi ini, lalu kalimat pengingat.
  const replacement = (
    wanted: string[],
    usable: ReadonlySet<string>,
    avoidType?: Question['type'],
  ) =>
    candidates.find(
      (question) =>
        fits(question, usable) &&
        question.items.some((id) => wanted.includes(id)) &&
        (!avoidType || question.type !== avoidType),
    ) ??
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
      const swap = over ? replacement(question.items, seen, question.type) : undefined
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
    const swap = replacement(question.items, usableAt[index]!, question.type)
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
 * tetap di akhir, sedangkan soal latihan di antaranya diacak secara sadar-konteks (anti-repetisi kata berurutan,
 * rotasi format aktif-pasif) dan sebagian diganti bentuknya dengan pengecoh cerdas serta eskalasi bertahap
 * antar kemunculan. Hanya kalimat yang punya rekaman yang dipakai.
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
  const hasDiversifyShift =
    reference === questions && questions.some((question) => question.id.startsWith('mix'))
  const canShift = (from: string, to: string) =>
    from === to ||
    (!hasDiversifyShift && (shift.get(from) ?? 0) - 1 >= -1 && (shift.get(to) ?? 0) + 1 <= 1)

  const boundary = introLength(main, known)
  const intro = main.slice(0, boundary)
  const practice = main.slice(boundary)
  const bank = questions
    .map(entryOf)
    .filter((entry): entry is Entry => entry !== null && voiced(entry.jp))

  // Hitung kemunculan butir kosakata di bagian pengenalan untuk mendorong eskalasi bertahap.
  const itemCounts = new Map<string, number>()
  const bumpCounts = (question: Question) => {
    for (const id of targetVocabIds(question)) {
      itemCounts.set(id, (itemCounts.get(id) ?? 0) + 1)
    }
  }
  intro.forEach(bumpCounts)

  let readingCount = intro.filter((q) => q.type === 'L03' || q.type === 'L04').length
  let listenCount = intro.filter((q) => q.type === 'L02').length

  const varied: Question[] = []
  for (let index = 0; index < practice.length; index += 1) {
    const question = practice[index]!
    const entry = entryOf(question)
    const prior = [...intro, ...varied]
    const vocabIds = targetVocabIds(question)
    const priorAppearances =
      vocabIds.length > 0 ? Math.max(...vocabIds.map((id) => itemCounts.get(id) ?? 0)) : 0
    const allKnown = question.items.length > 0 && question.items.every((id) => known.has(id))

    if (!entry || !voiced(entry.jp)) {
      varied.push(question)
      bumpCounts(question)
      continue
    }

    const twin = prior.some(
      (other) => other.type === question.type && sameItems(other.items, question.items),
    )
    // Eskalasi juga memicu reshape bila butir sudah sering muncul dalam format pasif yang sama.
    const repeatedPassive =
      isPassiveChoice(question) &&
      priorAppearances >= 1 &&
      prior.some((other) => other.type === question.type && sharesTargetVocab(other, question))

    const shouldReshape =
      twin || repeatedPassive || (question.type !== 'L06' && Math.random() < RESHAPE_CHANCE)

    if (!shouldReshape) {
      varied.push(question)
      bumpCounts(question)
      if (question.type === 'L03' || question.type === 'L04') readingCount += 1
      if (question.type === 'L02') listenCount += 1
      continue
    }

    const from = category(question)
    // Pedoman G19: seperempat sampai sepertiga soal pemahaman memakai suara (dengar).
    const preferListening = readingCount >= 3 && listenCount * 3 < readingCount
    const changed = reshape(question, entry, bank, {
      priorAppearances,
      allKnown,
      known,
      canEscalateToProduction: canShift(from, 'produksi'),
      preferListening,
    })

    if (!changed) {
      varied.push(question)
      bumpCounts(question)
      continue
    }

    const to = category(changed)
    if (from !== to) {
      if (!canShift(from, to)) {
        varied.push(question)
        bumpCounts(question)
        continue
      }
      shift.set(from, (shift.get(from) ?? 0) - 1)
      shift.set(to, (shift.get(to) ?? 0) + 1)
    }

    varied.push(changed)
    bumpCounts(changed)
    if (changed.type === 'L03' || changed.type === 'L04') readingCount += 1
    if (changed.type === 'L02') listenCount += 1
  }

  return [...intro, ...spread(varied, intro, ending), ...ending]
}

/** Ulangan unit dan ujian tahap tidak mengenalkan butir baru, jadi semua soal selain tanpa bantuan ikut diacak. */
export function varyTest(questions: Question[], voiced: (text: string) => boolean): Question[] {
  return varyLesson(questions, new Set(questions.flatMap((question) => question.items)), voiced)
}
