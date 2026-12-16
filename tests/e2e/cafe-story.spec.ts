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

test('aktivitas: tombol Kafe & cerita juga ada di kota Paw selain Fukuoka', async ({ page }) => {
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
  await expect(sheet.getByRole('button', { name: 'Pesan di kafe', exact: true })).toBeVisible()
  await expect(sheet.getByRole('button', { name: story.title, exact: true })).toHaveCount(0)
})

test('aktivitas: admin melihat kafe dan semua cerita tanpa progres', async ({ page }) => {
  const state = accountState('new')
  state.auth = { ...state.auth, admin: true }
  state.user!.settings.city = 'fukuoka'
  await seedAccount(page, state)
  await page.goto('/belajar')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Kafe & cerita', exact: true }).click()
  const sheet = page.getByRole('dialog', { name: 'Kafe & cerita' })
  await expect(sheet.getByRole('button', { name: 'Pesan di kafe', exact: true })).toBeVisible()
  await expect(sheet.getByRole('button', { name: story.title, exact: true })).toBeVisible()
})
