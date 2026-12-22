import { expect, test, type Page, type TestInfo } from './base.ts'
import items from '../../content/items.json' with { type: 'json' }
import { applyPreset, passMemoryHint, settled, playUntil, summaryNext } from './helpers.ts'
import { accountState, seedAccount, realProgressView } from './accounts.ts'

test.use({ viewport: { width: 375, height: 660 } })

test('kanji: pemilih memisahkan kanji dan progres tiap kota, termasuk pratinjau Kobe', async ({
  page,
}) => {
  const state = accountState('new')
  state.demo.admin = true
  state.user!.settings.city = 'hiroshima'
  await realProgressView(page)
  const learned = { lvl: 4, due: 0, ok: 1, ng: 0, last: 0 }
  for (const char of ['人', '名', '木', '道', '住']) state.srs.items[`kanji:${char}`] = learned
  await seedAccount(page, state)
  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
  const picker = page.getByRole('radiogroup', { name: 'Kota', exact: true })
  const city = (name: string) => picker.getByRole('radio', { name, exact: true })
  const level = (name: string) =>
    page.getByRole('radiogroup', { name: 'Tingkat JLPT' }).getByRole('radio', { name, exact: true })
  const tile = (char: string) => page.getByRole('button', { name: new RegExp(`^${char},`) })
  const bar = page.getByRole('progressbar')
  const progress = bar.locator('..')

  await expect(level('N5')).toBeChecked()
  await expect(city('Hiroshima')).toBeChecked()
  await expect(city('Okayama')).toHaveCount(0)
  await expect(city('Kobe')).toHaveCount(0)
  await expect(bar).toHaveAccessibleName('Hiroshima: 1 / 46 tercap')
  await expect(bar).toHaveAttribute('aria-valuenow', '2')
  await expect(tile('木')).toBeVisible()
  await expect(tile('木').locator('rt')).toHaveCount(0)
  await expect(tile('人')).toHaveCount(0)
  await expect(tile('私')).toHaveCount(0)
  await expect(progress.getByText('Hiroshima', { exact: true })).toBeVisible()
  await expect(progress.getByText('N5', { exact: true })).toBeVisible()

  await city('Fukuoka').click()
  await expect(bar).toHaveAccessibleName('Fukuoka: 2 / 54 tercap')
  await expect(progress.getByText('Fukuoka', { exact: true })).toBeVisible()
  await expect(bar).toHaveAttribute('aria-valuenow', '4')
  await expect(tile('人')).toBeVisible()
  await expect(tile('木')).toHaveCount(0)

  await level('N4').click()
  await expect(city('Okayama')).toBeChecked()
  // Kobe sudah berisi kurikulum penuh, jadi tidak lagi berlabel "Segera hadir".
  await expect(city('Kobe')).toHaveAccessibleDescription('')
  await expect(city('Fukuoka')).toHaveCount(0)
  await expect(city('Hiroshima')).toHaveCount(0)
  await expect(bar).toHaveAccessibleName('Okayama: 1 / 96 tercap')
  await expect(progress.getByText('Okayama', { exact: true })).toBeVisible()
  await expect(progress.getByText('N4', { exact: true })).toBeVisible()
  await expect(tile('道')).toHaveAttribute('data-state', 'stamped')
  await expect(tile('乗').locator('rt')).not.toHaveCount(0)
  await expect(tile('住')).toHaveCount(0)
  await expect(tile('人')).toHaveCount(0)

  await city('Kobe').click()
  await expect(city('Kobe')).toBeChecked()
  await expect(bar).toHaveAccessibleName('Kobe: 1 / 110 tercap')
  await expect(progress.getByText('Kobe', { exact: true })).toBeVisible()
  await expect(progress.getByText('N4', { exact: true })).toBeVisible()
  await expect(tile('道')).toHaveCount(0)
  await expect(tile('家')).toHaveAttribute('data-state', /open|next/)
  await expect(tile('住')).toHaveAttribute('data-state', 'stamped')
  await tile('家').click()
  await expect(page.getByRole('dialog')).toBeVisible()
})

