import { expect, test } from './base'
import { accountState, seedAccount, type Account } from './accounts'
import { expectNoHorizontalScroll } from './helpers'
import syllabus from '../../content/stages.json' with { type: 'json' }

for (const account of ['new', 'migrated'] as Account[]) {
  test(`Learning shell keeps level, progress and actions clear: ${account}`, async ({ page }) => {
    const state = accountState(account)
    delete state.user!.settings.arrivals
    await seedAccount(page, state)
    await page.goto('/belajar')
    await expect(page.getByRole('img', { name: /Papan stasiun Fukuoka/ })).toBeVisible()
    await expect(page).toHaveURL(/\/belajar$/)
    await expect(page.getByRole('img', { name: 'JLPT N5' })).toBeVisible()
    const city = page.getByRole('button', { name: 'Ganti kota', exact: true })
    await page.screenshot({ path: test.info().outputPath('learning-map.png') })
    await expect(city).toHaveText('')
    expect(await city.evaluate((el) => getComputedStyle(el).boxShadow)).not.toBe('none')
    await city.click()
    await expect(page).toHaveURL(/\/kota$/)
    await expect(page.getByRole('img', { name: 'JLPT N5' })).toHaveCount(2)
    await expect(page.getByRole('img', { name: 'JLPT N4' })).toHaveCount(1)
    await expect(page.getByRole('button', { name: /Putar lagi/ })).toHaveCount(0)
    const hiroshima = page.getByRole('button', { name: /Papan stasiun Hiroshima/ })
    await expect(hiroshima).toContainText('N5')
    await hiroshima.click()
    await expect(page.getByRole('button', { name: 'Ambil tes tiket' })).toBeEnabled()
    await expect(page.getByRole('button', { name: 'Masuk ke Hiroshima' })).toHaveCount(0)
    for (const width of [360, 375, 1440]) {
      await page.setViewportSize({ width, height: 660 })
      await expectNoHorizontalScroll(page)
      if (width === 375) await page.screenshot({ path: test.info().outputPath('city-levels.png') })
    }
    await page.goto('/profil')
    await expect(page.getByRole('img', { name: 'JLPT N5' })).toBeVisible()
    await expect(
      page.getByRole('listitem', { name: 'Cap Fukuoka, belum dikunjungi', exact: true }),
    ).toBeVisible()
    await page.getByRole('button', { name: 'Mulai belajar', exact: true }).click()
    await expect(page).toHaveURL(/\/belajar$/)
    await expect(page.getByRole('button', { name: 'Atum, ketuk untuk sapaan lain' })).toBeVisible()
  })

  test(`Legacy arrival is immediately usable and preserves progress: ${account}`, async ({
    page,
  }) => {
    const state = accountState(account)
    await seedAccount(page, state)
    await page.goto('/tiba?lanjut=%2Fprofil')
    await expect(page.getByRole('heading', { name: 'Selamat datang di Fukuoka!' })).toBeVisible()
    const start = page.getByRole('button', { name: 'Mulai belajar', exact: true })
    await expect(start).toBeEnabled()
    await expect(page.getByRole('button', { name: 'Lewati', exact: true })).toHaveCount(0)
    for (const size of [
      { width: 360, height: 640 },
      { width: 375, height: 660 },
      { width: 1440, height: 900 },
    ]) {
      await page.setViewportSize(size)
      await expectNoHorizontalScroll(page)
      const fits = await page.evaluate(
        () => document.documentElement.scrollHeight <= innerHeight + 1,
      )
      expect(fits).toBe(true)
      await expect(start).toBeInViewport()
      if (size.width === 375)
        await page.screenshot({ path: test.info().outputPath('arrival-handoff.png') })
    }
    await start.click()
    await expect(page).toHaveURL(/\/profil$/)
    await expect(
      page.getByRole('listitem', { name: 'Cap Fukuoka, sudah dikunjungi', exact: true }),
    ).toBeVisible()
    const progress = await page.evaluate(
      () => JSON.parse(localStorage.getItem('atum:v1')!).progress,
    )
    if (account === 'migrated') expect(Object.keys(progress.lessons).length).toBeGreaterThan(0)
    await page.goto('/tiba?lanjut=%2F%2Foutside.example')
    await page.getByRole('button', { name: 'Mulai belajar', exact: true }).click()
    await expect(page).toHaveURL(/\/belajar$/)
  })
}

test('Profile resumes the journey city rather than a completed selected city', async ({ page }) => {
  const state = accountState('new')
  state.user!.settings.city = 'fukuoka'
  state.user!.settings.arrivals = ['fukuoka', 'hiroshima']
  for (const stage of syllabus.stages.filter((entry) => entry.city === 'fukuoka')) {
    for (const unit of stage.units) state.progress.units[unit.id] = { status: 'completed' }
    if (stage.exam) state.progress.units[stage.exam.id] = { status: 'completed' }
  }
  await seedAccount(page, state)
  await page.goto('/profil')
  await expect(page.getByText(/^Hiroshima ·/)).toBeVisible()
  await page.getByRole('button', { name: 'Mulai belajar', exact: true }).click()
  await expect(page).toHaveURL(/\/belajar$/)
  await expect(page.getByRole('img', { name: /Papan stasiun Hiroshima/ })).toBeVisible()
})
