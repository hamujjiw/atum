import { expect, test, type Page } from '@playwright/test'
import { accountState, seedAccount } from './accounts.ts'
import { settled } from './helpers.ts'

const open = async (page: Page, lang: string, path: string) => {
  const state = accountState('new')
  state.demo.admin = true
  await page.addInitScript((value) => localStorage.setItem('atum:lang', value), lang)
  await seedAccount(page, state)
  await page.goto(path)
  await expect(page.locator('input[lang="ja"]')).toBeVisible({ timeout: 20_000 })
  await settled(page)
}

test('semua soal tulis punya catatan pola, dan contohnya tidak membocorkan jawaban', async ({
  page,
}) => {
  test.setTimeout(90_000)
  await page.goto('/masuk')
  const result = await page.evaluate(async () => {
    const [note, course, load] = await Promise.all(
      ['patternNote', 'pawCourse', 'pawCourseLoad'].map(
        (name) => import(/* @vite-ignore */ `/src/domain/${name}.ts`),
      ),
    )
    const plain = (text: string) => text.replace(/[\s、。,.？?！!「」“”"]/g, '')
    const problems: string[] = []
    let total = 0
    for (const { id } of course.pawCourse) {
      const paw = await load.loadCoursePaw(id)
      for (const step of paw.steps) {
        if (step.key === 'palm' || step.key === 'review') continue
        for (const entry of step.exercises) {
          if (entry.kind !== 'write') continue
          total += 1
          const answers = [entry.example, ...entry.accept]
          const content = await note.patternNote({
            pawId: id,
            pattern: entry.target,
            title: paw.patterns[entry.target]?.title,
            prompt: entry.prompt,
            answers,
          })
          const at = `${id} ${entry.key}`
          if (!paw.patterns[entry.target]?.title || !content?.use.id || !content.use.en)
            problems.push(`${at}: catatan kosong`)
          else if (answers.some((answer) => plain(answer) === plain(content.example?.jp ?? '')))
            problems.push(`${at}: contohnya jawaban soal`)
        }
      }
    }
    return { total, problems }
  })
  expect(result.total).toBeGreaterThan(2000)
  expect(result.problems).toEqual([])
})

for (const [lang, see, check] of [
  ['id', 'Lihat pola', 'Periksa'],
  ['en', 'See pattern', 'Check'],
] as const) {
  test(`lihat pola: buka, tutup, lalu lanjut mengetik (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    await open(page, lang, '/pelajaran/paw-22?langkah=four&sesi=1')
    const input = page.locator('input[lang="ja"]')
    const button = page.getByRole('button', { name: see, exact: true })
    await input.fill('わた')
    await button.click()
    const sheet = page.getByRole('dialog')
    await expect(sheet.getByRole('button', { name: /^(Dengar|Listen to) / })).toBeVisible()
    expect((await sheet.locator('[lang="ja"]').count()) > 1).toBe(true)

    // Fokus kembali ke kolom ketik, jadi mengetik langsung lanjut sesudah ditutup.
    await page.keyboard.press('Escape')
    await expect(sheet).toHaveCount(0)
    await expect(input).toBeFocused()
    await expect(input).toHaveValue('わた')
    await page.keyboard.type('shi')
    await expect(input).toHaveValue('わたし')
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight - innerHeight),
    ).toBeLessThanOrEqual(0)

    // Sesudah dijawab, pembahasannya sudah tampil di lembar umpan balik.
    await page.getByRole('button', { name: check, exact: true }).click()
    await expect(button).toHaveCount(0)
  })
}

test('lihat pola: berkasnya gagal dimuat, soalnya tetap bisa dijawab', async ({ page }) => {
  await page.route('**/components/app/PatternNote.tsx*', (route) => route.fulfill({ status: 404 }))
  await open(page, 'id', '/pelajaran/paw-22?langkah=four&sesi=1')
  await expect(page.getByRole('button', { name: 'Lihat pola', exact: true })).toHaveCount(0)
  await page.locator('input[lang="ja"]').fill('わたし')
  await page.getByRole('button', { name: 'Periksa', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeVisible()
})

test('lihat pola: tidak ada di telapak dan ulangan besoknya', async ({ page }) => {
  for (const step of ['palm', 'review']) {
    await open(page, 'id', `/pelajaran/paw-22?langkah=${step}&sesi=1`)
    await expect(page.getByRole('button', { name: 'Lihat pola', exact: true })).toHaveCount(0)
  }
})

test('lihat pola: jadi ikon di kolom ketik saat keyboard HP terbuka', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 360, height: 640 },
    hasTouch: true,
    isMobile: true,
  })
  const page = await context.newPage()
  await open(page, 'id', '/pelajaran/paw-22?langkah=four&sesi=1')
  await page.evaluate(() => {
    const viewport = window.visualViewport!
    Object.defineProperty(viewport, 'height', { configurable: true, get: () => innerHeight - 345 })
    viewport.dispatchEvent(new Event('resize'))
  })
  await expect(page.locator('[data-keyboard="task"]')).toHaveCount(1)
  await page.waitForTimeout(300)
  const box = async (name: string) =>
    (await page.getByRole('button', { name, exact: true }).boundingBox())!
  const field = (await page.locator('input[lang="ja"]').boundingBox())!
  const note = await box('Lihat pola')
  expect(note.width).toBeGreaterThanOrEqual(44)
  expect(note.height).toBeGreaterThanOrEqual(44)
  expect(note.y).toBeGreaterThanOrEqual(field.y)
  expect(note.y + note.height).toBeLessThanOrEqual(field.y + field.height)
  expect(field.y + field.height).toBeLessThanOrEqual((await box('Periksa')).y)
  await context.close()
})
