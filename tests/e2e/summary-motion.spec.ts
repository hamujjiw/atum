import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts'
import { bestCombo } from '../../src/domain/combo'
import { DEFAULT_LOOK } from '../../src/domain/catLook'
import { CLOSET_VERSION, emptyCloset } from '../../src/domain/closet'

const next = (page: Page) => page.getByRole('button', { name: 'Lanjut', exact: true })
const goal = (page: Page) => page.getByRole('progressbar', { name: /pelajaran hari ini/ })

async function pauseGreeting(page: Page) {
  const now = new Date('2026-11-29T12:00:00Z')
  await page.clock.install({ time: now })
  await page.clock.pauseAt(new Date(now.getTime() + 1000))
}

test('perayaan: kombo terbaik putus saat salah, bukan jumlah jawaban benar', () => {
  expect(bestCombo([])).toBe(0)
  expect(
    bestCombo([false, true, true, false, true, true, true, false].map((correct) => ({ correct }))),
  ).toBe(3)
})

test('perayaan: kartu hasil diam, lingkaran tetap ada dan angka menghitung berurutan', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/_ringkasan?mode=celebration')
  const tiles = page.locator('[data-summary-stat]')
  await expect(tiles).toHaveCount(3)
  const xp = page.getByRole('group', { name: 'Total XP: +15', exact: true })
  const combo = page.getByRole('group', { name: 'Kombo: ×13', exact: true })
  const time = page.getByRole('group', { name: 'Waktu: 3:18', exact: true })
  const accuracy = page.getByRole('group', { name: 'Akurasi: 100%', exact: true })
  const delays = await Promise.all(
    [xp, combo, time].map((stat) =>
      stat.evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue('--delay'))),
    ),
  )
  expect(delays[0]).toBeLessThan(delays[1]!)
  expect(delays[1]).toBeLessThan(delays[2]!)
  for (const card of [xp, combo, time, accuracy]) {
    expect(
      await card.evaluate((el) =>
        el
          .getAnimations()
          .every((animation) =>
            (animation.effect as KeyframeEffect).getKeyframes().every((frame) => !frame.transform),
          ),
      ),
    ).toBe(true)
    expect(await card.evaluate((el) => getComputedStyle(el).transform)).toBe('none')
  }
  await expect(accuracy.locator('circle[stroke-linecap="round"]')).toBeVisible()
  await expect(accuracy).toMatchAriaSnapshot(`
    - 'group "Akurasi: 100%"':
      - 'group "Kombo: ×13"'
  `)
  await expect(accuracy).toContainText('100%')
  await expect(xp).toContainText('+15')
  await expect(combo).toContainText('×13')
  await expect(accuracy).toMatchAriaSnapshot(`
    - 'group "Akurasi: 100%"':
      - 'group "Kombo: ×13"'
  `)
  await fits(page)
  await next(page).click()
  await expect(page.locator('[data-summary-step="progress"]')).toBeVisible()
})

