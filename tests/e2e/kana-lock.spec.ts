import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount, realProgressView } from './accounts.ts'
import { KANA_GROUPS, PAW_KANA_GROUPS, kanaQuestions } from '../../src/domain/kanaGate.ts'
import kanaTable from '../../content/kana.json' with { type: 'json' }

const GATE_TOTAL = PAW_KANA_GROUPS.length
const FULL_QUESTIONS = kanaQuestions(PAW_KANA_GROUPS).length
const FULL_MINUTES = Math.ceil(FULL_QUESTIONS / 10)

/**
 * Tes kana dialihkan ke pelajaran "Huruf bertitik" selama pelajaran itu belum selesai (keputusan pemilik 2 Desember
 * 2026: huruf bertitik diajarkan sebagai aturan sebelum tes). Sesudah pelajarannya ditandai selesai, tesnya terbuka.
 */
async function throughMarksLesson(page: Page, heading = 'Huruf bertitik') {
  await expect(page).toHaveURL(/\/persiapan-kana\/bertitik$/)
  await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible()
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('atum:v1')!)
    saved.progress.kana = {
      ...saved.progress.kana,
      version: 1,
      passed: saved.progress.kana?.passed ?? {},
      marksLesson: true,
    }
    localStorage.setItem('atum:v1', JSON.stringify(saved))
  })
  await page.goto('/persiapan-kana/tes')
}

for (const admin of [false, true]) {
  for (const scenario of [
    // Huruf dasar dulu, lalu pelajaran "Huruf bertitik" (keputusan pemilik 2 Desember 2026); dulu tiap bagian
    // bertitik dipelajari per huruf di urutan bagiannya.
    { passed: 1, learned: false, path: '/pelajari-kana/kata' },
    { passed: 1, learned: true, path: '/persiapan-kana/belajar/kata-basic' },
    { passed: 2, learned: false, path: '/pelajari-kana/kata' },
    { passed: 3, learned: false, path: '/persiapan-kana/bertitik' },
    { passed: 3, learned: true, path: '/persiapan-kana/bertitik' },
    { passed: 0, learned: 'basic', path: '/persiapan-kana/belajar/hira-basic' },
  ]) {
    test(`measured gate: ${scenario.passed} sections, letters ${scenario.learned}, admin ${admin}`, async ({
      page,
    }) => {
      const state = accountState('new')
      state.demo.admin = admin
      await realProgressView(page)
      state.progress.kana!.passed = Object.fromEntries(
        PAW_KANA_GROUPS.slice(0, scenario.passed).map(({ id }) => [id, true]),
      )
      if (scenario.learned) {
        for (const script of Object.values(kanaTable)) {
          const rows = scenario.learned === 'basic' ? [script.gojuon] : Object.values(script)
          for (const cell of rows.flat(2)) {
            if (cell) state.srs.items[cell.id] = { lvl: 1, due: 0, ok: 1, ng: 0, last: Date.now() }
          }
        }
      }
      const viewport = admin ? { width: 1440, height: 900 } : { width: 375, height: 660 }
      await page.setViewportSize(viewport)
      await seedAccount(page, state)
      await page.goto('/kana')
      await page
        .getByRole('navigation', { name: 'Navigasi utama' })
        .last()
        .getByRole('link', { name: 'Belajar', exact: true })
        .click({ force: true })
      const sheet = page.getByRole('dialog', { name: 'Menuju Fukuoka', exact: true })
      const count = `${scenario.passed} / ${GATE_TOTAL} bagian kana lulus`
      await expect(sheet.getByText(count, { exact: true })).toBeVisible()
      await expect(sheet.getByRole('progressbar')).toHaveAttribute('aria-valuetext', count)
      await expect(sheet.getByRole('progressbar')).toHaveAttribute(
        'aria-valuenow',
        String(Math.round((scenario.passed / GATE_TOTAL) * 100)),
      )
      await expect(sheet.getByRole('button', { name: 'Lanjut belajar' })).toBeInViewport({
        ratio: 1,
      })
      await sheet.getByRole('button', { name: 'Lanjut belajar' }).click()
      await expect(page).toHaveURL(scenario.path)
      expect(
        (await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))).progress.kana,
      ).toEqual(state.progress.kana)

      await page.goto('/persiapan-kana/tes')
      await throughMarksLesson(page)
      const remaining = PAW_KANA_GROUPS.slice(scenario.passed)
      const questions = kanaQuestions(remaining, state.progress.kana).length
      await expect(page.getByRole('heading', { name: 'Uji Bebas Romaji' })).toBeVisible()
      await expect(
        page.getByText(`±${Math.ceil(questions / 10)} menit · ${questions} soal baca & ketik`),
      ).toBeVisible()
    })
  }
}