test('kanji: kartu dari pelajaran tetap bisa dibuka sebelum kota terbuka', async ({ page }) => {
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  for (const item of items.filter((item) => item.type === 'kanji' && item.jlpt === 'N5')) {
    state.srs.items[item.id] = { lvl: 4, due: 0, ok: 0, ng: 0, last: 0 }
  }
  await seedAccount(page, state)
  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
  const n4 = page.getByRole('radio', { name: 'N4', exact: true })
  await expect(n4).toBeDisabled()

  await page.getByRole('button', { name: /^Pelajari 2 kanji/ }).click()
  await playUntil(page, /Kanji baru dipelajari|Nilai sempurna/)
  await summaryNext(page)
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  await expect(page).toHaveURL(/\/kana$/)
  await expect
    .poll(() =>
      page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).srs.items['kanji:道']?.lvl),
    )
    .toBeGreaterThan(0)

  await page.getByRole('link', { name: 'Kata', exact: true }).click()
  await expect(n4).toBeDisabled()
  await page
    .getByRole('navigation')
    .getByRole('link', { name: /^Huruf/ })
    .click()
  await page.getByRole('radio', { name: 'Kanji', exact: true }).click()

  await n4.click()
  const okayama = page.getByRole('radio', { name: 'Okayama', exact: true })
  await expect(okayama).toBeChecked()
  await expect(okayama).toHaveAccessibleDescription('N4: Terkunci')
  await expect(page.getByRole('progressbar')).toHaveAccessibleName('Okayama: 2 / 96 tercap')
  const tile = page.getByRole('button', { name: /^道,/ })
  await expect(tile).toHaveAttribute('data-state', 'stamped')
  await tile.click()
  await expect(page.getByRole('dialog')).toBeVisible()
})

test('kanji: detail menampilkan kanji utuh dan furigana hanya untuk yang belum dipelajari', async ({
  page,
}, info) => {
  const state = accountState('new')
  state.progress.units['tiket-hiroshima'] = { status: 'completed' }
  state.srs.items['kanji:出'] = { lvl: 4, due: 0, ok: 1, ng: 0, last: 0 }
  await seedAccount(page, state)
  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
  await page.getByRole('radio', { name: 'Hiroshima', exact: true }).click()
  await page.getByRole('button', { name: /^出,/ }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('Ada di kota', { exact: true })).toBeVisible()
  const signs = dialog.locator('[class*="signList"]')
  await expect(signs).toContainText('pintu keluar')
  await expect(signs).toContainText('出')
  await expect(signs).toContainText('口')
  await expect(signs.locator('rt')).toHaveText(['ぐち'])
  await expect(dialog.locator('[class*="sheetKana"] rt')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^出,/ }).locator('rt')).toHaveCount(0)
  await expect(dialog.getByText('Bacaan on', { exact: true })).toBeVisible()
  await expect(dialog.getByText('Bacaan kun', { exact: true })).toBeVisible()
  await signs.scrollIntoViewIfNeeded()
  await page.screenshot({
    path: info.outputPath('detail-city-signs-375x660.png'),
    animations: 'disabled',
    scale: 'css',
  })
})

