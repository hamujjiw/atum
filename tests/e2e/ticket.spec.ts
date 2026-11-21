import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from './base'
import { applyPreset, LABELS, playUntil, summaryNext, type Answerer } from './helpers'
import type { Page } from '@playwright/test'
import map from '../../content/migrations/fukuoka-v10.json' with { type: 'json' }
import items from '../../content/items.json' with { type: 'json' }

/**
 * Tes tiket: lulus membuka kota tujuan, tapi layar hasilnya tetap tampil (bukan "Konten pelajaran ini sedang
 * disiapkan"), lengkap dengan koban tiket, lalu tombolnya membawa ke kota berikutnya. Untuk akun baru dan akun
 * yang dimigrasi dari kurikulum Fukuoka lama.
 */

const vocab = items.filter((item) => item.type === 'vocab')
const readingOf = new Map(vocab.map((item) => [item.jp, item.audioText]))
const kanaOf = new Map(vocab.map((item) => [item.meaning, item.audioText]))
const hasKanji = /[\u4e00-\u9faf]/

/** Soal baca kanji: pilihan yang cara bacanya cocok dengan kata berkanji di layar. Soal lain: pilihan pertama. */
const choose: Answerer = async (page) => {
  const screen = await page.locator('body').evaluate((element) => {
    const copy = element.cloneNode(true) as HTMLElement
    copy.querySelectorAll('rt, [role="group"]').forEach((node) => node.remove())
    return copy.textContent ?? ''
  })
  for (const [jp, reading] of readingOf)
    if (hasKanji.test(jp) && screen.includes(jp)) {
      const choices = await page
        .locator('[role="group"][aria-label="Jawabanmu"] button')
        .allInnerTexts()
      if (choices.some((choice) => choice.replace(/\s+/g, '') === reading)) return reading
    }
  return null
}

/** Soal mengetik: kata dengan arti yang ditampilkan, ditulis dalam kana. */
const type: Answerer = async (page) => {
  const meaning = (await page.locator('[class*="bubbleText"]').first().innerText()).trim()
  return kanaOf.get(meaning) ?? null
}

/** Soal ujian tahap diganti soal satu pilihan supaya pasti lulus (sama dengan koban.spec). */
async function easyExams(page: Page) {
  for (const file of readdirSync('content/exams').filter((name) => name.endsWith('.json'))) {
    const exam = JSON.parse(readFileSync(`content/exams/${file}`, 'utf8')) as {
      questions: { id: string; items: string[]; bare?: boolean }[]
    }
    exam.questions = exam.questions.map((question) => ({
      id: question.id,
      items: question.items,
      bare: question.bare,
      type: 'L09',
      prompt: { before: 'これは', after: 'です' },
      choices: ['ほん'],
      answer: 'ほん',
    }))
    await page.route(`**/content/exams/${file}*`, (route) =>
      route.fulfill({
        contentType: 'application/javascript',
        body: `export default ${JSON.stringify(exam)}`,
      }),
    )
  }
}

/** Akun lama di kurikulum Fukuoka versi 9: empat unit lama tamat, migrasi versi 10 berjalan saat dibuka. */
async function migrated(page: Page) {
  await page.evaluate((oldLessons) => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
    const ago = Date.now() - 1000
    state.user.contentVersion = 9
    for (let u = 1; u <= 4; u++) {
      state.progress.units[`k1-u${u}`] = { status: 'completed' }
      for (let l = 1; l <= 4; l++)
        state.progress.lessons[`k1-u${u}-l${l}`] = {
          completedAt: ago,
          bestAccuracy: 0.9,
          timesCompleted: 1,
          sessionsDone: 3,
        }
    }
    for (const [id, list] of Object.entries(oldLessons as Record<string, string[]>))
      if (Number(id.slice(4, id.indexOf('-l'))) <= 4)
        for (const item of list)
          state.srs.items[item] ??= { lvl: 2, due: 1, ok: 3, ng: 0, last: ago }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  }, map.oldLessons)
}

for (const account of ['baru', 'migrasi'] as const) {
  test(`tes tiket lulus (akun ${account}): layar hasil dengan koban, lalu naik ke Hiroshima`, async ({
    page,
  }) => {
    await easyExams(page)
    await applyPreset(page, /^Siap tes tiket/)
    if (account === 'migrasi') await migrated(page)
    await page.goto('/tiket/hiroshima')
    await expect(page.getByText('Tes tiket ke Hiroshima')).toBeVisible()
    await playUntil(page, /Tiket ke Hiroshima sudah di tangan!/, choose, LABELS.id, type)
    await expect(page.getByText('Konten pelajaran ini sedang disiapkan')).toHaveCount(0)
    await expect(page.getByText('Tiket didapat')).toBeVisible()
    await expect(page.getByText(/^(8[5-9]|9\d|100)%$/)).toBeVisible()
    await page.screenshot({
      path: test.info().outputPath('hasil-tiket.png'),
      animations: 'disabled',
    })
    await summaryNext(page)
    await expect(page.getByText(/^\+\d+ koban$/)).toBeVisible()
    await page.screenshot({
      path: test.info().outputPath('hasil-tiket-koban.png'),
      animations: 'disabled',
    })
    await page.getByRole('button', { name: 'Naik Shinkansen', exact: true }).click()
    await expect(page).toHaveURL(/\/tiba\?kota=hiroshima/)
    await page.getByRole('button', { name: 'Lewati', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Selamat datang di Hiroshima!' })).toBeVisible()
  })
}
