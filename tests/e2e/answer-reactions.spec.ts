import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { playUntil } from './helpers.ts'
import { checkAnswer01, play01, session01, teach01 } from './paw01Play.ts'

test.use({ viewport: { width: 375, height: 660 } })

for (const { width, height, admin } of [
  { width: 375, height: 660, admin: false },
  { width: 375, height: 660, admin: true },
  { width: 1440, height: 810, admin: false },
]) {
  test(`bilah progres sesi Paw bertambah pada ${width}x${height}${admin ? ' (admin)' : ''}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const state = accountState('new')
    if (admin) state.demo.admin = true
    await seedAccount(page, state)
    const index = admin ? 1 : 0
    await page.goto(`/pelajaran/paw-01?langkah=one${admin ? '&sesi=2' : ''}`)
    const bar = page.getByRole('progressbar', { name: 'Progres pelajaran' })
    const fill = bar.locator(':scope > div > div')
    const fillWidth = () => fill.evaluate((element) => element.getBoundingClientRect().width)
    const session = session01('one', index)
    await expect(bar).toHaveAttribute('aria-valuenow', '0')
    await teach01(page, 'one', index)
    if (
      session.cards.some((card) => 'pattern' in card) &&
      (await page.getByRole('button', { name: 'Lanjut', exact: true }).isVisible())
    )
      await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    await checkAnswer01(page, 'one', session.exercises[0]!)
    await expect(bar).toHaveAttribute(
      'aria-valuenow',
      String(Math.round(100 / session.exercises.length)),
    )
    await expect.poll(fillWidth).toBeGreaterThan(0)
    const firstWidth = await fillWidth()
    const next = page.getByRole('button', { name: 'Lanjut', exact: true })
    await next.click()
    await play01(page, 'one', index, 1, 4)
    await expect.poll(fillWidth).toBeGreaterThan(firstWidth)
    await expect(bar).toHaveAttribute(
      'aria-valuenow',
      String(Math.round((4 / session.exercises.length) * 100)),
    )
    await play01(page, 'one', index, 4, -1)
    await checkAnswer01(page, 'one', session.exercises.at(-1)!)
    await expect(next).toBeVisible()
    await expect(bar).toHaveAttribute('aria-valuenow', '100')
    await expect
      .poll(async () => Math.abs((await fillWidth()) - (await bar.boundingBox())!.width))
      .toBeLessThan(1)
  })
}

test('No hints content and Continue form one centered desktop block', async ({ page }) => {
  const desktop = { width: 1440, height: 810 }
  await page.setViewportSize(desktop)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await seedAccount(page, accountState('new'))
  await page.goto('/pelajari-kana/hira')
  await playUntil(page, /^Keren! Siap tanpa bantuan\?$/)
  await page.evaluate(() => document.fonts.ready)

  const top = page.getByRole('button', { name: 'Keluar dari pelajaran' }).locator('..')
  const description = page.getByText('Coba ingat sendiri.', { exact: false })
  const action = page.getByRole('button', { name: 'Lanjut', exact: true })
  const headerBox = (await top.boundingBox())!
  const descriptionBox = (await description.boundingBox())!
  const buttonBox = (await action.boundingBox())!
  const gap = buttonBox.y - (descriptionBox.y + descriptionBox.height)
  const below = desktop.height - (buttonBox.y + buttonBox.height)
  expect(Math.abs(headerBox.y - below)).toBeLessThanOrEqual(8)
  const center = (box: typeof headerBox) => box.x + box.width / 2
  expect(Math.abs(center(buttonBox) - center(headerBox))).toBeLessThanOrEqual(1)
  expect(gap).toBeGreaterThan(0)
  expect(gap).toBeLessThanOrEqual(64)

  await page.setViewportSize({ width: 375, height: 660 })
  await expect(action).toBeInViewport()
  await expect
    .poll(async () => {
      const { y, height } = (await action.boundingBox())!
      return 660 - (y + height)
    })
    .toBeLessThanOrEqual(24)
  await action.click()
  await expect(page.getByRole('button', { name: 'Periksa', exact: true })).toBeVisible()
})

for (const mascot of ['atum', 'miko'] as const) {
  for (const result of ['right', 'wrong'] as const) {
    test(`${mascot}: ${result} feedback settles, replays and keeps the correction readable`, async ({
      page,
    }) => {
      const state = accountState('new')
      state.user!.mascot = mascot
      state.user!.closet = {
        ...state.user!.closet!,
        owned: { kerja: { at: Date.now(), price: 150, from: 'shop' } },
        wear: 'kerja',
      }
      await seedAccount(page, state)
      await page.goto(`/_soal?type=L01&state=${result}&romaji=0`)
      const replay = page.getByRole('button', { name: 'Ulangi reaksi kucing' })
      const rig = replay.locator('[data-reaction]')
      await expect(rig).toHaveAttribute('data-cat', mascot)
      await expect(rig.locator('.set-head')).toHaveCount(1)
      await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeFocused()
      await expect
        .poll(() =>
          rig.evaluate(
            (el) =>
              el
                .getAnimations({ subtree: true })
                .filter((animation) => animation.playState === 'running').length,
          ),
        )
        .toBe(0)
      const firstNode = await rig.elementHandle()
      await replay.click()
      expect(await firstNode!.evaluate((el) => el.isConnected)).toBe(false)
      await expect(rig).toHaveAttribute('data-reaction', result === 'right' ? 'correct' : 'wrong')
      await expect
        .poll(() =>
          rig.evaluate(
            (el) =>
              el
                .getAnimations({ subtree: true })
                .filter((animation) => animation.playState === 'running').length,
          ),
        )
        .toBe(0)
      if (result === 'wrong') {
        await expect(page.getByText('Belum tepat.', { exact: true })).toBeVisible()
        await expect(page.locator('[class*="fbAnswer"]')).toHaveCount(0)
        // FeedbackPanel memakai BAD_EXPRESSIONS (shock/shy/dizzy), tanpa animasi air mata .streams.
        await expect(rig.locator('.streams')).toHaveCount(0)
      }
      expect(
        await replay.evaluate((el) => {
          const rect = el.getBoundingClientRect()
          return rect.width >= 44 && rect.height >= 44 && rect.left >= 0 && rect.right <= innerWidth
        }),
      ).toBe(true)
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.documentElement.scrollHeight <= innerHeight,
        ),
      ).toBe(true)
      // Replaying never advances the question or removes its feedback.
      await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeVisible()
    })
  }
}

test('reduced motion retains result poses without animation, including replay', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const result of ['right', 'wrong']) {
    await page.goto(`/_soal?type=L01&state=${result}&romaji=0`)
    const replay = page.getByRole('button', { name: 'Ulangi reaksi kucing' })
    await replay.click()
    const rig = replay.locator('[data-reaction]')
    expect(await rig.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0)
    await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeVisible()
  }
})

const longCorrections = [
  {
    name: 'Japanese',
    key: 'units/k4-u2.json.lessons/3.sessions/2.questions/4 q5',
    answer: 'かいらんばんは、読んだらとなりの家に持って行くことになっています。',
  },
  {
    name: 'Indonesian',
    key: 'units/k4-u5.json.lessons/2.sessions/1.questions/11 q12',
    answer: 'Saya harap tidak ada yang menelepon tengah malam.',
  },
]

for (const viewport of [
  { width: 375, height: 660 },
  { width: 360, height: 640 },
  { width: 1280, height: 800 },
]) {
  for (const sample of longCorrections) {
    test(`${sample.name} long choice question keeps all choices visible above compact feedback at ${viewport.width}x${viewport.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(`/_soal?k=${encodeURIComponent(sample.key)}&state=wrong&romaji=0`)
      const answers = page.getByRole('group', { name: 'Jawabanmu', exact: true })
      // Semua soal pilihan memakai tata letak terkunci: semua pilihan tetap tampil (benar hijau, salah merah),
      // dan lembar salah ringkas tanpa kartu jawaban benar.
      await answers.getByRole('button').first().waitFor()
      expect(await answers.getByRole('button').count()).toBeGreaterThanOrEqual(3)
      await expect(page.locator('[class*="fbAnswer"]')).toHaveCount(0)
      await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeInViewport()
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(500)
      const metrics = await page.evaluate(() => {
        const sheet = document
          .querySelector<HTMLElement>('section[class*="feedback"]')!
          .getBoundingClientRect()
        const buttons = [
          ...document.querySelectorAll<HTMLElement>(
            '[role="group"][aria-label="Jawabanmu"] button',
          ),
        ]
        const correctBtn = buttons.find((button) => /correct/.test(button.className))!
        const wrongBtn = buttons.find((button) => /wrong/.test(button.className))!
        const lastBottom = Math.max(...buttons.map((b) => b.getBoundingClientRect().bottom))
        const copy = correctBtn.cloneNode(true) as HTMLElement
        copy.querySelectorAll('rt, .sr-only').forEach((el) => el.remove())
        return {
          answer: copy.textContent?.trim(),
          hasCorrect: Boolean(correctBtn),
          hasWrong: Boolean(wrongBtn),
          allChoicesAboveSheet: lastBottom <= sheet.top + 1,
          noScroll:
            document.documentElement.scrollWidth <= innerWidth &&
            document.documentElement.scrollHeight <= innerHeight,
        }
      })
      expect(metrics.answer).toContain(sample.answer)
      expect(metrics.hasCorrect, JSON.stringify(metrics)).toBe(true)
      expect(metrics.hasWrong, JSON.stringify(metrics)).toBe(true)
      expect(metrics.allChoicesAboveSheet, JSON.stringify(metrics)).toBe(true)
      expect(metrics.noScroll, JSON.stringify(metrics)).toBe(true)
    })
  }

  test(`L06 long wrong answer keeps arranged tiles visible above feedback sheet at ${viewport.width}x${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/_soal?k=exams%2Ftahap-3-ujian.json.questions%2F9%20e10&state=wrong&romaji=0')
    const answerArea = page.getByRole('group', { name: 'Area jawaban', exact: true })
    await expect(answerArea.getByRole('button').first()).toBeVisible()
    await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeInViewport()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(300)
    const metrics = await page.evaluate(() => {
      const correction = document.querySelector<HTMLElement>('[class*="fbAnswer"]')!
      const sheet = correction.closest('section')!.getBoundingClientRect()
      const area = document
        .querySelector<HTMLElement>('[role="group"][aria-label="Area jawaban"]')!
        .getBoundingClientRect()
      const tiles = [
        ...document.querySelectorAll<HTMLElement>(
          '[role="group"][aria-label="Area jawaban"] button',
        ),
      ].map((tile) => tile.getBoundingClientRect())
      const bank = document.querySelector<HTMLElement>('[role="group"][aria-label="Potongan kata"]')
      return {
        tileCount: tiles.length,
        allTilesAboveSheet: tiles.every((t) => t.top >= 0 && t.bottom <= sheet.top + 1),
        areaAboveSheet: area.top >= 0 && area.bottom <= sheet.top + 1,
        bankHidden: !bank || getComputedStyle(bank).display === 'none',
        noScroll:
          document.documentElement.scrollWidth <= innerWidth &&
          document.documentElement.scrollHeight <= innerHeight,
      }
    })
    expect(metrics.tileCount).toBeGreaterThanOrEqual(4)
    expect(metrics.allTilesAboveSheet, JSON.stringify(metrics)).toBe(true)
    expect(metrics.areaAboveSheet, JSON.stringify(metrics)).toBe(true)
    expect(metrics.bankHidden, JSON.stringify(metrics)).toBe(true)
    expect(metrics.noScroll, JSON.stringify(metrics)).toBe(true)
  })

  test(`L07 wrong answer keeps submitted input visible above feedback sheet at ${viewport.width}x${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(
      '/_soal?type=L07&say=%E3%82%A2%E3%83%AB%E3%83%90%E3%82%A4%E3%83%88%E3%81%AF%E6%9C%88%E6%9B%9C%E6%97%A5%E3%81%A8%E6%B0%B4%E6%9B%9C%E6%97%A5%E3%81%A7%E3%81%99&prompt=Kerja%20paruh%20waktunya%20hari%20Senin%20dan%20Rabu.&state=wrong&romaji=0',
    )
    await expect(page.locator('input[lang="ja"]')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeInViewport()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(300)
    const metrics = await page.evaluate(() => {
      const correction = document.querySelector<HTMLElement>('[class*="fbAnswer"]')!
      const sheet = correction.closest('section')!.getBoundingClientRect()
      const input = document.querySelector<HTMLElement>('input[lang="ja"]')!.getBoundingClientRect()
      return {
        inputAboveSheet: input.top >= 0 && input.bottom <= sheet.top + 1,
        noScroll:
          document.documentElement.scrollWidth <= innerWidth &&
          document.documentElement.scrollHeight <= innerHeight,
      }
    })
    expect(metrics.inputAboveSheet, JSON.stringify(metrics)).toBe(true)
    expect(metrics.noScroll, JSON.stringify(metrics)).toBe(true)
  })
}

