import { expect, test, type Page } from './base.ts'
import { accountState, type Account } from './accounts.ts'
import { fakeSupabase } from './fakeSupabase.ts'
import { gradePawWrite, paw01, pawWords, type Write } from '../../src/domain/paw01.ts'
import { localDate } from '../../src/domain/dates.ts'
import { XP } from '../../src/domain/goals.ts'
import { checkPaw01 } from '../../scripts/check-paw01.mjs'

const path = '/pelajaran/paw-01'
const profile = {
  id: '11111111-1111-4111-8111-111111111112',
  email: 'rina@example.com',
  password: 'kata-sandi-uji',
  provider: 'email' as const,
  name: 'Rina',
}
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const heading = (page: Page, name: string) => page.getByRole('heading', { name, exact: true })
const forward = (page: Page) => button(page, 'Lanjut').click()
const check = (page: Page) => button(page, 'Periksa').click()
const input = (page: Page) => page.getByRole('textbox')

async function signIn(page: Page, account: Account) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const server = await fakeSupabase(page, [profile])
  const state = accountState(account)
  const user = state.user!
  server.seed('profiles', {
    id: profile.id,
    display_name: profile.name,
    provider: profile.provider,
    content_version: user.contentVersion,
    created_at: new Date(user.createdAt).toISOString(),
    onboarding: user.onboarding,
    settings: { ...user.settings, romaji: 'always', furigana: 'always' },
    stats: { ...user.stats, xpTotal: account === 'migrated' ? 250 : 0 },
    history: {},
    badges: {},
  })
  server.seed('progress', {
    user_id: profile.id,
    lessons: state.progress.lessons,
    units:
      account === 'migrated'
        ? { ...state.progress.units, 'tiket-hiroshima': { status: 'completed' } }
        : state.progress.units,
    placement: null,
    guest_lesson_used: false,
  })
  server.seed('srs', { user_id: profile.id, items: state.srs.items })
  await page.goto(`http://localhost:5198/masuk?mode=masuk&dari=${encodeURIComponent(path)}`)
  await page.getByLabel('Email').fill(profile.email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(profile.password)
  await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page).toHaveURL(`http://localhost:5198${path}`)
  return server
}

async function choose(page: Page, answer: string) {
  await button(page, answer).click()
  await check(page)
  await expect(page.getByRole('status')).toHaveText('Benar!')
  await forward(page)
}

async function write(page: Page, answer: string) {
  await input(page).fill(answer)
  await check(page)
  await expect(page.getByRole('status')).toHaveText('Benar!')
  await forward(page)
}

async function matchWords(page: Page, step: string) {
  for (const question of paw01.steps.find(({ key }) => key === step)!.exercises) {
    if (question.kind !== 'match') continue
    await expect(button(page, 'Lanjut')).toBeDisabled()
    await expect(page.locator('ruby, [lang="ja-Latn"]')).toHaveCount(0)
    for (const key of question.words) {
      const word = pawWords[key]!
      const kanaName = new RegExp(`^${[...word.jp].join('\\s*')}$`, 'u')
      await page.getByRole('button', { name: kanaName }).click()
      await button(page, word.meaning.id).click()
    }
    await forward(page)
  }
}

