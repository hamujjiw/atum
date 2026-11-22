import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { KANA_GROUPS, kanaQuestions } from '../../src/domain/kanaGate.ts'

for (const account of ['new', 'migrated'] as const) {
  test(`${account} learner stays on the current tab when Paw or Kanji is locked`, async ({
    page,
  }, testInfo) => {
    const shots = testInfo.project.name === 'chromium' ? process.env.KANA_SHOTS : undefined
    await page.setViewportSize({ width: 375, height: 660 })
    const state = accountState(account)
    delete state.progress.kana
    await seedAccount(page, state)
    await page.goto('/belajar')
    await expect(page).toHaveURL(/\/kana$/)
    const nav = page.getByRole('navigation', { name: 'Navigasi utama' }).last()
    const paw = nav.getByRole('link', { name: 'Belajar', exact: true })
    const kanji = page.getByRole('radio', { name: 'Kanji', exact: true })
    await expect(paw).toHaveAttribute('aria-disabled', 'true')
    await expect(kanji).toHaveAttribute('aria-disabled', 'true')
    await expect(page.getByRole('dialog')).toBeHidden()
    if (account === 'new' && shots)
      await page.screenshot({
        path: `${shots}/after-kana.png`,
        animations: 'disabled',
        scale: 'css',
      })

    await paw.click({ force: true })
    const sheet = page.getByRole('dialog', { name: 'Kana dulu', exact: true })
    await expect(sheet.getByText('Kuasai kana dulu, baru Paw dan Kanji terbuka.')).toBeVisible()
    await expect(sheet.getByRole('button', { name: /Miko/ })).toBeVisible()
    await expect(page).toHaveURL(/\/kana$/)
    if (account === 'new' && shots)
      await page.screenshot({
        path: `${shots}/after-paw.png`,
        animations: 'disabled',
        scale: 'css',
      })
    await page.setViewportSize({ width: 360, height: 640 })
    await expect(sheet.getByRole('button', { name: 'Belajar kana', exact: true })).toBeInViewport({
      ratio: 1,
    })
    await expect(sheet.getByRole('button', { name: 'Tes kana', exact: true })).toBeInViewport({
      ratio: 1,
    })
    await page.setViewportSize({ width: 375, height: 660 })
    await sheet.getByRole('button', { name: 'Tutup', exact: true }).click()
    await expect(sheet).toBeHidden()
    await expect(paw).toBeFocused()

    await page.getByRole('radio', { name: 'Katakana', exact: true }).click()
    await kanji.click({ force: true })
    await expect(sheet).toBeVisible()
    await expect(page.getByRole('radio', { name: 'Katakana', exact: true })).toBeChecked()
    if (account === 'new' && shots)
      await page.screenshot({
        path: `${shots}/after-kanji.png`,
        animations: 'disabled',
        scale: 'css',
      })
    await sheet.getByRole('button', { name: 'Belajar kana', exact: true }).click()
    await expect(sheet).toBeHidden()
    await expect(page).toHaveURL(/\/kana$/)
    await expect(page.getByRole('radio', { name: 'Katakana', exact: true })).toBeChecked()

    await paw.press('Enter')
    await sheet.getByRole('button', { name: 'Tes kana', exact: true }).click()
    await expect(page).toHaveURL(/\/persiapan-kana\/tes$/)
    for (const route of ['/pelajari-kana/kanji', '/latihan-kana/kanji', '/pelajaran/paw-01']) {
      await page.goto(route)
      await expect(page).toHaveURL(/\/kana$/)
      await expect(sheet).toBeVisible()
    }
  })
}

test('Paw and Kanji unlock together after the final kana family passes', async ({ page }) => {
  const state = accountState('new')
  const last = KANA_GROUPS.at(-1)!
  delete state.progress.kana!.passed[last.id]
  await seedAccount(page, state)
  await page.goto('/kana')
  const kanji = page.getByRole('radio', { name: 'Kanji', exact: true })
  await expect(kanji).toHaveAttribute('aria-disabled', 'true')
  await page.evaluate(
    async ({ id, answers }) => {
      const path = '/src/services/index.ts'
      const { progressService } = await import(path)
      progressService.recordKanaAttempt([id], answers)
    },
    { id: last.id, answers: kanaQuestions([last], state.progress.kana).map((q) => q.answer) },
  )
  await expect(kanji).not.toHaveAttribute('aria-disabled', 'true')
  await kanji.click()
  await expect(kanji).toBeChecked()
  await page.goto('/belajar')
  await expect(page).toHaveURL(/\/belajar$/)
  await page.reload()
  await expect(page).toHaveURL(/\/belajar$/)
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).progress.kana.passed),
  ).toEqual(Object.fromEntries(KANA_GROUPS.map(({ id }) => [id, true])))
})
