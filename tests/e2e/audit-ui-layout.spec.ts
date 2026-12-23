import { expect, test } from './base.ts'
import {
  buildFaceParts,
  foldedEarPaths,
  resolvePalette,
} from '../../src/components/ui/catExpressions.ts'
import { eyeOptions, normalizeLook, STARTER_LOOK, withPattern } from '../../src/domain/catLook.ts'
import { migrate } from '../../src/services/local/store.ts'
import { accountState, seedAccount } from './accounts.ts'
import { settled } from './helpers.ts'

const done = (offset = 0) => ({
  completedAt: Date.now() - offset,
  bestAccuracy: 1,
  timesCompleted: 1,
  sessionsDone: 1,
})

test('modal: clicking inside padding keeps it open, clicking backdrop dismisses it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await seedAccount(page, accountState('new'))
  await page.goto('/pelajaran/paw-01?langkah=one')

  await page.getByRole('button', { name: 'Keluar dari pelajaran', exact: true }).click()
  const dialog = page.getByRole('alertdialog')
  await expect(dialog).toBeVisible()

  const box = (await dialog.boundingBox())!
  await page.mouse.click(box.x + 6, box.y + 6)
  await expect(dialog).toBeVisible()

  await page.mouse.click(box.x + 6, box.y + box.height - 6)
  await expect(dialog).toBeVisible()

  await page.mouse.click(Math.max(2, box.x - 20), Math.max(2, box.y - 20))
  await expect(dialog).toBeHidden()
})

for (const state of ['right', 'wrong'] as const) {
  test(`desktop L05 feedback banner does not overlap match tiles (${state})`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(`/_soal?type=L05&state=${state}`)
    await page.locator('[data-shot]').waitFor()
    await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeVisible()
    await page.evaluate(() => document.fonts.ready)

    const metrics = await page.evaluate(() => {
      const tiles = [...document.querySelectorAll<HTMLElement>('[class*="matchTile"]')]
      const maxTileBottom = Math.max(...tiles.map((tile) => tile.getBoundingClientRect().bottom))
      const feedback = document.querySelector<HTMLElement>('section[class*="feedback"]')!
      return {
        tileCount: tiles.length,
        maxTileBottom,
        feedbackTop: feedback.getBoundingClientRect().top,
      }
    })

    expect(metrics.tileCount).toBeGreaterThanOrEqual(6)
    expect(metrics.feedbackTop, JSON.stringify(metrics)).toBeGreaterThanOrEqual(
      metrics.maxTileBottom - 0.5,
    )
  })
}

for (const route of ['/ngobrol?unit=paw-03', '/ngobrol?unit=f-u1'] as const) {
  test(`chat at 1024x640 has no vertical overflow after answering (${route})`, async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 640 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const state = accountState('new')
    state.auth = { ...state.auth, admin: true }
    await seedAccount(page, state)
    await page.goto(route)

    await expect(page.getByRole('button', { name: 'Keluar dari obrolan' })).toBeVisible()
    await page.getByRole('group', { name: 'Pilih balasanmu' }).getByRole('button').first().click()
    await page.getByRole('button', { name: 'Periksa', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeVisible()
    await page.evaluate(() =>
      Promise.all(document.getAnimations().map((animation) => animation.finished)),
    )

    const metrics = await page.evaluate(() => {
      const feedback = document.querySelector<HTMLElement>('section[class*="feedback"]')
      return {
        overflow: document.documentElement.scrollHeight - window.innerHeight,
        feedbackBottom: feedback?.getBoundingClientRect().bottom ?? 0,
        innerHeight: window.innerHeight,
      }
    })

    expect(metrics.overflow, JSON.stringify(metrics)).toBeLessThanOrEqual(0)
    expect(metrics.feedbackBottom, JSON.stringify(metrics)).toBeLessThanOrEqual(
      metrics.innerHeight + 0.5,
    )
  })
}

test('flash challenge: tapping an L03 prompt word does not open an answer tooltip', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const state = accountState('new')
  state.progress.units['h-u1'] = { status: 'completed' }
  state.user!.settings.romaji = 'always'
  for (const id of ['vocab:ima', 'vocab:nanji', 'vocab:han', 'vocab:gozen']) {
    state.srs.items[id] = { lvl: 2, due: 0, ok: 1, ng: 0, last: Date.now() }
  }
  await seedAccount(page, state)
  await page.goto('/ulangan/kilat')

  await page.getByRole('button', { name: 'Mulai', exact: true }).click()
  await expect(page.getByText('Skor', { exact: false })).toBeVisible()

  await expect(page.locator('[data-word] button[aria-expanded]')).toHaveCount(0)
  const word = page.locator('[data-word]').first()
  if ((await word.count()) > 0) {
    await word.click()
  }
  await expect(page.locator('[role="tooltip"]')).toHaveCount(0)
})

