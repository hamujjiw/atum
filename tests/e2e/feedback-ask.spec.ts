import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { addDays, localDate } from '../../src/domain/dates.ts'
import { feedbackAskDue, noteFeedbackDay } from '../../src/domain/feedback.ts'

const title = 'Ada saran buat atum?'

function learner(openDays: number) {
  const state = accountState('new')
  const today = localDate()
  state.user!.history = { [today]: { xp: 15, lessons: 1, reviews: 0 } }
  state.user!.settings.feedbackAsk = {
    days: Array.from({ length: openDays }, (_, i) => addDays(today, -(openDays - i))),
  }
  return state
}

test('Ajakan saran: tiga hari buka berbeda, sudah belajar, sekali saja', () => {
  const one = noteFeedbackDay(undefined, '2026-12-01')
  expect(one).toEqual({ days: ['2026-12-01'] })
  expect(noteFeedbackDay(one!, '2026-12-01')).toBeNull()
  const three = noteFeedbackDay(noteFeedbackDay(one!, '2026-12-02')!, '2026-12-05')!
  expect(three.days).toHaveLength(3)
  expect(noteFeedbackDay(three, '2026-12-06')).toBeNull()
  expect(feedbackAskDue(three, true)).toBe(true)
  expect(feedbackAskDue(three, false)).toBe(false)
  expect(feedbackAskDue({ ...three, askedAt: 1 }, true)).toBe(false)
})

test('Ajakan saran muncul di hari ketiga, muat di layar, terkirim, lalu tidak muncul lagi', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await seedAccount(page, learner(2))
  await page.goto('/belajar')
  const dialog = page.getByRole('dialog', { name: title })
  await expect(dialog).toBeVisible()
  const box = (await dialog.boundingBox())!
  expect(box.y).toBeGreaterThanOrEqual(0)
  expect(box.y + box.height).toBeLessThanOrEqual(660)
  await dialog.getByPlaceholder('Tulis saran atau kritikmu').fill('Tambah latihan mendengar dong')
  await dialog.getByRole('button', { name: 'Kirim' }).click()
  const thanks = page.getByRole('dialog', { name: 'Makasih!' })
  await expect(thanks.getByRole('status')).toHaveText('Saranmu sudah sampai.')
  await expect(thanks.getByRole('textbox')).toHaveCount(0)
  await thanks.getByRole('button', { name: 'Tutup' }).click()
  await expect(thanks).toBeHidden()
  await page.reload()
  await page.waitForTimeout(2500)
  await expect(page.getByRole('dialog', { name: title })).toHaveCount(0)
})

test('Ajakan saran belum muncul di hari kedua, dan "Nanti aja" juga menutupnya untuk seterusnya', async ({
  page,
}) => {
  await seedAccount(page, learner(1))
  await page.goto('/belajar')
  await page.waitForTimeout(2500)
  await expect(page.getByRole('dialog', { name: title })).toHaveCount(0)

  const state = learner(2)
  await page.evaluate((state) => localStorage.setItem('atum:v1', JSON.stringify(state)), state)
  await page.reload()
  const dialog = page.getByRole('dialog', { name: title })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Nanti aja' }).click()
  await expect(dialog).toBeHidden()
  await page.reload()
  await page.waitForTimeout(2500)
  await expect(page.getByRole('dialog', { name: title })).toHaveCount(0)
})