test('perayaan: kucing ngintip, selesai bicara dan sembunyi sendiri sebelum naik dari bawah pita', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 375, height: 660 })
  await pauseGreeting(page)
  await page.goto('/_ringkasan?mode=celebration')
  const greeting = page.locator('[data-summary-step="praise"]')
  await expect(greeting).toBeVisible()
  await expect(greeting.getByRole('heading')).toHaveText('Wow, kamu benar semua!')
  await expect(greeting.getByRole('button')).toHaveCount(0)
  await expect(greeting.locator('[data-cat]')).toHaveAttribute('data-talking', 'true')
  await expect(page.locator('[data-summary-stat]')).toHaveCount(0)
  expect(
    await page
      .locator('[data-cat-greeting]')
      .evaluate((el) => el.getAnimations({ subtree: true }).some((a) => a.playState === 'running')),
  ).toBe(true)
  await page.clock.runFor(2020)
  await expect(greeting).toHaveAttribute('data-summary-phase', 'quiet')
  await expect(greeting.locator('[data-cat]')).not.toHaveAttribute('data-talking')
  await page.clock.runFor(200)
  await expect(greeting).toHaveAttribute('data-summary-phase', 'hide')
  await expect(page.locator('[data-summary-stat]')).toHaveCount(0)
  const hiddenBy = await page.locator('[data-cat-greeting]').evaluate((el) => {
    const animation = el.getAnimations()[0]
    animation.pause()
    animation.currentTime = 0
    const start = el.getBoundingClientRect().y
    animation.currentTime = 300
    return el.getBoundingClientRect().y - start
  })
  expect(hiddenBy).toBeGreaterThan(100)
  await page.clock.runFor(300)
  await expect(greeting).toHaveCount(0)
  await expect(page.locator('[data-summary-step="score"]')).toBeVisible()
  const rise = await page.locator('[data-cat-ribbon]').evaluate((el) => {
    const animation = el.getAnimations()[0]
    animation.pause()
    animation.currentTime = 100
    const start = el.getBoundingClientRect()
    animation.currentTime = 580
    const end = el.getBoundingClientRect()
    return { dx: end.x - start.x, dy: end.y - start.y, width: end.width - start.width }
  })
  expect(Math.abs(rise.dx)).toBeLessThan(1)
  expect(Math.abs(rise.width)).toBeLessThan(1)
  expect(rise.dy).toBeLessThan(-30)
  await fits(page)
})

for (const [result, praise] of [
  ['', 'Wow, kamu benar semua!'],
  ['strong', 'Keren, banyak yang sudah benar!'],
  ['effort', 'Makasih udah berusaha!'],
]) {
  test(`perayaan: pujian sesuai hasil ${result || 'perfect'} lalu hilang sendiri tanpa ketukan`, async ({
    page,
  }) => {
    await pauseGreeting(page)
    await page.goto(`/_ringkasan?mode=celebration&result=${result}`)
    await expect(page.getByRole('heading', { name: praise, exact: true })).toBeVisible()
    // Owner review (30 Nov): praise keeps a proud/happy face, never Miko's half-lidded idle face.
    const cat = page.locator('[data-cat-greeting] [data-cat]')
    await expect(cat).toHaveAttribute('data-mood', result ? 'happy' : 'cheer')
    expect(
      await cat
        .locator('.face-idle:not(.mouth)')
        .evaluateAll((faces) => faces.every((face) => getComputedStyle(face).opacity === '0')),
    ).toBe(true)
    expect(
      await cat
        .locator('.face-happy.mouth')
        .evaluate((mouth) => getComputedStyle(mouth).animationName),
    ).toContain('talk-open')
    await expect(page.getByRole('button')).toHaveCount(0)
    await page.clock.runFor(2200)
    await expect(page.locator('[data-summary-step="praise"]')).toHaveAttribute(
      'data-summary-phase',
      'hide',
    )
    await page.clock.runFor(350)
    await expect(page.locator('[data-summary-step="score"]')).toBeVisible()
    await expect(page.locator('[data-summary-step="praise"]')).toHaveCount(0)
  })
}