test('Paw 01: typed evidence, separate listening, and next-day review on a new account', async ({
  page,
}, testInfo) => {
  test.setTimeout(55_000)
  const today = new Date()
  await page.clock.setFixedTime(today)
  const server = await signIn(page, 'new')
  await expect(heading(page, 'Sebutkan peranmu')).toBeVisible()
  await expect(page.getByText('がくせい', { exact: true })).toBeVisible()
  await forward(page)
  await expect(page.getByText(/dibaca wa, tapi ketik ha/)).toBeVisible()
  await expect(button(page, 'Dengarkan').first()).toBeVisible()
  await forward(page)
  await expect(page.getByText('わたしはがくせいです')).toBeVisible()
  await expect(page.locator('ruby, [lang="ja-Latn"]')).toHaveCount(0)
  await button(page, 'Saya adalah guru.').click()
  await check(page)
  await expect(page.getByRole('status')).not.toHaveText('Benar!')
  await button(page, 'Coba lagi').click()
  await choose(page, 'Saya adalah mahasiswa.')
  await choose(page, 'Saya adalah guru.')
  await expect(heading(page, 'Sangkal sebuah peran')).toBeVisible()
  await expect
    .poll(() => server.tables.profiles.get(profile.id))
    .toMatchObject({
      stats: {
        lessonsCompleted: 1,
        streakCurrent: 1,
        lastGoalDate: localDate(today.getTime()),
        xpTotal: XP.lesson,
      },
      history: { [localDate(today.getTime())]: { lessons: 1, reviews: 0 } },
    })
  await forward(page)
  await choose(page, 'Saya bukan guru.')
  await choose(page, 'Saya bukan guru.')
  await expect
    .poll(() => server.tables.progress.get(profile.id)?.lessons)
    .toMatchObject({ 'paw-01:two': { xpEarned: XP.lesson + XP.perfectBonus } })
  await write(page, 'リナです')
  await write(page, '私は先生じゃないです。')
  const viewport = page.viewportSize()!
  for (let index = 0; index < 5; index++) {
    if (index === 1 || index === 3 || index === 4) {
      for (const width of [360, 375]) {
        await page.setViewportSize({ width, height: width === 360 ? 640 : 660 })
        const termLines = await page.locator('dt').evaluateAll((terms) =>
          terms.map((term) => {
            const text = document.createRange()
            text.selectNodeContents(term)
            return text.getClientRects().length
          }),
        )
        expect(termLines).toEqual([1, 1, 1, 1])
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
        await page.screenshot({ path: testInfo.outputPath(`vocab-${index + 1}-${width}.png`) })
      }
    }
    await forward(page)
  }
  await page.setViewportSize(viewport)
  await matchWords(page, 'four')
  await input(page).fill('watashiwagakuseidesu')
  await expect(input(page)).toHaveValue('わたしわがくせいです')
  await check(page)
  await expect(page.getByRole('status')).toContainText('tulis は, bukan わ')
  await expect(page.getByRole('status')).toContainText('わたしはがくせいです')
  await expect(page.getByRole('status')).toContainText('Saya adalah mahasiswa.')
  await button(page, 'Coba lagi').click()
  await input(page).fill('')
  await input(page).pressSequentially('watashihagakuseidesu')
  await expect(input(page)).toHaveValue('わたしはがくせいです')
  await check(page)
  await expect(page.getByRole('status')).toHaveText('Benar!')
  await forward(page)

  await expect(heading(page, 'Bukti kenalan')).toBeVisible()
  await expect(input(page)).not.toHaveAccessibleName(/は|です/)
  await input(page).fill('リナです')
  await check(page)
  await expect(page.getByRole('status')).toContainText('Sebutkan “saya” sebagai topik')
  await forward(page)
  await input(page).fill('わたしはがくせいです')
  await check(page)
  await expect(page.getByRole('status')).toContainText('pakai じゃないです')
  await forward(page)
  await choose(page, 'Saya adalah mahasiswa. / Saya bukan guru.')
  await expect(page.getByRole('status')).toContainText('dua tugas ketik')
  expect(server.tables.progress.get(profile.id)?.lessons).not.toHaveProperty('paw-01:palm')

  await button(page, 'Ulang bagian ini').click()
  await write(page, '私 は 教師 です。')
  await write(page, '大学生じゃないです')
  const recording = page.waitForResponse((response) => /voice-\d+\.bin/.test(response.url()))
  await button(page, 'Dengar pembicara 1').click()
  expect((await recording).ok()).toBeTruthy()
  await button(page, 'Saya adalah guru. / Saya bukan mahasiswa.').click()
  await check(page)
  await expect(page.getByRole('status')).toHaveText('Belum tepat.')
  await forward(page)
  await expect(page.getByText('Besok, coba lagi dengan tugas yang berbeda.')).toBeVisible()
  await expect
    .poll(() => server.tables.progress.get(profile.id)?.lessons)
    .toMatchObject({
      'paw-01:palm': { sessionsDone: 1, bestAccuracy: 2 / 3 },
      'paw-01:four': { xpEarned: XP.lesson },
    })
  await page.reload()
  await expect(page.getByText('Besok, coba lagi dengan tugas yang berbeda.')).toBeVisible()
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)
  await page.clock.setFixedTime(tomorrow)
  await page.reload()
  await expect(heading(page, 'Ulang kenalan')).toBeVisible()
  await write(page, 'わたしはがくせいです')
  await write(page, '先生じゃないです')
  await choose(page, 'Saya bukan guru. / Saya adalah guru.')
  await matchWords(page, 'review')
  await expect(page.getByText('Kamu bisa memperkenalkan diri dan menyangkal peran.')).toBeVisible()
  await expect
    .poll(() => server.tables.progress.get(profile.id)?.lessons)
    .toMatchObject({
      'paw-01:review': { sessionsDone: 1 },
    })
  await expect
    .poll(() => server.tables.profiles.get(profile.id))
    .toMatchObject({
      stats: { streakCurrent: 2 },
      history: { [localDate(tomorrow.getTime())]: { lessons: 1, reviews: 25 } },
    })
})