test('flash challenge: empty deck stays locked without starting timer or burning guest quota', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  const state = accountState('new')
  state.srs.items = {}
  state.progress.guestLessonUsed = false
  await seedAccount(page, state)
  await page.goto('/ulangan/kilat')

  await expect(page.getByText('Buka setelah 4 kata dipelajari', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Mulai', exact: true })).toBeDisabled()
  await expect(page.locator('[class*="clock"]')).toHaveCount(0)
  await expect(page.getByText('Skor', { exact: false })).toHaveCount(0)

  await page.waitForTimeout(300)
  const saved = await page.evaluate(() => {
    const raw = JSON.parse(localStorage.getItem('atum:v1')!)
    return {
      guestLessonUsed: Boolean(raw.progress.guestLessonUsed),
      streak: raw.progress.streak?.current ?? 0,
    }
  })
  expect(saved).toEqual({ guestLessonUsed: false, streak: 0 })
})

test('pattern board: renders highlights without raw square brackets for live patterns', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const state = migrate(accountState('new'))
  state.progress.lessons['paw-03:one'] = done(3000)
  state.progress.lessons['paw-03:two'] = done(2000)
  state.progress.lessons['paw-03:three'] = done(1000)
  await seedAccount(page, state)
  await page.goto('/ulangan')

  await page
    .getByRole('radiogroup', { name: 'Ulangan atau ujian' })
    .getByRole('radio', { name: 'Pola', exact: true })
    .click()

  for (const title of ['これ、それ、あれ', 'この、その、あの＋N']) {
    await page.getByRole('button', { name: new RegExp(title.replace('＋', '\\＋')) }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText('Contoh kalimat')).toBeVisible()

    const text = (await dialog.textContent()) ?? ''
    expect(text, title).not.toMatch(/\[[^\]]+\]/)
    expect(await dialog.locator('mark').count(), title).toBeGreaterThan(0)

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  }
})

test('story paw-04: avoids はい/くつ split on コップはいくつですか。 and fills pill 1 of N', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const state = accountState('new')
  state.auth = { ...state.auth, admin: true }
  await seedAccount(page, state)
  await page.goto('/cerita/paw-04')

  const bubble = page.locator('[class*="bubble"]').first()
  await expect(bubble.locator('[data-word]').first()).toBeVisible()

  const tokens = await bubble.locator('[data-word]').evaluateAll((nodes) =>
    nodes.map((node) => {
      const copy = node.cloneNode(true) as HTMLElement
      copy.querySelectorAll('rt, rp, [role="tooltip"]').forEach((child) => child.remove())
      return (copy.textContent ?? '').replace(/[。？?！!\s]/g, '')
    }),
  )
  expect(tokens).not.toContain('はい')
  expect(tokens).not.toContain('くつ')
  expect(tokens).toContain('コップ')
  expect(tokens).toContain('は')
  expect(tokens).toContain('いくつ')

  const bar = page.getByRole('progressbar')
  await expect(bar).toHaveAttribute('aria-valuenow', '17')
  const fills = await bar
    .locator('[class*="segment"] > [class*="fill"]')
    .evaluateAll((nodes) => nodes.map((node) => (node as HTMLElement).style.width))
  expect(fills).toHaveLength(6)
  expect(fills.filter((width) => width === '100%')).toHaveLength(1)
  expect(fills.filter((width) => width === '0%')).toHaveLength(5)
})

test('lesson player: pressing 1 and Enter inside ReportSheet does not select or advance question', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await seedAccount(page, accountState('new'))
  await page.goto('/pelajaran/paw-01?langkah=one')

  const answers = page.getByRole('group', { name: 'Jawabanmu', exact: true })
  for (let step = 0; step < 12; step += 1) {
    await settled(page)
    if (await answers.isVisible().catch(() => false)) break
    const gotIt = page.getByRole('button', { name: 'Oke, sudah kenal', exact: true })
    if (await gotIt.isVisible().catch(() => false)) {
      await gotIt.click()
      continue
    }
    const next = page.getByRole('button', { name: 'Lanjut', exact: true })
    if (await next.isVisible().catch(() => false)) {
      await next.click()
      continue
    }
    await page.waitForTimeout(100)
  }

  await expect(answers).toBeVisible()
  const beforePrompt = await page.locator('[class*="body"]').first().textContent()
  await expect(answers.locator('button[aria-pressed="true"]')).toHaveCount(0)

  await page.getByRole('button', { name: 'Laporkan soal', exact: true }).click()
  const sheet = page.getByRole('dialog')
  await expect(sheet).toBeVisible()

  const textarea = sheet.locator('textarea')
  await textarea.click()
  await page.keyboard.press('1')
  await page.keyboard.press('Enter')
  await page.keyboard.type('ok')

  await expect(sheet).toBeVisible()
  await expect(textarea).toHaveValue('1\nok')
  await expect(
    page.locator('[role="group"][aria-label="Jawabanmu"] button[aria-pressed="true"]'),
  ).toHaveCount(0)

  await page.keyboard.press('Escape')
  await expect(sheet).toBeHidden()
  await expect(answers.locator('button[aria-pressed="true"]')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Periksa', exact: true })).toBeDisabled()
  expect(await page.locator('[class*="body"]').first().textContent()).toBe(beforePrompt)
})