for (const [account, mascot, wear] of [
  ['new', 'miko', 'ramen'],
  ['migrated', 'mochi', 'pelaut'],
  ['new', 'ace', 'penyihir'],
] as const) {
  test(`perayaan: kucing, warna, dan kostum ${wear} pengguna ${account} sama saat ngintip dan di pita`, async ({
    page,
  }) => {
    const state = accountState(account)
    if (!state.user) throw new Error('Akun uji belum ada')
    state.user.mascot = mascot
    state.user.settings.look = {
      ...DEFAULT_LOOK,
      pattern: 'bicolor',
      color: 'oranye',
      eyes: 'kuning',
    }
    state.user.closet = emptyCloset(CLOSET_VERSION)
    state.user.closet.owned[wear] = { at: 1, price: 150, from: 'shop' }
    state.user.closet.spent = 150
    state.user.closet.wear = wear
    await seedAccount(page, state)
    await pauseGreeting(page)
    await page.goto('/_ringkasan?mode=celebration')
    const greeting = page.locator('[data-cat-greeting]')
    await expect(greeting.locator('[data-cat]')).toHaveAttribute('data-cat', mascot)
    await expect(greeting.locator('.set-head')).toHaveCount(1)
    await expect(greeting.locator('.coat')).toHaveCount(2)
    await greeting.evaluate((el) => el.getAnimations().forEach((animation) => animation.finish()))
    const praiseBox = await page.locator('[data-summary-step="praise"] h1').boundingBox()
    const hatBox = await greeting.locator('.set-head').boundingBox()
    expect(praiseBox).not.toBeNull()
    expect(hatBox).not.toBeNull()
    expect(hatBox!.y - praiseBox!.y - praiseBox!.height).toBeGreaterThanOrEqual(16)
    await page.clock.runFor(2200)
    await expect(page.locator('[data-summary-step="praise"]')).toHaveAttribute(
      'data-summary-phase',
      'hide',
    )
    await page.clock.runFor(350)
    const ribbon = page.locator('[data-cat-ribbon]')
    await expect(ribbon.locator('[data-cat]')).toHaveAttribute('data-cat', mascot)
    await expect(ribbon.locator('.set-head')).toHaveCount(1)
    await expect(ribbon.locator('.set-body')).toHaveCount(1)
    await expect(ribbon.locator('.coat')).toHaveCount(2)
  })
}

test('perayaan: pujian tetap utuh saat layar diputar mendatar', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 400 })
  await pauseGreeting(page)
  await page.goto('/_ringkasan?mode=celebration')
  await expect(page.locator('[data-summary-step="praise"] h1')).toBeInViewport({ ratio: 1 })
  await fits(page)
})

test('perayaan: gerak dikurangi tetap memperlihatkan lingkaran dan kombo tanpa animasi', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/_ringkasan?mode=celebration')
  await expect(page.locator('[data-summary-step="praise"]')).toHaveCount(0)
  await expect(page.getByRole('group', { name: 'Akurasi: 100%', exact: true })).toContainText(
    '100%',
  )
  await expect(page.getByRole('group', { name: 'Kombo: ×13', exact: true })).toContainText('×13')
  expect(
    await page
      .locator('[data-summary-step]')
      .evaluate(
        (el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length,
      ),
  ).toBe(0)
  await fits(page)
})

test('perayaan: pekan mengikuti hari belajar, termasuk jeda dan pergantian bulan', async ({
  page,
}) => {
  const now = Date.parse('2026-12-02T12:00:00Z')
  await page.clock.setFixedTime(now)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const state = accountState('migrated', now)
  state.user!.history = {
    '2026-11-30': { xp: 3, lessons: 0, reviews: 3 },
    '2026-12-02': { xp: 10, lessons: 1, reviews: 0 },
    '2026-12-03': { xp: 10, lessons: 1, reviews: 0 },
  }
  await seedAccount(page, state)
  await page.goto('/_ringkasan?mode=review&step=streak&days=1')
  await expect(page.locator('[data-streak-day]')).toHaveCount(7)
  const saved = await page.evaluate(() => localStorage.getItem('atum:v1'))
  await expect(page.locator('[data-streak-day="2026-11-30"]')).toHaveAttribute(
    'data-studied',
    'true',
  )
  await expect(page.locator('[data-streak-day="2026-12-01"]')).toHaveAttribute(
    'data-studied',
    'false',
  )
  await expect(page.locator('[data-streak-day="2026-12-02"]')).toHaveAttribute(
    'aria-current',
    'date',
  )
  await expect(page.locator('[data-streak-day="2026-12-03"]')).toHaveAttribute(
    'data-studied',
    'false',
  )
  await expect(page.locator('[data-studied="true"]')).toHaveCount(2)
  await fits(page)
  expect(await page.evaluate(() => localStorage.getItem('atum:v1'))).toBe(saved)
})

