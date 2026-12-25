import { expect, type Page } from '@playwright/test'

export async function freshStart(page: Page) {
  await page.goto('/')
  await page.evaluate(() => {
    const lang = (window as unknown as { __atumDefaultLang?: string }).__atumDefaultLang
    localStorage.clear()
    if (lang) localStorage.setItem('atum:lang', lang)
  })
  await page.goto('/')
}

export async function applyPreset(page: Page, name: RegExp, welcome = false) {
  await freshStart(page)
  await page.getByRole('button', { name: 'Coba mode demo' }).click()
  await page.getByRole('button', { name }).click()
  await expect(page).toHaveURL(/\/(belajar|mulai|tiba|kana|persiapan-kana)/)
  if (!welcome) {
    const skip = page.getByRole('button', { name: 'Lewati', exact: true })
    await expect(
      skip.or(page.getByRole('button', { name: 'Ganti kota', exact: true })),
    ).toBeVisible()
    if (await skip.isVisible()) {
      await skip.click()
      await expect(page).toHaveURL(/\/belajar/)
    }
  }
}

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

/** Label tombol dan grup yang dipakai playUntil, per bahasa tampilan. */
export const LABELS = {
  id: {
    gotIt: 'Oke, sudah kenal',
    continue: 'Lanjut',
    traceSkip: 'Lewati',
    check: 'Periksa',
    dontKnow: 'Aku belum tahu',
    answers: 'Jawabanmu',
    wordBank: 'Potongan kata',
  },
  en: {
    gotIt: 'Got it',
    continue: 'Continue',
    traceSkip: 'Skip',
    check: 'Check',
    dontKnow: "I don't know yet",
    answers: 'Your answer',
    wordBank: 'Word bank',
  },
}

type Labels = (typeof LABELS)['id']

async function visible(page: Page, name: string) {
  const locator = button(page, name).first()
  return (await locator.count()) > 0 && (await locator.isVisible()) && (await locator.isEnabled())
}

