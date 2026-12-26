// Pemeriksa sesi langkah Paw (tools/content-generator/sessions.py): tiap soal dipakai sekali,
// jenis soal tidak berturut-turut sama, tidak ada soal kembar, dan soal tambahan hanya memakai kata yang sudah dikenalkan.
import { buildInterleavedCards } from '../src/domain/pawInterleave.ts'

const latin = /[A-Za-z]/
const FINGERS = ['one', 'two', 'three']
const ACTIVE_MAX_PAW = 168
const PRODUCTION = ['L06', 'L06j', 'L07', 'L09']
// G7: soal tulis pertama sebuah pola baru menunggu paling sedikit dua soal lain yang melatih pola itu, supaya pengguna
// tidak langsung menulis kalimat begitu kartunya tampil (tools/content-generator/pola_dulu.py).
export const PRACTICE_BEFORE_WRITE = 2
// Paw 01 menamai jenis salah soal tulisnya, bukan polanya: `topic` menulis kalimat AはBです.
const TARGETS = { topic: 'identity' }
const patternsOf = (q) =>
  [
    ...(q.kind === 'write' ? [TARGETS[q.target] ?? q.target] : []),
    ...(q.kind === 'drill' ? [q.trains] : []),
    ...(q.lines ?? []).map((line) => line.pattern),
  ].filter(Boolean)
const typeOf = (q) =>
  q.kind === 'drill'
    ? q.type
    : { write: 'L07', match: 'L05', read: 'L03', carrier: 'L03', listen: 'L02' }[q.kind]

// Butir soal seperti yang dipakai pemutar (pawQuestions.ts): soal tulis tanpa butir, kartu kanji per huruf.
export const itemsOf = (q) => {
  if (q.kind === 'drill' || q.kind === 'match') return q.words ?? []
  if (q.kind === 'write') return []
  if (q.kind === 'carrier') return (q.chars ?? []).map((char) => `kanji:${char}`)
  return [...new Set((q.lines ?? []).flatMap((line) => line.words ?? [line.predicate]))]
}

const playerQuestion = (q) => ({
  type: typeOf(q),
  items: itemsOf(q),
  audioText: q.jp ?? (q.lines ? '。' : ''),
  prompt: { jp: q.kind === 'carrier' ? '' : (q.jp ?? (q.lines ? '。' : '')) },
  answer: q.lines ? '.' : '',
})

const playerCards = (cards) =>
  cards.flatMap((card) =>
    card.words
      ? card.words.map((key) => ({ kind: 'word', itemId: key }))
      : 'carrier' in card
        ? [{ kind: 'word', itemId: `kanji:${card.carrier}` }]
        : [{ kind: 'pattern' }],
  )

/** Jadwal kartu sesi persis seperti pemutar (`buildInterleavedCards`): indeks soal -> kartu yang tampil sebelumnya. */
export function cardSlots(cards, questions) {
  return buildInterleavedCards(playerCards(cards), questions.map(playerQuestion))
}

/** Pola baru Paw ini yang ditulis sebelum cukup dilatih. */
export function writesBeforePractice(paw) {
  const own = new Set(
    paw.steps.flatMap((step) => step.cards.flatMap((card) => (card.pattern ? [card.pattern] : []))),
  )
  const practised = new Map()
  const written = new Set()
  const early = []
  for (const step of paw.steps) {
    const byKey = new Map(step.exercises.map((q) => [q.key, q]))
    const sessions = step.sessions ?? [{ exercises: [...byKey.keys()] }]
    for (const [index, { exercises }] of sessions.entries())
      for (const key of exercises) {
        const q = byKey.get(key)
        if (!q) continue
        for (const pattern of new Set(patternsOf(q))) {
          if (!own.has(pattern)) continue
          if (q.kind !== 'write') practised.set(pattern, (practised.get(pattern) ?? 0) + 1)
          else if (!written.has(pattern)) {
            written.add(pattern)
            const times = practised.get(pattern) ?? 0
            if (times < PRACTICE_BEFORE_WRITE)
              early.push({ at: `${step.key} sesi ${index + 1}`, key, pattern, times })
          }
        }
      }
  }
  return early
}

/** Soal yang melatih pola baru Paw ini di sesi sebelum kartu polanya tampil. Pola yang kuncinya sudah diajarkan di
 * Paw lebih awal (〜ですか di Paw 2, lagi di Paw 3) sudah dikenal. */
export function questionsBeforePattern(paw, priorPatterns = new Set()) {
  const own = new Set(
    paw.steps.flatMap((step) =>
      step.cards.flatMap(({ pattern }) =>
        pattern && !priorPatterns.has(pattern) ? [pattern] : [],
      ),
    ),
  )
  const early = []
  for (const step of paw.steps) {
    const byKey = new Map(step.exercises.map((q) => [q.key, q]))
    const sessions = step.sessions ?? [{ cards: step.cards, exercises: [...byKey.keys()] }]
    for (const [index, { cards, exercises }] of sessions.entries()) {
      for (const card of cards) own.delete(card.pattern)
      for (const key of exercises)
        for (const pattern of new Set(patternsOf(byKey.get(key) ?? {})))
          if (own.has(pattern)) early.push({ at: `${step.key} sesi ${index + 1}`, key, pattern })
    }
  }
  return early
}

