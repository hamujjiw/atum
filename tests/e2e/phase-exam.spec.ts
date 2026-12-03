import { expect, test, type Page } from './base.ts'
import { applyPreset } from './helpers.ts'

// Ujian tahap dan kota dalam mode ujian (docs/Rancangan_Ujian_atum.md bagian 7): fase Dengar, Baca, Tulis; ujian tahap
// 4/5/3 soal, ujian kota 8/9/7 dengan tiap fase ≥ 60% dan total ≥ 75%.

const fits = async (page: Page, where: string) => {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollHeight,
    client: document.documentElement.clientHeight,
  }))
  expect(scroll, `${where} muat tanpa gulir`).toBeLessThanOrEqual(client + 1)
}

const units = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1') ?? 'null').progress.units)

/** Mengerjakan satu fase: pilihan pertama atau ketikan, lalu tutup fasenya. */
async function playPhase(page: Page, part: number, count: number, typed = false) {
  await page.getByRole('button', { name: `Mulai bagian ${part}` }).click()
  for (let index = 0; index < count; index += 1) {
    await expect(page.getByText(`Soal ${index + 1}/${count}`).first()).toBeVisible()
    await fits(page, `bagian ${part} soal ${index + 1}`)
    if (typed) await page.locator('input[lang="ja"]').fill('watashihagakuseidesu')
    else await page.getByRole('group').getByRole('button').first().click()
    const last = index === count - 1
    const listening = part === 1
    await page
      .getByRole('button', {
        name: last ? (listening ? 'Selesaikan bagian' : 'Cek bagian') : 'Berikutnya',
      })
      .first()
      .click()
  }
  if (part !== 1) await page.getByRole('button', { name: 'Selesaikan bagian' }).click()
  if (part < 3) await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
}

test.use({ viewport: { width: 375, height: 660 } })

test('latihan ujian tahap dari segmen Ujian: 12 soal tiga fase, ketik di Tulis, progres tidak berubah', async ({
  page,
}) => {
  await applyPreset(page, /Mulai Okayama/)
  const before = await units(page)
  await page.goto('/ulangan')
  await page.getByRole('radio', { name: 'Ujian' }).click()
  await expect(page.getByRole('heading', { name: 'Latihan ujian tahap' })).toBeVisible()
  // Daftar dikelompokkan per kota; hanya kota terakhir yang terbuka.
  await page.getByText(/^Fukuoka · \d+ ujian$/).click()
  await page.getByRole('button', { name: 'Ujian tahap 1 Fukuoka' }).click()
  await expect(page.getByText('Ujian tahap 1 Fukuoka · Latihan')).toBeVisible()
  await expect(page.getByText('4 soal · 4 menit')).toBeVisible()
  await fits(page, 'pembuka')
  await playPhase(page, 1, 4)
  await expect(page.getByText('5 soal · 5 menit')).toBeVisible()
  await playPhase(page, 2, 5)
  await expect(page.getByText('3 soal · 6 menit')).toBeVisible()
  await playPhase(page, 3, 3, true)
  await expect(page.getByRole('heading', { name: 'Hasil Ujian tahap 1 Fukuoka' })).toBeVisible()
  await fits(page, 'hasil')
  expect(await units(page)).toEqual(before)
})

test('ujian kota resmi: 8/9/7 soal, aturan tiap fase, riwayat, lalu jeda 24 jam jadi latihan', async ({
  page,
}) => {
  await applyPreset(page, /Mulai Hiroshima/)
  await page.goto('/ujian-tahap/2009')
  await expect(page.getByText('8 soal · 8 menit')).toBeVisible()
  await expect(page.getByText('Latihan', { exact: false })).toHaveCount(0)
  await playPhase(page, 1, 8)
  await playPhase(page, 2, 9)
  await playPhase(page, 3, 7, true)
  await expect(page.getByRole('heading', { name: 'Hasil Ujian Hiroshima' })).toBeVisible()
  // Ketikan yang sama untuk tiap soal Tulis tidak mencapai 60%, jadi ujian kota belum lulus.
  await expect(page.getByText('Belum lulus', { exact: true })).toBeVisible()
  await expect
    .poll(async () => (await units(page))['paw-hiroshima-ujian']?.attempts?.length ?? 0)
    .toBe(1)
  const unit = (await units(page))['paw-hiroshima-ujian']
  expect(unit.status).toBe('inProgress')
  expect(unit.attempts[0]).toMatchObject({ official: true, passed: false })
  await page.getByRole('button', { name: 'Selesai', exact: true }).click()
  await page.goto('/ujian-tahap/2009')
  await expect(page.getByText('Ujian Hiroshima · Latihan')).toBeVisible()
})
