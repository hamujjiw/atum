import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { CASUAL_FROM_PAW, isCasualWrite, politeForms } from '../../src/domain/casualWrite.ts'
import { gradeCoursePawWrite, type CoursePawWrite } from '../../src/domain/pawCourse.ts'
import { accountState, seedAccount } from './accounts.ts'
import { settled } from './helpers.ts'

const writes = (paw: number): CoursePawWrite[] =>
  JSON.parse(
    readFileSync(`content/paw-${String(paw).padStart(2, '0')}.json`, 'utf8'),
  ).steps.flatMap((step: { exercises: { kind: string }[] }) =>
    step.exercises.filter(({ kind }) => kind === 'write'),
  )
const find = (paw: number, key: string) => writes(paw).find((entry) => entry.key === key)!

test('laporan 24 Desember: bentuk santai わけではない diterima di Paw 102', () => {
  const bag = find(102, 's2-write-1')
  for (const answer of [
    'ブランドのかばんが好きなわけではない',
    'ブランドのかばんがすきなわけじゃない。',
  ]) {
    expect(gradeCoursePawWrite(bag, answer)).toBe('pattern')
    expect(isCasualWrite(bag, answer), answer).toBe(true)
  }
  expect(isCasualWrite(find(102, 's2-write-2'), '安い店の品質が悪いわけじゃない')).toBe(true)
  for (const wrong of [
    'ブランドのかばんが好きなわけがない',
    'ブランドのかばんを好きなわけではない',
    'ブランドのかばんが好きではない',
    'ブランドのかばんが好きなわけだ',
  ])
    expect(isCasualWrite(bag, wrong), wrong).toBe(false)
})

test('kata seberapa sering dan kata waktu boleh sesudah objeknya di soal tulis', () => {
  for (const [paw, key, answer] of [
    [14, 'amari-transfer', '本をあまり読みません'],
    [14, 'amari-transfer', 'わたしは本をあまりよみません'],
    [14, 'amari-guided', 'テレビをあまり見ません'],
    [22, 'mashita-guided', 'ラーメンをきのう食べました'],
    [39, 'must-med-guided', '薬を毎日飲まなければなりません'],
    [116, 'rev-write-b', '学生の時はうどんを毎日食べたものです'],
  ] as const)
    expect(gradeCoursePawWrite(find(paw, key), answer), answer).toBe('correct')
  for (const wrong of ['本をよく読みません', '本があまり読みません', '本をあまり読みます'])
    expect(gradeCoursePawWrite(find(14, 'amari-transfer'), wrong), wrong).not.toBe('correct')
})

test('contoh jawaban menyebut pokok yang ditanya soalnya', () => {
  expect(find(8, 'i-guided').example).toBe('コーヒーは熱いです')
  expect(find(12, 'age-guided').example).toBe('子どもは五さいです')
  for (const answer of ['コーヒーは熱いです', '熱いです'])
    expect(gradeCoursePawWrite(find(8, 'i-guided'), answer), answer).toBe('correct')
})

test('bentuk sopan dari tiap golongan kata', () => {
  for (const [plain, polite] of [
    ['行く', '行きます'],
    ['行った', '行きました'],
    ['飲まない', '飲みません'],
    ['飲んだ', '飲みました'],
    ['書いた', '書きました'],
    ['泳いだ', '泳ぎました'],
    ['食べる', '食べます'],
    ['食べなかった', '食べませんでした'],
    ['みた', 'みました'],
    ['勉強する', '勉強します'],
    ['した', 'しました'],
    ['こない', 'きません'],
    ['高い', '高いです'],
    ['高くない', '高くありません'],
    ['静かだ', '静かです'],
    ['学生だった', '学生でした'],
    ['行こう', '行きましょう'],
    ['食べよう', '食べましょう'],
  ])
    expect(politeForms(plain!), plain).toContain(polite)
  // Yang memang salah tidak ikut dibetulkan.
  for (const [wrong, polite] of [
    ['高いだ', '高いです'],
    ['飲みない', '飲みません'],
    ['行いた', '行きました'],
    ['のみた', 'のみました'],
  ])
    expect(politeForms(wrong!), wrong).not.toContain(polite)
})

test('jawaban contoh setiap soal tidak pernah dianggap bentuk santai, dan soal sopan tetap sopan', () => {
  for (let paw = CASUAL_FROM_PAW; paw <= 168; paw += 1)
    for (const entry of writes(paw)) {
      expect(gradeCoursePawWrite(entry, entry.example), entry.example).toBe('correct')
      if (/(?:です|ます|ません|でした|ました|ください)か?$/u.test(entry.example))
        expect(isCasualWrite(entry, entry.example), entry.example).toBe(false)
    }
})

for (const [lang, next, check, answers, bank, copy] of [
  ['id', 'Lanjut', 'Periksa', 'Jawabanmu', 'Potongan kata', 'Bentuk sopannya:'],
  ['en', 'Continue', 'Check', 'Your answer', 'Word bank', 'The polite form:'],
] as const)
  test(`soal ketik Paw 102 menerima bentuk santai dan menampilkan bentuk sopannya (${lang})`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 375, height: 660 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const state = accountState('new')
    state.demo.admin = true
    await page.addInitScript((value) => localStorage.setItem('atum:lang', value), lang)
    await seedAccount(page, state)
    await page.goto('/pelajaran/paw-102?langkah=one&sesi=1')
    const forward = page.getByRole('button', { name: next, exact: true })
    const submit = page.getByRole('button', { name: check, exact: true })
    const typing = page.getByRole('textbox')
    const tiles = page.getByRole('group', { name: bank })
    // Kartu, soal pilihan, dan soal susun sebelum soal ketik dilewati; jawabannya tidak diperiksa di sini.
    for (let step = 0; step < 20; step += 1) {
      await expect(forward.or(submit).first()).toBeVisible()
      if (await typing.isVisible()) break
      if (await submit.isVisible()) {
        const choices = (await tiles.isVisible())
          ? tiles
          : page.getByRole('group', { name: answers })
        await choices.getByRole('button').first().click()
        await submit.click()
      }
      await forward.click()
      await settled(page)
    }
    await typing.fill('ブランドのかばんがすきなわけじゃない')
    await submit.click()
    const sheet = page.getByRole('status').filter({ hasText: copy })
    await expect(sheet).toBeVisible()
    await settled(page)
    await expect(typing).toHaveValue('ブランドのかばんがすきなわけじゃない')
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight - innerHeight),
    ).toBeLessThanOrEqual(0)
    await page.screenshot({ path: info.outputPath(`santai-${lang}.png`) })
  })
