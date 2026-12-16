import { expect, test, type Page } from './base.ts'
import { applyPreset } from './helpers.ts'
import type { ExamQuestion } from '../../src/domain/examMode.ts'
import { homePawState, homeVerdicts, HOME_RETRY_MS } from '../../src/domain/homeCheck.ts'
import { emptyProgress } from '../../src/domain/progressModel.ts'

// Belajar di rumah (docs/Rancangan_Belajar_di_Rumah_atum.md): tes singkat per Paw, lolos kalau salah paling banyak
// satu; yang lolos tercatat selesai, yang belum baru bisa dites lagi besok.

const question = (paw: number): ExamQuestion => ({
  id: `q${paw}`,
  kind: 'bacaArti',
  text: '',
  choices: [],
  answer: 0,
  paws: [paw],
})

test('rumah: lolos kalau salah paling banyak satu per Paw', () => {
  const results = [
    ...[true, true, true, false].map((correct) => ({ question: question(2), correct })),
    ...[true, true, false, false].map((correct) => ({ question: question(3), correct })),
  ]
  expect(homeVerdicts(results)).toEqual([
    { pawId: 'paw-02', total: 4, correct: 3, passed: true },
    { pawId: 'paw-03', total: 4, correct: 2, passed: false },
  ])
})

test('rumah: Paw yang belum lolos menunggu sehari, yang lolos tetap tercatat', () => {
  const progress = emptyProgress()
  const now = 10 * HOME_RETRY_MS
  const attempt = (passed: boolean, at: number) => ({
    at,
    set: 'rumah',
    official: true,
    ratio: 0.5,
    passed,
    sections: {},
  })
  progress.units['rumah:paw-03'] = { status: 'inProgress', attempts: [attempt(false, now - 1000)] }
  progress.units['rumah:paw-04'] = {
    status: 'inProgress',
    attempts: [attempt(false, now - HOME_RETRY_MS - 1)],
  }
  progress.units['rumah:paw-05'] = { status: 'completed', attempts: [attempt(true, now - 1000)] }
  expect(homePawState(progress, 'paw-03', now)).toBe('wait')
  expect(homePawState(progress, 'paw-04', now)).toBe('open')
  expect(homePawState(progress, 'paw-05', now)).toBe('home')
  expect(homePawState(progress, 'paw-06', now)).toBe('open')
})

const units = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1') ?? 'null').progress)

test('rumah: centang Paw, tes bermode ujian, Paw yang belum lolos menunggu besok', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await applyPreset(page, /Tiba di Fukuoka/)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    state.auth = { status: 'linked', provider: 'email' }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  // Belajar di rumah dimulai dari Buku Paw (tombol di peta, di samping Kafe & cerita), bukan dari segmen Ujian.
  await page.goto('/buku-paw')
  await page.getByRole('button', { name: 'Cek hasil belajar' }).click()
  await expect(page.getByRole('radio', { name: /^N5/ })).toHaveAttribute('aria-checked', 'true')
  await expect(page.getByRole('radio', { name: /^N4/ })).toBeDisabled()
  // Rentang Paw tiap level dibaca dari data kota (kota tersembunyi tidak ikut), bukan ditulis tetap.
  await expect(page.getByRole('radio', { name: /^N5/ })).toContainText('N5 · Paw 1 sampai 48')
  await expect(page.getByRole('radio', { name: /^N4/ })).toContainText(/N4 · Paw 49 sampai \d+/)
  await page.getByRole('button', { name: 'Lanjut' }).click()
  await page.getByRole('checkbox', { name: /Paw 2 ·/ }).check()
  await expect(page.getByText(/^\d+ soal · dengar \d+ · baca \d+ · tulis \d+/)).toBeVisible()
  await page.getByRole('button', { name: 'Mulai tes' }).click()

  // Semua soal dilewati: Paw 2 belum lolos.
  for (const part of [1, 2, 3]) {
    const start = page.getByRole('button', { name: `Mulai bagian ${part}` })
    if (!(await start.isVisible().catch(() => false))) break
    await start.click()
    for (let index = 0; index < 4; index += 1) {
      const skip = page.getByRole('button', { name: 'Nggak tahu, lanjut' })
      if (await skip.isVisible().catch(() => false)) await skip.click()
      else {
        const done = page.getByRole('button', { name: 'Cek bagian' }).first()
        if (await done.isVisible()) {
          await done.click()
          await page.getByRole('button', { name: 'Selesaikan bagian' }).click()
          break
        }
        await page.getByRole('button', { name: 'Berikutnya' }).first().click()
      }
      if (await page.getByRole('button', { name: 'Lanjut', exact: true }).isVisible()) break
      if (await page.getByRole('heading', { name: 'Hasil cek belajar' }).isVisible()) break
    }
    const next = page.getByRole('button', { name: 'Lanjut', exact: true })
    if (await next.isVisible().catch(() => false)) await next.click()
  }
  await expect(page.getByRole('heading', { name: 'Hasil cek belajar' })).toBeVisible()
  // Bukan ujian lulus/gagal: kepala hasil per Paw, tanpa persen, tanpa "Belum lulus", tanpa Simpan kartu.
  await expect(
    page.getByRole('heading', { name: 'Belum ada yang lolos, coba lagi besok' }),
  ).toBeVisible()
  await expect(page.locator('[data-feed-note]')).toHaveCount(0)
  await expect(page.getByText('Belum lulus', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Simpan/ })).toHaveCount(0)
  await expect(page.getByText('Belum lolos, coba lagi besok')).toBeVisible()
  // Soal tulis yang dikosongkan dihitung salah, jadi ikut di Perlu diulang bersama dengar dan baca.
  for (const kind of ['Dengar kalimat', 'Baca kalimat', 'Tulis kalimat'])
    await expect(page.getByText(kind, { exact: true })).toBeVisible()
  // Buka Paw hanya dari Hasil per Paw: kartu Perlu diulang tanpa baris Paw.
  await expect(page.getByRole('button', { name: 'Buka Paw' })).toHaveCount(1)
  await expect
    .poll(async () => (await units(page)).units['rumah:paw-02']?.status)
    .toBe('inProgress')
  expect(Object.keys((await units(page)).lessons).filter((id) => id === 'paw-02:palm')).toEqual([])
  await page.getByRole('button', { name: 'Selesai', exact: true }).click()
  await page.getByRole('button', { name: 'Cek hasil belajar' }).click()
  await page.getByRole('button', { name: 'Lanjut' }).click()
  await expect(page.getByRole('checkbox', { name: /Paw 2 ·/ })).toBeDisabled()
  await expect(page.getByText('Coba lagi besok')).toBeVisible()
})

test('rumah: Paw yang lolos dari rumah berlabel di telapaknya di peta', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await applyPreset(page, /Tiba di Fukuoka/)
  await page.evaluate(async () => {
    const served = (path: string) => path
    const { progressService } = await import(served('/src/services/index.ts'))
    await progressService.completeHomeCheck({
      paws: [{ pawId: 'paw-02', total: 4, correct: 4, passed: true }],
      answers: [],
    })
  })
  await page.goto('/belajar')
  const pad = page.getByRole('button', { name: /^Ulangan unit 2, Lolos dari rumah$/ })
  await pad.scrollIntoViewIfNeeded()
  await expect(pad).toContainText('Lolos dari rumah')
  // Paw lain yang belum selesai tidak ikut berlabel.
  await expect(page.getByText('Lolos dari rumah')).toHaveCount(1)
})
