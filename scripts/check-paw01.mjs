const kana = /^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u
const japanese = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u
const kanji = /[\p{Script=Han}々〆]/u
// Nama bunyi dalam huruf Latin (ka, ga, pa, dakuten) yang tidak boleh ada di kartu ゛ ゜.
const ROMAJI_SYLLABLE = /\b(?:[kghbp]a|dakuten|handakuten|tenten|maru)\b/i
const keysOnly = (record, keys) => Object.keys(record).every((key) => keys.includes(key))

export function checkPaw01(paw) {
  const problems = []
  const need = (condition, message) => {
    if (!condition) problems.push(`paw-01: ${message}`)
  }
  const words = new Set()
  const wordJp = new Map(paw.words.map((word) => [word.key, word.jp]))
  const learnedWords = new Set()
  const learnedPatterns = new Set()
  const exerciseIds = new Set()
  const practiced = new Set()
  const reviewed = new Set()
  const intendedPatterns = { identity: 'です', deny: 'じゃないです' }

  need(paw.id === 'paw-01', 'ID tidak tetap')
  need(
    Object.keys(paw.patterns).length === 2 &&
      Object.entries(intendedPatterns).every(
        ([key, ending]) =>
          paw.patterns[key]?.ending === ending && paw.patterns[key]?.topic === 'は',
      ),
    'hanya pola NはNです dan Nじゃないです',
  )
  for (const word of paw.words) {
    need(!words.has(word.key) && kana.test(word.jp), `kata tidak unik atau bukan kana: ${word.key}`)
    words.add(word.key)
  }
  need(words.size === 22, 'cakupan kosakata harus berisi 22 kata')
  need(
    paw.steps.map(({ key }) => key).join(',') === 'one,two,three,four,palm,review',
    'urutan jari, telapak, dan ulangan tidak lengkap',
  )

  const checkLine = (line, context, practice = false) => {
    need(
      keysOnly(line, ['pattern', 'predicate', 'topic']),
      `${context}: gunakan rujukan, bukan teks Jepang bebas`,
    )
    need(learnedPatterns.has(line.pattern), `${context}: pola belum diajarkan: ${line.pattern}`)
    for (const word of [line.topic, line.predicate]) {
      need(learnedWords.has(word), `${context}: kata belum diajarkan: ${word}`)
      if (practice) practiced.add(word)
    }
  }

  for (const step of paw.steps) {
    for (const card of step.cards) {
      if (card.marks) {
        // Kartu ゛ ゜: tanpa romaji, dan tiap pasangan huruf bertanda dari huruf polosnya (か→が, は→ぱ).
        const texts = [
          card.marks.title,
          card.marks.body,
          ...card.marks.pairs.map((pair) => pair.note),
        ]
        need(
          texts.every((text) => Object.values(text).every((line) => !ROMAJI_SYLLABLE.test(line))),
          'kartu ゛ ゜: jelaskan lewat kana, tanpa romaji',
        )
        for (const { from, to } of card.marks.pairs)
          need(
            [1, 2].includes(to.codePointAt(0) - from.codePointAt(0)) &&
              to.normalize('NFD').length === 2,
            `kartu ゛ ゜: ${to} bukan bentuk bertanda dari ${from}`,
          )
        const voiced = step.cards
          .slice(step.cards.indexOf(card) + 1)
          .flatMap((next) => next.words ?? [])
          .find((word) => /[\u3099\u309a]/.test(wordJp.get(word).normalize('NFD')))
        need(
          step.cards
            .slice(0, step.cards.indexOf(card))
            .flatMap((prev) => prev.words ?? [])
            .every((word) => !/[\u3099\u309a]/.test(wordJp.get(word).normalize('NFD'))),
          'kartu ゛ ゜ harus muncul sebelum kata bertitik pertama',
        )
        need(voiced !== undefined, 'kartu ゛ ゜ tanpa kata bertitik sesudahnya')
      } else if (card.words) {
        for (const word of card.words) {
          need(words.has(word), `${step.key}: kosakata tidak dikenal: ${word}`)
          learnedWords.add(word)
        }
      } else {
        need(
          Object.values(card.body).every((line) => !kanji.test(line)),
          `kartu ${card.pattern}: penjelasan tidak boleh memakai kanji`,
        )
        need(
          Object.hasOwn(intendedPatterns, card.pattern),
          `kartu memakai pola lain: ${card.pattern}`,
        )
        learnedPatterns.add(card.pattern)
        if (card.pattern === 'identity')
          for (const language of ['id', 'en'])
            need(
              /^(?=[^\n]{1,32}$)(?!.*\b(?:wa|ha)\b).*は.*わ/.test(card.body[language]),
              'jelaskan は dibaca わ, tanpa romaji',
            )
        for (const example of card.examples) checkLine(example, `kartu ${card.pattern}`)
      }
    }
    for (const q of step.exercises) {
      need(!exerciseIds.has(q.key), `ID soal kembar: ${q.key}`)
      exerciseIds.add(q.key)
      if (q.kind === 'drill') continue
      if (q.kind === 'write') {
        need(
          keysOnly(q, ['key', 'kind', 'target', 'prompt', 'role', 'npc']),
          `${q.key}: soal ketik tidak boleh membawa contoh atau romanisasi`,
        )
        need(['introduce', 'topic', 'deny'].includes(q.target), `${q.key}: target tidak dikenal`)
        need(
          learnedPatterns.has(q.target === 'deny' ? 'deny' : 'identity'),
          `${q.key}: target belum diajarkan`,
        )
        for (const [language, prompt] of Object.entries(q.prompt)) {
          need(['id', 'en'].includes(language), `${q.key}: bahasa prompt tidak dikenal`)
          const allowed = q.target === 'introduce' ? prompt.replace('です', '') : prompt
          need(!japanese.test(allowed), `${q.key}: prompt membocorkan ejaan atau pola`)
        }
        if (q.target !== 'introduce')
          need(
            learnedWords.has(q.role) && learnedWords.has('self'),
            `${q.key}: peran atau topik belum diajarkan`,
          )
        if (q.npc) checkLine(q.npc, q.key)
      } else if (q.kind === 'match') {
        need(keysOnly(q, ['key', 'kind', 'words']), `${q.key}: gunakan rujukan kosakata`)
        need(
          q.words.length >= 2 && new Set(q.words).size === q.words.length,
          `${q.key}: kelompok kosakata tidak valid`,
        )
        for (const word of q.words) {
          need(learnedWords.has(word), `${q.key}: kata belum diajarkan: ${word}`)
          if (step.key === 'review') reviewed.add(word)
          else practiced.add(word)
        }
      } else if (q.kind === 'read' || q.kind === 'listen') {
        need(
          keysOnly(q, ['key', 'kind', 'lines', 'choices', 'answer']),
          `${q.key}: gunakan materi terstruktur`,
        )
        for (const line of q.lines) checkLine(line, q.key, step.key !== 'review')
        for (const line of q.choices.flat()) checkLine(line, q.key)
        const signature = (lines) =>
          lines?.map(({ pattern, topic, predicate }) => [pattern, topic, predicate]).join(';')
        need(
          signature(q.choices[q.answer]) === signature(q.lines),
          `${q.key}: pilihan benar tidak cocok`,
        )
        need(
          new Set(q.choices.map(signature)).size === q.choices.length,
          `${q.key}: pilihan kembar`,
        )
      } else need(false, `${q.key}: tipe soal tidak dikenal`)
    }
    if (step.key === 'palm' || step.key === 'review') {
      need(step.cards.length === 0, `${step.key}: bukti tanpa contoh`)
      need(
        step.exercises.some((q) => q.kind === 'write' && q.target === 'topic') &&
          step.exercises.some((q) => q.kind === 'write' && q.target === 'deny') &&
          step.exercises.some((q) => q.kind === 'listen' && q.lines.length >= 2),
        `${step.key}: bukti terpisah untuk topik, negasi, dan simakan`,
      )
    }
  }
  need(learnedWords.size === words.size, 'semua kosakata perlu kartu')
  for (const word of words) {
    need(practiced.has(word), `kata belum dilatih: ${word}`)
    need(reviewed.has(word), `kata belum diulang: ${word}`)
  }
  return problems
}