async function fits(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight,
      })),
    )
    .toEqual(page.viewportSize())
}

test('ringkasan: cincin menyapu kontinu dari kosong sampai penuh', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/_ringkasan')
  const accuracy = page.getByRole('group', { name: 'Akurasi: 100%' })
  const samples = await accuracy.locator('circle[stroke-linecap="round"]').evaluate(
    (arc) =>
      new Promise<number[]>((resolve) => {
        const length = (arc as SVGCircleElement).getTotalLength()
        const samples: number[] = []
        const start = performance.now()
        const sample = () => {
          samples.push(1 - parseFloat(getComputedStyle(arc).strokeDashoffset) / length)
          if (performance.now() - start < 3000) requestAnimationFrame(sample)
          else resolve(samples)
        }
        requestAnimationFrame(sample)
      }),
  )
  expect(samples[0]).toBeLessThan(0.05)
  const middle = samples.filter((value) => value > 0.05 && value < 0.95)
  expect(middle.length).toBeGreaterThan(3)
  expect(middle.some((value) => Math.abs(value * 100 - Math.round(value * 100)) > 0.05)).toBe(true)
  expect(samples.every((value, index) => index === 0 || value >= samples[index - 1]! - 0.001)).toBe(
    true,
  )
  expect(samples.at(-1)).toBeCloseTo(1, 3)
  await expect(accuracy).toContainText('100%')
})

test('ringkasan: akurasi terbaca sebelum XP dan waktu, Lanjut tidak menunggu perayaan', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/_ringkasan')
  const accuracy = page.getByRole('group', { name: 'Akurasi: 100%' })
  const xp = page.getByRole('group', { name: 'Total XP: +15' })
  const time = page.getByRole('group', { name: 'Waktu: 3:18' })
  const starts = await Promise.all(
    [accuracy, xp, time].map((stat) =>
      stat.evaluate((el) => parseFloat(getComputedStyle(el).animationDelay)),
    ),
  )
  expect(starts[0]).toBeLessThan(starts[1]!)
  expect(starts[1]).toBeLessThan(starts[2]!)
  await expect(next(page)).toBeEnabled()
  await next(page).click()
  await expect(page.locator('[data-summary-step="progress"]')).toBeVisible()
  await expect(page.getByLabel('7 hari beruntun', { exact: true })).toHaveCount(0)
  await expect(page.getByText('+7 koban', { exact: true })).toHaveCount(0)
  await expect(
    page.getByRole('progressbar', { name: 'Kenalkan diri · Bagian selesai' }),
  ).toHaveAttribute('aria-valuenow', '17')
  await next(page).click()
  await expect(page.locator('[data-summary-step="streak"]')).toBeVisible()
  await expect(page.getByLabel('7 hari beruntun', { exact: true })).toHaveText('7')
  await expect(goal(page)).toHaveAttribute('aria-valuenow', '100')
  await expect(page.getByText('+7 koban', { exact: true })).toHaveCount(0)
  await next(page).click()
  await expect(page.locator('[data-badge-earned="streak-7"]')).toBeVisible()
  await next(page).click()
  await expect(page.locator('[data-summary-step="rewards"]')).toBeVisible()
  await expect(page.getByText('7/15 koban hari ini', { exact: true })).toBeVisible()
})

test('ringkasan: target berangkat dari jumlah sebelumnya, ulangan tidak membuat kemajuan palsu', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/_ringkasan?mode=review&streak=0')
  await next(page).click()
  await expect(page.locator('[data-summary-step="goal"]')).toBeVisible()
  await expect(page.getByRole('region', { name: 'Kenalkan diri' })).toHaveCount(0)
  await expect(goal(page)).toHaveAttribute('aria-valuenow', '67')
  await expect(page.getByText('2/3', { exact: true })).toBeVisible()
  await expect(goal(page)).toHaveAttribute('aria-valuenow', '67')
})

