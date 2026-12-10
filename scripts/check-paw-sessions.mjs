// Pemeriksa sesi langkah Paw (tools/content-generator/sessions.py): tiap soal dipakai sekali,
// jenis soal tidak berturut-turut sama, tidak ada soal kembar, dan soal tambahan hanya memakai kata yang sudah dikenalkan.
const latin = /[A-Za-z]/
const FINGERS = ['one', 'two', 'three']
const typeOf = (q) =>
  q.kind === 'drill'
    ? q.type
    : { write: 'L07', match: 'L05', read: 'L03', carrier: 'L03', listen: 'L02' }[q.kind]

export function checkPawSessions(paw, pawWordKeys, priorWords, clips, wordOf) {
  const problems = []
  const need = (ok, message) => {
    if (!ok) problems.push(`${paw.id}: ${message}`)
  }
  const taught = new Set(priorWords)
  const seen = new Set()
  for (const step of paw.steps) {
    const sessions = step.sessions ?? [
      { cards: step.cards, exercises: step.exercises.map((q) => q.key) },
    ]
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
      need(
        newPatterns === 0 || newItems <= 2,
        `${at}: G10 ${newItems} kata/kanji baru pada sesi pola baru (maks 2)`,
      )
      // G7: setelah pengenalan kartu baru, soal pertama tidak boleh langsung produksi berat (L06/L07/L09).
      if (cards.length > 0 && exercises.length > 0) {
        const first = byKey.get(exercises[0])
        const firstType = first && typeOf(first)
        need(
          !['L06', 'L06j', 'L07', 'L09'].includes(firstType),
          `${at}: G7 soal #1 setelah kartu baru langsung ${firstType} (${exercises[0]})`,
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
