import { expect, type Page } from '@playwright/test'

export async function freshStart(page: Page) {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.goto('/')
}

export async function applyPreset(page: Page, name: RegExp) {
  await freshStart(page)
  await page.getByRole('button', { name: 'Coba mode demo' }).click()
  await page.getByRole('button', { name }).click()
  await expect(page).toHaveURL(/\/belajar|\/mulai/)
}

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

async function visible(page: Page, name: string) {
  const locator = button(page, name).first()
  return (await locator.count()) > 0 && (await locator.isVisible()) && (await locator.isEnabled())
}

export type Answerer = (page: Page) => Promise<string | null>

/** Menunggu judul soal yang belum pernah dijawab, supaya Answerer tidak membaca soal sebelumnya. */
async function freshQuestion(page: Page) {
  const title = page.locator('h1:not([data-e2e-seen])').first()
  await title.waitFor({ timeout: 5000 }).catch(() => {})
  await title.evaluate((element) => element.setAttribute('data-e2e-seen', '')).catch(() => {})
}

/** Jawaban khusus dari Answerer: tekan "Aku belum tahu" di tes penempatan. */
export const DONT_KNOW = '__tidak_tahu__'

/** Soal dan lembar yang sedang keluar dibuat inert; tunggu sampai hilang supaya tidak diketuk. */
export async function settled(page: Page) {
  await page
    .locator('[inert]')
    .first()
    .waitFor({ state: 'detached', timeout: 3000 })
    .catch(() => {})
}

/** Memainkan soal sampai judul penutup muncul. Pilihan default: pilihan pertama. */
export async function playUntil(page: Page, done: RegExp, answer?: Answerer) {
  for (let step = 0; step < 250; step += 1) {
    await settled(page)
    if (await page.getByRole('heading', { name: done }).isVisible()) return
    if (await visible(page, 'Oke, sudah kenal')) {
      await button(page, 'Oke, sudah kenal').click()
      continue
    }
    if (await visible(page, 'Lanjut')) {
      await button(page, 'Lanjut').first().click()
      continue
    }
    if (await visible(page, 'Lewati, tidak bisa menulis sekarang')) {
      await button(page, 'Lewati, tidak bisa menulis sekarang').click()
      continue
    }
    const input = page.locator('input[lang="ja"]')
    if (await input.count()) {
      await input.fill('a')
      await button(page, 'Periksa').click()
      continue
    }
    const lefts = page.locator('[class*="matchTile"][lang="ja"]:not([disabled])')
    if (await lefts.count()) {
      const rights = page.locator('[class*="matchTile"]:not([lang]):not([disabled])')
      const before = await lefts.count()
      const options = await rights.count()
      for (let index = 0; index < options && (await lefts.count()) === before; index += 1) {
        await lefts.first().click()
        await rights.nth(index).click()
        await page.waitForTimeout(450)
      }
      continue
    }
    const choices = page.locator('[role="group"][aria-label="Jawabanmu"] button')
    if (await choices.count()) {
      await freshQuestion(page)
      const wanted = answer ? await answer(page) : null
      if (wanted === DONT_KNOW) {
        await button(page, 'Aku belum tahu').click()
        continue
      }
      const texts = await choices.evaluateAll((buttons) =>
        buttons.map((button) => {
          const copy = button.cloneNode(true) as HTMLElement
          copy.querySelectorAll('rt, [aria-hidden="true"]').forEach((node) => node.remove())
          return (copy.textContent ?? '').replace(/\s+/g, '')
        }),
      )
      const index = wanted ? texts.indexOf(wanted.replace(/\s+/g, '')) : -1
      await choices.nth(Math.max(0, index)).click()
      if (await visible(page, 'Periksa')) await button(page, 'Periksa').click()
      continue
    }
    const bank = page.locator(
      '[role="group"][aria-label="Potongan kata"] button:not([aria-hidden="true"])',
    )
    if (await bank.count()) {
      await bank.first().click()
      await button(page, 'Periksa').click()
      continue
    }
    await page.waitForTimeout(150)
  }
  throw new Error(`Judul ${done} tidak muncul`)
}

export async function expectNoHorizontalScroll(page: Page) {
  const [scrollWidth, width] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    window.innerWidth,
  ])
  expect(scrollWidth).toBeLessThanOrEqual(width)
}
