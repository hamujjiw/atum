const kana = /^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u
const japanese = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u
const keysOnly = (record, keys) => Object.keys(record).every((key) => keys.includes(key))

export function checkPaw01(paw) {
  const problems = []
  const need = (condition, message) => {
    if (!condition) problems.push(`paw-01: ${message}`)
  }
  const words = new Set()
  const learnedWords = new Set()
  const learnedPatterns = new Set()
  const exerciseIds = new Set()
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

  const checkLine = (line, context) => {
    need(
      keysOnly(line, ['pattern', 'predicate', 'topic']),
      `${context}: gunakan rujukan, bukan teks Jepang bebas`,
    )
    need(learnedPatterns.has(line.pattern), `${context}: pola belum diajarkan: ${line.pattern}`)
    for (const word of [line.topic, line.predicate])
      need(learnedWords.has(word), `${context}: kata belum diajarkan: ${word}`)
  }

  for (const step of paw.steps) {
    for (const card of step.cards) {
      if (card.words) {
        for (const word of card.words) {
          need(words.has(word), `${step.key}: kosakata tidak dikenal: ${word}`)
          learnedWords.add(word)
        }
      } else {
        need(
          Object.hasOwn(intendedPatterns, card.pattern),
          `kartu memakai pola lain: ${card.pattern}`,
        )
        learnedPatterns.add(card.pattern)
        if (card.pattern === 'identity')
          for (const language of ['id', 'en'])
            need(
              /は.*\bwa\b.*\bha\b/.test(card.body[language]),
              'jelaskan は dibaca wa, diketik ha',
            )
        for (const example of card.examples) checkLine(example, `kartu ${card.pattern}`)
      }
    }
    for (const q of step.exercises) {
      need(!exerciseIds.has(q.key), `ID soal kembar: ${q.key}`)
      exerciseIds.add(q.key)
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
      } else {
        need(['read', 'listen'].includes(q.kind), `${q.key}: tipe soal tidak dikenal`)
        need(
          keysOnly(q, ['key', 'kind', 'lines', 'choices', 'answer']),
          `${q.key}: gunakan materi terstruktur`,
        )
        for (const line of [...q.lines, ...q.choices.flat()]) checkLine(line, q.key)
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
      }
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
  return problems
}