test.describe('English measured gate', () => {
  test.use({ defaultLang: 'en' })
  test('shows the same finish line and timed check', async ({ page }) => {
    const state = accountState('new')
    delete state.progress.kana
    await seedAccount(page, state)
    await page.goto('/pelajaran/paw-01')
    const sheet = page.getByRole('dialog', { name: 'Next stop: Fukuoka' })
    await expect(sheet.getByText('City lessons have no romaji, so learn kana first.')).toBeVisible()
    await expect(sheet.getByRole('progressbar')).toHaveAttribute(
      'aria-valuetext',
      `0 / ${GATE_TOTAL} kana sections passed`,
    )
    // Keputusan pemilik 19 Desember 2026 (Opsi B): tombol tes lewati di KanaLock langsung menuju tes tanpa "Marked letters".
    await sheet.getByRole('button', { name: 'Already know it? Test out', exact: true }).click()
    await expect(page).toHaveURL(/\/persiapan-kana\/tes\?lewati=1$/)
    await expect(page.getByRole('heading', { name: 'Romaji-free Check' })).toBeVisible()
    await expect(
      page.getByText(`±${FULL_MINUTES} min · ${FULL_QUESTIONS} reading & typing questions`),
    ).toBeVisible()
  })
})

for (const account of ['new', 'migrated'] as const) {
  test(`${account} learner stays on the current tab when Paw or Kanji is locked`, async ({
    page,
  }, testInfo) => {
    const shots = testInfo.project.name === 'chromium' ? process.env.KANA_SHOTS : undefined
    await page.setViewportSize({ width: 375, height: 660 })
    const state = accountState(account)
    delete state.progress.kana
    await seedAccount(page, state)
    await page.goto('/belajar')
    await expect(page).toHaveURL(/\/kana$/)
    const nav = page.getByRole('navigation', { name: 'Navigasi utama' }).last()
    const paw = nav.getByRole('link', { name: 'Belajar', exact: true })
    const kanji = page.getByRole('radio', { name: 'Kanji', exact: true })
    await expect(paw).toHaveAttribute('aria-disabled', 'true')
    await expect(kanji).toHaveAttribute('aria-disabled', 'true')
    await expect(page.getByRole('dialog')).toBeHidden()
    if (account === 'new' && shots)
      await page.screenshot({
        path: `${shots}/after-kana.png`,
        animations: 'disabled',
        scale: 'css',
      })

    await paw.click({ force: true })
    const sheet = page.getByRole('dialog', { name: 'Menuju Fukuoka', exact: true })
    await expect(
      sheet.getByText('Di kota nggak ada romaji, jadi kuasai kana dulu ya.'),
    ).toBeVisible()
    await expect(sheet.getByText(`0 / ${GATE_TOTAL} bagian kana lulus`)).toBeVisible()
    await expect(sheet.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')
    await expect(sheet.getByRole('button', { name: /Miko/ })).toBeVisible()
    await expect(page).toHaveURL(/\/kana$/)
    if (account === 'new' && shots)
      await page.screenshot({
        path: `${shots}/after-paw.png`,
        animations: 'disabled',
        scale: 'css',
      })
    await page.setViewportSize({ width: 360, height: 640 })
    await expect(sheet.getByRole('button', { name: 'Lanjut belajar', exact: true })).toBeInViewport(
      {
        ratio: 1,
      },
    )
    await expect(
      sheet.getByRole('button', { name: 'Sudah hafal? Tes lewati kana', exact: true }),
    ).toBeInViewport({
      ratio: 1,
    })
    await page.setViewportSize({ width: 375, height: 660 })
    await sheet.getByRole('button', { name: 'Tutup', exact: true }).click()
    await expect(sheet).toBeHidden()
    await expect(paw).toBeFocused()

    await page.getByRole('radio', { name: 'Katakana', exact: true }).click()
    await kanji.click({ force: true })
    await expect(sheet).toBeVisible()
    await expect(page.getByRole('radio', { name: 'Katakana', exact: true })).toBeChecked()
    if (account === 'new' && shots)
      await page.screenshot({
        path: `${shots}/after-kanji.png`,
        animations: 'disabled',
        scale: 'css',
      })
    await sheet.getByRole('button', { name: 'Lanjut belajar', exact: true }).click()
    await expect(sheet).toBeHidden()
    await expect(page).toHaveURL(/\/pelajari-kana\/hira$/)

    await page.goto('/kana')

    await paw.press('Enter')
    // Keputusan pemilik 19 Desember 2026 (Opsi B): tombol tes lewati di KanaLock langsung membuka tes tanpa "Huruf bertitik".
    await sheet.getByRole('button', { name: 'Sudah hafal? Tes lewati kana', exact: true }).click()
    await expect(page).toHaveURL(/\/persiapan-kana\/tes\?lewati=1$/)
    await expect(page.getByRole('heading', { name: 'Uji Bebas Romaji', exact: true })).toBeVisible()
    await expect(
      page.getByText(`±${FULL_MINUTES} menit · ${FULL_QUESTIONS} soal baca & ketik`),
    ).toBeVisible()
    for (const route of ['/pelajari-kana/kanji', '/latihan-kana/kanji', '/pelajaran/paw-01']) {
      await page.goto(route)
      await expect(page).toHaveURL(/\/kana$/)
      await expect(sheet).toBeVisible()
    }
  })
}

test('Paw and Kanji unlock together after the final basic kana family passes', async ({ page }) => {
  const state = accountState('new')
  const last = PAW_KANA_GROUPS.at(-1)!
  state.progress.kana!.passed = Object.fromEntries(
    PAW_KANA_GROUPS.slice(0, -1).map(({ id }) => [id, true]),
  )
  await seedAccount(page, state)
  await page.goto('/kana')
  const kanji = page.getByRole('radio', { name: 'Kanji', exact: true })
  await expect(kanji).toHaveAttribute('aria-disabled', 'true')
  await page.evaluate(
    async ({ id, answers }) => {
      const path = '/src/services/index.ts'
      const { progressService } = await import(path)
      progressService.recordKanaAttempt([id], answers)
    },
    { id: last.id, answers: kanaQuestions([last], state.progress.kana).map((q) => q.answer) },
  )
  await expect(kanji).not.toHaveAttribute('aria-disabled', 'true')
  await kanji.click()
  await expect(kanji).toBeChecked()
  await page.goto('/belajar')
  await expect(page).toHaveURL(/\/belajar$/)
  await page.reload()
  await expect(page).toHaveURL(/\/belajar$/)
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).progress.kana.passed),
  ).toEqual(Object.fromEntries(PAW_KANA_GROUPS.map(({ id }) => [id, true])))
  // Combinations like きゃ are not required for Paw unlock
  expect(KANA_GROUPS.length).toBeGreaterThan(PAW_KANA_GROUPS.length)
})
