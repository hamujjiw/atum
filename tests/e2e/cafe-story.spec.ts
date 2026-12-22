import { readFileSync } from 'node:fs'
import { expect, test } from './base.ts'
import { accountState, seedAccount, type Account } from './accounts.ts'
import courseJson from '../../content/stages.json' with { type: 'json' }
import stories from '../../content/stories.json' with { type: 'json' }
import chats from '../../content/chats.json' with { type: 'json' }
import { chatTurns, type ChatScript } from '../../src/domain/chat.ts'
import type { Course } from '../../src/domain/content.ts'
import { cafeAvailable, CAFE_LESSON } from '../../src/domain/cafe.ts'
import { mapPaws, unitDone } from '../../src/domain/pawMap.ts'
import { migrate } from '../../src/services/local/store.ts'

const course = courseJson as unknown as Course
const story = stories.stories.find((entry) => entry.unit === 'f-u6')!
const completed = () => ({
  completedAt: Date.now(),
  sessionsDone: 1,
  timesCompleted: 1,
  bestAccuracy: 1,
  xpEarned: 20,
})

test.use({ viewport: { width: 375, height: 660 }, contextOptions: { reducedMotion: 'reduce' } })

test('aktivitas Fukuoka: Paw terakhir membuka kafe dan cerita tanpa mengubah bukti lama', () => {
  const state = accountState('new')
  expect(cafeAvailable(course, state.progress)).toBe(false)
  expect(unitDone(course, state.progress, 'f-u6')).toBe(false)
  state.progress.lessons[`${mapPaws.at(-1)!.id}:palm`] = completed()
  expect(cafeAvailable(course, state.progress)).toBe(true)
  expect(unitDone(course, state.progress, 'f-u6')).toBe(true)
  expect(state.progress.units['f-u6']).toBeUndefined()
  expect(state.progress.lessons[CAFE_LESSON]).toBeUndefined()
})

test('chat: satu petunjuk singkat tanpa paragraf pembuka, tujuan taksi tetap ada', () => {
  const scripts = chats.chats as ChatScript[]
  const cafe = chatTurns(scripts, 'f-u5', 'Ace')
  expect(cafe[0]!.prompt.id).toBe('Kamu belum tahu mau minum apa.')
  expect(cafe.every((turn) => turn.prompt.id.length <= 36)).toBe(true)
  expect(chatTurns(scripts, 'f-u15', 'Ace')[0]!.prompt.id).toBe('Hotelmu di depan stasiun.')
})

test('landscape: café dan chat bisa digulir ke Lanjut setelah menjawab', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 360 })
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  state.user!.settings.city = 'fukuoka'
  state.progress.lessons[CAFE_LESSON] = {
    ...completed(),
    sessionsDone: 3,
    cafePrepared: true,
  }
  await seedAccount(page, state)
  await page.goto('/ngobrol/kafe')
  await page.getByRole('textbox').fill('コーヒーをください')
  await page.getByRole('button', { name: 'Kirim pesanan', exact: true }).click()
  await expect(page.getByText('Pesan teh, bukan kopi.', { exact: true })).toBeVisible()
  const next = page.getByRole('button', { name: 'Lanjut', exact: true })
  await next.scrollIntoViewIfNeeded()
  await expect(next).toBeInViewport()
  await next.click()
  await expect(page).toHaveURL(/\/belajar$/)
  await page.goto('/ngobrol')
  await page
    .getByRole('group', { name: 'Pilih balasanmu' })
    .getByRole('button')
    .filter({ hasText: 'メニュー' })
    .click()
  await page.getByRole('button', { name: 'Periksa', exact: true }).click()
  await next.scrollIntoViewIfNeeded()
  await expect(next).toBeInViewport()
  await next.click()
  await expect(page.getByText('Minuman ini belum kamu kenal.', { exact: true })).toBeVisible()
})

test('story audio preserves original text and character recording', async ({ page }) => {
  const state = accountState('new')
  state.progress.units[story.unit] = { status: 'completed' }
  await seedAccount(page, state)
  await page.goto(`/cerita/${story.unit}`)
  const line = story.panels[0]!.lines[0]!
  expect(line.jp).not.toBe(line.audioText)
  const recorded = await page.evaluate(
    async ({ text, speaker }) => {
      const servicesPath = '/src/services/index.ts'
      const voicesPath = '/src/services/local/voicePack.ts'
      const { audioService } = await import(/* @vite-ignore */ servicesPath)
      const { hasClip, voiceReady } = await import(/* @vite-ignore */ voicesPath)
      await voiceReady
      const play = audioService.play
      audioService.play = (text: string, options: { speaker?: string }) => {
        sessionStorage.setItem('story-played', JSON.stringify({ text, speaker: options?.speaker }))
        return play(text, options)
      }
      return hasClip(text, false, speaker)
    },
    { text: line.jp, speaker: line.who },
  )
  expect(recorded).toBe(true)
  await page.getByRole('button', { name: 'Dengarkan', exact: true }).click()
  expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem('story-played')!))).toEqual({
    text: line.jp,
    speaker: line.who,
  })
})

