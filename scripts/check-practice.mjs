// Soal latihan tab Huruf (kana dan kanji) dan tab Kata dibuat saat sesi dibuka, bukan oleh generator, jadi
// pemeriksa ini menjalankan penyusun sesinya untuk banyak keadaan belajar (urutan acak tetap, hasilnya sama tiap kali)
// dan menolak soal cacat (Pedoman G44): pilihan kembar, pengecoh yang ikut benar karena artinya berbagi makna dengan
// jawaban (観 "melihat; pandangan" untuk "melihat"), bacaan pengecoh yang juga bacaan sah kanjinya (子: し dan こ),
// tanda pemisah yang membocorkan jawaban bacaan, huruf pengecoh yang bunyinya sama, dan soal tanpa bantuan (tanpa
// furigana) yang memuat kanji belum dipelajari.
import { createServer } from 'vite'

const RUNS = 60
const KANJI = /[一-龯]/

function seeded(seed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Modul aplikasi dalam satu bahasa; arti kanji dan kata ikut bahasa itu (localeService membaca `atum:lang`). */
export async function loadPractice(locale = 'id') {
  const hadWindow = 'window' in globalThis
  if (!hadWindow) globalThis.window = { localStorage: { getItem: () => locale, setItem() {} } }
  const server = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
    logLevel: 'error',
  })
  const load = (path) => server.ssrLoadModule(path)
  const modules = {
    content: await load('/src/services/local/contentService.ts'),
    words: await load('/src/screens/words/words.ts'),
    kana: await load('/src/domain/kanaSession.ts'),
    kanji: await load('/src/domain/kanjiSession.ts'),
    word: await load('/src/domain/wordSession.ts'),
    overlap: await load('/src/domain/meaningOverlap.ts'),
    reading: await load('/src/domain/readingLetters.ts'),
    confusable: await load('/src/domain/confusable.ts'),
  }
  await server.close()
  if (!hadWindow) delete globalThis.window
  return modules
}

