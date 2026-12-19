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
      // Standar Produk bagian 5 (docs/Standar_Kualitas_Produk_atum.md):
      // Mode latihan tampil langsung sebagai grid 2 kolom (tidak disembunyikan di <details>),
      // grafik Hafalanmu dipromosikan di atas daftar Kosakatamu, dan Kosakatamu punya kolom cari.
      await expect(main.getByRole('heading', { name: 'Latihan pilihan' })).toBeVisible()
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
      const levels = main.getByRole('heading', { name: 'Hafalanmu' })
      const vocabulary = main.getByRole('heading', { name: 'Kosakatamu' })
      await expect(levels).toBeVisible()
      await expect(vocabulary).toBeVisible()
      expect((await levels.boundingBox())!.y).toBeLessThan((await vocabulary.boundingBox())!.y)
      const search = main.getByRole('searchbox', { name: 'Cari kosakata' })
      await expect(search).toBeVisible()
      for (const filter of await main.getByRole('radio').all()) {
        const target = (await filter.boundingBox())!
        expect(target.width).toBeGreaterThanOrEqual(44)
        expect(target.height).toBeGreaterThanOrEqual(44)
      }
      await main.getByRole('radio', { name: 'Lemah', exact: true }).click()
      await expect(main.getByRole('button', { name: 'Lihat semua (20)' })).toBeVisible()
      await main.getByRole('button', { name: 'Lihat semua (20)' }).click()
      await expect(main.getByRole('button', { name: 'Lihat lebih sedikit' })).toBeVisible()
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true)
    })
  }

  test(`Ulangan shows empty-state Ace without duplicating the host card: ${account}`, async ({
    page,
  }) => {
    const state = migrate(accountState(account))
    state.srs.items = {}
    state.srs.words = {}
    state.srs.kanji = {}
    await seedAccount(page, state)
    await page.goto('/ulangan')
    const main = page.getByRole('main')
    await expect(main.getByRole('heading', { name: 'Belum ada ulangan' })).toBeVisible()
    await expect(main.getByText('Selesaikan satu pelajaran dulu.')).toBeVisible()
    await expect(main.locator('[class*="emptyScene"]')).toBeVisible()
    await expect(main.getByRole('button', { name: 'Ace, ketuk untuk sapaan lain' })).toHaveCount(0)
    await expect(main.getByRole('status')).toHaveCount(0)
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
    await expect(main.getByRole('heading', { name: 'Kosakatamu' })).toBeVisible()
    await next.click()
    await expect(page).toHaveURL(/\/belajar$/)
  })
}
