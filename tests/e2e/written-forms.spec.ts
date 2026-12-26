import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { gradeCoursePawWrite, type CoursePawWrite } from '../../src/domain/pawCourse.ts'

const writes = readdirSync('content')
  .filter((name) => /^paw-\d+\.json$/.test(name))
  .flatMap((name) => {
    const paw = JSON.parse(readFileSync(`content/${name}`, 'utf8')) as {
      steps: { exercises: (CoursePawWrite & { kind: string })[] }[]
    }
    const number = Number(name.slice(4, -5))
    return paw.steps.flatMap(({ exercises }) =>
      exercises
        .filter(({ kind, accept, example }) => kind === 'write' && accept && example)
        .map((question) => ({ number, question, example: question.example ?? '' })),
    )
  })

// Laporan pengguna 26 Desember 2026: にともなって diketik に伴って lalu disalahkan.
const SPELLINGS: readonly [string, string][] = [
  ['にともなって', 'に伴って'],
  ['にしたがって', 'に従って'],
  ['におうじて', 'に応じて'],
  ['にかんして', 'に関して'],
  ['にくらべて', 'に比べて'],
  ['にかぎって', 'に限って'],
  ['にかぎらず', 'に限らず'],
  ['にすぎません', 'に過ぎません'],
  ['にかわって', 'に代わって'],
  ['にはんして', 'に反して'],
  ['にあたって', 'に当たって'],
  ['にこたえて', 'に応えて'],
  ['にかかわらず', 'に関わらず'],
  ['にちがいありません', 'に違いありません'],
  ['にきまっています', 'に決まっています'],
  ['にわたって', 'に渡って'],
  ['にくわえて', 'に加えて'],
  ['にそって', 'に沿って'],
  ['をとおして', 'を通して'],
  ['をちゅうしんに', 'を中心に'],
  ['をこめて', 'を込めて'],
  ['をもとに', 'を基に'],
  ['とともに', 'と共に'],
  ['おそれがあります', '恐れがあります'],
  ['くせに', '癖に'],
  ['ついでに', '序でに'],
  ['わけがありません', '訳がありません'],
  ['ことができます', '事ができます'],
  ['くれました', '呉れました'],
  ['もらいました', '貰いました'],
  ['はじめて', '初めて'],
]

test('pola yang diketik dengan ejaan kanjinya tetap benar di semua Paw', () => {
  const refused: string[] = []
  for (const [kana, kanji] of SPELLINGS) {
    const hits = writes.filter(({ example }) => example.includes(kana))
    expect(hits.length, kana).toBeGreaterThan(0)
    for (const { number, question, example } of hits) {
      const typed = example.replace(kana, kanji)
      if (gradeCoursePawWrite(question, typed) !== 'correct') refused.push(`${number}: ${typed}`)
    }
  }
  expect(refused).toEqual([])
})

test('contoh jawaban selalu benar dan kalimat lain di Paw yang sama tetap salah', () => {
  const wrong: string[] = []
  for (const { number, question, example } of writes) {
    if (gradeCoursePawWrite(question, example) !== 'correct') wrong.push(`${number}: ${example}`)
    for (const other of writes)
      if (
        other.number === number &&
        other.question.prompt?.id !== question.prompt?.id &&
        other.example !== example &&
        gradeCoursePawWrite(question, other.example) === 'correct'
      )
        wrong.push(`${number}: ${example} menerima ${other.example}`)
  }
  expect(wrong).toEqual([])
})
