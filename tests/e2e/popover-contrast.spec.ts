import { readFileSync } from 'node:fs'
import { expect, test } from './base.ts'
import { accountState } from './accounts.ts'
import letters from '../../content/letters.json' with { type: 'json' }

/**
 * Peta sekarang peta Paw (N5 = 36 Paw, Keputusan bagian 2). Popover jari Paw tidak memuat contoh kalimat, jadi
 * yang diperiksa kontras semua teks popover di setiap tahap Fukuoka dan Hiroshima (warna tahap, CLAUDE.md
 * aturan 4). Tes contoh dan furigana contoh di peta unit lama dihapus karena fiturnya tidak lagi terjangkau.
 */
const PAW_CITIES = [
  { city: 'fukuoka', paws: Array.from({ length: 18 }, (_, index) => index + 1) },
  { city: 'hiroshima', paws: Array.from({ length: 18 }, (_, index) => index + 19) },
]

for (const account of ['new', 'migrated'] as const) {
  test(`kontras popover jari Paw semua tahap — ${account}`, async ({ page }, info) => {
    if (info.project.name === 'chromium') await page.setViewportSize({ width: 1280, height: 800 })
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' })
    const state = accountState(account)
    state.user!.settings.arrivals = ['fukuoka', 'hiroshima']
    for (const letter of letters.letters)
      state.progress.lessons[letter.id] = {
        openedAt: Date.now(),
        completedAt: null,
        bestAccuracy: 0,
        timesCompleted: 0,
        sessionsDone: 0,
      }
    // Semua langkah Paw selesai supaya setiap jari bisa dibuka.
    for (const { paws } of PAW_CITIES)
      for (const number of paws) {
        const id = `paw-${String(number).padStart(2, '0')}`
        const paw = JSON.parse(readFileSync(`content/${id}.json`, 'utf8')) as {
          steps: { key: string }[]
        }
        for (const { key } of paw.steps)
          state.progress.lessons[`${id}:${key}`] = {
            completedAt: Date.now(),
            bestAccuracy: 1,
            timesCompleted: 1,
            sessionsDone: 3,
          }
      }
    await page.addInitScript((state) => {
      state.user!.settings.city = new URLSearchParams(location.search).get('kota') ?? 'hiroshima'
      localStorage.setItem('atum:v1', JSON.stringify(state))
    }, state)
    for (const { city } of PAW_CITIES) {
      await page.goto(`/belajar?kota=${city}`)
      await page.keyboard.press('Escape')
      const sections = page.locator('section[data-tahap]:has([data-toe])')
      await expect(sections.first()).toBeVisible()
      const tahaps = new Set<string>()
      for (const section of await sections.all()) {
        const tahap = (await section.getAttribute('data-tahap'))!
        if (tahaps.has(tahap)) continue
        tahaps.add(tahap)
        const toe = section.locator('[data-toe]').first()
        const label = (await toe.getAttribute('aria-label'))!
        await toe.click()
        const panel = page.locator('[role=dialog][aria-labelledby=judul-pelajaran]')
        await expect(panel, `${city} tahap ${tahap}: ${label}`).toBeVisible()
        expect(label).toContain(await panel.locator('#judul-pelajaran').innerText())
        await panel.evaluate(async (element) => {
          await Promise.all(element.getAnimations().map((animation) => animation.finished))
        })
        await expect(panel).toHaveCSS('opacity', '1')
        const rows = await panel.evaluate((panel) => {
          // [r, g, b, alfa] dari rgb()/rgba() (0-255) atau color(srgb ...) (0-1).
          const parse = (value: string) => {
            const numbers = value.match(/\d*\.?\d+/g)!.map(Number)
            const unit = value.startsWith('color(') ? 255 : 1
            return [...numbers.slice(0, 3).map((v) => v * unit), numbers[3] ?? 1] as number[]
          }
          const over = (top: number[], below: number[]) =>
            top.slice(0, 3).map((v, i) => v * top[3]! + below[i]! * (1 - top[3]!))
          const luminance = (color: number[]) =>
            color
              .map((v) => {
                const s = v / 255
                return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
              })
              .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0)
          const background = (element: Element | null): number[] => {
            const layers: number[][] = []
            for (let node = element; node; node = node.parentElement) {
              const color = parse(getComputedStyle(node).backgroundColor)
              if (color[3]! > 0) layers.push(color)
              if (color[3] === 1) break
            }
            return layers.reduceRight((below, layer) => over(layer, below), [255, 255, 255])
          }
          const out: { text: string; color: string; ratio: number }[] = []
          const walker = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT)
          while (walker.nextNode()) {
            const text = walker.currentNode.textContent?.trim()
            const element = walker.currentNode.parentElement
            if (!text || !element || !element.checkVisibility()) continue
            const back = background(element)
            const fg = luminance(over(parse(getComputedStyle(element).color), back))
            const bg = luminance(back)
            out.push({
              text,
              color: getComputedStyle(element).color,
              ratio: (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05),
            })
          }
          return out
        })
        expect(rows.length).toBeGreaterThan(0)
        for (const row of rows)
          expect(
            row.ratio,
            `${city} tahap ${tahap} ${row.text} ${row.color}`,
          ).toBeGreaterThanOrEqual(4.5)
        await page.keyboard.press('Escape')
        await expect(panel).toHaveCount(0)
      }
      expect(tahaps.size).toBeGreaterThan(1)
    }
  })
}