// Streak naik sekali sehari; kegiatan berikutnya hari itu hanya menampilkan target harian (pemilik, 30 November 2026).
test('ringkasan: layar streak sekali sehari, sisanya layar target harian', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/_ringkasan?mode=review')
  await next(page).click()
  await expect(page.locator('[data-summary-step="streak"]')).toBeVisible()
  await expect(page.getByText('hari beruntun', { exact: true })).toBeVisible()
  await page.goto('/_ringkasan?mode=review&streak=0')
  await next(page).click()
  const step = page.locator('[data-summary-step="goal"]')
  await expect(step).toBeVisible()
  await expect(page.locator('[data-summary-step="streak"]')).toHaveCount(0)
  await expect(page.getByText('hari beruntun', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('list', { name: 'Hari belajar', exact: true })).toHaveCount(0)
  await expect(step.getByRole('heading', { name: '2/3 Target harian' })).toBeVisible()
  await expect(goal(page)).toHaveAttribute('aria-valuenow', '67')
  await page.goto('/_ringkasan?mode=reached&streak=0&step=streak')
  await expect(page.locator('[data-summary-step="goal"]')).toBeVisible()
  await expect(page.getByRole('heading', { name: '2/2 Target tercapai' })).toBeVisible()
  // Sesudah target harian tercapai (before >= target), layar "Target tercapai" tidak diulang lagi.
  await page.goto('/_ringkasan?mode=afterGoal&streak=0')
  await expect(page.locator('[data-summary-step="score"]')).toBeVisible()
  await next(page).click()
  await expect(page.locator('[data-summary-step="goal"]')).toHaveCount(0)
  await expect(page).toHaveURL(/\/(?:belajar|mulai)$/)
})

test('ringkasan: gerak dikurangi langsung menampilkan hasil dan tidak mengubah simpanan', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/_ringkasan')
  const saved = await page.evaluate(() => localStorage.getItem('atum:v1'))
  await expect(page.getByRole('group', { name: 'Akurasi: 100%' })).toContainText('100%')
  await expect(page.getByRole('group', { name: 'Total XP: +15' })).toContainText('+15')
  await expect
    .poll(async () =>
      page
        .locator('[data-summary-step]')
        .evaluate(
          (el) =>
            el
              .getAnimations({ subtree: true })
              .filter((animation) => animation.playState === 'running').length,
        ),
    )
    .toBe(0)
  await next(page).click()
  await expect(
    page.getByRole('region', { name: 'Kenalkan diri' }).getByRole('progressbar'),
  ).toHaveAttribute('aria-valuenow', '17')
  await next(page).click()
  await expect(page.getByLabel('7 hari beruntun', { exact: true })).toHaveText('7')
  await expect(goal(page)).toHaveAttribute('aria-valuenow', '100')
  await expect(page.getByRole('button', { name: 'Ulangi animasi cap paw' })).toBeDisabled()
  await expect
    .poll(async () =>
      page
        .locator('[data-summary-step]')
        .evaluate(
          (el) =>
            el.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length,
        ),
    )
    .toBe(0)
  await next(page).click()
  await expect(page.locator('[data-badge-earned="streak-7"]')).toBeVisible()
  await next(page).click()
  await expect(page.getByText('7/15 koban hari ini', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('atum:v1'))).toBe(saved)
})

