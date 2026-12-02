import type { Locator, Page } from '@playwright/test'
import items from '../../content/items.json' with { type: 'json' }
import unit from '../../content/units/f-u5.json' with { type: 'json' }
import {
  CAFE_CHECK_PATH,
  CAFE_DELAY,
  CAFE_LESSON,
  CAFE_PATH,
  cafeKey,
  isDrinkOrder,
} from '../../src/domain/cafe.ts'
import type { ChoiceQuestionL04 } from '../../src/domain/content.ts'
import { diversifyLesson, varyLesson } from '../../src/domain/sessionVariety.ts'
import type { AppState } from '../../src/services/types.ts'
import { expect, test } from './base.ts'
import { applyPreset, playUntil } from './helpers.ts'

test.use({
  viewport: { width: 375, height: 660 },
  isMobile: async ({ browserName }, provide) => provide(browserName !== 'firefox'),
  hasTouch: true,
  contextOptions: { reducedMotion: 'reduce' },
})

const home = '/belajar'
const lesson = `/pelajaran/${CAFE_LESSON}`
const timestamp = new Date('2026-11-21T10:00:00Z')
const stateOf = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as AppState)

async function seed(page: Page, migrated: boolean) {
  await page.clock.setFixedTime(timestamp)
  await applyPreset(page, /^Pelajar aktif/)
  await page.evaluate(
    ({ migrated, id }) => {
      const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
      state.user.settings = {
        ...state.user.settings,
        city: 'fukuoka',
        autoAudio: false,
        romajiNotice: true,
      }
      state.user.onboarding.startUnit = migrated ? 'k1-u1' : 'f-u1'
      state.progress = {
        kana: state.progress.kana,
        lessons: migrated
          ? {}
          : {
              [id]: { sessionsDone: 1, completedAt: null, bestAccuracy: 0.5, timesCompleted: 0 },
            },
        // A legacy account which already passed the ticket receives completion marks, not pilot evidence.
        units: migrated ? { 'tiket-hiroshima': { status: 'completed' } } : {},
        placement: null,
        guestLessonUsed: false,
        lastAccuracy: 0.5,
      }
      state.srs.items = {
        'vocab:ocha': { lvl: 4, due: 1, ok: 8, ng: 0, last: Date.now() - 1000 },
      }
      localStorage.setItem('atum:v1', JSON.stringify(state))
    },
    { migrated, id: CAFE_LESSON },
  )
}

async function fitsMobile(page: Page) {
  expect(
    await page.evaluate(() => {
      const { scrollWidth, scrollHeight } = document.documentElement
      return scrollWidth <= innerWidth && scrollHeight <= innerHeight
    }),
  ).toBe(true)
}

async function bubbleNearSpeaker(scene: Locator, line: string) {
  await expect(scene.getByText(line, { exact: true })).toBeInViewport({ ratio: 1 })
  // Balasan kini tetap terlihat di HP; tepi utas, bukan baris pertama, dekat dengan kucing.
  const bubble = await scene.locator('[class*="thread"] > div').last().boundingBox()
  const speaker = await scene.locator('[data-side="them"]').boundingBox()
  expect(bubble).not.toBeNull()
  expect(speaker).not.toBeNull()
  const gap = speaker!.y - (bubble!.y + bubble!.height)
  expect(gap).toBeGreaterThanOrEqual(0)
  expect(gap).toBeLessThanOrEqual(48)
}

test('orders match the requested drink and polite intent, not the closest phrase', () => {
  const matches = (text: string, id: string) => {
    const item = items.find((item) => item.id === id)!
    return isDrinkOrder(text, item)
  }
  for (const text of [
    'おちゃをください',
    'おちゃ、おねがいします',
    'お茶をください',
    'すみません、お茶をお願いします。',
    'ocha wo kudasai',
  ])
    expect(matches(text, unit.cafe.practice.drink)).toBe(true)
  for (const text of [
    'コーヒーをください',
    'おちゃですか？',
    'おちゃはいりません',
    'おちをください',
    'ください',
  ])
    expect(matches(text, unit.cafe.practice.drink)).toBe(false)
  expect(matches('お水をください。', unit.cafe.delayed.drink)).toBe(true)
  expect(matches('お茶をください。', unit.cafe.delayed.drink)).toBe(false)
})