for (const account of ['new', 'migrated'] as Account[]) {
  test(`${account}: peta membuka kafe dan semua dialog cerita, lalu menyimpan hasil`, async ({
    page,
  }) => {
    if (account === 'migrated') await page.setViewportSize({ width: 360, height: 640 })
    const state = migrate(accountState(account), Date.now())
    state.auth = { status: 'linked', provider: 'email' }
    state.user!.settings.city = 'fukuoka'
    if (account === 'new') state.progress.lessons[`${mapPaws.at(-1)!.id}:palm`] = completed()
    else {
      state.progress.units['f-u6'] = { status: 'completed' }
      const lesson = course.stages
        .flatMap((stage) => stage.units)
        .find((unit) => unit.id === 'f-u5')!
        .lessons.at(-1)!
      state.progress.lessons[CAFE_LESSON] = {
        ...completed(),
        sessionsDone: lesson.sessions,
        cafePrepared: true,
      }
    }
    await seedAccount(page, state)
    await page.goto('/belajar')
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Kafe & cerita', exact: true }).click()
    await page.getByRole('button', { name: 'Pesan di kafe', exact: true }).click()
    await expect(page).toHaveURL(/\/ngobrol\/kafe$/)
    await page.getByRole('textbox').fill('おちゃをください')
    await page.getByRole('button', { name: 'Kirim pesanan', exact: true }).click()
    await expect(page.getByText('Pesananmu sesuai', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    await page.getByRole('button', { name: 'Kafe & cerita', exact: true }).click()
    await page.getByRole('button', { name: story.title, exact: true }).click()
    for (const [panelIndex, panel] of story.panels.entries()) {
      await expect(
        page.getByRole('region', { name: `Panel ${panelIndex + 1}`, exact: true }),
      ).toBeVisible()
      for (const [lineIndex] of panel.lines.entries()) {
        await expect(
          page.getByLabel(`Dialog ${lineIndex + 1} dari ${panel.lines.length}`, { exact: true }),
        ).toBeVisible()
        await expect(page.locator('[lang="ja-Latn"]')).toHaveCount(0)
        await page.getByRole('button', { name: 'Lihat artinya', exact: true }).click()
        await expect(page.getByText(panel.lines[lineIndex]!.meaning, { exact: true })).toBeVisible()
        expect(
          await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight),
        ).toBe(true)
        await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
      }
    }
    for (const question of story.questions) {
      await page.getByRole('button', { name: question.answer, exact: true }).click()
      await expect(page.getByText('Pas!', { exact: true })).toBeVisible()
      await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    }
    await expect(page.getByRole('heading', { name: 'Cerita selesai!', exact: true })).toBeVisible()
    await expect(page.locator('[data-summary-step="score"]')).toBeVisible()
    await expect(page.locator('[data-summary-stat="acc"]')).toContainText('2/2')
    await expect(page.locator('[data-summary-stat="acc"] svg circle')).toHaveCount(2)
    const scoreRing = await page.locator('[data-summary-stat="acc"] svg').boundingBox()
    expect(scoreRing).not.toBeNull()
    expect(
      Math.abs(scoreRing!.x + scoreRing!.width / 2 - page.viewportSize()!.width / 2),
    ).toBeLessThan(1)
    for (const step of ['progress', 'streak', 'rewards']) {
      await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
      await expect(page.locator(`[data-summary-step="${step}"]`)).toBeVisible()
      expect(
        await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight),
      ).toBe(true)
    }
    await expect(page.getByText('+5 koban', { exact: true })).toHaveCount(1)
    await expect(page.getByText(/Pencapaian:/)).toHaveCount(0)
    await expect(page.locator('[data-koban-daily]')).toHaveCount(0)
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            JSON.parse(localStorage.getItem('atum:v1')!).progress.lessons['cerita-f-u6']
              ?.bestAccuracy,
        ),
      )
      .toBe(1)
  })
}

test('aktivitas: Pesan di kafe hanya muncul di Fukuoka, bukan di kota lain', async ({ page }) => {
  const state = accountState('new')
  for (const paw of mapPaws) state.progress.lessons[`${paw.id}:palm`] = completed()
  state.user!.settings.city = 'hiroshima'
  await seedAccount(page, state)
  await page.goto('/belajar')
  await page.getByRole('button', { name: 'Jelajahi Hiroshima', exact: true }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByText('Hiroshima', { exact: true }).first()).toBeVisible()
  await page.getByRole('button', { name: 'Kafe & cerita', exact: true }).click()
  const sheet = page.getByRole('dialog', { name: 'Kafe & cerita' })
  await expect(sheet.getByRole('button', { name: 'Pesan di kafe', exact: true })).toHaveCount(0)
  await expect(sheet.getByRole('button', { name: story.title, exact: true })).toHaveCount(0)
})

