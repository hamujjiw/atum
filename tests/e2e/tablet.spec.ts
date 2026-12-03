import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll } from './helpers.ts'

const TABLET_VIEWPORTS = [
  { name: '768x1024 (iPad tegak)', width: 768, height: 1024 },
  { name: '820x1180 (iPad Air tegak)', width: 820, height: 1180 },
  { name: '1024x1366 (iPad Pro tegak)', width: 1024, height: 1366 },
  { name: '1180x820 (iPad Air mendatar)', width: 1180, height: 820 },
] as const

for (const vp of TABLET_VIEWPORTS) {
  test(`tablet ${vp.name}: layar satu langkah muat dan semua tab utama bebas gulir samping`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height })
    await page.emulateMedia({ reducedMotion: 'reduce' })

    for (const route of ['/mulai', '/masuk']) {
      await page.goto(route)
      await expectNoHorizontalScroll(page)
      const { sh, ch } = await page.evaluate(() => ({
        sh: document.documentElement.scrollHeight,
        ch: document.documentElement.clientHeight,
      }))
      expect(sh).toBeLessThanOrEqual(ch + 2)
    }

    await seedAccount(page, accountState('new'))
    for (const route of [
      '/belajar',
      '/ulangan',
      '/kana',
      '/kata',
      '/profil',
      '/pengaturan',
      '/lemari',
    ]) {
      await page.goto(route)
      await expectNoHorizontalScroll(page)
    }
  })
}
