import { expect, test, type Locator, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll, freshStart } from './helpers.ts'

const button = (scope: Page | Locator, name: string | RegExp) =>
  scope.getByRole('button', typeof name === 'string' ? { name, exact: true } : { name })

async function openIntroCreator(page: Page) {
  await freshStart(page)
  await button(page, 'Mulai belajar').click()
  await button(page, 'Lanjut').click()
  await button(page, 'Lanjut').click()
  await button(page, 'Lewati').click()
  await expect(page.getByRole('heading', { name: 'Buat kucingmu' })).toBeVisible()
}

async function openProfileCreator(page: Page) {
  await seedAccount(page, accountState('new'))
  await page.goto('/profil')
  await button(page, /^Ubah penampilan/).click()
  const sheet = page.getByRole('dialog', { name: 'Buat kucingmu' })
  await expect(sheet).toBeVisible()
  return sheet
}

const headCenterX = (cat: Locator) =>
  cat.locator('[data-s="head-clip-path"]').evaluate((el) => {
    const nums = (el.getAttribute('d') ?? '').match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? []
    return nums.length >= 13 ? (nums[0]! + nums[12]!) / 2 : Number.NaN
  })

test('pembuat kucing: tanpa tombol Acak, satu tombol Elus, dan kontrol keyboard panggung 2.5D', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await openIntroCreator(page)

  // Tidak ada tombol Acak dan hanya satu tombol Elus yang aktif.
  await expect(button(page, /Acak|Random/i)).toHaveCount(0)
  const petBtn = button(page, /^Elus /)
  await expect(petBtn).toHaveCount(1)
  await expect(petBtn).toBeVisible()

  const cat = page.getByRole('img', { name: 'Kucingmu' })
  await expect(cat).toHaveAttribute('data-engine', '2d')
  await expect(cat).toHaveAttribute('data-interactive', 'true')

  const turnLeft = button(page, 'Putar kiri')
  const turnRight = button(page, 'Putar kanan')

  // Fokus keyboard memunculkan tombol putar dan membatasi sudut di -18°..+18° (langkah 9°).
  await turnLeft.focus()
  await expect(turnLeft).toBeVisible()
  const leftBtnBox = (await turnLeft.boundingBox())!
  expect(leftBtnBox.width).toBeGreaterThanOrEqual(24)
  await page.keyboard.press('Enter')
  await page.keyboard.press('Enter')
  let leftCx = Number.NaN
  await expect
    .poll(async () => {
      leftCx = await headCenterX(cat)
      return leftCx
    })
    .toBeLessThan(119.3)

  // ArrowRight memutar ke kanan dan tertahan di +18°.
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight')
  let rightCx = Number.NaN
  await expect
    .poll(async () => {
      rightCx = await headCenterX(cat)
      return rightCx
    })
    .toBeGreaterThan(120.7)
  await page.keyboard.press('ArrowRight')
  await expect.poll(async () => Math.abs((await headCenterX(cat)) - rightCx)).toBeLessThan(0.25)
  expect(rightCx - leftCx).toBeGreaterThan(1.5)

  // Home mengembalikan ke posisi tengah.
  await page.keyboard.press('Home')
  await expect.poll(async () => Math.abs((await headCenterX(cat)) - 120)).toBeLessThan(0.6)

  // Escape juga mengembalikan ke posisi tengah saat sedang diputar.
  await turnRight.focus()
  await page.keyboard.press('ArrowRight')
  await expect.poll(() => headCenterX(cat)).toBeGreaterThan(120.2)
  await page.keyboard.press('Escape')
  await expect.poll(async () => Math.abs((await headCenterX(cat)) - 120)).toBeLessThan(0.6)

  // Nama kosong tetap memakai nama maskot pada label tombol Elus.
  await page.getByLabel('Nama kucingmu').fill('')
  await expect(button(page, /^Elus Atum$/)).toHaveCount(1)

  // Mengelus memunculkan partikel hati/kilau saat gerak normal aktif.
  await button(page, /^Elus /).focus()
  await page.keyboard.press('Enter')
  await expect.poll(() => cat.locator('[data-s="fx-pat"] path').count()).toBeGreaterThan(0)
})

test('pembuat kucing: elus dan putar statis menghormati prefers-reduced-motion', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openIntroCreator(page)

  await page.getByLabel('Nama kucingmu').fill('Mimi')
  const cat = page.getByRole('img', { name: 'Kucingmu' })
  await expect(cat).toHaveAttribute('data-engine', '2d')

  await button(page, 'Elus Mimi').focus()
  await page.keyboard.press('Enter')
  await expect(cat).toHaveAttribute('data-expression', 'happy')
  await expect(
    page.locator('[aria-live="polite"]').filter({ hasText: 'Mimi senang dielus.' }),
  ).toBeAttached()
  await page.waitForTimeout(200)
  await expect(cat.locator('[data-s="fx-pat"] path')).toHaveCount(0)

  // Ketuk langsung pratinjau kucing di mode kurangi gerak juga memicu senyum statis dan pengumuman tanpa partikel.
  await expect(cat).not.toHaveAttribute('data-expression', 'happy', { timeout: 2500 })
  await cat.click()
  await expect(cat).toHaveAttribute('data-expression', 'happy')
  await expect(
    page.locator('[aria-live="polite"]').filter({ hasText: 'Mimi senang dielus.' }),
  ).toBeAttached()
  await page.waitForTimeout(200)
  await expect(cat.locator('[data-s="fx-pat"] path')).toHaveCount(0)

  // Putar statis tetap bekerja pada mode kurangi gerak, dan pointerup di panggung mereset sudut.
  await button(page, 'Putar kiri').focus()
  await page.keyboard.press('Enter')
  await expect.poll(() => headCenterX(cat)).toBeLessThan(119.7)
  await cat.dispatchEvent('pointerup', { pointerId: 1, pointerType: 'mouse' })
  await expect.poll(async () => Math.abs((await headCenterX(cat)) - 120)).toBeLessThan(0.2)
})