test('ringkasan: pengulangan menunjukkan rekor nyata, target penuh dicentang, tanpa kalimat kosong', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/_ringkasan?mode=repeat')
  await next(page).click()
  const skill = page.getByRole('region', { name: 'Kenalkan diri' })
  await expect(skill).toContainText('Akurasi terbaik')
  await expect(skill).toContainText('90%')
  await expect(skill).toContainText('100%')
  await expect(skill.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
  await expect(skill.getByRole('progressbar')).toHaveAttribute(
    'aria-valuetext',
    'Dari 90% menjadi 100%',
  )
  await fits(page)
  await next(page).click()
  await expect(goal(page)).toHaveAttribute('aria-valuenow', '100')
  await expect(goal(page).locator('div svg').first()).toBeVisible()
  await expect(page.getByText('Target tercapai', { exact: true })).toBeVisible()
  await fits(page)
  await next(page).click()
  await expect(page.getByText(/Tidak ada item baru/)).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Seminggu Penuh', exact: true })).toBeVisible()
  await expect(page.getByText('Kamu belajar 7 hari berturut-turut!')).toBeVisible()
  await expect(page.getByText('+27 koban', { exact: true })).toHaveCount(0)
  await fits(page)
  await next(page).click()
  await expect(page.getByText('+27 koban', { exact: true })).toBeVisible()
  await expect(page.getByText('20 bonus', { exact: true })).toBeVisible()
  await expect(page.getByText('7/15 koban hari ini', { exact: true })).toBeVisible()
  await fits(page)

  await page.goto('/_ringkasan?mode=unchanged')
  await next(page).click()
  const unchanged = page.getByRole('region', { name: 'Kenalkan diri' })
  await expect(unchanged.getByText('100%', { exact: true })).toHaveCount(1)
  await expect(unchanged.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '100%')
})

test('ringkasan: empat langkah muat di HP kecil dan tinggi, terang dan gelap, termasuk koban penuh', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const sizes = [
    [360, 640],
    [375, 660],
    [375, 667],
    [390, 844],
    [412, 915],
    [430, 932],
  ] as const
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme })
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height })
      await page.goto('/_ringkasan?mode=capped')
      await fits(page)
      const cat = page.locator('[data-summary-step="score"] svg[role="img"]').first()
      if (await cat.count()) expect((await cat.boundingBox())!.y).toBeGreaterThanOrEqual(0)
      await next(page).click()
      await fits(page)
      await next(page).click()
      await fits(page)
      await next(page).click()
      await expect(page.getByText('Koban hari ini sudah penuh')).toBeVisible()
      await fits(page)
    }
  }
})

test('ringkasan: 90% ditahan sebelum angka dan bilah bergerak bersama ke 100%', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.clock.install({ time: new Date('2026-11-23T00:00:00Z') })
  await page.goto('/_ringkasan?mode=repeat')
  await page.clock.pauseAt(new Date('2026-11-23T00:01:00Z'))
  await next(page).click({ force: true })
  const skill = page.getByRole('region', { name: 'Kenalkan diri' })
  const bar = skill.getByRole('progressbar')
  await expect(bar).toHaveAttribute('aria-valuenow', '90')
  await page.clock.runFor(600)
  await expect(bar).toHaveAttribute('aria-valuenow', '90')
  await page.clock.runFor(800)
  const middle = Number(await bar.getAttribute('aria-valuenow'))
  expect(middle).toBeGreaterThan(90)
  expect(middle).toBeLessThan(100)
  await expect(skill.locator('strong')).toHaveText(`${middle}%`)
  await page.clock.runFor(1000)
  await expect(bar).toHaveAttribute('aria-valuenow', '100')
  await expect(skill.locator('strong')).toHaveText('100%')
  await expect(skill.getByText('90%', { exact: true })).toBeVisible()
})

