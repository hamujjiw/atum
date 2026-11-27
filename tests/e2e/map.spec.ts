import { expect, test, type Locator, type Page } from './base.ts'
import { applyPreset } from './helpers'

// Peta di HP: jari paw diketuk dengan sentuhan, bukan klik tetikus.
test.use({ hasTouch: true, isMobile: true })

const popover = (page: Page) => page.locator('[role=dialog][aria-labelledby=judul-pelajaran]')

async function openMap(page: Page) {
  await applyPreset(page, /^Pelajar aktif/)
  // Tawaran ngobrol bisa muncul sendiri saat peta dibuka.
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog[open]')).toHaveCount(0)
}

/** Menaruh jari di bagian bawah layar, tepat di atas bar tab, lalu mengetuk titik di dalamnya. */
async function tapToe(page: Page, toe: Locator, at = 0.5) {
  await toe.evaluate((element) => {
    const box = element.getBoundingClientRect()
    window.scrollBy(0, box.bottom - (window.innerHeight - 100))
  })
  const box = await toe.boundingBox()
  if (!box) throw new Error('jari tidak tampil')
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height * at)
}

async function expectFullyVisible(page: Page) {
  const card = popover(page)
  await expect(card).toBeVisible()
  const start = card.getByRole('button', { name: /Mulai|Ulangi/ })
  await expect(start).toBeVisible()
  // Gulir otomatis halus: tunggu sampai kartu tenang di atas bar tab.
  await expect
    .poll(async () => {
      const box = await card.boundingBox()
      const tabBar = await page.locator('nav').last().boundingBox()
      return box && tabBar ? box.y >= 0 && box.y + box.height <= tabBar.y : false
    })
    .toBe(true)
}

for (const [width, height] of [
  [360, 640],
  [375, 667],
  [390, 844],
]) {
  test(`peta ${width} x ${height}: satu ketukan membuka kartu pelajaran yang utuh terlihat`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await openMap(page)
    const toes = page.locator('section:has(button[data-current]) button[data-toe]')
    // Bagian bawah jari 1 dulu tertutup kotak tombol bantalan (ulangan unit).
    await tapToe(page, toes.nth(0), 0.85)
    await expectFullyVisible(page)
    // Judul kartu milik jari yang diketuk; nama tombol jari memuat judul pelajarannya.
    const title = page.locator('#judul-pelajaran')
    const matches = async (toe: Locator) =>
      expect(await toe.getAttribute('aria-label')).toContain(await title.innerText())
    await matches(toes.nth(0))
    const first = await title.innerText()

    // Saat kartu terbuka, jari lain langsung membuka pelajarannya dengan satu ketukan.
    await tapToe(page, toes.nth(1))
    await expect(title).not.toHaveText(first)
    await matches(toes.nth(1))
    await expectFullyVisible(page)

    // Jari yang sama menutup kartunya, dan ketukan di luar kartu juga menutupnya.
    await tapToe(page, toes.nth(1))
    await expect(popover(page)).toHaveCount(0)
    await tapToe(page, toes.nth(1))
    await expect(popover(page)).toBeVisible()
    await page.touchscreen.tap(8, 300)
    await expect(popover(page)).toHaveCount(0)
  })
}