export function checkPawSessions(paw, pawWordKeys, priorWords, clips, wordOf, priorPatterns) {
  const problems = []
  const need = (ok, message) => {
    if (!ok) problems.push(`${paw.id}: ${message}`)
  }
  const taught = new Set(priorWords)
  const seen = new Set()
  // Paw N2 terkunci (169 ke atas) menyusul bersama rilis N2.
  if (Number(paw.id.slice(4)) <= ACTIVE_MAX_PAW)
    for (const { at, key, pattern, times } of writesBeforePractice(paw))
      need(
        false,
        `${at}: G7 pola baru ${pattern} langsung ditulis (${key}) sesudah ${times} latihan (minimal ${PRACTICE_BEFORE_WRITE})`,
      )
  if (Number(paw.id.slice(4)) <= ACTIVE_MAX_PAW)
    for (const { at, key, pattern } of questionsBeforePattern(paw, priorPatterns))
      need(false, `${at}: pola baru ${pattern} diuji (${key}) sebelum kartunya tampil`)
  for (const step of paw.steps) {
    const sessions = step.sessions ?? [
      { cards: step.cards, exercises: step.exercises.map((q) => q.key) },
    ]
    // Batas kepadatan jari Paw (keputusan pemilik 15 Desember 2026): setiap jari (dan telapak/ulangan) maksimal 4 sesi.
    need(sessions.length <= 4, `${step.key}: ${sessions.length} sesi (maks 4 sesi per jari)`)
    const byKey = new Map(step.exercises.map((q) => [q.key, q]))
    const used = sessions.flatMap(({ exercises }) => exercises)
    need(new Set(used).size === used.length, `${step.key}: soal dipakai dua kali di sesi`)
    need(used.length === step.exercises.length, `${step.key}: ada soal di luar sesi`)
    const cardKeys = (cards) =>
      cards
        .flatMap((card) => card.words ?? [card.pattern ?? card.carrier])
        .sort()
        .join()
    need(
      cardKeys(sessions.flatMap(({ cards }) => cards)) === cardKeys(step.cards),
      `${step.key}: kartu sesi tidak sama dengan kartu langkah`,
    )
    if (!step.sessions) continue
    sessions.forEach(({ cards, exercises }, index) => {
      const at = `${step.key} sesi ${index + 1}`
      for (const card of cards) for (const key of card.words ?? []) taught.add(key)
      // G10 (Pedoman): berlaku merata untuk Paw 1-156, termasuk kartu kanji (carrier):
      // paling banyak 3 kata/kanji baru dan 1 pola baru per sesi; sesi dengan pola baru maks 2 kata/kanji baru.
      const newWords = cards.reduce((sum, card) => sum + (card.words?.length ?? 0), 0)
      const newKanji = cards.filter((card) => 'carrier' in card).length
      const newItems = newWords + newKanji
      const newPatterns = cards.filter((card) => 'pattern' in card).length
      need(newPatterns <= 1, `${at}: G10 ${newPatterns} pola baru (maks 1)`)
      need(newItems <= 3, `${at}: G10 ${newItems} kata/kanji baru (maks 3)`)
      const maxWithPattern = paw.id === 'paw-01' && step.key === 'one' && index === 0 ? 3 : 2
      need(
        newPatterns === 0 || newItems <= maxWithPattern,
        `${at}: G10 ${newItems} kata/kanji baru pada sesi pola baru (maks ${maxWithPattern})`,
      )
      const questions = exercises.map((key) => byKey.get(key)).filter(Boolean)
      if (cards.length > 0 && questions.length === exercises.length) {
        // G7: soal tepat sesudah tiap kelompok kartu (awal sesi, kelompok kata di tengah sesi, kartu pola)
        // tidak boleh produksi berat.
        for (const [slot, shown] of cardSlots(cards, questions)) {
          const q = questions[slot]
          need(
            shown.length === 0 || !q || !PRODUCTION.includes(typeOf(q)),
            `${at}: G7 soal sesudah kartu (${shown.length}) di posisi ${slot + 1} langsung ${q && typeOf(q)} (${q?.key})`,
          )
        }
        // G7 langkah 2: tiap kata baru dilatih di sesi perkenalannya sendiri.
        for (const card of cards)
          for (const key of card.words ?? [])
            need(
              questions.some((q) => itemsOf(q).includes(key)),
              `${at}: kata baru ${key} tidak dilatih di sesi perkenalannya`,
            )
      }
      need(exercises.length >= 4 && exercises.length <= 18, `${at}: ${exercises.length} soal`)
      let last
      const said = new Map()
      // G19: jari 1 sampai 3 (jari 4 praktik dikecualikan): sesi kedua dan seterusnya paling tidak sepertiganya
      // susun (L06) atau tulis (L07), dan soal tulis paling banyak dua per sesi.
      if (FINGERS.includes(step.key)) {
        const types = exercises.map((key) => byKey.get(key) && typeOf(byKey.get(key)))
        const build = types.filter((type) => type === 'L06' || type === 'L07').length
        const writes = types.filter((type) => type === 'L07').length
        need(
          index === 0 || 3 * build >= exercises.length,
          `${at}: L06/L07 ${build}/${exercises.length}, kurang dari sepertiga`,
        )
        need(writes <= 2, `${at}: ${writes} soal tulis L07, paling banyak 2`)
      }
      for (const key of exercises) {
        const q = byKey.get(key)
        if (q?.kind !== 'match' || !wordOf) continue
        const jps = q.words.map((word) => wordOf(word)?.jp)
        need(
          new Set(jps).size === jps.length,
          `${at}: ubin pasangan kembar ${key} (${jps.join(', ')})`,
        )
      }
      const matches = exercises.filter((key) => byKey.get(key)?.kind === 'match')
      need(
        matches.length <= 1 || step.key === 'review',
        `${at}: ${matches.length} L05 dalam satu sesi`,
      )
      exercises.forEach((key, at2) => {
        const q = byKey.get(key)
        if (q?.kind !== 'drill') return
        const text = q.type === 'L09' ? q.before + q.choices[q.answer] + q.after : q.jp
        if (!text) return
        const before = said.get(text) ?? []
        need(
          before.length < 2 && before.every((n) => at2 - n > 3),
          `${at}: kalimat ${text} diulang terlalu rapat (${key})`,
        )
        said.set(text, [...before, at2])
      })
      for (const key of exercises) {
        const q = byKey.get(key)
        need(q, `${at}: soal tidak ada: ${key}`)
        if (!q) continue
        const type = typeOf(q)
        need(type !== last, `${at}: jenis soal ${type} berturut-turut (${key})`)
        last = type
        if (q.kind !== 'drill') continue
        for (const word of q.words)
          need(!pawWordKeys.has(word) || taught.has(word), `${at}: kata belum dikenalkan: ${word}`)
        const answer = q.choices?.[q.answer]
        const sig = [
          q.type,
          q.jp,
          q.meaning?.id,
          q.before,
          typeof answer,
          answer?.id ?? answer,
        ].join(':')
        need(!seen.has(sig), `${at}: soal kembar ${key}`)
        seen.add(sig)
        if (q.jp) need(!latin.test(q.jp), `${at}: romaji di soal ${key}`)
        if (q.type === 'L02') need(clips[q.jp], `${at}: klip tidak ada: ${q.jp}`)
        if (q.type === 'L06') {
          need((q.jp || q.tokens?.length >= 2) && q.meaning, `${at}: susun kalimat ${key}`)
          need(!(q.tokens ?? []).some((token) => latin.test(token)), `${at}: romaji di soal ${key}`)
          need(
            (q.distractors ?? q.decoys)?.length === 1,
            `${at}: susun kalimat tanpa satu pengecoh ${key}`,
          )
          if (q.tokens) {
            // Ubin tampil tanpa tanda akhir kalimat (trailingMark di OrderExercise); jawaban dinilai dari ubin
            // yang digabung (isOrderCorrect), jadi tiap ubin harus tetap berisi dan hanya satu ubin bertanda akhir.
            const tiles = [...q.tokens, ...(q.distractors ?? [])]
            const marked = tiles.filter((tile) => /[。？！]+$/u.test(tile))
            need(marked.length <= 1, `${at}: lebih dari satu ubin bertanda akhir ${key}`)
            need(
              q.tokens.every(
                (tile, n) =>
                  tile.replace(/[。？！]+$/u, '') &&
                  (!/[。？！]$/u.test(tile) || n === q.tokens.length - 1),
              ),
              `${at}: ubin kosong atau tanda akhir bukan di ubin terakhir ${key}`,
            )
            need(
              !(q.distractors ?? []).some((tile) => q.tokens.includes(tile)),
              `${at}: pengecoh sama dengan ubin jawaban ${key}`,
            )
          }
        } else {
          const choices = (q.choices ?? []).map((choice) =>
            typeof choice === 'string' ? choice : choice.id,
          )
          need(
            choices.length >= 2 && new Set(choices).size === choices.length,
            `${at}: pilihan ${key}`,
          )
          need(q.answer >= 0 && q.answer < choices.length, `${at}: jawaban ${key}`)
          if (q.type === 'L04' || q.type === 'L09')
            need(!choices.some((choice) => latin.test(choice)), `${at}: romaji di pilihan ${key}`)
        }
      }
    })
  }
  return problems
}