test('English feedback uses the same language as the question and Continue', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('atum:lang', 'en'))
  await page.goto('/_soal?type=L02&state=wrong&romaji=0')
  await expect(page.getByText('Not quite.', { exact: true })).toBeVisible()
  await expect(page.locator('[class*="fbAnswer"]')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Continue', exact: true })).toBeVisible()
  await expect(page.getByText('Belum tepat.', { exact: true })).toHaveCount(0)
})

for (const result of ['right', 'wrong'] as const) {
  test(`speaker cats play one ${result} reaction before settling`, async ({ page }) => {
    await page.goto(`/_soal?type=L02&state=${result}&romaji=0`)
    const speaker = page.locator('[data-shot] > [class*="body"] [data-reaction]')
    await expect(speaker).toHaveCount(1)
    const motions = await speaker.evaluate((el) =>
      el.getAnimations({ subtree: true }).map((animation) => ({
        name: (animation as CSSAnimation).animationName,
        iterations: animation.effect?.getTiming().iterations,
      })),
    )
    expect(
      motions.some(({ name }) => name.includes(result === 'right' ? 'answer-hop' : 'answer-tilt')),
    ).toBe(true)
    expect(motions.every(({ iterations }) => iterations === 1)).toBe(true)
    await expect
      .poll(() =>
        speaker.evaluate(
          (el) =>
            el.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length,
        ),
      )
      .toBe(0)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.reload()
    expect(await speaker.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0)
  })
}

