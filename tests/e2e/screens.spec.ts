import { expect, test, type Page } from '@playwright/test'
import { freshStart, settled } from './helpers'

/**
 * Layar satu langkah harus muat tanpa gulir di setiap ukuran HP yang didukung, dan tidak pernah bergulir ke
 * samping. 320 x 568 tidak termasuk: di ukuran itu boleh bergulir sedikit.
 */
const SIZES: [number, number][] = [
  [360, 640],
  [375, 660],
  [375, 667],
  [390, 844],
  [412, 915],
  [430, 932],
]

const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', typeof name === 'string' ? { name, exact: true } : { name })

async function expectFits(page: Page, screen: string, wait = 600) {
  await page.waitForTimeout(wait)
  const [height, width, innerHeight, innerWidth] = await page.evaluate(() => [
    document.documentElement.scrollHeight,
    document.documentElement.scrollWidth,
    window.innerHeight,
    window.innerWidth,
  ])
  expect(width, `${screen}: gulir ke samping`).toBeLessThanOrEqual(innerWidth)
  expect(height, `${screen}: gulir ke bawah`).toBeLessThanOrEqual(innerHeight)
}

for (const [width, height] of SIZES) {
  test(`layar satu langkah muat di ${width} x ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await freshStart(page)
    await expect(page).toHaveURL(/\/mulai/)
    // Rangkaian pembuka sambutan selesai sekitar 5 detik.
    await expectFits(page, 'sambutan', 5500)
    await button(page, 'Mulai belajar').click()
    await expectFits(page, 'sapaan')
    await button(page, 'Lanjut').click()
    await expectFits(page, 'pilih bahasa')
    await button(page, 'Lanjut').click()
    await expectFits(page, 'cerita')
    await button(page, 'Lewati').click()
    await expectFits(page, 'buat kucing')
    await page.getByRole('tab', { name: 'Bentuk' }).click()
    await expectFits(page, 'buat kucing: bentuk')
    await button(page, /^Adopsi /).click()
    await expectFits(page, 'alasan belajar')
    await page.getByRole('radio', { name: /Budaya/ }).click()
    await button(page, 'Lanjut').click()
    await expectFits(page, 'target harian')
    await page.getByRole('radio', { name: /Normal/ }).click()
    await button(page, 'Lanjut').click()
    await expectFits(page, 'huruf')
    await page.getByRole('radio', { name: /Belum sama sekali/ }).click()
    await button(page, 'Lanjut').click()
    await expect(page).toHaveURL(/\/tiba/)
    await expectFits(page, 'tiba')
    await button(page, 'Lewati').click()
    await button(page, 'Mulai belajar').click()
    await expect(page).toHaveURL(/\/pelajaran\//)
    await settled(page)
    // Pemula: sesi pertama dibuka dengan kartu huruf baru.
    await expectFits(page, 'kartu huruf')
    await button(page, 'Oke, sudah kenal').click()
    await settled(page)
    await expectFits(page, 'soal pertama')
  })
}

/** Surat dibuka dengan menandai ujian tahap pemicunya lulus, lalu membuka rutenya langsung. */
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

for (const [width, height] of SIZES) {
  test(`surat-h3: tiap lembar muat tanpa gulir di ${width} x ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await openLetter(page, 'surat-h3')
    const dialog = page.getByRole('dialog', { name: /Surat dari Atum/ })
    await expect(dialog).toBeVisible()
    const sheets = await dialog.getByRole('button', { name: /^Ke lembar/ }).count()
    expect(sheets).toBeGreaterThan(1)
    for (let index = 0; index < sheets; index += 1) {
      await dialog.getByRole('button', { name: `Ke lembar ${index + 1}` }).click()
      await expectFits(page, `surat lembar ${index + 1}`, 450)
      const measure = await page.evaluate(() => {
        const text = document.querySelector<HTMLElement>('[lang="ja"][class*="text"]')
        const probe = text?.querySelector<HTMLElement>('[data-probe]')
        if (!text || !probe) return null
        const lineHeight = 34
        const top = text.getBoundingClientRect().top
        const baseline = probe.getBoundingClientRect().bottom - top
        const shift = parseFloat(getComputedStyle(text).getPropertyValue('--rule-shift'))
        const paras = [...text.querySelectorAll('p')].map((p) => p.getBoundingClientRect().height)
        return {
          overflow: text.scrollHeight - text.clientHeight,
          // Garis ada di tiap 34 px mulai 32,5 px, digeser sebesar --rule-shift.
          gap: shift + (lineHeight - 1.5) - baseline,
          lineMultiples: paras.every(
            (h) => Math.abs(h / lineHeight - Math.round(h / lineHeight)) < 0.02,
          ),
        }
      })
      expect(measure, 'teks surat ada').not.toBeNull()
      expect(measure?.overflow, `lembar ${index + 1} meluap`).toBeLessThanOrEqual(0)
      expect(measure?.lineMultiples, 'tinggi baris tetap 34 px').toBe(true)
      expect(measure?.gap, 'garis menempel di bawah huruf').toBeGreaterThanOrEqual(0)
      expect(measure?.gap).toBeLessThanOrEqual(3)
    }
  })
}

test('surat-h3: ketuk kata membuka arti, Simpan dan batal Simpan', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await openLetter(page, 'surat-h3')
  const dialog = page.getByRole('dialog', { name: /Surat dari Atum/ })
  // Pembuka surat: へ kata baru dari surat.
  await dialog.getByRole('button', { name: 'へ', exact: true }).first().click()
  const pop = page.getByRole('dialog', { name: 'へ' })
  await expect(pop).toContainText('untuk, kepada')
  await expect(pop).toContainText('Kata baru')
  await pop.getByRole('button', { name: 'Simpan' }).click()
  await expect(pop.getByRole('button', { name: 'Disimpan' })).toBeVisible()
  const due = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem('atum:v1') ?? '{}').srs.items['vocab:letter-he'],
    )
  expect((await due())?.lvl).toBe(1)
  await pop.getByRole('button', { name: 'Disimpan' }).click()
  expect(await due()).toBeUndefined()
  await page.keyboard.press('Escape')
  await expect(pop).toHaveCount(0)
})

test('surat: belum terbuka dialihkan ke peta', async ({ page }) => {
  await freshStart(page)
  await page.getByRole('button', { name: 'Coba mode demo' }).click()
  await page.getByRole('button', { name: /Mulai Hiroshima/ }).click()
  await page.goto('/surat/surat-h3')
  await expect(page).toHaveURL(/\/belajar/)
})
