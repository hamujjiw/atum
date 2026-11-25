export function checkPaw02(paw, prior, clips, items) {
  const problems = []
  const need = (ok, message) => {
    if (!ok) problems.push(`paw-02: ${message}`)
  }
  const words = new Set(paw.words.map(({ key }) => key))
  const extensions = new Set(paw.words.filter(({ extension }) => extension).map(({ key }) => key))
  const taughtWords = new Set(prior.words.map(({ key }) => key))
  const patterns = new Set()
  const carriers = new Set()
  const ids = new Set()
  const practiced = new Set()
  const reviewed = new Set()
  const targets = ['ask', 'relation', 'also']
  const kana = /^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u
  const japanese = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u
  const isTaught = (key) => need(taughtWords.has(key), `kata belum dikenalkan: ${key}`)
  const line = (entry, audio) => {
    need(patterns.has(entry.pattern), `pola belum dikenalkan: ${entry.pattern}`)
    entry.words.forEach(isTaught)
    if (audio) need(clips[entry.jp], `klip latihan/kartu tidak ada: ${entry.jp}`)
  }
  need(paw.id === 'paw-02' && words.size === 23 && paw.words.length === 23, 'cakupan kata')
  need(extensions.size === 1 && extensions.has('no'), 'いいえ adalah perluasan')
  need(
    paw.words.every(({ jp }) => kana.test(jp)),
    'kosakata dikenalkan dalam kana',
  )
  need(
    paw.carriers
      .map(({ char, word, jp, reading }) => [char, word, jp, reading].join(':'))
      .join('|') === '人:person:人:ひと|名:name:名前:な|国:country:国:くに',
    'tiga karakter harus memakai kata pembawanya',
  )
  for (const [index, { char, word, jp }] of paw.carriers.entries()) {
    const item = items.get(`kanji:${char}`)
    const kana = prior.words.find(({ key }) => key === word)?.jp
    need(
      item?.paw === 2 &&
        item.coverageOrder === index &&
        item.carrier?.jp === jp &&
        item.carrier.kana === kana &&
        item.audioText === kana,
      `pembawa ${char} harus cocok dengan urutan dan bacaan kanji N5`,
    )
  }
  need(paw.steps.map(({ key }) => key).join(',') === 'one,two,three,four,palm,review', 'urutan paw')
  for (const step of paw.steps) {
    for (const card of step.cards) {
      if (card.words) {
        for (const key of card.words) {
          need(words.has(key), `kata baru tidak dikenal: ${key}`)
          taughtWords.add(key)
        }
      } else if (card.carrier) {
        isTaught(card.carrier)
        carriers.add(card.carrier)
        need(clips[prior.words.find(({ key }) => key === card.carrier)?.jp], 'klip pembawa')
      } else {
        need(targets.includes(card.pattern), `pola tidak dikenal: ${card.pattern}`)
        patterns.add(card.pattern)
        if (card.pattern === 'relation' && card.examples[0]?.jp.startsWith('リナさんは'))
          taughtWords.add('rina')
        card.examples.forEach((entry) => line(entry, true))
      }
    }
    for (const q of step.exercises) {
      need(!ids.has(q.key), `ID soal kembar: ${q.key}`)
      ids.add(q.key)
      if (q.kind === 'drill') continue
      if (q.kind === 'write') {
        need(patterns.has(q.target), `target belum dikenalkan: ${q.target}`)
        for (const key of [q.subject, q.predicate].filter(Boolean)) isTaught(key)
        need(
          Object.values(q.prompt).every((text) => !japanese.test(text)),
          'prompt bocor',
        )
        if (q.context) line(q.context, false)
        if (q.cue)
          need(
            Object.values(q.cue).every((text) => !japanese.test(text)),
            'petunjuk bocor',
          )
      } else if (q.kind === 'match') {
        const coverage = step.key === 'review' ? reviewed : practiced
        for (const key of q.words) {
          isTaught(key)
          coverage.add(key)
        }
      } else if (q.kind === 'carrier') {
        need(
          paw.carriers.every(({ word }) => carriers.has(word)),
          'pembawa belum dikenalkan',
        )
        isTaught(q.target)
      } else {
        need(q.kind === 'read' || q.kind === 'listen', `tipe soal tidak dikenal: ${q.kind}`)
        q.lines.forEach((entry) => line(entry, q.kind === 'listen'))
        q.choices.flat().forEach((entry) => line(entry, false))
        const tested = q.focus === 'first' ? q.lines.slice(0, 1) : q.lines
        if (q.focus === 'first')
          need(
            q.kind === 'listen' &&
              q.lines.length > 1 &&
              q.choices.every((choice) => choice.length === 1),
            'pilihan hanya satu ucapan',
          )
        need(
          q.choices[0].map(({ jp }) => jp).join() === tested.map(({ jp }) => jp).join(),
          'jawaban tidak cocok',
        )
        for (const locale of ['id', 'en'])
          need(
            new Set(q.choices.map((choice) => choice.map(({ meaning }) => meaning[locale]).join()))
              .size === q.choices.length,
            `pilihan kembar: ${q.key} (${locale})`,
          )
      }
    }
    if (step.key === 'palm' || step.key === 'review') {
      need(step.cards.length === 0, 'tugas mandiri tidak membawa kartu')
      need(
        targets.every((target) =>
          step.exercises.some((q) => q.kind === 'write' && q.target === target && !q.context),
        ),
        'bukti mandiri harus mencakup ketiga pola',
      )
      need(
        step.exercises.some((q) => q.kind === 'listen' && q.lines.length === 2),
        'bukti simakan',
      )
    }
  }
  need(
    [...extensions].every((key) => !reviewed.has(key)),
    'ulangan tidak mewajibkan perluasan',
  )
  for (const key of words)
    need(
      taughtWords.has(key) && practiced.has(key) && (extensions.has(key) || reviewed.has(key)),
      `kata belum lengkap: ${key}`,
    )
  return problems
}