test('aktivitas: admin melihat kafe hanya di Fukuoka serta 12 obrolan dan 12 cerita per kota', async ({
  page,
}) => {
  const state = accountState('new')
  state.auth = { ...state.auth, admin: true }
  state.user!.settings.city = 'fukuoka'
  await seedAccount(page, state)
  await page.goto('/belajar')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Kafe & cerita', exact: true }).click()
  let sheet = page.getByRole('dialog', { name: 'Kafe & cerita' })
  await expect(sheet.getByRole('button', { name: 'Pesan di kafe', exact: true })).toBeVisible()
  await expect(sheet.getByRole('region', { name: 'Obrolan' }).getByRole('button')).toHaveCount(12)
  await expect(sheet.getByRole('region', { name: 'Cerita' }).getByRole('button')).toHaveCount(12)

  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('atum:v1')!)
    saved.user.settings.city = 'osaka'
    localStorage.setItem('atum:v1', JSON.stringify(saved))
  })
  await page.goto('/belajar')
  await page.getByRole('button', { name: 'Jelajahi Osaka', exact: true }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Kafe & cerita', exact: true }).click()
  sheet = page.getByRole('dialog', { name: 'Kafe & cerita' })
  await expect(sheet.getByRole('button', { name: 'Pesan di kafe', exact: true })).toHaveCount(0)
  await expect(sheet.getByRole('region', { name: 'Obrolan' }).getByRole('button')).toHaveCount(12)
  await expect(sheet.getByRole('region', { name: 'Cerita' }).getByRole('button')).toHaveCount(12)
})