test('wardrobe: preview stays sticky on desktop width', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await seedAccount(page, accountState('new'))
  await page.goto('/lemari')

  const preview = page.locator('[class*="preview"]').first()
  await expect(preview).toBeVisible()
  await expect(preview).toHaveCSS('position', 'sticky')
  const topPx = await preview.evaluate((el) => Number.parseFloat(getComputedStyle(el).top))
  expect(topPx).toBeGreaterThanOrEqual(72)
})

for (const locale of ['id', 'en'] as const) {
  test(`profile: winter greeting bubble does not overflow at 360x640 (${locale})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 })
    const state = accountState('new')
    state.auth = { status: 'linked', provider: 'email' }
    await seedAccount(page, state)
    await page.addInitScript((lang) => localStorage.setItem('atum:lang', lang), locale)
    await page.goto('/profil?season=winter')

    const sentence = locale === 'en' ? "It's winter in Japan." : 'Musim dingin di Jepang.'
    const season = page.getByText(sentence, { exact: true })
    await expect(season).toBeVisible()

    const bubble = page.locator('[class*="bubbleSlot"]')
    const box = (await bubble.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(await bubble.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
    expect(await season.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true)
  })
}

test('catExpressions: Siamese coat with default eyes keeps blue eye color', () => {
  const palette = resolvePalette('atum', {
    ...STARTER_LOOK,
    pattern: 'siam',
    color: 'cokelat',
    eyes: 'asli',
  })
  expect(palette.eye).toBe('#3F7BC4')
  expect(palette.earInL).toBe(true)
  expect(palette.earInR).toBe(true)

  const siamFace = buildFaceParts({
    palette,
    expr: 'normal',
    talking: false,
    t: 0,
    s: 0,
    pitch: 0,
    absS: 0,
  })
  expect(siamFace.mouth).toContain('stroke="#4B4146"')
  expect(siamFace.mouth).toContain('stroke="#EDE6EA"')
  expect(siamFace.browL).toContain('stroke="#4B4146"')

  const bicolor = resolvePalette('miko', {
    ...STARTER_LOOK,
    pattern: 'bicolor',
    color: 'hitam',
  })
  expect(bicolor.lidColor).toBe(bicolor.stripe)
  const bicolorFace = buildFaceParts({
    palette: bicolor,
    expr: 'normal',
    talking: false,
    t: 0,
    s: 0,
    pitch: 0,
    absS: 0,
  })
  expect(bicolorFace.eyeL).toContain(`fill="${bicolor.lidColor}"`)
  expect(bicolorFace.mouth).toContain('stroke="#4B4146"')
})

test('catLook: Siamese exposes only blue eyes and maps default eyes to blue', () => {
  expect(eyeOptions({ pattern: 'siam', color: 'cokelat' })).toEqual(['biru'])
  expect(withPattern(STARTER_LOOK, 'siam').eyes).toBe('biru')
  expect(
    normalizeLook({ ...STARTER_LOOK, pattern: 'siam', color: 'cokelat', eyes: 'asli' }).eyes,
  ).toBe('biru')
})

test('cat creator: Siamese shows single blue eye option, blue coatArt iris, and folded ears drop visibly', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await seedAccount(page, accountState('new'))
  await page.goto('/profil')

  await page.getByRole('button', { name: /^Ubah penampilan/ }).click()
  const sheet = page.getByRole('dialog', { name: 'Buat kucingmu' })
  await expect(sheet).toBeVisible()

  await sheet.getByRole('tab', { name: 'Corak', exact: true }).click()
  const siamTile = sheet.getByRole('radio', { name: 'Siam', exact: true })
  await expect(siamTile).toBeVisible()
  expect(await siamTile.innerHTML()).toMatch(/stop-color="#3F7BC4"/i)
  await siamTile.click()

  await sheet.getByRole('tab', { name: 'Mata', exact: true }).click()
  const eyeRadios = sheet.getByRole('radiogroup', { name: 'Warna mata' }).getByRole('radio')
  await expect(eyeRadios).toHaveCount(1)
  await expect(eyeRadios.first()).toHaveAccessibleName('Biru')
  await expect(eyeRadios.first()).toHaveAttribute('aria-checked', 'true')

  await sheet.getByRole('tab', { name: 'Bentuk', exact: true }).click()
  const hero = sheet.getByRole('img', { name: 'Kucingmu' })
  await expect(hero).toHaveAttribute('data-engine', '2d')
  await expect(hero.locator('[data-s="ol-ears-slot"] path')).toHaveCount(2)
  const earMinY = () =>
    hero.locator('[data-s="ol-ears-slot"] path').evaluateAll((paths) => {
      const ys = paths.map((el) => (el as SVGGeometryElement).getBBox().y)
      return ys.length ? Math.min(...ys) : Number.NaN
    })
  const uprightMinY = await earMinY()

  const earGroup = sheet.getByRole('radiogroup', { name: 'Telinga' })
  const foldedRadio = earGroup.getByRole('radio', { name: 'Lipat', exact: true })
  await foldedRadio.click()
  await expect(foldedRadio).toHaveAttribute('aria-checked', 'true')
  await expect.poll(async () => (await earMinY()) - uprightMinY).toBeGreaterThanOrEqual(20)
  const leftFolded = foldedEarPaths(-1)
  const rightFolded = foldedEarPaths(1)
  const heroEarsFill = await hero.locator('[data-s="fill-ears-back-slot"]').innerHTML()
  expect(heroEarsFill).toContain('fill="#F4B5C0"')
  const foldedThumbHtml = await foldedRadio.innerHTML()
  expect(foldedThumbHtml).toContain(leftFolded.outer)
  expect(foldedThumbHtml).toContain(leftFolded.inner)
  expect(foldedThumbHtml).toContain(rightFolded.outer)
  expect(foldedThumbHtml).not.toContain('scale(0.72')

  await sheet
    .getByRole('radiogroup', { name: 'Bulu' })
    .getByRole('radio', { name: 'Panjang', exact: true })
    .click()
  await expect(hero).not.toHaveAttribute('data-engine', '2d')
  await expect.poll(() => hero.innerHTML()).toMatch(/stop-color="#3F7BC4"/i)
  const longHeroHtml = await hero.innerHTML()
  expect(longHeroHtml).toContain(leftFolded.outer)
  expect(longHeroHtml).toContain(rightFolded.outer)
})

test('city picker: completing first Paw does not drop a finished legacy city below 100%', async ({
  page,
}) => {
  const state = migrate(accountState('new'))
  for (let i = 1; i <= 16; i += 1) {
    state.progress.units[`f-u${i}`] = { status: 'completed', testScore: 1 }
  }
  state.progress.lessons['paw-01:palm'] = done()
  await seedAccount(page, state)
  await page.goto('/kota')

  await expect(page.getByText('Fukuoka', { exact: true }).first()).toBeVisible()
  await expect(page.getByText('1 / 24 Paw')).toHaveCount(0)
  await expect(page.getByText('1 dari 24 Paw')).toHaveCount(0)
})

test('pattern board: 来ればよかった keeps く reading above 来 across highlight boundary', async ({
  page,
}) => {
  const state = migrate(accountState('new'))
  state.progress.lessons['paw-95:palm'] = done()
  state.demo.admin = true
  await page.addInitScript(() => {
    localStorage.setItem(
      'atum:prefs',
      JSON.stringify({ adminAllLearned: false, shareIntroSeen: true }),
    )
  })
  await seedAccount(page, state)
  await page.goto('/ulangan')
  await page
    .getByRole('radiogroup', { name: 'Ulangan atau ujian' })
    .getByRole('radio', { name: 'Pola', exact: true })
    .click()
  await page.getByRole('radio', { name: 'N4', exact: true }).click()
  await page.getByRole('radio', { name: /Kobe/ }).click()
  await page.getByRole('searchbox', { name: 'Cari pola tata bahasa' }).fill('ばよかった')
  await page.getByRole('button', { name: /Vばよかった/ }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('dd').filter({ hasText: '来' }).first()).toBeVisible()
  const rubyReading = await dialog.evaluate((el) => {
    const rows = [...el.querySelectorAll('dd')]
    const target = rows.find(
      (dd) => dd.textContent?.includes('来') && dd.textContent?.includes('ればよかった'),
    )
    if (!target) return null
    const mark = target.querySelector('mark')
    const rubies = [...target.querySelectorAll('ruby[data-furigana]')].map((r) => ({
      base: r.querySelector('[data-ruby-base]')?.textContent ?? '',
      rt: r.querySelector('rt')?.textContent ?? '',
    }))
    return { mark: mark?.textContent ?? '', rubies }
  })
  expect(rubyReading).not.toBeNull()
  expect(rubyReading!.mark).toContain('ればよかった')
  expect(rubyReading!.rubies).toContainEqual({ base: '来', rt: 'く' })
})
