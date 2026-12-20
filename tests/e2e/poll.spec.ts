import { expect, test, type Page } from './base'
import { accountState, seedAccount } from './accounts'
import { play01, session01, teach01 } from './paw01Play'
import { pawLevel } from '../../src/domain/poll'

const next = (page: Page) => page.getByRole('button', { name: 'Lanjut', exact: true })
const poll = (page: Page) => page.locator('[data-poll]')

function learner({ kana = true, linked = true } = {}) {
  const state = accountState('new')
  if (linked) state.auth = { status: 'linked', provider: 'email' }
  if (kana) state.user!.badges['penakluk-kana'] = Date.now() - 86_400_000
  return state
}

async function finishSession(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => localStorage.setItem('atum:poll-sim', '1'))
  await page.goto('/pelajaran/paw-01?langkah=one')
  await teach01(page, 'one', 0)
  if (session01('one', 0).cards.some((card) => 'pattern' in card) && (await next(page).isVisible()))
    await next(page).click()
  await play01(page, 'one', 0)
  // Ringkasan sesi, lalu kembali ke beranda.
  for (let step = 0; step < 10 && !/\/belajar/.test(page.url()); step++) {
    const dialog = page.getByRole('dialog')
    const scope = (await dialog.count()) ? dialog : page
    const button = scope
      .getByRole('button', { name: /^(Lanjut|Kembali ke peta|Kembali ke beranda)$/ })
      .first()
    if (await button.isVisible()) await button.click()
    else await page.waitForTimeout(200)
  }
  await expect(page).toHaveURL(/\/belajar/)
}

async function fits(page: Page) {
  const [scroll, height] = await page.evaluate(() => [
    document.documentElement.scrollHeight,
    window.innerHeight,
  ])
  expect(scroll).toBeLessThanOrEqual(height + 1)
}

test('level polling dari nomor Paw', () => {
  expect(pawLevel(null)).toBe('N5')
  expect(pawLevel('paw-36')).toBe('N5')
  expect(pawLevel('paw-37')).toBe('N4')
  expect(pawLevel('paw-85')).toBe('N3')
  expect(pawLevel('paw-169')).toBe('N2')
})

test('polling tampil sekali sesudah sesi, sebelum beranda, tanpa tombol Nanti', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await seedAccount(page, learner())
  await finishSession(page)

  await expect(poll(page)).toHaveAttribute('data-poll', 'card')
  await expect(
    page.getByRole('heading', { name: 'Bantu atum pilih langkah berikutnya?' }),
  ).toBeVisible()
  // Beranda ditahan: bar tab belum ada.
  await expect(page.getByRole('navigation')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /nanti/i })).toHaveCount(0)
  await fits(page)

  await page.getByRole('button', { name: 'Mulai' }).click()
  await expect(page.getByText('Kana dan N5 tetap gratis.', { exact: false })).toBeVisible()
  await fits(page)
  await next(page).click()

  await expect(page.getByRole('heading', { name: 'Mau fitur apa berikutnya?' })).toBeVisible()
  await fits(page)
  await page.getByRole('button', { name: 'Lainnya' }).click()
  await page.getByPlaceholder('Tulis singkat').fill('Kuis kanji')
  await fits(page)
  await next(page).click()

  await expect(page.getByRole('heading', { name: /Harga wajar per level/ })).toBeVisible()
  await fits(page)
  await page.getByRole('button', { name: 'Rp25–50 rb' }).click()

  await expect(page.getByRole('heading', { name: /latihan kaiwa/ })).toBeVisible()
  await page.getByRole('button', { name: 'Sesekali' }).click()

  await expect(page.getByRole('heading', { name: 'Ada pesan?' })).toBeVisible()
  await fits(page)
  await page.getByRole('button', { name: 'Kirim' }).click()

  await expect(page.getByRole('status')).toHaveText('Makasih! 🐾')
  await expect(page.getByText('+50 koban')).toBeVisible()
  await fits(page)
  await next(page).click()
  await expect(poll(page)).toHaveCount(0)
  await expect(page.getByRole('navigation').first()).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('atum:poll:langkah-2026-12:lokal'))).toBe(
    '1',
  )

  // Sudah dijawab: gerbang tidak memasangnya lagi di sesi berikutnya.
  await page.reload()
  await expect(page.getByRole('navigation').first()).toBeVisible()
  await expect(poll(page)).toHaveCount(0)
})

test('polling juga tampil untuk akun yang belum selesai kana', async ({ page }) => {
  await seedAccount(page, learner({ kana: false }))
  await finishSession(page)
  await expect(poll(page)).toBeVisible()
})

test('polling tampil saat beranda dibuka untuk akun yang pernah belajar', async ({ page }) => {
  const state = learner({ kana: false })
  state.user!.stats.lessonsCompleted = 1
  await seedAccount(page, state)
  await page.addInitScript(() => localStorage.setItem('atum:poll-sim', '1'))
  await page.goto('/belajar')
  await expect(poll(page)).toBeVisible()
})

test('polling tampil di tab Kana untuk akun yang pernah belajar', async ({ page }) => {
  const state = learner({ kana: false })
  state.user!.stats.lessonsCompleted = 1
  await seedAccount(page, state)
  await page.addInitScript(() => localStorage.setItem('atum:poll-sim', '1'))
  await page.goto('/kana')
  await expect(poll(page)).toBeVisible()
})

test('polling tidak tampil saat beranda dibuka untuk akun yang belum pernah belajar', async ({
  page,
}) => {
  await seedAccount(page, learner({ kana: false }))
  await page.addInitScript(() => localStorage.setItem('atum:poll-sim', '1'))
  await page.goto('/belajar')
  await expect(page.getByRole('navigation').first()).toBeVisible()
  await page.waitForTimeout(800)
  await expect(poll(page)).toHaveCount(0)
})

test('polling tidak tampil untuk tamu', async ({ page }) => {
  await seedAccount(page, learner({ linked: false }))
  await finishSession(page)
  await page.waitForTimeout(800)
  await expect(poll(page)).toHaveCount(0)
})

for (const viewport of [
  { width: 360, height: 640 },
  { width: 375, height: 660 },
  { width: 1280, height: 800 },
]) {
  for (const lang of ['id', 'en'] as const) {
    test(`layar polling muat tanpa gulir ${viewport.width}x${viewport.height} ${lang}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport)
      await page.addInitScript((lang) => localStorage.setItem('atum:lang', lang), lang)
      await page.goto('/_polling')
      const advance = [
        lang === 'id' ? 'Mulai' : 'Start',
        lang === 'id' ? 'Lanjut' : 'Next',
        lang === 'id' ? 'Latihan pelafalan' : 'Pronunciation practice',
        lang === 'id' ? 'Aku pakai yang gratis aja' : 'I’ll stick with the free part',
        lang === 'id' ? 'Beberapa kali seminggu' : 'A few times a week',
      ]
      for (const name of advance) {
        await fits(page)
        const button = page.getByRole('button', { name, exact: true })
        const box = (await button.boundingBox())!
        expect(box.height).toBeGreaterThanOrEqual(44)
        await button.click()
      }
      await fits(page)
    })
  }
}