export function checkPractice(modules) {
  const { content, words, kana, kanji, word, overlap, reading, confusable } = modules
  const { itemsById, citySigns, kanaTable } = content
  const { sharesSense } = overlap
  const problems = new Set()
  let checked = 0
  const random = Math.random
  Math.random = seeded(20261213)
  const level = (n) => ({ lvl: 1 + Math.floor(Math.random() * 5), due: 0, ok: 1, ng: 0, last: n })
  const meaningOfKanji = new Map(
    Object.values(itemsById)
      .filter((item) => item.type === 'kanji')
      .map((item) => [item.jp, item.meaning ?? '']),
  )

  const basic = (where, q) => {
    if (!Array.isArray(q.choices)) return false
    checked += 1
    if (new Set(q.choices).size !== q.choices.length)
      problems.add(`${where}: pilihan kembar (${q.choices.join(' | ')})`)
    if (q.choices.filter((choice) => choice === q.answer).length !== 1)
      problems.add(`${where}: jawaban ${q.answer} tidak tepat satu kali di pilihan`)
    return true
  }
  // Kurung di arti ("semuanya (sapaan)") tidak boleh hanya ada, atau hanya absen, di jawaban kalau pool punya
  // pengecoh lain yang sama bentuknya.
  const marked = (text) => /[（(]/.test(text)
  const markCue = (where, q, pool) => {
    const others = q.choices.filter((choice) => choice !== q.answer)
    if (others.length === 0 || others.some((choice) => marked(choice) === marked(q.answer))) return
    const spare = pool.some(
      (meaning) =>
        meaning !== q.answer &&
        marked(meaning) === marked(q.answer) &&
        !sharesSense(meaning, q.answer),
    )
    if (spare)
      problems.add(
        `${where}: hanya jawaban ${q.answer} yang ${marked(q.answer) ? 'berkurung' : 'tanpa kurung'}`,
      )
  }
  const minChoices = (where, q) => {
    if (q.choices.length < 3) problems.add(`${where}: hanya ${q.choices.length} pilihan`)
  }
  const meaningAnswer = (where, q) => {
    for (const choice of q.choices)
      if (choice !== q.answer && sharesSense(choice, q.answer))
        problems.add(`${where}: pengecoh "${choice}" ikut benar untuk "${q.answer}"`)
  }

  try {
    // Kanji: pelajar yang sudah mengenal n kanji pertama, sesi Pelajari, Latihan, dan Kilat.
    const order = kanji.kanjiOrder(itemsById)
    const available = new Set(order.map((item) => item.id))
    for (let run = 0; run <= RUNS; run += 1) {
      // Putaran terakhir: semua kanji sudah dipelajari, supaya kelompok yang tumpang tindih (雪) pasti diuji.
      const count = run === RUNS ? order.length : 2 + Math.floor(Math.random() * (order.length - 2))
      const srs = Object.fromEntries(order.slice(0, count).map((item, i) => [item.id, level(i)]))
      for (const mode of ['learn', 'practice']) {
        const plan = kanji.planKanjiSession(mode, srs, itemsById, citySigns, {}, available)
        const known = new Set(
          order
            .filter((item) => srs[item.id] || plan.freshIds.includes(item.id))
            .map((item) => item.jp),
        )
        for (const q of plan.questions) {
          const where = `kanji ${mode} ${q.type}${q.sign ? ' papan' : ''} ${q.prompt?.jp ?? q.prompt?.id ?? ''}`
          if (!basic(where, q)) continue
          if (q.type === 'L03') meaningAnswer(where, q)
          if (q.type === 'L04' && q.reading && /[・、]/.test(q.answer))
            problems.add(`${where}: jawaban bacaan bertanda pemisah (${q.answer})`)
          if (q.type === 'L04' && !q.reading)
            for (const choice of q.choices)
              if (choice !== q.answer && sharesSense(meaningOfKanji.get(choice) ?? '', q.prompt.id))
                problems.add(`${where}: kanji pengecoh ${choice} juga berarti "${q.prompt.id}"`)
          if (q.type === 'L03' && q.bare) {
            const unknown = [...(q.prompt.jp ?? '')].filter(
              (char) => KANJI.test(char) && !known.has(char),
            )
            if (unknown.length)
              problems.add(
                `${where}: soal tanpa furigana memuat kanji belum dipelajari ${unknown.join('')}`,
              )
          }
        }
      }
      const learnedKanji = order.filter((item) => srs[item.id])
      const learnedIds = new Set(learnedKanji.map((item) => item.id))
      for (const q of kanji.planKanjiConfusableSession(srs, itemsById, learnedIds).questions) {
        const where = `kanji mirip ${q.prompt.jp ?? ''} ${q.prompt.id ?? ''}`
        if (!basic(where, q)) continue
        minChoices(where, q)
        if (
          !confusable.KANJI_GROUPS.some((group) =>
            q.choices.every((choice) => group.includes(choice)),
          )
        )
          problems.add(`${where}: pilihan ${q.choices.join(' ')} tidak dari satu kelompok`)
      }
      const readings = reading.kanjiReadingMap(order)
      for (const q of kanji.buildKanjiFlashDeck(itemsById, srs)) {
        const where = `kanji kilat ${q.type} ${q.prompt.jp}`
        if (!basic(where, q)) continue
        if (q.type === 'L03') {
          meaningAnswer(where, q)
          markCue(
            where,
            q,
            learnedKanji.map((item) => item.meaning ?? ''),
          )
        }
        if (q.type === 'L04') {
          const valid = readings.get(q.prompt.jp) ?? []
          for (const choice of q.choices)
            if (choice !== q.answer && valid.includes(choice))
              problems.add(`${where}: pengecoh ${choice} juga bacaan sah (jawaban ${q.answer})`)
        }
      }
    }

    // Kata: pelajar yang sudah mengenal n kata Paw pertama.
    const wordOrder = words.wordOrder
    const meaningOfWord = new Map(wordOrder.map((item) => [item.jp, item.meaning ?? '']))
    // Kata bertulisan sama (とまる "berhenti" dan "menginap") juga diuji berdua dengan sedikit kata lain.
    const twins = wordOrder.filter((item) =>
      wordOrder.some((other) => other.jp === item.jp && other.id !== item.id),
    )
    const states = [
      ...Array.from({ length: RUNS }, () =>
        wordOrder.slice(0, 6 + Math.floor(Math.random() * (wordOrder.length - 6))),
      ),
      ...twins.map((item) => [
        ...wordOrder.filter((other) => other.jp === item.jp),
        ...wordOrder.slice(0, 6),
      ]),
    ]
    for (const studied of states) {
      const srs = Object.fromEntries(studied.map((item, i) => [item.id, level(i)]))
      for (const q of word.planWordSession('practice', srs, wordOrder).questions) {
        const asked = wordOrder.find((item) => item.id === q.items[0])
        const where = `kata ${q.type} ${q.face ?? ''} ${asked?.jp ?? ''}`
        if (!basic(where, q)) continue
        if (q.face === 'word' || q.face === 'both') {
          meaningAnswer(where, q)
          const pool = studied.filter(
            (item) =>
              item.jp !== asked?.jp && !sharesSense(item.meaning ?? '', asked?.meaning ?? ''),
          )
          markCue(
            where,
            q,
            pool.map((item) => item.meaning ?? ''),
          )
          // Kata sejenis dulu: kalau pool punya cukup kata sekelas, paling banyak satu pengecoh beda kelas (tempat
          // yang mungkin dipakai untuk menyeimbangkan kurung).
          const kind = asked?.wordClass ?? 'noun'
          const same = new Set(
            pool.filter((item) => (item.wordClass ?? 'noun') === kind).map((item) => item.meaning),
          )
          const others = q.choices.filter((choice) => choice !== q.answer)
          if (same.size >= others.length && others.filter((choice) => !same.has(choice)).length > 1)
            problems.add(
              `${where}: pengecoh tidak sejenis dengan jawaban (${kind}): ${others.join(' | ')}`,
            )
          for (const twin of wordOrder)
            if (
              twin.jp === asked?.jp &&
              twin.id !== asked.id &&
              q.choices.includes(twin.meaning) &&
              twin.meaning !== q.answer
            )
              problems.add(`${where}: pengecoh "${twin.meaning}" juga arti ${twin.jp}`)
        }
        if (q.face === 'emoji')
          for (const choice of q.choices)
            if (
              choice !== q.answer &&
              sharesSense(meaningOfWord.get(choice) ?? '', asked?.meaning ?? '')
            )
              problems.add(`${where}: kata pengecoh ${choice} juga berarti "${asked?.meaning}"`)
      }
    }

    for (let run = 0; run < RUNS; run += 1) {
      const studied = wordOrder.slice(0, 6 + Math.floor(Math.random() * (wordOrder.length - 6)))
      const srs = Object.fromEntries(studied.map((item, i) => [item.id, level(i)]))
      for (const q of word.planWordConfusableSession(srs, Object.values(words.wordItems))
        .questions) {
        const where = `kata mirip ${q.audioText}`
        if (!basic(where, q)) continue
        minChoices(where, q)
        if (new Set(q.choices.map(confusable.soundKey)).size !== q.choices.length)
          problems.add(`${where}: dua pilihan sama bunyinya (${q.choices.join(' ')})`)
        if (confusable.centralChoice(q.answer, q.choices))
          problems.add(
            `${where}: jawaban ${q.answer} ketahuan tanpa suara (${q.choices.join(' ')})`,
          )
      }
    }

    // Kana: hiragana dan katakana, pelajar yang sudah mengenal n huruf pertama.
    for (const script of ['hira', 'kata']) {
      const cells = kana.kanaOrder(kanaTable, script)
      const romaji = new Map(cells.map((cell) => [cell.kana, itemsById[cell.id]?.romaji]))
      for (let run = 0; run < RUNS; run += 1) {
        const count = 5 + Math.floor(Math.random() * (cells.length - 5))
        const srs = Object.fromEntries(cells.slice(0, count).map((cell, i) => [cell.id, level(i)]))
        const decks = ['learn', 'practice', 'confusable'].map(
          (mode) =>
            kana.planKanaSession(mode, kanaTable, script, srs, itemsById, () => true).questions,
        )
        decks.push(kana.buildKanaFlashDeck(kanaTable, script, srs, itemsById, () => true))
        for (const q of decks.flat()) {
          const where = `kana ${script} ${q.type} ${q.prompt?.jp ?? q.prompt?.id ?? q.audioText ?? ''}`
          if (!basic(where, q)) continue
          if (q.type === 'L02' || (q.type === 'L04' && romaji.has(q.answer)))
            for (const choice of q.choices)
              if (choice !== q.answer && romaji.get(choice) === romaji.get(q.answer))
                problems.add(`${where}: huruf pengecoh ${choice} bunyinya sama dengan ${q.answer}`)
        }
      }
    }
  } finally {
    Math.random = random
  }
  return { checked, problems: [...problems] }
}