test('kafe & cerita: ketik romaji jadi kana, musik jazz, dan reveal arti di dalam balon', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  const state = accountState('new')
  state.auth = { ...state.auth, admin: true }
  state.user!.settings.autoAudio = true
  state.user!.settings.music = true
  await seedAccount(page, state)

  await page.goto('/ngobrol/kafe')
  await expect(page.getByRole('button', { name: 'Matikan musik' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.locator('img[src*="kafe.svg"]')).toBeVisible()
  const input = page.getByRole('textbox', { name: 'Ketik pesananmu' })
  await input.pressSequentially('ocha kudasai')
  await expect(input).toHaveValue('おちゃ ください')
  await page.getByRole('button', { name: 'Kirim pesanan' }).click()
  await expect(page.getByText('おちゃ ください', { exact: true })).toBeVisible()
  await expect(page.getByText('おちゃ、どうぞ。', { exact: true })).toBeVisible()
  await expect(page.getByText('Pesananmu sesuai', { exact: true })).toBeVisible()

  await page.goto('/cerita/f-u10')
  await expect(page.getByRole('button', { name: 'Matikan musik' })).toBeVisible()
  const footButtons = page.locator('[class*="foot"] button')
  await expect(footButtons).toHaveCount(1)
  await page.getByRole('button', { name: 'Lihat artinya', exact: true }).click()
  const bubble = page.locator('[class*="bubble"]').first()
  await expect(bubble.locator('[class*="meaning"]')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Sembunyikan arti', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

test('ngobrol: pengguna biasa hanya bisa membuka ?unit yang sudah terbuka', async ({ page }) => {
  const pawChats = (chats.chats as ChatScript[]).filter((entry) => entry.unit.startsWith('paw-'))
  const unlocked = pawChats[0]!
  const locked = pawChats.at(-1)!
  const state = accountState('new')
  state.progress.lessons[`${unlocked.unit}:palm`] = completed()
  await seedAccount(page, state)

  await page.goto(`/ngobrol?unit=${unlocked.unit}`)
  await expect(page).toHaveURL(new RegExp(`/ngobrol\\?unit=${unlocked.unit}$`))
  await expect(page.getByRole('button', { name: 'Keluar dari obrolan' })).toBeVisible()

  await page.goto(`/ngobrol?unit=${locked.unit}`)
  await expect(page).toHaveURL(/\/belajar$/)
})

test('ngobrol: kedua kucing tampil, balon dekat kucing, dan tata letak terkunci saat umpan balik muncul', async ({
  page,
}) => {
  const state = accountState('new')
  state.auth = { ...state.auth, admin: true }
  await seedAccount(page, state)

  const measure = () =>
    page.evaluate(() => {
      const r = (sel: string) => document.querySelector(sel)?.getBoundingClientRect()
      const stage = r('[class*="stage"]')
      const panel = r('[class*="panel"]')
      const thread = r('[class*="thread"]')
      const them = r('[data-side="them"] [class*="figure"]')
      const me = r('[data-side="me"] [class*="figure"]')
      const lastChoice = [...document.querySelectorAll('[role="group"] button')]
        .at(-1)
        ?.getBoundingClientRect()
      const fb = r('[class*="feedback"]')
      return {
        stageTop: stage?.top ?? 0,
        stageH: stage?.height ?? 0,
        panelTop: panel?.top ?? 0,
        threadToCatGap: thread && them ? them.top - thread.bottom : 999,
        themW: them?.width ?? 0,
        themH: them?.height ?? 0,
        meW: me?.width ?? 0,
        meH: me?.height ?? 0,
        fbCoversLastChoice: fb && lastChoice ? lastChoice.bottom - fb.top : -999,
      }
    })

  for (const viewport of [
    { width: 1280, height: 800, minCat: 120 },
    { width: 390, height: 844, minCat: 100 },
    { width: 360, height: 640, minCat: 80 },
  ]) {
    const label = `${viewport.width}x${viewport.height}`
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.goto('/ngobrol?unit=f-u1')
    await expect(page.getByRole('button', { name: 'Keluar dari obrolan' })).toBeVisible()
    const before = await measure()
    expect(before.themW, `${label} before themW`).toBeGreaterThanOrEqual(viewport.minCat)
    expect(before.meW, `${label} before meW`).toBeGreaterThanOrEqual(viewport.minCat)
    expect(before.threadToCatGap, `${label} before gap`).toBeLessThanOrEqual(24)

    await page.getByRole('group', { name: 'Pilih balasanmu' }).getByRole('button').first().click()
    await page.getByRole('button', { name: 'Periksa', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeVisible()
    const after = await measure()
    expect(after.themW, `${label} after themW`).toBeGreaterThanOrEqual(viewport.minCat)
    expect(after.meW, `${label} after meW`).toBeGreaterThanOrEqual(viewport.minCat)
    expect(
      Math.abs(after.stageTop - before.stageTop),
      `${label} stageTop shift`,
    ).toBeLessThanOrEqual(1)
    expect(Math.abs(after.stageH - before.stageH), `${label} stageH shift`).toBeLessThanOrEqual(1)
    expect(
      Math.abs(after.panelTop - before.panelTop),
      `${label} panelTop shift`,
    ).toBeLessThanOrEqual(1)
    expect(after.fbCoversLastChoice, `${label} feedback overlap`).toBeLessThanOrEqual(0)
  }
})

for (const lang of ['id', 'en'] as const)
  test(`isi cerita baru dimuat saat daftarnya dibuka, judul dan isinya ikut bahasa (${lang})`, async ({
    page,
  }, testInfo) => {
    const dictionary = JSON.parse(readFileSync('content/i18n/en.json', 'utf8')) as Record<
      string,
      string
    >
    const local = (text: string) => (lang === 'en' ? dictionary[text]! : text)
    const state = migrate(accountState('migrated'), Date.now())
    state.auth = { status: 'linked', provider: 'email' }
    state.user!.settings.city = 'fukuoka'
    state.user!.settings.autoAudio = false
    state.progress.units['f-u6'] = { status: 'completed' }
    if (lang === 'en') await page.addInitScript(() => localStorage.setItem('atum:lang', 'en'))
    const requested: string[] = []
    page.on('request', (request) => {
      if (/content\/stories\.json|en-dict\/stories/.test(decodeURIComponent(request.url())))
        requested.push(request.url())
    })
    await seedAccount(page, state)
    await page.goto('/belajar')
    await page.keyboard.press('Escape')
    const open = page.getByRole('button', {
      name: lang === 'en' ? /^Caf[eé] & stories$/i : 'Kafe & cerita',
    })
    await expect(open).toBeVisible()
    expect(requested).toEqual([])

    await open.click()
    const row = page.getByRole('button', { name: local(story.title), exact: true })
    await expect(row).toBeVisible()
    await expect.poll(() => requested.length).toBeGreaterThan(0)
    await page.screenshot({ path: testInfo.outputPath(`aktivitas-${lang}.png`) })
    await row.click()
    await expect(page.getByText(local(story.panels[0]!.caption), { exact: true })).toBeVisible()
    await page
      .getByRole('button', { name: lang === 'en' ? /meaning/i : 'Lihat artinya' })
      .first()
      .click()
    await expect(
      page.getByText(local(story.panels[0]!.lines[0]!.meaning), { exact: true }),
    ).toBeVisible()
    await page.screenshot({ path: testInfo.outputPath(`cerita-${lang}.png`) })
  })
