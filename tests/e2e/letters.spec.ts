import { expect, test, type Page } from '@playwright/test'
import { freshStart } from './helpers'

/** Ucapan terakhir yang dikirim ke speechSynthesis; klip rekaman dimatikan supaya semua suara lewat sini. */
async function recordSpeech(page: Page) {
  await page.addInitScript(() => {
    const spoken: string[] = []
    ;(window as unknown as { spoken: string[] }).spoken = spoken
    const synth = window.speechSynthesis as SpeechSynthesis | undefined
    if (synth)
      synth.speak = (utterance: SpeechSynthesisUtterance) => void spoken.push(utterance.text)
    delete (window as { AudioContext?: unknown }).AudioContext
  })
}

async function openLetter(page: Page, letterId: string) {
  await freshStart(page)
  await page.getByRole('button', { name: 'Coba mode demo' }).click()
  await page.getByRole('button', { name: /Mulai Hiroshima/ }).click()
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? 'null')
    state.progress.units['tahap-4-ujian'] = { status: 'completed' }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.goto(`/surat/${letterId}`)
}

test('surat: tombol Dengarkan memutar kalimat satu per satu dengan sorotan, ketuk lagi berhenti', async ({
  page,
}) => {
  await recordSpeech(page)
  await page.setViewportSize({ width: 375, height: 660 })
  await openLetter(page, 'surat-h3')
  const dialog = page.getByRole('dialog', { name: /Surat dari Atum/ })
  const listen = dialog.getByRole('button', { name: 'Dengarkan surat' })
  await expect(listen).toHaveAttribute('aria-pressed', 'false')
  await listen.click()

  const stop = dialog.getByRole('button', { name: 'Berhenti mendengarkan' })
  await expect(stop).toHaveAttribute('aria-pressed', 'true')
  // Satu kalimat disorot; kalimat bisa terdiri dari beberapa potongan kata.
  await expect(dialog.locator('[class*="heard"]').first()).toBeVisible()
  const spoken = () => page.evaluate(() => (window as unknown as { spoken: string[] }).spoken)
  await expect.poll(async () => (await spoken()).length).toBeGreaterThanOrEqual(1)
  // Kalimat berikutnya menyusul dengan sendirinya.
  await expect
    .poll(async () => (await spoken()).length, { timeout: 6000 })
    .toBeGreaterThanOrEqual(2)

  await stop.click()
  await expect(dialog.getByRole('button', { name: 'Dengarkan surat' })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  await expect(dialog.locator('[class*="heard"]')).toHaveCount(0)
  const count = (await spoken()).length
  await page.waitForTimeout(2200)
  expect((await spoken()).length).toBe(count)
})