test('pustaka dan semua pembanding kana memakai gaya ATUM yang sama', async ({ page }, info) => {
  test.setTimeout(120_000)
  await seedAccount(page, accountState('new'))
  await page.goto('/kana')
  const shot = async (name: string) => {
    await settled(page)
    await page.screenshot({
      path: info.outputPath(`kana-${name}-375x660.png`),
      animations: 'disabled',
      scale: 'css',
    })
  }
  const tile = page.getByRole('button', { name: /^あ,/ })
  const appearance = async (element: typeof tile) =>
    element.evaluate((node) => {
      const style = getComputedStyle(node)
      return [
        'min-height',
        'padding-top',
        'border-radius',
        'box-shadow',
        'background-color',
        'border-top-color',
        'border-top-style',
      ].map((property) => style.getPropertyValue(property))
    })
  const kanaAppearance = await appearance(tile)
  await shot('library')
  await tile.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await shot('detail')
  await page.keyboard.press('Escape')
  await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
  expect(await appearance(page.getByRole('button', { name: /^人,/ }))).toEqual(kanaAppearance)
  await expect(page.getByRole('button', { name: /^人,/ }).locator('rt')).toHaveText('ひと')
  const host = page.getByRole('button', { name: /Miko/ })
  await expect(host).toBeVisible()
  // Lembar Kunci Kana yang tertutup juga memuat gelembung Miko; yang diperiksa gelembung di halaman.
  const bubble = page.locator('main [class*="bubble"]')
  const greeting = await bubble.innerText()
  await host.click()
  await expect(bubble).not.toHaveText(greeting)
  await page.goto('/pelajari-kana/hira')
  await expect(page.getByRole('button', { name: 'Oke, sudah kenal', exact: true })).toBeVisible()
  await shot('intro')
  await page.getByRole('button', { name: 'Oke, sudah kenal', exact: true }).click()
  await passMemoryHint(page)
  await expect(page.getByRole('heading', { name: 'Tulis huruf ini', exact: true })).toBeVisible()
  await shot('L08-guided')
  await page.getByRole('button', { name: 'Lewati', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeVisible()
  await shot('feedback')
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  // Sejak sesi huruf dipersingkat (2813a871), huruf kedua dikenalkan dulu sebelum soal pilih bunyi pertama.
  const question = page.getByRole('heading', { name: 'Pilih bunyi yang benar', exact: true })
  const action = (name: string) => page.getByRole('button', { name, exact: true })
  for (let step = 0; step < 12 && !(await question.isVisible()); step += 1) {
    for (const name of ['Oke, sudah kenal', 'Lewati', 'Lanjut'])
      if (await action(name).isVisible()) {
        // Tombol yang sedang beranimasi atau baru diganti dicoba lagi di putaran berikutnya.
        await action(name)
          .click({ timeout: 3000 })
          .catch(() => {})
        break
      }
    await page.waitForTimeout(400)
  }
  await expect(question).toBeVisible()
  await shot('question')
  const state = accountState('new')
  for (const item of items.filter(
    (item) => item.type === 'kana' && ['あ', 'い', 'う', 'え', 'お'].includes(item.jp),
  )) {
    // Level 2: menulis dari ingatan hanya untuk huruf level 2 ke atas (aturan G26, a096e0bb).
    state.srs.items[item.id] = { lvl: 2, due: 0, ok: 0, ng: 0, last: 0 }
  }
  await page.evaluate((state) => localStorage.setItem('atum:v1', JSON.stringify(state)), state)
  await page.goto('/latihan-kana/hira')
  await playUntil(page, /^Pasangkan yang cocok$/)
  await shot('L05-match')
  await playUntil(page, /^Tulis dari ingatan$/)
  await shot('L08-memory')
})

async function capture(page: Page, info: TestInfo, name: string) {
  await page.evaluate(async () => {
    await Promise.all(
      [600, 700, 800].map((weight) => document.fonts.load(`${weight} 16px "Plus Jakarta Sans"`)),
    )
    await document.fonts.ready
    if (
      [...document.fonts].some(
        (font) => font.family.includes('Plus Jakarta Sans') && font.status === 'error',
      )
    )
      throw new Error('Comparison font failed to load')
  })
  await expect(page.locator('[lang="ja-Latn"]')).toHaveCount(0)
  for (const viewport of [
    { width: 360, height: 640 },
    { width: 375, height: 660 },
  ]) {
    await page.setViewportSize(viewport)
    await settled(page)
    const centered = page.locator('[class*="patternBody"]')
    if (!['library', 'detail', 'migrated-library'].includes(name))
      await expect(centered).toHaveCount(1)
    if (await centered.count()) {
      await expect(centered).toHaveCSS('justify-content', /^(safe )?center$/)
      await expect
        .poll(() =>
          centered.evaluate((node) => {
            const box = node.getBoundingClientRect()
            const css = getComputedStyle(node)
            const children = [...node.children].map((child) => child.getBoundingClientRect())
            const middle =
              (Math.min(...children.map((child) => child.top)) +
                Math.max(...children.map((child) => child.bottom))) /
              2
            const expected =
              box.top +
              (box.height + parseFloat(css.paddingTop) - parseFloat(css.paddingBottom)) / 2
            return Math.abs(middle - expected)
          }),
        )
        .toBeLessThan(2)
    }
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(viewport.width)
    const questionGroup = page.locator('[class*="patternCard"] > [class*="patternIntro"]')
    const answerGroup = page.getByRole('group', { name: 'Jawabanmu', exact: true })
    if ((await questionGroup.count()) && (await answerGroup.isVisible())) {
      const question = (await questionGroup.boundingBox())!
      const answer = (await answerGroup.boundingBox())!
      const gap = await questionGroup.evaluate((node) =>
        parseFloat(getComputedStyle(node).getPropertyValue('--space-8')),
      )
      expect(answer.y - question.y - question.height).toBeGreaterThanOrEqual(gap - 1)
    }
    if (!['library', 'detail', 'migrated-library'].includes(name)) {
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollHeight))
        .toBeLessThanOrEqual(viewport.height)
      const buttons = await page.locator('button:not([aria-expanded])').evaluateAll((nodes) =>
        nodes
          .filter(
            (node) =>
              node.getClientRects().length > 0 && getComputedStyle(node).visibility !== 'hidden',
          )
          .map((node) => {
            const { width, height } = node.getBoundingClientRect()
            return { width, height }
          }),
      )
      expect(buttons.length).toBeGreaterThan(0)
      for (const box of buttons) {
        expect(Math.round(box.width * 1000) / 1000).toBeGreaterThanOrEqual(44)
        expect(Math.round(box.height * 1000) / 1000).toBeGreaterThanOrEqual(44)
      }
    }
  }
  await settled(page)
  if (await page.getByRole('button', { name: /^Dengarkan/ }).count()) {
    if (await page.getByRole('button', { name: 'Oke, sudah kenal', exact: true }).isVisible())
      await expectIntroAudio(page)
    else await expectDefaultAudio(page)
  }
  await page.screenshot({
    path: info.outputPath(`${name}-375x660.png`),
    animations: 'disabled',
    scale: 'css',
  })
}