/** Tombol Lanjut yang terlihat dan aktif atau sedang jeda singkat (`aria-disabled` tanpa `disabled`). */
async function visibleContinue(page: Page, name: string) {
  const locator = button(page, name).first()
  if ((await locator.count()) === 0 || !(await locator.isVisible())) return false
  if (await locator.isEnabled()) return true
  return locator.evaluate(
    (element) =>
      element instanceof HTMLButtonElement &&
      !element.disabled &&
      element.getAttribute('aria-disabled') === 'true',
  )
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
export async function playUntil(
  page: Page,
  done: RegExp,
  answer?: Answerer,
  labels: Labels = LABELS.id,
  /** Jawaban soal mengetik; tanpa ini kolom diisi "a". */
  typed?: Answerer,
) {
  for (let step = 0; step < 250; step += 1) {
    await settled(page)
    if (await page.getByRole('heading', { name: done }).isVisible()) return
    // Milestone close-ups now precede the result (owner, 30 Nov). Do not consume
    // the result's Continue while waiting for the final heading to mount.
    if (await page.locator('[data-summary-step], [data-milestone-step]').count()) {
      await expect(page.getByRole('heading', { name: done })).toBeVisible({ timeout: 15_000 })
      return
    }
    if (await visible(page, labels.gotIt)) {
      await button(page, labels.gotIt).click()
      continue
    }
    if (await visibleContinue(page, labels.continue)) {
      const next = await button(page, labels.continue).first().elementHandle()
      if (await page.locator('[data-summary-step], [data-milestone-step]').count()) {
        await expect(page.getByRole('heading', { name: done })).toBeVisible({ timeout: 15_000 })
        return
      }
      // Keep this exact player button, never a newly mounted result's Continue.
      await next?.click({ timeout: 3000 }).catch(() => {})
      continue
    }
    if (await visible(page, labels.traceSkip)) {
      await button(page, labels.traceSkip).click()
      continue
    }
    const input = page.locator('input[lang="ja"]')
    if (await input.count()) {
      await freshQuestion(page)
      await input.fill((typed && (await typed(page))) || 'a')
      await button(page, labels.check).click()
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
    const choices = page.locator(`[role="group"][aria-label="${labels.answers}"] button`)
    if (await choices.count()) {
      await freshQuestion(page)
      const wanted = answer ? await answer(page) : null
      if (wanted === DONT_KNOW) {
        await button(page, labels.dontKnow).click()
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
      // Layar bisa berganti (soal terakhir selesai) antara menghitung pilihan dan mengetuk; ulangi dari awal.
      const clicked = await choices
        .nth(Math.max(0, index))
        .click({ timeout: 3000 })
        .then(() => true)
        .catch(() => false)
      if (clicked && (await visible(page, labels.check))) await button(page, labels.check).click()
      continue
    }
    const bank = page.locator(
      `[role="group"][aria-label="${labels.wordBank}"] button:not([aria-hidden="true"])`,
    )
    if (await bank.count()) {
      await bank.first().click()
      // Tes penempatan tidak punya tombol Periksa: jawaban dikirim lewat Lanjut di putaran berikutnya.
      if (await visible(page, labels.check)) await button(page, labels.check).click()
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

/** Membuka langkah terakhir ringkasan, tanpa menekan aksi yang meninggalkan ringkasan. */
export async function summaryNext(page: Page, label = 'Lanjut') {
  const summary = page.locator('[data-summary-step]')
  if (await summary.count()) {
    for (
      let step = 0;
      step < 4 && (await summary.getAttribute('data-summary-final')) !== 'true';
      step += 1
    ) {
      const previous = await summary.getAttribute('data-summary-step')
      await page.getByRole('button', { name: label, exact: true }).click()
      await expect(summary).not.toHaveAttribute('data-summary-step', previous!)
    }
    await expect(summary).toHaveAttribute('data-summary-final', 'true')
    return
  }
  await page.getByRole('button', { name: label, exact: true }).click()
  // Layar kedua ringkasan: target harian atau streak (baris koban hanya tampil kalau ada koban).
  await expect(
    page.getByText(/pelajaran hari ini|Target hari ini|streak|beruntun/i).first(),
  ).toBeVisible()
}

/** Ke peta Belajar; sambutan kota (`/tiba`) yang tampil sekali per kota dilewati dulu. */
export async function toMap(page: Page) {
  await expect(page).toHaveURL(/\/(belajar|tiba)/)
  // Peta mengalihkan ke sambutan sesudah dimuat, jadi tunggu sebentar sebelum memeriksa alamatnya.
  await page.waitForTimeout(600)
  // Akun yang sudah sampai kota kedua bisa mendapat dua sambutan berturut-turut.
  for (let round = 0; round < 3 && /\/tiba/.test(page.url()); round++) {
    const skip = page.getByRole('button', { name: 'Lewati', exact: true })
    await expect(skip).toBeEnabled()
    await skip.click()
    await page
      .waitForURL((url) => !url.pathname.startsWith('/tiba'), { timeout: 5000 })
      .catch(() => {})
  }
  // Di mesin yang lambat sambutannya baru muncul sesudah pemeriksaan di atas.
  await expect(async () => {
    if (/\/tiba/.test(page.url()))
      await page.getByRole('button', { name: 'Lewati', exact: true }).click({ timeout: 2000 })
    await expect(page).toHaveURL(/\/belajar/, { timeout: 2000 })
  }).toPass({ timeout: 15_000 })
}

/** Lewati halaman cara ingat sesudah kartu huruf baru; hanya ada untuk huruf yang petunjuknya sudah termuat. */
export async function passMemoryHint(page: Page) {
  await settled(page)
  if (await page.getByRole('heading', { name: /^(Cara ingat|How to remember)$/ }).isVisible())
    await page.getByRole('button', { name: /^(Lanjut|Continue)$/ }).click()
}

/** Ulangan berisi satu kata saja, yang ditanyakan sebagai soal ketik. */
export async function openTypedReview(page: Page, word: string) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await applyPreset(page, /^Pelajar aktif/)
  // Dipasang sebelum aplikasi menyala di halaman berikutnya, supaya tidak ketimpa simpanan halaman ini.
  await page.addInitScript((id) => {
    Math.random = () => 0.999
    if (sessionStorage.getItem('uji:ulangan')) return
    sessionStorage.setItem('uji:ulangan', '1')
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    state.user.settings.autoAudio = false
    state.srs.items = {}
    state.srs.words = { [id]: { lvl: 4, due: 1, last: 1, ok: 8, ng: 0 } }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  }, word)
  await page.goto('/ulangan/sesi')
}
