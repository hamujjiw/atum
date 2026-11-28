// Pemeriksa paw Fukuoka 03 ke atas (content/paw-NN.json dari tools/content-generator/pawkit.py).
const kana = /^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u
const japanese = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u
// Satu suku kata (に, ご) tidak dibuatkan klip, sama seperti isSilent di src/domain/voice.ts.
const oneMora = (text) =>
  [...(text ?? '').replace(/[ゃゅょぁぃぅぇぉャュョァィゥェォ]/g, '')].length <= 1
const hira = (text) =>
  text.replace(/[ァ-ヶ]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60))

export function checkPawCourse(paw, priorWords, clips, items) {
  const problems = []
  const need = (ok, message) => {
    if (!ok) problems.push(`${paw.id}: ${message}`)
  }
  const number = Number(paw.id.replace('paw-', ''))
  const words = new Set(paw.words.map(({ key }) => key))
  const extensions = new Set(paw.words.filter(({ extension }) => extension).map(({ key }) => key))
  const taught = new Set(priorWords)
  const patterns = new Set()
  const carriers = new Set()
  const ids = new Set()
  const practiced = new Set()
  const reviewed = new Set()
  const targets = Object.keys(paw.patterns)
  const isTaught = (key) => need(taught.has(key), `kata belum dikenalkan: ${key}`)
  const line = (entry, audio) => {
    need(patterns.has(entry.pattern), `pola belum dikenalkan: ${entry.pattern}`)
    entry.words.forEach(isTaught)
    if (audio) need(clips[entry.jp], `klip latihan/kartu tidak ada: ${entry.jp}`)
  }
  need(words.size === paw.words.length, 'kunci kata kembar')
  for (const { key, jp } of paw.words) {
    need(!priorWords.has(key), `kata sudah ada di paw lain: ${key}`)
    need(kana.test(jp), `kosakata dikenalkan dalam kana: ${jp}`)
    need(oneMora(jp) || clips[jp], `klip kata tidak ada: ${jp}`)
  }
  for (const { char, jp } of paw.carriers) {
    const item = items.get(`kanji:${char}`)
    need(
      item?.paw === number && item.carrier?.jp === jp,
      `pembawa ${char} tidak cocok dengan kanji N5`,
    )
    need(oneMora(item?.audioText) || clips[item?.audioText], `klip pembawa ${char}`)
  }
  need(paw.steps.map(({ key }) => key).join(',') === 'one,two,three,four,palm,review', 'urutan paw')
  for (const step of paw.steps) {
    for (const card of step.cards) {
      if (card.words) {
        for (const key of card.words) {
          need(words.has(key), `kata baru tidak dikenal: ${key}`)
          taught.add(key)
        }
      } else if (card.carrier) {
        need(
          paw.carriers.some(({ char }) => char === card.carrier),
          `pembawa tidak dikenal: ${card.carrier}`,
        )
        isTaught(paw.carriers.find(({ char }) => char === card.carrier)?.word)
        carriers.add(card.carrier)
      } else {
        need(targets.includes(card.pattern), `pola tidak dikenal: ${card.pattern}`)
        patterns.add(card.pattern)
        card.examples.forEach((entry) => line(entry, true))
      }
    }
    for (const q of step.exercises) {
      need(!ids.has(q.key), `ID soal kembar: ${q.key}`)
      ids.add(q.key)
      if (q.kind === 'drill') continue
      if (q.kind === 'write') {
        need(patterns.has(q.target), `target belum dikenalkan: ${q.target}`)
        q.words.forEach(isTaught)
        for (const text of [q.prompt, q.cue].filter(Boolean))
          need(
            Object.values(text).every((value) => !japanese.test(value)),
            `prompt bocor: ${q.key}`,
          )
        need(
          q.accept.some((source) =>
            // Sama dengan gradeCoursePawWrite: spasi, koma, dan tanda baca kalimat dibuang dulu.
            new RegExp(source, 'u').test(hira(q.example).replace(/[\s、,。.!！？?]/gu, '')),
          ),
          `contoh tidak lolos penilaian: ${q.key}`,
        )
        if (q.context) line(q.context, false)
      } else if (q.kind === 'match') {
        need(q.words.length >= 3, `pasangan terlalu sedikit: ${q.key}`)
        const coverage = step.key === 'review' ? reviewed : practiced
        for (const key of q.words) {
          isTaught(key)
          coverage.add(key)
        }
      } else if (q.kind === 'carrier') {
        need(
          q.chars.every((char) => carriers.has(char)),
          `pembawa belum dikenalkan: ${q.key}`,
        )
        need(q.choices.includes(q.target) && q.choices.length >= 3, `pilihan pembawa: ${q.key}`)
        q.choices.forEach(isTaught)
      } else {
        need(q.kind === 'read' || q.kind === 'listen', `tipe soal tidak dikenal: ${q.kind}`)
        q.lines.forEach((entry) => line(entry, q.kind === 'listen'))
        q.choices.flat().forEach((entry) => line(entry, false))
        const tested = q.focus === 'first' ? q.lines.slice(0, 1) : q.lines
        need(
          q.choices[0].map(({ jp }) => jp).join() === tested.map(({ jp }) => jp).join(),
          `jawaban tidak cocok: ${q.key}`,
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
          step.exercises.some((q) => q.kind === 'write' && q.target === target && !q.cue),
        ),
        `bukti mandiri harus mencakup semua pola (${step.key})`,
      )
      need(
        step.exercises.some((q) => q.kind === 'listen' && q.lines.length === 2),
        `bukti simakan (${step.key})`,
      )
    }
  }
  need(
    paw.carriers.every(({ char }) => carriers.has(char)),
    'semua pembawa dikenalkan',
  )
  for (const key of words)
    need(
      taught.has(key) && practiced.has(key) && (extensions.has(key) || reviewed.has(key)),
      `kata belum lengkap: ${key}`,
    )
  return problems
}