test('ringkasan: api tumbuh di tempat dengan pangkal terkunci dan tidak keluar kotak', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 375, height: 660 })
  await page.goto('/_ringkasan?mode=celebration&step=streak')
  const flame = page.getByRole('button', { name: 'Ulangi animasi cap paw' })
  const samples = await flame.evaluate((button) => {
    const group = button.querySelector('g')!
    const animation = group.getAnimations()[0]
    animation.pause()
    const area = button.getBoundingClientRect()
    return [0, 400, 800, 1200, 1800].map((time) => {
      animation.currentTime = time
      const box = group.getBoundingClientRect()
      const matrix = new DOMMatrix(getComputedStyle(group).transform)
      return {
        left: box.left - area.left,
        top: box.top - area.top,
        right: area.right - box.right,
        bottom: box.bottom,
        below: area.bottom - box.bottom,
        width: box.width,
        rotation: matrix.b,
        skew: matrix.c,
      }
    })
  })
  let previous = 0
  for (const sample of samples) {
    expect(sample.left).toBeGreaterThanOrEqual(0)
    expect(sample.top).toBeGreaterThanOrEqual(0)
    expect(sample.right).toBeGreaterThanOrEqual(0)
    expect(sample.below).toBeGreaterThanOrEqual(0)
    expect(sample.bottom).toBeCloseTo(samples[0].bottom, 0)
    expect(sample.rotation).toBe(0)
    expect(sample.skew).toBe(0)
    expect(sample.width).toBeGreaterThanOrEqual(previous)
    previous = sample.width
  }
  expect(samples[0].width).toBeLessThan(samples.at(-1)!.width * 0.3)
})

test('ringkasan: ketuk api hanya mengulang gerak, bukan menambah streak atau hadiah', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/_ringkasan?mode=review')
  const saved = await page.evaluate(() => localStorage.getItem('atum:v1'))
  await next(page).click()
  const streak = page.getByLabel('7 hari beruntun', { exact: true })
  await expect(streak).toHaveText('7')
  const flame = page.getByRole('button', { name: 'Ulangi animasi cap paw' })
  await flame.click()
  await flame.click()
  await expect(streak).toHaveText('7')
  expect(await page.evaluate(() => localStorage.getItem('atum:v1'))).toBe(saved)
  const shape = flame.locator('path').first()
  const height = await shape.evaluate((path) => (path as SVGPathElement).getBBox().height)
  await expect
    .poll(() => shape.evaluate((path) => (path as SVGPathElement).getBBox().height))
    .not.toBe(height)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(flame).toBeDisabled()
  await expect(flame.locator('animate')).toHaveCount(0)
})

test('ringkasan: Paw tetap 0→1/6; tanpa progres dan hadiah tidak menambah layar kosong', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/_ringkasan?mode=paw')
  await next(page).click()
  const skill = page.getByRole('region', { name: 'Kenalkan diri' })
  await expect(skill).toContainText('Bagian selesai')
  await expect(skill.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '17')
  await expect(skill.getByRole('progressbar')).toHaveAttribute(
    'aria-valuetext',
    'Dari 0 menjadi 1 dari 6',
  )
  await expect(skill.locator('strong')).toHaveText('1')
  await expect(skill.getByText('/6', { exact: true })).toBeVisible()
  await page.goto('/_ringkasan?mode=empty&days=0&streak=0')
  await next(page).click()
  await expect(page.locator('[data-summary-step="goal"]')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Ulangi animasi cap paw' })).toHaveCount(0)
  await next(page).click()
  await expect(page).toHaveURL(/\/(?:belajar|mulai)$/)
})

test('ringkasan: koban terbang hanya menggerakkan transform dan opacity supaya tidak tersendat di HP', async ({
  page,
}) => {
  await page.goto('/_ringkasan?mode=paw')
  const rewards = page.locator('[data-summary-step="rewards"]')
  while (!(await rewards.isVisible())) await next(page).click()
  const koban = rewards.locator('[data-koban-anim="play"]')
  const properties = async () =>
    koban.evaluate((el) =>
      el
        .getAnimations({ subtree: true })
        .filter((a) => !(a instanceof CSSAnimation) && !(a instanceof CSSTransition))
        .flatMap((a) => (a.effect as KeyframeEffect).getKeyframes())
        .flatMap((frame) => Object.keys(frame))
        .filter((key) => !['offset', 'computedOffset', 'easing', 'composite'].includes(key)),
    )
  await expect.poll(async () => (await properties()).length, { timeout: 4000 }).toBeGreaterThan(0)
  expect([...new Set(await properties())].sort()).toEqual(['opacity', 'transform'])
  await expect(page.getByText('7/15 koban hari ini', { exact: true })).toBeVisible()
})
