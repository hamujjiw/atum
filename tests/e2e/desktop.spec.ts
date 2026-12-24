import { expect, test, type Page } from './base.ts'
import { applyPreset, expectNoHorizontalScroll, freshStart } from './helpers.ts'

test.use({ viewport: { width: 1440, height: 900 } })

const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', typeof name === 'string' ? { name, exact: true } : { name })

async function box(page: Page, selector: string) {
  const rect = await page.locator(selector).first().boundingBox()
  if (!rect) throw new Error(`${selector} tidak terlihat`)
  return rect
}

test('desktop: layar pembuka sampai onboarding memakai lebar layar', async ({ page }) => {
  await freshStart(page)
  await expect(page.getByText('Gratis untuk mulai, tanpa iklan')).toBeVisible()
  // Sambutan memenuhi layar: logo dan tombol di kolom kiri, kucing di kolom kanan.
  const screen = await box(page, 'main')
  expect(screen.width).toBeGreaterThan(1200)
  const start = await box(page, 'main button:has-text("Mulai belajar")')
  expect(start.x + start.width).toBeLessThan(720)
  const cat = await box(page, 'main button[aria-label="Elus Mochi"]')
  expect(cat.x).toBeGreaterThan(720)
  await expectNoHorizontalScroll(page)

  await button(page, 'Mulai belajar').click()
  // Sapaan, lalu pilihan bahasa (bahasa Indonesia sudah terpilih).
  await button(page, 'Lanjut').click()
  await button(page, 'Lanjut').click()
  await button(page, 'Lewati').click()
  await expect(page.getByRole('heading', { name: 'Buat kucingmu' })).toBeVisible()
  await expectNoHorizontalScroll(page)
  await button(page, /^Adopsi /).click()
  // Tunggu onboarding tampil, supaya yang diukur bukan pilihan sifat yang sedang hilang.
  await expect(page).toHaveURL(/\/onboarding/)
  await expect(page.getByRole('radio', { name: /^Rajin/ })).toHaveCount(0)

  const reasons = page.getByRole('radio')
  const [budaya, kerja] = [await reasons.nth(0).boundingBox(), await reasons.nth(1).boundingBox()]
  expect(kerja?.y).toBe(budaya?.y)
  await expectNoHorizontalScroll(page)

  // Tombol Lanjut menempel di bawah pilihan terakhir dan berada di tengah kolom isi.
  const options = page.getByRole('radio')
  let lowest = 0
  for (let index = 0; index < (await options.count()); index += 1) {
    const rect = await options.nth(index).boundingBox()
    lowest = Math.max(lowest, (rect?.y ?? 0) + (rect?.height ?? 0))
  }
  const next = await box(page, 'main button:has-text("Lanjut")')
  expect(next.y - lowest).toBeLessThanOrEqual(80)
  const column = await box(page, 'main > div:has(h1)')
  expect(Math.abs(next.x + next.width / 2 - (column.x + column.width / 2))).toBeLessThanOrEqual(40)
})

test('desktop: Pengaturan tampil di kolom tengah dengan menu dan panel kanan', async ({ page }) => {
  await applyPreset(page, /^Pelajar aktif/)
  await page.goto('/pengaturan')
  await expect(page.getByRole('heading', { name: 'Pengaturan' })).toBeVisible()
  const nav = await box(page, 'nav[aria-label]')
  const header = await box(page, 'header')
  const rail = await box(page, 'aside')
  expect(header.x).toBeGreaterThanOrEqual(nav.x + nav.width)
  expect(rail.x).toBeGreaterThanOrEqual(header.x + header.width)
  await expect(page.getByRole('link', { name: 'Pengaturan' })).toHaveAttribute(
    'aria-current',
    'page',
  )
  await expect(page.getByRole('link', { name: /^Profil/ })).not.toHaveAttribute('aria-current')
  await expectNoHorizontalScroll(page)
})