test('pembuat kucing: bulu panjang jatuh ke rig SVG tanpa menindih pil nama dan ubin Bentuk utuh', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openIntroCreator(page)

  await page.getByRole('tab', { name: 'Bentuk' }).click()
  await expectNoHorizontalScroll(page)

  // Semua 6 ubin Bentuk terlihat utuh dan SVG-nya tidak terpotong ancestor overflow.
  const shapeRadios = await page.getByRole('tabpanel').getByRole('radio').all()
  expect(shapeRadios).toHaveLength(6)
  for (const radio of shapeRadios) {
    await expect(radio).toBeInViewport({ ratio: 1 })
    const unclipped = await radio.locator('svg.rig-svg').evaluate((svg) => {
      const rect = svg.getBoundingClientRect()
      if (rect.width < 20 || rect.height < 20) return false
      for (let parent = svg.parentElement; parent; parent = parent.parentElement) {
        const style = getComputedStyle(parent)
        const box = parent.getBoundingClientRect()
        if (/(hidden|clip)/.test(style.overflowX)) {
          if (rect.left < box.left - 1 || rect.right > box.right + 1) return false
        }
        if (/(hidden|clip)/.test(style.overflowY)) {
          if (rect.top < box.top - 1 || rect.bottom > box.bottom + 1) return false
        }
      }
      return true
    })
    expect(unclipped, 'SVG ubin Bentuk tidak boleh terpotong').toBe(true)
  }

  // Telinga lipat & ekor pendek tetap dirender oleh CatRig2D saat bulu pendek.
  const cat = page.getByRole('img', { name: 'Kucingmu' })
  const tailWidth = () =>
    cat
      .locator('[data-s="layer-back-tail"]')
      .evaluate((el) => (el as SVGGraphicsElement).getBBox().width)
  const longTailW = await tailWidth()
  await page
    .getByRole('radiogroup', { name: 'Ekor' })
    .getByRole('radio', { name: 'Pendek' })
    .click()
  await page
    .getByRole('radiogroup', { name: 'Telinga' })
    .getByRole('radio', { name: 'Lipat' })
    .click()
  await expect(cat).toHaveAttribute('data-engine', '2d')
  await expect.poll(tailWidth).toBeLessThan(longTailW - 20)

  // Pilih bulu panjang -> kembali ke rig SVG lama, kontrol interaktif & petunjuk disembunyikan, tidak menindih pil nama.
  await page
    .getByRole('radiogroup', { name: 'Bulu' })
    .getByRole('radio', { name: 'Panjang' })
    .click()
  await expect(cat).not.toHaveAttribute('data-engine', '2d')
  await expect(page.getByRole('group', { name: 'Kontrol panggung kucing' })).toHaveCount(0)
  await expect(page.getByText('Geser untuk putar, ketuk untuk elus')).toHaveAttribute(
    'aria-hidden',
    'true',
  )

  const svgBox = (await cat.locator('svg').boundingBox())!
  const nameInputBox = (await page.getByLabel('Nama kucingmu').boundingBox())!
  expect(svgBox.height).toBeGreaterThan(60)
  expect(svgBox.y + svgBox.height).toBeLessThanOrEqual(nameInputBox.y + 1)

  // Kembali ke bulu pendek memulihkan kontrol 2.5D interaktif.
  await page
    .getByRole('radiogroup', { name: 'Bulu' })
    .getByRole('radio', { name: 'Pendek' })
    .click()
  await expect(cat).toHaveAttribute('data-engine', '2d')
  await expect(page.getByRole('group', { name: 'Kontrol panggung kucing' })).toHaveCount(1)
})

test('profil: lembar pembuat kucing tanpa tombol Acak, Escape mereset putaran dulu, dan bulu panjang muat', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const sheet = await openProfileCreator(page)

  await expect(button(sheet, /Acak|Random/i)).toHaveCount(0)
  await expect(button(sheet, /^Elus /)).toHaveCount(1)
  const cat = sheet.getByRole('img', { name: 'Kucingmu' })
  await expect(cat).toHaveAttribute('data-engine', '2d')

  // Escape saat kucing sedang diputar mengembalikan sudut tanpa menutup lembar.
  await button(sheet, 'Putar kanan').focus()
  await page.keyboard.press('Enter')
  await expect.poll(() => headCenterX(cat)).toBeGreaterThan(120.2)
  await page.keyboard.press('Escape')
  await expect(sheet).toBeVisible()
  await expect.poll(async () => Math.abs((await headCenterX(cat)) - 120)).toBeLessThan(0.2)

  // Bulu panjang di lembar profil tetap muat di atas pil nama.
  await sheet.getByRole('tab', { name: 'Bentuk' }).click()
  await sheet
    .getByRole('radiogroup', { name: 'Bulu' })
    .getByRole('radio', { name: 'Panjang' })
    .click()
  await expect(cat).not.toHaveAttribute('data-engine', '2d')
  const svgBox = (await cat.locator('svg').boundingBox())!
  const nameInputBox = (await sheet.getByLabel('Nama kucingmu').boundingBox())!
  expect(svgBox.y + svgBox.height).toBeLessThanOrEqual(nameInputBox.y + 1)
  await expectNoHorizontalScroll(page)
})
