import { expect, test } from './base.ts'
import { accountState, seedAccount, type Account } from './accounts.ts'
import { migrate } from '../../src/services/local/store.ts'
import items from '../../content/items.json' with { type: 'json' }

for (const account of ['new', 'migrated'] as Account[]) {
  for (const viewport of [
    { width: 375, height: 660 },
    { width: 1440, height: 1000 },
  ]) {
    test(`Ulangan keeps vocabulary near the top and optional practice reachable: ${account}, ${viewport.width}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport)
      const state = migrate(accountState(account))
      state.srs.items = {}
      state.srs.words = Object.fromEntries(
        items
          .filter((item) => item.type === 'vocab' && item.meaning)
          .slice(0, 20)
          .map((item) => [
            item.id,
            { lvl: 2, due: Date.now() - 1000, last: Date.now() - 10000, ok: 3, ng: 1 },
          ]),
      )
      await seedAccount(page, state)
      await page.goto('/ulangan')
      const main = page.getByRole('main')
      await expect(main.getByRole('button', { name: 'Mulai ulangan', exact: true })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Mulai ulangan', exact: true })).toHaveCount(1)
      expect(
        await main
          .getByRole('button', { name: 'Mulai ulangan', exact: true })
          .evaluate((button) => getComputedStyle(button).boxShadow),
      ).not.toBe('none')
      await expect(main.getByText('20 item', { exact: true })).toBeVisible()
      const ace = main.getByRole('button', { name: 'Ace, ketuk untuk sapaan lain', exact: true })
      await expect(ace).toBeVisible()
      const greeting = main.getByRole('status')
      await expect(greeting).toContainText('Ace')
      await expect(greeting).not.toContainText('Teman latihan')
      await expect(greeting).toContainText('Ulang sebentar, aku temani.')
      await ace.click()
      await expect(greeting).toContainText('Ayo latihan! Aku siap heboh kalau kamu benar.')
      await expect(greeting).not.toContainText(/\d/)
      const vocabulary = main.getByRole('heading', { name: 'Kosakatamu' })
      await expect(vocabulary).toBeInViewport()
      const bounds = (await vocabulary.boundingBox())!
      // Bilah statistik bersama juga tampil di tab Ulangan sejak e8428ce9 (aturan pemilik, 29 November 2026),
      // jadi Kosakatamu turun sedikit (443 px); tetap di separuh atas layar 660 px. Segmen Ulangan | Ujian
      // (disetujui pemilik 2 Desember 2026, docs/Rancangan_Ujian_atum.md bagian 6) menambah tingginya sendiri
      // beserta jaraknya dari judul; hanya tambahan itu yang dikecualikan dari batas.
      const title = (await main.getByRole('heading', { level: 1, name: 'Ulangan' }).boundingBox())!
      const segment = (await main
        .getByRole('radiogroup', { name: 'Ulangan atau ujian' })
        .boundingBox())!
      const segmentShift = segment.y + segment.height - (title.y + title.height)
      expect(segmentShift).toBeLessThan(70)
      expect(bounds.y + bounds.height - segmentShift).toBeLessThan(460)
      await expect(main.getByRole('button', { name: /Pasangkan cepat/ })).toBeHidden()

      const practice = main.locator('summary', { hasText: 'Latihan pilihan' })
      await practice.focus()
      await page.keyboard.press('Enter')
      for (const name of [
        'Kata lemah',
        'Latihan dengar',
        'Tanpa bantuan',
        'Pasangkan cepat',
        'Tantangan kilat',
      ]) {
        const mode = main.getByRole('button', { name: new RegExp(name) })
        await expect(mode).toBeVisible()
        await expect(mode).toBeEnabled()
        expect(await mode.evaluate((button) => getComputedStyle(button).boxShadow)).not.toBe('none')
        expect((await mode.boundingBox())!.height).toBeGreaterThanOrEqual(44)
      }
      await expect(main.getByText('Yang paling sering salah', { exact: true })).toHaveCount(0)
      await expect(main.getByText('Dengar, lalu pilih katanya', { exact: true })).toHaveCount(0)
      await practice.click()
      await expect(vocabulary).toBeInViewport()
      for (const filter of await main.getByRole('radio').all()) {
        const target = (await filter.boundingBox())!
        expect(target.width).toBeGreaterThanOrEqual(44)
        expect(target.height).toBeGreaterThanOrEqual(44)
      }
      await main.getByRole('radio', { name: 'Lemah', exact: true }).click()
      await expect(main.getByRole('button', { name: 'Lihat semua (20)' })).toBeVisible()
      await main.getByRole('button', { name: 'Lihat semua (20)' }).click()
      await expect(main.getByRole('button', { name: 'Lihat lebih sedikit' })).toBeVisible()
      // Judul grafik hafalan menjadi 'Hafalanmu' sejak hafalan dikelompokkan empat (b2b2297d).
      await expect(main.getByRole('heading', { name: 'Hafalanmu' })).toBeVisible()
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true)
    })
  }

  test(`Ulangan keeps Ace present without any learned items: ${account}`, async ({ page }) => {
    const state = migrate(accountState(account))
    state.srs.items = {}
    state.srs.words = {}
    state.srs.kanji = {}
    await seedAccount(page, state)
    await page.goto('/ulangan')
    const main = page.getByRole('main')
    await expect(main.getByRole('heading', { name: 'Belum ada ulangan' })).toBeVisible()
    await expect(main.getByText('Selesaikan satu pelajaran dulu.')).toBeVisible()
    await expect(main.getByRole('button', { name: 'Ace, ketuk untuk sapaan lain' })).toBeVisible()
    await expect(main.getByRole('status')).toContainText('Ulang sebentar, aku temani.')
    await main.getByRole('button', { name: 'Mulai belajar', exact: true }).click()
    await expect(page).toHaveURL(/\/belajar$/)
  })

  test(`Ulangan offers learning when every learned item is scheduled later: ${account}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    const state = migrate(accountState(account))
    state.srs.items = {}
    state.srs.words = Object.fromEntries(
      items
        .filter((item) => item.type === 'vocab' && item.meaning)
        .slice(0, 5)
        .map((item) => [
          item.id,
          { lvl: 2, due: Date.now() + 86400000, last: Date.now() - 10000, ok: 3, ng: 1 },
        ]),
    )
    await seedAccount(page, state)
    await page.goto('/ulangan')
    const main = page.getByRole('main')
    await expect(main.getByRole('heading', { name: 'Semua beres' })).toBeVisible()
    await expect(main.getByText(/^Ulangan berikutnya: 5 item/)).toBeVisible()
    await expect(main.getByRole('button', { name: 'Mulai ulangan', exact: true })).toHaveCount(0)
    const next = main.getByRole('button', { name: 'Lanjut belajar', exact: true })
    await expect(next).toBeInViewport()
    await expect(main.getByRole('heading', { name: 'Kosakatamu' })).toBeInViewport()
    await next.click()
    await expect(page).toHaveURL(/\/belajar$/)
  })
}
