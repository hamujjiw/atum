import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkN5, n5Source } from './check-n5.mjs'

const source = n5Source()
const items = source.map((entry) => ({
  type: 'kanji',
  jlpt: 'N5',
  jp: entry.char,
  paw: entry.paw,
  carrier: { ...entry.carrier },
  words: [{ ...entry.carrier }],
}))
const strokes = Object.fromEntries(source.map((entry) => [entry.char, ['path']]))

test('complete dataset', () => assert.deepEqual(checkN5(items, strokes), []))
test('empty dataset', () => assert.ok(checkN5([], {}).length))
for (const [label, mutate] of [
  ['missing item', (rows) => rows.pop()],
  ['duplicate character', (rows) => (rows[0].jp = rows[1].jp)],
  ['wrong city', (rows) => (rows[0].paw = 19)],
  ['missing carrier', (rows) => delete rows[0].carrier],
  ['wrong reading', (rows) => (rows[0].carrier.kana = 'ちがう')],
  ['wrong word reading', (rows) => (rows[0].words[0].kana = 'ちがう')],
  ['missing word', (rows) => (rows[0].words = [])],
])
  test(label, () => {
    const rows = structuredClone(items)
    mutate(rows)
    assert.ok(checkN5(rows, strokes).length)
  })
test('missing strokes', () => assert.ok(checkN5(items, {}).length))
test('invalid source size', () => assert.ok(checkN5(items, strokes, []).length))