for (const { paw, lang, title, flagLabel, nextLabel, progressName } of [
  {
    paw: 'paw-25',
    lang: 'id' as const,
    title: 'Ceritakan kesukaan dan kesan kota',
    flagLabel: 'Laporkan soal',
    nextLabel: 'Lanjut',
    progressName: 'Progres pelajaran',
  },
  {
    paw: 'paw-45',
    lang: 'id' as const,
    title: 'Ceritakan waktu kejadian dan sebab-akibat mesin/jalan',
    flagLabel: 'Laporkan soal',
    nextLabel: 'Lanjut',
    progressName: 'Progres pelajaran',
  },
  {
    paw: 'paw-23',
    lang: 'en' as const,
    title: 'Talk about what you did not do and where you came from',
    flagLabel: 'Report question',
    nextLabel: 'Continue',
    progressName: 'Lesson progress',
  },
]) {
  test(`bilah progres tetap proporsional dengan judul panjang (${paw} ${lang})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const state = accountState('new')
    state.demo.admin = true
    await page.addInitScript((value) => localStorage.setItem('atum:lang', value), lang)
    await seedAccount(page, state)
    await page.goto(`/pelajaran/${paw}?langkah=one&sesi=1`)
    const bar = page.getByRole('progressbar', { name: progressName })
    await expect(bar).toBeVisible()
    const flag = page.getByRole('button', { name: flagLabel })
    const next = page.getByRole('button', { name: nextLabel, exact: true })
    for (let step = 0; step < 12; step++) {
      if (await flag.isVisible()) break
      await expect(next.or(flag)).toBeVisible()
      if (await flag.isVisible()) break
      await next.click()
    }
    await expect(flag).toBeVisible()

    const label = page.getByText(title, { exact: true })

    for (const { width, height, minBar } of [
      { width: 360, height: 640, minBar: 120 },
      { width: 375, height: 660, minBar: 120 },
      { width: 1280, height: 800, minBar: 240 },
    ]) {
      await page.setViewportSize({ width, height })
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve(0))))
      await expect(bar).toBeVisible()
      await expect(label).toBeVisible()
      const barBox = (await bar.boundingBox())!
      const labelBox = (await label.boundingBox())!
      const flagBox = (await flag.boundingBox())!
      expect(barBox.width).toBeGreaterThanOrEqual(minBar)
      expect(labelBox.x).toBeGreaterThanOrEqual(barBox.x + barBox.width)
      expect(labelBox.height).toBeLessThanOrEqual(26)
      expect(flagBox.x + flagBox.width).toBeLessThanOrEqual(width)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      )
      expect(overflow).toBe(false)
    }
  })
}