test('desktop: menu kiri berurutan Toko lalu Profil, Pengaturan paling bawah', async ({ page }) => {
  await applyPreset(page, /^Pelajar aktif/)
  const links = page.locator('nav[aria-label] a:visible')
  await expect(links.first()).toBeVisible()
  for (const label of ['Belajar', 'Ulangan', 'Huruf', 'Kata', 'Profil']) {
    const box = await links.getByText(label, { exact: true }).boundingBox()
    expect(box?.height).toBeGreaterThanOrEqual(13)
  }
  const names = (await links.allTextContents()).map((text) => text.trim())
  const at = (prefix: string) => names.findIndex((name) => name.startsWith(prefix))
  expect(at('Toko')).toBeGreaterThan(at('Kata'))
  expect(at('Profil')).toBe(at('Toko') + 1)
  expect(at('Pengaturan')).toBeGreaterThan(at('Profil'))
})

test('desktop: menu kiri tetap terlihat saat lembar bawah terbuka', async ({ page }) => {
  await applyPreset(page, /^Pelajar aktif/)
  await page
    .getByRole('button', { name: /^Panduan unit/ })
    .first()
    .click()
  await expect(page.getByRole('dialog')).toBeVisible()
  const nav = await box(page, 'nav[aria-label]')
  expect(nav.y).toBeGreaterThanOrEqual(0)
})

test('desktop: Lemari dan Toko tampil di kolom tengah tanpa gulir ke samping', async ({ page }) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await page.goto('/lemari')
  await expect(page.getByRole('radiogroup', { name: 'Lemari atau Toko' })).toBeVisible()
  await page.getByRole('radio', { name: 'Toko', exact: true }).click()
  await expect(page.getByRole('button', { name: /^Coba / }).first()).toBeVisible()
  await expectNoHorizontalScroll(page)
})

test('desktop: pembaca surat satu lembar utuh di kartu tengah, lebar paling banyak 640 px', async ({
  page,
}) => {
  await freshStart(page)
  await page.getByRole('button', { name: 'Coba mode demo' }).click()
  await page.getByRole('button', { name: /Mulai Hiroshima/ }).click()
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? 'null')
    state.progress.units['tahap-4-ujian'] = { status: 'completed' }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.goto('/surat/surat-h3')
  const card = page.getByRole('dialog', { name: /Surat dari Atum/ })
  await expect(card).toBeVisible()
  const rect = await card.boundingBox()
  expect(rect?.width ?? 0).toBeLessThanOrEqual(640)
  expect(rect?.height ?? 0).toBeLessThanOrEqual(820)
  const centre = (rect?.x ?? 0) + (rect?.width ?? 0) / 2
  expect(Math.abs(centre - 720)).toBeLessThan(200)
  await expect(card.getByRole('button', { name: 'Selesai membaca' })).toBeVisible()
  await expect(card.getByRole('button', { name: 'Ke lembar 2' })).toHaveCount(0)
  await expectNoHorizontalScroll(page)
})

test('desktop: angka pintasan tidak tampil di kartu, tapi tombol angka tetap memilih', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai Tahap 3/)
  await page.goto('/pelajaran/h-u5-l1')
  const choices = page.locator('[role="group"][aria-label="Jawabanmu"] button')
  for (let step = 0; step < 60 && !(await choices.count()); step += 1) {
    const next = page.getByRole('button', { name: /^(Oke, sudah kenal|Siap!|Lanjut)$/ }).first()
    if (await next.isVisible()) await next.click()
    else await page.waitForTimeout(150)
  }
  await expect(choices.first()).toBeVisible()
  await expect(choices.first()).toHaveAttribute('aria-keyshortcuts', '1')
  await expect(choices.nth(1)).toHaveAttribute('aria-keyshortcuts', '2')
  // Isi teks kartu tidak boleh memuat angka pintasan di depannya.
  const labelOf = (index: number) => choices.nth(index).innerText()
  expect((await labelOf(1)).trim()).not.toMatch(/^2\b/)
  await page.waitForTimeout(400)
  await page.keyboard.press('2')
  await expect(choices.nth(1)).toHaveAttribute('aria-pressed', 'true')
  await expect(choices.first()).toHaveAttribute('aria-pressed', 'false')
})