async function expectDefaultAudio(page: Page) {
  const controls = page.getByRole('button', { name: /^Dengarkan/ })
  expect(await controls.count()).toBeGreaterThan(0)
  for (const control of await controls.all()) {
    await expect(control).toHaveClass(/button.*icon/)
    await expect(control).not.toHaveClass(/secondary|ghost|soft/)
    expect(
      await control.evaluate((node) => {
        const css = getComputedStyle(node)
        return (
          css.getPropertyValue('--btn-bg').trim() === css.getPropertyValue('--color-primary').trim()
        )
      }),
    ).toBe(true)
    await expect(control).not.toHaveCSS('box-shadow', 'none')
    const box = (await control.boundingBox())!
    expect(Math.round(box.width * 1000) / 1000).toBeGreaterThanOrEqual(44)
    expect(Math.round(box.height * 1000) / 1000).toBeGreaterThanOrEqual(44)
  }
}

async function expectIntroAudio(page: Page) {
  const listen = page.getByRole('button', { name: 'Dengarkan', exact: true })
  await expect(listen).toHaveText('Dengarkan')
  await expect(listen).toHaveClass(/secondary/)
  await expect(page.getByRole('button', { name: 'Putar pelan', exact: true })).toBeVisible()
}

async function sessionScreens(page: Page, info: TestInfo, mode: string, captured: Set<string>) {
  const take = async (name: string) => {
    if (captured.has(name)) return
    await capture(page, info, name)
    captured.add(name)
  }
  for (let step = 0; step < 200; step++) {
    await settled(page)
    if (
      await page
        .getByRole('heading', { name: /Kanji baru dipelajari|Latihan selesai|Nilai sempurna/ })
        .isVisible()
    )
      return
    const gotIt = page.getByRole('button', { name: 'Oke, sudah kenal', exact: true })
    if (await gotIt.isVisible()) {
      await expectIntroAudio(page)
      const kanji = await page.getByText('Kanji baru', { exact: true }).isVisible()
      if (kanji) {
        await expect(page.locator('ruby').first()).toBeVisible()
        await expect(page.getByText('Bacaan on', { exact: true })).toBeVisible()
        await expect(page.getByText('Bacaan kun', { exact: true })).toBeVisible()
        await expect(page.getByText('Dipakai di', { exact: true })).toBeVisible()
        expect(await page.locator('li[class*="kanjiWord"]').count()).toBeGreaterThan(0)
        expect(await page.locator('li[class*="kanjiWord"]').count()).toBeLessThanOrEqual(3)
      } else {
        const meaning = page.locator('[class*="reading"]')
        await expect(meaning).toHaveText(/\S/)
        await expect(meaning).not.toContainText('=')
      }
      await take(kanji ? 'kanji-intro' : 'carrier-intro')
      await gotIt.click()
      continue
    }
    const next = page.getByRole('button', { name: 'Lanjut', exact: true })
    if (await next.isVisible()) {
      await expect(page.locator('[lang="ja-Latn"]')).toHaveCount(0)
      await take(`${mode}-feedback`)
      await next.click()
      continue
    }
    const canvas = page.locator('svg[aria-label^="Area menulis"]')
    if (await canvas.count()) {
      const guided = await page.getByRole('heading', { name: 'Tulis huruf ini' }).isVisible()
      await expect(page.locator('[class*="traceHelp"]')).toHaveText('Tulis sesuai urutan goresan.')
      await take(guided ? 'L08-guided' : 'L08-memory')
      if (!guided) {
        const prompt = page.locator('[class*="headText"]').first()
        await expect(prompt).toHaveCSS('text-align', 'center')
        await expect
          .poll(async () => {
            const box = await prompt.boundingBox()
            return Math.abs(box!.x + box!.width / 2 - 375 / 2)
          })
          .toBeLessThan(2)
      }
      await page.getByRole('button', { name: 'Lewati', exact: true }).click()
      continue
    }
    const choices = page.getByRole('group', { name: 'Jawabanmu', exact: true }).getByRole('button')
    if (await choices.count()) {
      const heading = await page.locator('h1').innerText()
      const names: Record<string, string> = {
        'Apa artinya?': 'carrier-question',
        'Apa arti kanji ini?': 'L03-kanji',
        'Apa arti kata ini?': 'L03-word',
        'Pilih kanjinya': 'L04-kanji',
        'Pilih cara bacanya': 'L04-reading',
        'Papan ini artinya apa?': 'L03-sign',
      }
      await take(names[heading] ?? `${mode}-choice`)
      await choices.first().click()
      await page.getByRole('button', { name: 'Periksa', exact: true }).click()
      continue
    }
    const left = page.locator('[class*="matchTile"][lang="ja"]:not([disabled])')
    if (await left.count()) {
      // Tampilan bersih: soal pasangkan tanpa kalimat petunjuk (sama seperti paw01.spec).
      await expect(page.getByText(/Ketuk satu di kiri/)).toHaveCount(0)
      await take('L05-match')
      const jp = await left.first().evaluate((node) => {
        const copy = node.cloneNode(true) as HTMLElement
        copy.querySelectorAll('rt').forEach((rt) => rt.remove())
        return copy.textContent?.trim()
      })
      const meaning = items.find((item) => item.type === 'kanji' && item.jp === jp)?.meaning
      expect(meaning).toBeTruthy()
      await left.first().click()
      await page
        .locator('[class*="matchTile"]:not([lang]):not([disabled])')
        .filter({ hasText: new RegExp(`^${meaning!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) })
        .click()
      continue
    }
    const bank = page.getByRole('group', { name: 'Potongan kata' })
    if (await bank.count()) {
      await take('L06-build')
      await bank.getByRole('button').first().click()
      await page.getByRole('button', { name: 'Periksa', exact: true }).click()
      continue
    }
    await page.waitForTimeout(100)
  }
  throw new Error(`Sesi ${mode} tidak selesai`)
}

test('pustaka dan semua bentuk latihan kanji ringkas, tanpa romaji', async ({ page }, info) => {
  test.setTimeout(180_000)
  await applyPreset(page, /^Mulai kanji/)
  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
  await page.getByRole('radio', { name: 'Fukuoka', exact: true }).click()
  await expect(page.getByText('0 / 54', { exact: true })).toBeVisible()
  await expect(page.getByRole('progressbar')).toHaveCount(1)
  await expect(page.getByRole('progressbar', { name: 'Fukuoka: 0 / 54 tercap' })).toHaveAttribute(
    'aria-valuenow',
    '0',
  )
  await capture(page, info, 'library')
  await page.getByRole('button', { name: /^人,/ }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  expect(
    await page
      .locator('[class*="sheetKana"]')
      .evaluate((glyph) => parseFloat(getComputedStyle(glyph).fontSize)),
  ).toBeGreaterThanOrEqual(40)
  await capture(page, info, 'detail')
  await expect(page.getByText('Bacaan on', { exact: true })).toBeVisible()
  await expect(page.getByText('Bacaan kun', { exact: true })).toBeVisible()
  await expect(page.getByText('Dipakai di', { exact: true })).toBeVisible()
  await expectDefaultAudio(page)
  expect(
    (await page.getByRole('dialog').locator('[class*="exampleJp"]').allTextContents()).join(''),
  ).toMatch(/\p{Script=Han}/u)
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: /^Pelajari 2 kanji/ }).click()
  const captured = new Set<string>()
  await sessionScreens(page, info, 'learn', captured)
  await page.evaluate(
    (ids) => {
      const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
      for (const id of ids) state.srs.items[id] = { lvl: 4, due: 0, ok: 0, ng: 0, last: 0 }
      localStorage.setItem('atum:v1', JSON.stringify(state))
    },
    items.filter((item) => item.type === 'kanji').map((item) => item.id),
  )
  await page.goto('/latihan-kana/kanji')
  await sessionScreens(page, info, 'practice', captured)
  expect([...captured]).toEqual(
    expect.arrayContaining([
      'carrier-intro',
      'kanji-intro',
      'carrier-question',
      'L03-kanji',
      'L03-word',
      'L04-kanji',
      'L04-reading',
      'L05-match',
      'L06-build',
      'L08-guided',
      'L08-memory',
      'L03-sign',
    ]),
  )
})

// Tes migrasi akun lama dihapus: data versi lama kini di-reset rilis N5 (reset.spec.ts).

async function traceStroke(page: Page, index: number) {
  const points = await page.evaluate((strokeIndex) => {
    const svg = document.querySelector<SVGSVGElement>('svg[aria-label^="Area menulis"]')
    const path = svg?.querySelectorAll<SVGPathElement>('path')[strokeIndex + 1]
    const matrix = svg?.getScreenCTM()
    if (!path || !matrix) return []
    const total = path.getTotalLength()
    return Array.from({ length: 20 }, (_, i) => {
      const point = path.getPointAtLength((total * i) / 19)
      const screen = new DOMPoint(point.x, point.y).matrixTransform(matrix)
      return { x: screen.x, y: screen.y }
    })
  }, index)
  const [first, ...rest] = points
  if (!first) throw new Error('Area menulis tidak ada')
  await page.mouse.move(first.x, first.y)
  await page.mouse.down()
  for (const point of rest) await page.mouse.move(point.x, point.y)
  await page.mouse.up()
}

test('kanji: coba tulis dari lembar detail tanpa mengubah progres', async ({ page }, info) => {
  const state = accountState('new')
  state.progress.units['tiket-hiroshima'] = { status: 'completed' }
  await seedAccount(page, state)
  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
  await page.getByRole('radio', { name: 'Hiroshima', exact: true }).click()
  await page.getByRole('button', { name: /^出,/ }).click()
  const dialog = page.getByRole('dialog')
  const before = await page.evaluate(() => localStorage.getItem('atum:v1'))
  await expect(dialog.getByRole('button', { name: 'Coba tulis', exact: true })).toBeInViewport()
  await page.screenshot({
    path: info.outputPath('detail-375x660.png'),
    animations: 'disabled',
    scale: 'css',
  })
  await dialog.getByRole('button', { name: 'Coba tulis', exact: true }).click()
  await expect(dialog.getByRole('heading', { name: 'Tulis huruf ini' })).toBeVisible()
  const total = Number(
    (await dialog.getByText(/^Goresan 1 dari \d+$/).textContent())!.match(/\d+$/)![0],
  )
  await settled(page)
  await page.screenshot({
    path: info.outputPath('coba-tulis-375x660.png'),
    animations: 'disabled',
    scale: 'css',
  })
  for (let index = 0; index < total; index += 1) await traceStroke(page, index)
  await dialog.getByRole('button', { name: 'Tulis tanpa contoh', exact: true }).click()
  await expect(dialog.getByRole('heading', { name: 'Tulis dari ingatan' })).toBeVisible()
  // Menulis dari ingatan tetap memberi petunjuk: titik biru di awal goresan pertama, bentuknya diingat sendiri.
  await expect(dialog.locator('svg[aria-label] circle')).toHaveCount(1)
  await expect(dialog.locator('svg[aria-label] [class*="traceGuide"]')).toHaveCount(0)
  const box = (await dialog.locator('svg[aria-label]').boundingBox())!
  await page.mouse.move(box.x + box.width * 0.1, box.y + box.height * 0.9)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.85, { steps: 8 })
  await page.mouse.up()
  await expect(dialog.locator('svg[aria-label] [class*="traceGuide"]')).toHaveCount(1)
  await dialog.getByRole('button', { name: 'Ulangi dari awal', exact: true }).click()
  await expect(dialog.getByText(`Goresan 1 dari ${total}`)).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('atum:v1'))).toBe(before)
})

test('kanji: latihan menulis berpindah ke kanji berikutnya tanpa mengubah progres', async ({
  page,
}, info) => {
  const state = accountState('new')
  for (const char of ['今', '何', '時'])
    state.srs.items[`kanji:${char}`] = { lvl: 2, due: 0, ok: 1, ng: 0, last: 0 }
  await seedAccount(page, state)
  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
  await page.screenshot({
    path: info.outputPath('papan-375x660.png'),
    animations: 'disabled',
    scale: 'css',
  })
  const before = await page.evaluate(() => localStorage.getItem('atum:v1'))
  await page.getByRole('button', { name: 'Menulis', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading', { name: 'Tulis dari ingatan' })).toBeVisible()
  const first = await dialog.getByText(/^Goresan 1 dari \d+$/).textContent()
  await settled(page)
  await page.screenshot({
    path: info.outputPath('latihan-tulis-375x660.png'),
    animations: 'disabled',
    scale: 'css',
  })
  const title = async () => (await dialog.locator('h1 + div').textContent()) ?? ''
  const seen = [await title()]
  for (let step = 0; step < 3; step += 1) {
    await dialog.getByRole('button', { name: 'Lewati', exact: true }).click()
    await expect(dialog.getByRole('heading', { name: 'Tulis dari ingatan' })).toBeVisible()
    seen.push(await title())
  }
  const total = Number(
    (await dialog.getByText(/^Goresan 1 dari \d+$/).textContent())!.match(/\d+$/)![0],
  )
  for (let index = 0; index < total; index += 1) await traceStroke(page, index)
  await expect(dialog.getByRole('button', { name: 'Kanji berikutnya', exact: true })).toBeVisible()
  await page.screenshot({
    path: info.outputPath('selesai-375x660.png'),
    animations: 'disabled',
    scale: 'css',
  })
  await dialog.getByRole('button', { name: 'Kanji berikutnya', exact: true }).click()
  await expect(dialog.getByText(/^Goresan 1 dari \d+$/)).toBeVisible()
  expect(first).toBeTruthy()
  expect(new Set(seen.slice(0, 3)).size).toBe(3)
  expect(seen[3]).toBe(seen[0])
  expect(await page.evaluate(() => localStorage.getItem('atum:v1'))).toBe(before)
})
