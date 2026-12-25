import { expect, test, type Page } from '@playwright/test'
import type { Item, Question } from '../../src/domain/content.ts'
import { QUIET_MS, readingVersion } from '../../src/domain/quietMode.ts'
import { accountState, seedAccount } from './accounts.ts'
import { settled } from './helpers.ts'

const listen = (extra: object): Question =>
  ({
    id: 'soal',
    type: 'L02',
    audioText: 'みず',
    choices: [],
    answer: '',
    items: [],
    ...extra,
  }) as Question

test('bentuk baca soal dengar: isi dan jawabannya sama', () => {
  const water = { id: 'vocab:mizu', type: 'vocab', jp: '水', audioText: 'みず', meaning: 'air' }
  const items = { [water.id]: water as Item }

  // Pilihan arti: kalimatnya tampil sebagai tulisan.
  const meaning = listen({ items: [water.id], choices: ['air', 'teh'], answer: 'air' })
  expect(readingVersion(meaning, items)).toMatchObject({
    id: 'soal',
    type: 'L03',
    prompt: { jp: '水' },
    choices: ['air', 'teh'],
    answer: 'air',
  })

  // Pilihan kalimat Jepang: yang ditanyakan artinya, supaya jawabannya tidak tertulis di soal.
  const sentence = listen({
    audioText: 'これは水です',
    meaning: 'Ini adalah air.',
    choices: ['これは水です', 'それは水です'],
    answer: 'これは水です',
  })
  expect(readingVersion(sentence, {})).toMatchObject({
    type: 'L04',
    prompt: { id: 'Ini adalah air.' },
    answer: 'これは水です',
  })

  // Dialog yang ditanya kalimat pertamanya: pertanyaannya tetap ikut.
  const first = listen({
    instruction: 'Apa kata pembicara pertama?',
    firstLine: true,
    audioParts: [
      { text: '学生ですか', label: '1' },
      { text: 'はい、学生です', label: '2' },
    ],
    choices: ['Apakah kamu mahasiswa?', 'Ya, saya adalah mahasiswa.'],
    answer: 'Apakah kamu mahasiswa?',
  })
  expect(readingVersion(first, {})).toMatchObject({ instruction: 'Apa kata pembicara pertama?' })

  // Tanpa arti yang diketahui dan huruf kana: tidak ada bentuk bacanya.
  expect(readingVersion({ ...sentence, meaning: undefined } as Question, {})).toBeNull()
  expect(
    readingVersion(listen({ audioText: 'あ', choices: ['あ', 'お'], items: ['kana:a'] }), {}),
  ).toBeNull()
})

const spoken = (page: Page) =>
  page.evaluate(() => (window as unknown as { spoken: string[] }).spoken.splice(0))

for (const [lang, off, on, next, check, answers, words] of [
  [
    'id',
    'Lagi nggak bisa dengar',
    'Sudah bisa dengar',
    'Lanjut',
    'Periksa',
    'Jawabanmu',
    'Potongan kata',
  ],
  [
    'en',
    'Can’t listen right now',
    'I can listen now',
    'Continue',
    'Check',
    'Your answer',
    'Word bank',
  ],
] as const) {
  test(`lagi nggak bisa dengar: soal dengar jadi soal baca dan tidak ada suara (${lang})`, async ({
    page,
  }, info) => {
    test.setTimeout(90_000)
    await page.setViewportSize({ width: 375, height: 660 })
    const state = accountState('new')
    state.demo.admin = true
    state.user!.settings.autoAudio = true
    await page.addInitScript((value) => localStorage.setItem('atum:lang', value), lang)
    await seedAccount(page, state)
    await page.goto('/pelajaran/paw-08?langkah=three&sesi=1')
    await page.evaluate(async () => {
      const path = '/src/services/index.ts'
      const { audioService } = await import(path)
      const log: string[] = []
      Object.assign(window, { spoken: log })
      audioService.play = (text: string) => void log.push(text)
    })
    const button = (name: string) => page.getByRole('button', { name, exact: true })
    const choices = page.getByRole('group', { name: answers }).getByRole('button')
    const bank = page.getByRole('group', { name: words }).getByRole('button')
    const forward = button(next)
    const fits = async () =>
      expect(
        await page.evaluate(() => document.documentElement.scrollHeight - innerHeight),
      ).toBeLessThanOrEqual(0)
    /** Maju sampai `target` tampil; soal lain dijawab asal. */
    const reach = async (target: string) => {
      for (let step = 0; step < 30; step += 1) {
        await page.waitForTimeout(500)
        await settled(page)
        if ((await button(target).count()) && !(await forward.count())) return
        if (await forward.count()) await forward.last().click()
        else if (await button(check).count()) {
          await ((await bank.count()) ? bank : choices).first().click()
          await button(check).click()
        } else {
          // Soal pasangan: coba semua ubin kanan untuk ubin kiri pertama.
          const left = page.locator('[class*="matchTile"][lang="ja"]:not([disabled])')
          const right = page.locator('[class*="matchTile"]:not([lang]):not([disabled])')
          const before = await left.count()
          for (let n = 0; n < before && (await left.count()) === before; n += 1) {
            await left.first().click()
            await right.nth(n).click()
            await page.waitForTimeout(500)
          }
        }
      }
      throw new Error(`"${target}" tidak muncul`)
    }

    await reach(off)
    const options = await choices.allTextContents()
    await fits()
    await page.screenshot({ path: info.outputPath(`dengar-${lang}.png`) })

    await button(off).click()
    await expect(button(on)).toBeVisible()
    expect(await choices.allTextContents()).toEqual(options)
    await expect(page.locator('ruby, [lang="ja"]').first()).toBeVisible()
    await fits()
    await settled(page)
    await page.screenshot({ path: info.outputPath(`baca-${lang}.png`) })

    // Bolak-balik di soal yang sama, lalu tetap diam sesudah dinyalakan.
    await button(on).click()
    await expect(button(off)).toBeVisible()
    await button(off).click()
    await spoken(page)

    // Batas satu jam lewat di tengah menjawab: soalnya tidak berubah.
    await choices.first().click()
    await page.evaluate((skip) => {
      const now = Date.now
      Date.now = () => now() + skip
    }, QUIET_MS + 60_000)
    await expect(button(on)).toBeVisible()
    await button(check).click()
    expect(await spoken(page)).toEqual([])

    // Soal dengar berikutnya sudah berbunyi lagi seperti biasa.
    await reach(off)
    expect((await spoken(page)).length).toBeGreaterThan(0)
  })
}
