import { execFileSync } from 'node:child_process'

export function n5Source() {
  return JSON.parse(
    execFileSync(
      'python3',
      ['-c', 'import json; from n5.kanji import KANJI; print(json.dumps(KANJI))'],
      { cwd: new URL('../../tools/content-generator/', import.meta.url), encoding: 'utf8' },
    ),
  )
}

export function checkN5(items, strokes, source = n5Source()) {
  const problems = []
  const n5 = items.filter((item) => item.type === 'kanji' && item.jlpt === 'N5')
  for (const [label, entries, expected] of [
    ['sumber N5', source.map((entry) => entry.char), 100],
    ['kartu N5', n5.map((item) => item.jp), 100],
    ['Fukuoka', n5.filter((item) => item.paw >= 1 && item.paw <= 18).map((item) => item.jp), 54],
    ['Hiroshima', n5.filter((item) => item.paw >= 19 && item.paw <= 36).map((item) => item.jp), 46],
  ])
    if (entries.length !== expected || new Set(entries).size !== expected)
      problems.push(`${label}: harus ${expected} kanji unik`)
  for (const entry of source) {
    const item = n5.find((item) => item.jp === entry.char)
    if (!item) {
      problems.push(`N5 ${entry.char}: kartu tidak ada`)
      continue
    }
    if (item.paw !== entry.paw || !Number.isInteger(item.paw))
      problems.push(`N5 ${entry.char}: paw tidak cocok`)
    if (!Array.isArray(strokes[item.jp]) || strokes[item.jp].length === 0)
      problems.push(`N5 ${entry.char}: goresan tidak ada`)
    if (
      !item.carrier ||
      ['jp', 'kana', 'meaning'].some((key) => item.carrier[key] !== entry.carrier[key])
    )
      problems.push(`N5 ${entry.char}: kata pembawa/bacaan tidak cocok`)
    if (
      !item.words?.length ||
      ['jp', 'kana', 'meaning'].some((key) => item.words[0][key] !== entry.carrier[key])
    )
      problems.push(
        `N5 ${entry.char}: kata pembawa harus pertama di words dengan bacaan yang cocok`,
      )
  }
  return problems
}
