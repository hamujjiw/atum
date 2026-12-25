import { accountState, seedAccount } from './accounts.ts'
import { expect, test, type Page } from './base.ts'
import { ticketId } from '../../src/domain/city.ts'

/**
 * Aturan desktop (CLAUDE.md nomor 9): layar satu langkah adalah satu blok di tengah layar. Bar atas, isi, dan tombol
 * utama menempel, jadi tidak ada celah tegak besar di antaranya dan sisa ruang atas dan bawahnya seimbang.
 */
const MAX_GAP = 90
const MAX_OFFSET = 60

function graduate() {
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  for (let n = 1; n <= 168; n += 1) {
    const id = `paw-${String(n).padStart(2, '0')}`
    for (const key of [id, `${id}:palm`, `${id}:two`])
      state.progress.lessons[key] = {
        completedAt: 1,
        bestAccuracy: 1,
        timesCompleted: 1,
        sessionsDone: 1,
      }
  }
  for (const city of ['hiroshima', 'okayama', 'kobe', 'osaka', 'kyoto', 'nagoya'] as const)
    state.progress.units[ticketId(city)] = { status: 'completed', testScore: 1 }
  return state
}

async function measure(page: Page) {
  return page.evaluate(() => {
    const boxes: { top: number; bottom: number }[] = []
    const add = ({ top, bottom, width, height }: DOMRect) => {
      if (width > 4 && height > 4 && height < window.innerHeight * 0.7) boxes.push({ top, bottom })
    }
    for (const element of document.querySelectorAll('#root *')) {
      if (!element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
      if (element.closest('[class*="srOnly"]')) continue
      if (element.matches('button, img, input, svg:not(svg svg), [role="progressbar"]'))
        add(element.getBoundingClientRect())
      for (const node of element.childNodes) {
        if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue
        const range = document.createRange()
        range.selectNode(node)
        add(range.getBoundingClientRect())
      }
    }
    boxes.sort((a, b) => a.top - b.top)
    let bottom = boxes[0]?.bottom ?? 0
    let gap = 0
    for (const box of boxes) {
      gap = Math.max(gap, box.top - bottom)
      bottom = Math.max(bottom, box.bottom)
    }
    return { gap, offset: Math.abs((boxes[0]?.top ?? 0) - (window.innerHeight - bottom)) }
  })
}

async function expectOneBlock(page: Page, name: string) {
  await expect
    .poll(async () => (await measure(page)).gap, { message: `celah tegak ${name}` })
    .toBeLessThanOrEqual(MAX_GAP)
  expect((await measure(page)).offset, `blok di tengah ${name}`).toBeLessThanOrEqual(MAX_OFFSET)
}

const start = (page: Page) => page.getByRole('button', { name: /^Mulai/ }).first()

for (const [width, height] of [
  [1440, 900],
  [1024, 768],
] as const) {
  test.describe(`desktop satu blok ${width}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.emulateMedia({ reducedMotion: 'reduce' })
    })

    for (const path of ['/ujian/simulasi-n5', '/ujian/contoh-n3', '/ujian/contoh-jft'])
      test(`ujian ${path}`, async ({ page }) => {
        await seedAccount(page, graduate())
        await page.goto(path)
        await expect(start(page)).toBeVisible()
        await expectOneBlock(page, 'pembuka')
        await start(page).click()
        await expect(page.getByRole('button', { name: 'Berikutnya' }).first()).toBeVisible()
        await expectOneBlock(page, 'soal')
      })

    test('halaman JLPT dan Tantangan kilat', async ({ page }) => {
      await seedAccount(page, graduate())
      await page.goto('/ujian/jlpt')
      await expect(start(page)).toBeVisible()
      await expectOneBlock(page, 'JLPT')
      await page.goto('/ulangan/kilat')
      await start(page).click()
      const score = page.getByText(/^Skor/)
      const choice = page.locator('main button, [class*="choice"]').last()
      await expect(score).toBeVisible()
      const [scoreBox, choiceBox] = [await score.boundingBox(), await choice.boundingBox()]
      expect(Math.abs(scoreBox!.x - choiceBox!.x)).toBeLessThanOrEqual(2)
    })

    test('pilih level tes penempatan', async ({ page }) => {
      await seedAccount(page, accountState('new'))
      await page.goto('/pengaturan')
      await page.getByRole('button', { name: /Cari levelmu/ }).click()
      await expect(page.getByRole('heading', { name: 'Mau tes level mana?' })).toBeVisible()
      await expectOneBlock(page, 'pilih level')
    })

    test('huruf bertitik', async ({ page }) => {
      await seedAccount(page, graduate())
      await page.goto('/persiapan-kana/bertitik')
      await start(page).click()
      await expect(page.getByRole('button', { name: 'Lanjut' })).toBeVisible()
      await expectOneBlock(page, 'soal')
    })

    test('kenalan dan onboarding', async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem('atum:lang', 'id'))
      await page.goto('/mulai')
      await page.getByRole('button', { name: 'Mulai belajar' }).click()
      const next = page.getByRole('button', { name: /^(Lanjut|Adopsi)/ })
      for (let step = 0; step < 2; step += 1) {
        await expect(next).toBeEnabled()
        await expectOneBlock(page, `kenalan ${step + 1}`)
        await next.click()
      }
      await expect(page).toHaveURL(/\/onboarding$/)
      for (const step of ['alasan', 'target', 'kana']) {
        await expectOneBlock(page, step)
        await page.getByRole('radio').first().click()
        await next.click()
      }
      await expect(page.getByRole('heading', { name: 'Rute belajarmu' })).toBeVisible()
      await expectOneBlock(page, 'rute')
    })
  })
}