test('Paw 01: an older account keeps mapped lessons and earns new evidence separately', async ({
  page,
}) => {
  const server = await signIn(page, 'migrated')
  await expect(heading(page, 'Sebutkan peranmu')).toBeVisible()
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(before.progress.lessons['f-u1-l1']).toMatchObject({ fromLegacy: true })
  expect(before.user.stats.xpTotal).toBe(250)
  expect(Object.keys(before.srs.items).length).toBeGreaterThan(0)
  expect(before.progress.lessons['paw-01:palm']).toBeUndefined()
  await forward(page)
  await forward(page)
  await choose(page, 'Saya adalah mahasiswa.')
  await choose(page, 'Saya adalah guru.')
  await expect
    .poll(() => server.tables.progress.get(profile.id)?.lessons)
    .toMatchObject({
      ...before.progress.lessons,
      'paw-01:one': { sessionsDone: 1 },
    })
  expect(server.tables.srs.get(profile.id)?.items).toEqual(before.srs.items)
  await page.reload()
  await expect(heading(page, 'Sangkal sebuah peran')).toBeVisible()
})

test('Paw 01: checks taught words and patterns in audio, choices, and independent prompts', () => {
  expect(checkPaw01(paw01)).toEqual([])
  const bad = structuredClone(paw01)
  const read = bad.steps[0]!.exercises[0]!
  if (read.kind !== 'read') throw new Error('expected reading exercise')
  read.choices[0]![0]!.predicate = 'exchange'
  read.lines[0]!.pattern = 'deny'
  const palm = bad.steps.find(({ key }) => key === 'palm')!.exercises[0] as Write
  palm.prompt.id += ' わたしは'
  const firstMatch = bad.steps.find(({ key }) => key === 'four')!.exercises[0]!
  if (firstMatch.kind !== 'match') throw new Error('expected matching exercise')
  firstMatch.words[0] = 'not-taught'
  bad.steps.find(({ key }) => key === 'review')!.exercises.pop()
  expect(checkPaw01(bad)).toEqual(
    expect.arrayContaining([
      'paw-01: read-student: kata belum diajarkan: exchange',
      'paw-01: read-student: pola belum diajarkan: deny',
      'paw-01: palm-intro: prompt membocorkan ejaan atau pola',
      'paw-01: practice-words-1: kata belum diajarkan: not-taught',
      'paw-01: kata belum dilatih: pupil',
      'paw-01: kata belum diulang: sorry',
    ]),
  )
})

test('Paw 01: grades the requested function without demanding a prepared answer', () => {
  const intro = paw01.steps[2]!.exercises[0] as Write
  const topic = paw01.steps[4]!.exercises[0] as Write
  const deny = paw01.steps[4]!.exercises[1] as Write
  for (const accepted of [
    'リナです',
    'はなです',
    '私は学生です。',
    'はじめまして。わたしはエンジニアです。よろしく。',
  ]) {
    expect(gradePawWrite(intro, accepted)).toEqual({ status: 'correct' })
  }
  expect(gradePawWrite(topic, 'リナです')).toMatchObject({ status: 'retry', reason: 'topic' })
  expect(gradePawWrite(topic, '私は先生です')).toEqual({ status: 'correct' })
  expect(gradePawWrite(topic, 'わたしわせんせいです')).toMatchObject({
    reason: 'particle',
    fragment: 'わ',
  })
  expect(gradePawWrite(topic, 'わたしは学生です')).toMatchObject({ reason: 'role' })
  expect(gradePawWrite(topic, 'わたしは画家です')).toMatchObject({ status: 'clarify' })
  expect(gradePawWrite(deny, '学生です')).toMatchObject({ reason: 'negative', fragment: 'です' })
  expect(gradePawWrite(deny, '私は学生じゃないです。私は学生です。')).toMatchObject({
    status: 'clarify',
  })
  expect(gradePawWrite(deny, '私はがくせいじゃないです。私は学生です。')).toMatchObject({
    status: 'clarify',
  })
  expect(gradePawWrite(deny, 'がくせいじゃないです')).toEqual({ status: 'correct' })
})
