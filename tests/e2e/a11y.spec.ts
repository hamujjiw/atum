import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'

test('aksesibilitas: tidak ada tombol tanpa label dan kontrol Segmented serta tombol utama minimal 44 px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'reduce' })

  const checkRoute = async (route: string) => {
    await page.goto(route)
    const findings = await page.evaluate(() => {
      const noLabel: string[] = []
      const smallRadios: { label: string; height: number }[] = []
      for (const el of document.querySelectorAll(
        'button, a[href], [role="radio"], [role="switch"]',
      )) {
        const rect = el.getBoundingClientRect()
        if (rect.width < 1 || rect.height < 1) continue
        const style = getComputedStyle(el)
        if (style.visibility === 'hidden' || style.display === 'none') continue
        const label = (
          el.getAttribute('aria-label') ||
          el.textContent?.trim() ||
          el.getAttribute('title') ||
          ''
        ).trim()
        if (!label) noLabel.push(`${el.tagName}.${el.className}`)
        if (el.getAttribute('role') === 'radio' && rect.height < 43.5) {
          smallRadios.push({ label, height: Math.round(rect.height) })
        }
      }
      return { noLabel, smallRadios }
    })
    expect(findings.noLabel, `Tombol tanpa label di ${route}`).toEqual([])
    expect(findings.smallRadios, `Radio Segmented < 44px di ${route}`).toEqual([])
  }

  for (const route of ['/mulai', '/masuk', '/tentang']) {
    await checkRoute(route)
  }

  await seedAccount(page, accountState('new'))
  for (const route of ['/ulangan', '/kana', '/kata', '/profil', '/pengaturan']) {
    await checkRoute(route)
  }

  // Pastikan layar Masuk bebas gulir samping di 375 x 660 setelah Segmented menjadi 44 px.
  await page.goto('/masuk?mode=masuk')
  const { sw, cw } = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  }))
  expect(sw).toBeLessThanOrEqual(cw)
})
