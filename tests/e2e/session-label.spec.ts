import fs from 'node:fs'
import { test, expect } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'

const raw = JSON.parse(fs.readFileSync('content/items.json', 'utf8'))
const kana = (Object.values(raw.items ?? raw) as { id: string }[])
  .map((item) => item.id)
  .filter((id) => id.startsWith('kana:hira'))

for (const lang of ['id', 'en'] as const)
  test(`judul sesi di bar atas utuh di layar kecil, ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 })
    await page.addInitScript((value) => localStorage.setItem('atum:lang', value), lang)
    const state = accountState('new')
    for (const id of kana) state.srs.items[id] = { lvl: 2, due: 1, ok: 1, ng: 1, last: 1 }
    await seedAccount(page, state)
    await page.goto('/latihan-kana/hira')
    const label = page.locator('[class*=topLabel]')
    await expect(label).toHaveText(lang === 'id' ? 'Latihan hiragana' : 'Practice hiragana')
    const box = await label.evaluate((el) => ({
      cut: el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1,
      side: document.documentElement.scrollWidth - innerWidth,
      fits: el.getBoundingClientRect().height <= el.parentElement!.getBoundingClientRect().height,
    }))
    expect(box).toEqual({ cut: false, side: 0, fits: true })
    if (process.env.SHOT_DIR)
      await page.screenshot({ path: `${process.env.SHOT_DIR}/l-${lang}.png` })
  })

for (const lang of ['id', 'en'] as const)
  test(`bar atas Paw menulis nomornya saja, tidak terpotong, ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 })
    await page.addInitScript((value) => localStorage.setItem('atum:lang', value), lang)
    const state = accountState('new')
    state.demo.admin = true
    await seedAccount(page, state)
    await page.goto('/pelajaran/paw-23?langkah=two&sesi=1')
    const label = page.locator('[class*=topLabel]')
    await expect(label).toHaveText('Paw 23')
    expect(
      await label.evaluate((el) => ({
        lines: Math.round(
          el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight),
        ),
        side: document.documentElement.scrollWidth - innerWidth,
      })),
    ).toEqual({ lines: 1, side: 0 })
  })