test('session variety retains questions whose approved context or feedback would be lost', () => {
  const task: ChoiceQuestionL04 = {
    id: 'tea',
    type: 'L04',
    prompt: { id: 'No, tea.' },
    context: 'Answer to “Is this coffee?”',
    choices: ['いいえ、おちゃです。', 'いいえ、コーヒーです。', 'はい、おちゃです。'],
    answer: 'いいえ、おちゃです。',
    items: ['vocab:tea'],
  }
  const note = { ...task, id: 'note', context: undefined, explanation: 'Keep the reviewed reason.' }
  const distractors = ['みず', 'ジュース', 'コーヒー'].map((jp, index) => ({
    ...task,
    context: undefined,
    id: `base${index}`,
    prompt: { id: `Drink ${index}.` },
    answer: `${jp}です。`,
  }))
  const questions = [task, note, ...distractors]
  const known = new Set(['vocab:tea'])
  const random = Math.random
  Math.random = () => 0
  try {
    const runtime = varyLesson(
      diversifyLesson(questions, [], known, () => true),
      known,
      () => true,
    )
    expect(runtime).toContain(task)
    expect(runtime).toContain(note)
  } finally {
    Math.random = random
  }
})

// Varian akun lama (tiket Hiroshima dari kurikulum lama) dihapus: data versi lama kini di-reset (reset.spec.ts).
for (const migrated of [false]) {
  test(`café handoff and seven-day transfer check for a ${migrated ? 'migrated' : 'new-curriculum'} account`, async ({
    page,
    browserName,
  }, testInfo) => {
    await seed(page, migrated)
    const later = page.getByRole('dialog').getByRole('button', { name: 'Lain kali', exact: true })
    await page.addLocatorHandler(later, () => later.click())
    await page.goto(CAFE_PATH)
    await expect(page).toHaveURL(/\/belajar$/)
    // Peta Paw menggantikan panduan unit; bukti persiapan pelajaran lama tetap bisa dipakai.
    await page.goto(lesson)
    const reviewed: string[] = []
    await playUntil(page, /^(Pelajaran selesai!|Nilai sempurna!)$/, async () => {
      for (const prompt of [
        'Kopinya sudah datang. Kamu juga mau air.',
        'Kamu pesan teh, bukan kopi:',
      ]) {
        if (await page.getByText(prompt, { exact: false }).isVisible()) reviewed.push(prompt)
      }
      return null
    })
    expect(reviewed).toEqual([
      'Kopinya sudah datang. Kamu juga mau air.',
      'Kamu pesan teh, bukan kopi:',
    ])
    const next = page.getByRole('button', { name: 'Lanjut', exact: true })
    // Lencana baru punya layar sendiri di ringkasan (ed946140), jadi langkah sampai peta bisa lebih dari lima.
    for (let screen = 0; screen < 8 && !page.url().endsWith(home); screen++) await next.click()
    await expect(page).toHaveURL(/\/belajar$/)
    await page.getByRole('button', { name: 'Kafe & cerita', exact: true }).click()
    await page.getByRole('button', { name: 'Pesan di kafe', exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`${CAFE_PATH}$`))
    const cafeScene = page.getByRole('region', { name: 'Pesan di kafe' })
    await expect(cafeScene.locator('img[src*="restoran.svg"]')).toBeVisible()
    await expect(cafeScene.getByText('のみものは？')).toBeInViewport({ ratio: 1 })
    await bubbleNearSpeaker(cafeScene, 'のみものは？')
    const input = page.getByRole('textbox', { name: 'Ketik pesananmu' })
    await expect(input).toBeInViewport({ ratio: 1 })
    await expect(page.getByRole('button', { name: 'Kirim pesanan' })).toBeDisabled()
    await expect(page.getByText('おちゃをください。', { exact: true })).toHaveCount(0)
    await fitsMobile(page)
    if (!migrated && browserName === 'webkit') {
      await page.screenshot({ path: testInfo.outputPath('latihan-kafe.png') })
    }

    const before = await stateOf(page)
    if (migrated) expect(before.progress.lessons['f-u1-l1']?.fromLegacy).toBe(true)
    await input.fill(migrated ? 'コーヒーをください' : 'すみません、お茶をお願いします。')
    if (migrated) await page.getByRole('button', { name: 'Kirim pesanan' }).click()
    else await input.press('Enter')
    if (migrated) {
      await expect(page.getByText('コーヒー、どうぞ。')).toBeVisible()
      await expect(page.getByText('おちゃをください。', { exact: true })).toBeVisible()
      await expect(page.getByText('Pesan teh, bukan kopi.')).toBeVisible()
      await expect(page.getByText('Cek pesanan baru tujuh hari lagi.')).toHaveCount(0)
      if (browserName === 'webkit') {
        await page.screenshot({ path: testInfo.outputPath('koreksi-pesanan.png') })
      }
    } else {
      await expect(page.getByText('おちゃ、どうぞ。')).toBeVisible()
      await expect(page.getByText('Pesananmu sesuai')).toBeVisible()
    }
    await bubbleNearSpeaker(cafeScene, migrated ? 'コーヒー、どうぞ。' : 'おちゃ、どうぞ。')
    await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeInViewport({
      ratio: 1,
    })
    await fitsMobile(page)
    const after = await stateOf(page)
    expect(after.progress.lessons[cafeKey('practice')]?.bestAccuracy).toBe(migrated ? 0 : 1)
    expect(after.user?.stats).toEqual(before.user?.stats)
    expect(after.user?.closet).toEqual(before.user?.closet)
    expect(after.srs).toEqual(before.srs)
    await page.clock.setFixedTime(timestamp.getTime() + CAFE_DELAY - 1)
    await page.goto(CAFE_CHECK_PATH)
    await expect(page).toHaveURL(/\/belajar$/)
    await expect(page.getByRole('button', { name: 'Cek pesanan di tempat baru' })).toHaveCount(0)

    await page.clock.setFixedTime(timestamp.getTime() + CAFE_DELAY)
    await page.goto(home)
    await page.getByRole('button', { name: 'Kafe & cerita', exact: true }).click()
    const check = page
      .getByRole('dialog', { name: 'Kafe & cerita' })
      .getByRole('button', { name: 'Cek pesanan di tempat baru' })
    await expect(check).toBeInViewport()
    await check.click()
    const stationScene = page.getByRole('region', { name: 'Cek pesanan di tempat baru' })
    await expect(stationScene.locator('img[src*="stasiun.svg"]')).toBeVisible()
    await expect(stationScene.getByText('メニュー、どうぞ。')).toBeInViewport({ ratio: 1 })
    await bubbleNearSpeaker(stationScene, 'メニュー、どうぞ。')
    await expect(page.getByText('Pesan air di kios stasiun.', { exact: true })).toBeVisible()
    await expect(page.getByText('みずをください。', { exact: true })).toHaveCount(0)
    await fitsMobile(page)
    if (!migrated && browserName === 'webkit') {
      await page.screenshot({ path: testInfo.outputPath('cek-pesanan.png') })
    }
    const beforeCheck = await stateOf(page)
    await input.fill(migrated ? 'みずですか' : 'お水をください。')
    await page.getByRole('button', { name: 'Kirim pesanan' }).click()
    if (migrated) {
      await expect(page.getByText('Contoh pesanan', { exact: true })).toBeVisible()
      await expect(page.getByText('みずをください。', { exact: true })).toBeVisible()
    } else {
      await expect(page.getByText('みず、どうぞ。')).toBeVisible()
    }
    await fitsMobile(page)
    const checked = await stateOf(page)
    expect(checked.progress.lessons[cafeKey('delayed')]?.bestAccuracy).toBe(migrated ? 0 : 1)
    expect(checked.user?.stats).toEqual(beforeCheck.user?.stats)
    expect(checked.user?.closet).toEqual(beforeCheck.user?.closet)
    expect(checked.srs).toEqual(beforeCheck.srs)
    await page.goto(CAFE_CHECK_PATH)
    await expect(page).toHaveURL(/\/belajar$/)
    await expect(page.getByRole('button', { name: 'Cek pesanan di tempat baru' })).toHaveCount(0)
  })
}
