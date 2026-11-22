import { expect, test, type Page } from './base.ts'
import { accountState, passedKana, type Account } from './accounts.ts'
import { fakeSupabase } from './fakeSupabase.ts'
import {
  gradePawWrite,
  paw01,
  pawCorrection,
  pawStepId,
  pawWordId,
  pawWords,
  type Write,
} from '../../src/domain/paw01.ts'
import { localDate } from '../../src/domain/dates.ts'
import { XP } from '../../src/domain/goals.ts'
import { newSrsItem } from '../../src/domain/srs.ts'
import { migrate } from '../../src/services/local/store.ts'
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
const heading = (page: Page, name: string | RegExp) =>
  page.getByRole('heading', { name, exact: true })
const forward = (page: Page) => button(page, 'Lanjut').click()
const check = (page: Page) => button(page, 'Periksa').click()
const input = (page: Page) => page.getByRole('textbox')
const praise = /^(?:Betul|Mantap|Keren|Hebat|Sip|Pas|Sugoi)!/

async function finishSummary(page: Page, captureGoal?: () => Promise<void>) {
  await expect(heading(page, /^(?:Pelajaran selesai!|Nilai sempurna!)$/)).toBeVisible()
  await expect(page.getByText('Total XP', { exact: true })).toBeVisible()
  await expect(page.getByText(/^(?:Akurasi|Bagus|Luar biasa)$/)).toBeVisible()
  await expect(page.getByText(/^(?:Waktu|Kilat)$/)).toBeVisible()
  await forward(page)
  await captureGoal?.()
  await forward(page)
}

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
    settings: { ...user.settings, romaji: 'always', furigana: 'always', sfx: true },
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
    placement: { kana: passedKana() },
    guest_lesson_used: false,
  })
  server.seed('srs', {
    user_id: profile.id,
    items: { ...state.srs.items, 'kanji:私': { ...newSrsItem(Date.now()), lvl: 1 } },
  })
  await page.goto(`http://localhost:5198/masuk?mode=masuk&dari=${encodeURIComponent(path)}`)
  await page.getByLabel('Email').fill(profile.email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(profile.password)
  await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
  await expect(page).toHaveURL(`http://localhost:5198${path}`)
  return server
}

async function trackCues(page: Page) {
  await page.addInitScript(() => {
    const notes: number[] = []
    const clips: number[] = []
    const start = OscillatorNode.prototype.start
    const playClip = AudioBufferSourceNode.prototype.start
    OscillatorNode.prototype.start = function (when) {
      notes.push(this.frequency.value)
      return start.call(this, when)
    }
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer) clips.push(this.buffer.duration)
      return playClip.apply(this, args)
    }
    Object.assign(window, { pawCueNotes: notes, pawClips: clips })
  })
}

async function expectCue(page: Page, note: number) {
  await expect
    .poll(() => page.evaluate(() => (window as Window & { pawCueNotes?: number[] }).pawCueNotes))
    .toContain(note)
}

async function expectRaisedAudio(page: Page, name: string) {
  const audio = button(page, name)
  await expect(audio).not.toHaveCSS('box-shadow', 'none')
  const target = (await audio.boundingBox())!
  expect(target.width).toBeGreaterThanOrEqual(44)
  expect(target.height).toBeGreaterThanOrEqual(44)
}

async function choose(page: Page, answer: string) {
  await button(page, answer).click()
  await check(page)
  await expect(page.getByRole('status').filter({ hasText: praise })).toBeVisible()
  await forward(page)
}

async function write(page: Page, answer: string, submittedReadings?: string[]) {
  await input(page).fill(answer)
  await check(page)
  await expect(page.getByRole('status').filter({ hasText: praise })).toBeVisible()
  if (submittedReadings) {
    const submitted = page.locator('[class*="submittedAnswer"]')
    await expect(submitted).toContainText(answer)
    await expect(submitted.locator('rt')).toHaveText(submittedReadings)
  }
  await forward(page)
}

async function matchWords(page: Page, step: string, onCombo?: () => Promise<void>) {
  let round = 0
  for (const question of paw01.steps.find(({ key }) => key === step)!.exercises) {
    if (question.kind !== 'match') continue
    await expect(page.getByRole('status', { name: /^0 dari/ })).toBeVisible()
    await expect(button(page, 'Lanjut')).toHaveCount(0)
    await expect(page.locator('ruby, [lang="ja-Latn"]')).toHaveCount(0)
    for (const key of question.words) {
      const word = pawWords[key]!
      const kanaName = new RegExp(`^${[...word.jp].join('\\s*')}$`, 'u')
      await page.getByRole('button', { name: kanaName }).click()
      await button(page, word.meaning.id).click()
    }
    await forward(page)
    if (++round === 5 && onCombo) {
      await expect(page.locator('[data-page="5"]')).toBeVisible()
      await onCombo()
    }
  }
}

async function teachWords(page: Page, step: string, checkFit = false) {
  for (const card of paw01.steps.find(({ key }) => key === step)!.cards) {
    if (!('words' in card)) continue
    for (const key of card.words) {
      const word = pawWords[key]!
      const term = page.getByText(word.jp, { exact: true })
      await expect(term).toBeVisible()
      await expect(page.getByText(`= ${word.meaning.id}`, { exact: true })).toBeVisible()
      if (checkFit && ['title', 'pleased', 'evening'].includes(key)) {
        const viewport = page.viewportSize()!
        for (const [width, height] of [
          [360, 640],
          [375, 660],
        ]) {
          await page.setViewportSize({ width, height })
          expect(
            await term.evaluate((element) => {
              const text = document.createRange()
              text.selectNodeContents(element)
              return text.getClientRects().length
            }),
          ).toBe(1)
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
          await expect
            .poll(() => page.evaluate(() => document.documentElement.scrollHeight))
            .toBe(height)
        }
        await page.setViewportSize(viewport)
      }
      await forward(page)
    }
  }
}

test('Paw 01: typed evidence, separate listening, and next-day review on a new account', async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000)
  const today = new Date()
  await page.clock.setFixedTime(today)
  await trackCues(page)
  const server = await signIn(page, 'new')
  const capture = async (name: string, confetti = false) => {
    if (testInfo.project.name === 'webkit') {
      await page.evaluate(() => document.fonts.ready)
      for (const [width, height] of [
        [360, 640],
        [375, 660],
      ] as const) {
        await page.setViewportSize({ width, height })
        expect(
          await page.evaluate(() => [
            document.documentElement.scrollWidth,
            document.documentElement.scrollHeight,
          ]),
        ).toEqual([width, height])
        const answer = page.locator(
          '[class*="centerExercises"] > div > :is([class*="typeField"], [role="group"][aria-label="Jawabanmu"], [class*="matchGrid"])',
        )
        if ((await answer.count()) === 1) {
          const gap = await answer.evaluate((element) => {
            const prompt = element.previousElementSibling
            return prompt
              ? element.getBoundingClientRect().top - prompt.getBoundingClientRect().bottom
              : 0
          })
          expect(gap).toBeGreaterThanOrEqual(28)
        }
      }
      if (confetti) {
        await page.emulateMedia({ reducedMotion: 'no-preference' })
        await page.evaluate(() => {
          // Pause the shared celebration at a representative frame for the screenshot.
          for (const animation of document.getAnimations()) {
            if (animation.effect?.getTiming().iterations === Infinity) {
              const timing = animation.effect.getTiming()
              animation.currentTime = (timing.delay ?? 0) + Number(timing.duration) * 0.48
            } else {
              animation.finish()
            }
            animation.pause()
          }
        })
      }
      await page.screenshot({
        animations: confetti ? 'allow' : 'disabled',
        path: testInfo.outputPath(`${name}.png`),
      })
      if (confetti) await page.emulateMedia({ reducedMotion: 'reduce' })
    }
  }
  await expect(heading(page, 'Kata baru')).toBeVisible()
  await expect(page.getByText('Kenalkan diri', { exact: true })).toBeVisible()
  await button(page, 'Keluar dari pelajaran').click()
  await expect(page.getByRole('alertdialog', { name: 'Keluar dari pelajaran?' })).toBeVisible()
  await capture('exit')
  await button(page, 'Lanjut belajar').click()
  await expectRaisedAudio(page, 'Dengarkan')
  await capture('vocabulary')
  await teachWords(page, 'one')
  await expect(heading(page, '〜は〜です')).toBeVisible()
  await expect(page.getByText('は dibaca wa, ketik ha', { exact: true })).toBeVisible()
  await expect(button(page, 'Dengarkan わたしはがくせいです')).toBeVisible()
  await expect(button(page, 'Dengarkan わたしはせんせいです')).toBeVisible()
  await expectRaisedAudio(page, 'Dengarkan わたしはせんせいです')
  await capture('pattern')
  await forward(page)
  await expect(page.getByRole('heading')).toHaveText('Apa artinya?')
  await expect(page.getByText('Kenalkan diri', { exact: true })).toBeVisible()
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')
  await expect(page.getByText('わたしはがくせいです')).toBeVisible()
  await capture('read')
  await button(page, 'Laporkan soal').click()
  await expect(page.getByRole('dialog', { name: 'Ada yang salah di soal ini?' })).toBeVisible()
  await capture('report')
  await button(page, 'Tutup').click()
  await expect(page.locator('ruby, [lang="ja-Latn"]')).toHaveCount(0)
  await button(page, 'Saya adalah guru.').click()
  await check(page)
  await expect(page.getByRole('status')).toContainText('Belum tepat.')
  await expectCue(page, 370)
  await capture('read-wrong')
  await button(page, 'Coba lagi').click()
  await choose(page, 'Saya adalah mahasiswa.')
  await expectCue(page, 1175)
  await expect(page.getByRole('heading')).toHaveText('Apa yang kamu dengar?')
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '4')
  await expectRaisedAudio(page, 'Dengar pembicara 1')
  await capture('listen')
  await choose(page, 'Saya adalah guru.')
  await expect(page.locator('[class*="confetti"]')).toBeAttached()
  await capture('summary', true)
  await finishSummary(page, () => capture('summary-goal'))
  await expect(heading(page, '〜じゃないです')).toBeVisible()
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '8')
  const negativeExample = page.getByText('わたしはせんせいじゃないです', { exact: true })
  const negativeAudio = button(page, 'Dengarkan わたしはせんせいじゃないです')
  await expect(negativeExample).toBeVisible()
  await expect(negativeAudio).toBeVisible()
  await capture('negative-pattern')
  expect(
    await negativeExample.evaluate((element) => {
      const text = document.createRange()
      text.selectNodeContents(element)
      const tops = Array.from(text.getClientRects(), (rect) => rect.top)
      return Math.max(...tops) - Math.min(...tops)
    }),
  ).toBeLessThan(16)
  const exampleBox = (await negativeExample.boundingBox())!
  const audioBox = (await negativeAudio.boundingBox())!
  expect(exampleBox.x + exampleBox.width).toBeLessThan(audioBox.x)
  expect(
    Math.abs(exampleBox.y + exampleBox.height / 2 - (audioBox.y + audioBox.height / 2)),
  ).toBeLessThan(audioBox.height / 2)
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
  await capture('negative-read')
  await choose(page, 'Saya bukan guru.')
  await capture('negative-listen')
  await choose(page, 'Saya bukan guru.')
  await finishSummary(page)
  await expect
    .poll(() => server.tables.progress.get(profile.id)?.lessons)
    .toMatchObject({ 'paw-01:two': { xpEarned: XP.lesson + XP.perfectBonus } })
  await expect(page.getByRole('heading')).toHaveText('Kenalkan dirimu dengan です.')
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '17')
  await capture('write')
  await input(page).fill('あなたはせんせいです')
  await check(page)
  const wrongTopic = page.locator('mark')
  await expect(wrongTopic).toHaveText('あなた')
  await expect(wrongTopic.locator('..')).toHaveText('あなたはせんせいです')
  await expect(page.getByRole('status')).toContainText('わたしはせんせいです')
  await expect(page.getByRole('status')).toContainText('Saya adalah guru.')
  await expect(page.getByRole('status')).not.toContainText('Satu kalimat')
  await expect(page.locator('[class*="fbPeek"]')).toBeVisible()
  await capture('anata-fix')
  await button(page, 'Coba lagi').click()
  await expect(input(page)).toHaveValue('あなたはせんせいです')
  await input(page).fill('わたしはがくせいです。わたしはがくせいじゃないです。')
  await check(page)
  await expect(page.getByRole('status')).toContainText('Satu kalimat: nama atau peran.')
  await expect(page.getByRole('status').locator('[lang="ja"]')).toHaveCount(0)
  await capture('clarify')
  await button(page, 'Coba lagi').click()
  await expect(input(page)).toBeEditable()
  await write(page, 'リナです')
  await capture('write-denial')
  await write(page, '私は先生じゃないです。')
  await finishSummary(page)
  await teachWords(page, 'four', true)
  await expect(page.getByRole('heading')).toHaveText('Pasangkan yang cocok')
  await expect(page.getByText(/Ketuk satu di kiri/)).toHaveCount(0)
  const foreignStudent = button(page, 'pelajar asing')
  await expect(foreignStudent).toBeVisible()
  expect(
    await foreignStudent.evaluate((element) => {
      const text = document.createRange()
      text.selectNodeContents(element)
      return new Set(Array.from(text.getClientRects(), (rect) => rect.top)).size
    }),
  ).toBe(1)
  await capture('match')
  await matchWords(page, 'four', async () => {
    await expectCue(page, 988)
    await capture('combo')
  })
  await expect(page.getByRole('heading')).toHaveText('Balas: “Saya adalah mahasiswa.”')
  await capture('npc-reply')
  await input(page).fill('私 は 先 生 です。')
  await check(page)
  const wrongRole = page.locator('mark')
  await expect(page.getByText('Kenalkan diri', { exact: true })).toBeVisible()
  await expect(wrongRole.locator('rt')).toHaveText('せんせい')
  await expect(wrongRole.locator('..').locator('rt')).toHaveText(['せんせい'])
  expect(
    await wrongRole.locator('..').evaluate((answer) => {
      const copy = answer.cloneNode(true) as HTMLElement
      copy.querySelectorAll('rt').forEach((reading) => reading.remove())
      return copy.textContent
    }),
  ).toBe('私 は 先 生 です。')
  const model = page
    .getByRole('status')
    .locator('[lang="ja"]')
    .filter({
      hasText: /^わたしはがくせいです$/,
    })
  await expect(model).toHaveText('わたしはがくせいです')
  await expect(model).not.toHaveText(/[\p{Script=Han}々]/u)
  await expect(page.getByRole('status')).toContainText('Saya adalah mahasiswa.')
  const topBar = (await button(page, 'Keluar dari pelajaran').locator('..').boundingBox())!
  const title = (await page.getByRole('heading').boundingBox())!
  const markedAnswer = (await wrongRole.locator('..').boundingBox())!
  const sheet = (await page.getByRole('status').boundingBox())!
  const questionMidpoint = (title.y + markedAnswer.y + markedAnswer.height) / 2
  const prompt = (await page
    .getByText('わたしはせんせいです', { exact: true })
    .first()
    .boundingBox())!
  expect(markedAnswer.y - (prompt.y + prompt.height)).toBeGreaterThanOrEqual(28)
  const availableMidpoint = (topBar.y + topBar.height + sheet.y) / 2
  expect(Math.abs(questionMidpoint - availableMidpoint)).toBeLessThan(16)
  await capture('wrong-role')
  await button(page, 'Coba lagi').click()
  await expect(input(page)).toHaveValue('私 は 先 生 です。')
  await input(page).fill('watashiwagakuseidesu')
  await expect(input(page)).toHaveValue('わたしわがくせいです')
  await check(page)
  await expect(page.getByRole('status')).toContainText('Tulis は, bukan わ')
  await expect(page.getByRole('status')).toContainText('わたしはがくせいです')
  await expect(page.getByRole('status')).toContainText('Saya adalah mahasiswa.')
  await capture('feedback')
  await button(page, 'Coba lagi').click()
  await input(page).fill('')
  await input(page).pressSequentially('watashihagakuseidesu')
  await expect(input(page)).toHaveValue('わたしはがくせいです')
  await check(page)
  await expect(page.getByRole('status').filter({ hasText: praise })).toBeVisible()
  await expect(page.locator('[class*="fbPeek"]')).toBeVisible()
  await capture('write-correct')
  await forward(page)
  await finishSummary(page)
  const pawSrs = () => server.tables.srs.get(profile.id)?.items ?? {}
  await expect
    .poll(() => paw01.words.every(({ key }) => Object.hasOwn(pawSrs(), `vocab:paw-01:${key}`)))
    .toBe(true)

  await expect(heading(page, 'Bilang “Saya adalah guru.”')).toBeVisible()
  await capture('palm-write')
  await expect(input(page)).not.toHaveAccessibleName(/は|です/)
  await input(page).fill('リナです')
  await check(page)
  await expect(page.getByRole('status')).toContainText('Sebut “saya” sebagai topik')
  await forward(page)
  await input(page).fill('わたしはがくせいです')
  await check(page)
  await expect(page.getByRole('status')).toContainText('Pakai じゃないです')
  await forward(page)
  await choose(page, 'Saya adalah mahasiswa. / Saya bukan guru.')
  await expect(heading(page, 'Coba lagi dua tugas ketik.')).toBeVisible()
  await capture('palm-retry')
  expect(server.tables.progress.get(profile.id)?.lessons).not.toHaveProperty('paw-01:palm')

  await button(page, 'Ulang bagian ini').click()
  await write(page, '私 は 教師 です。')
  await write(page, '大学生じゃないです', [])
  const played = () =>
    page.evaluate(() => (window as Window & { pawClips?: number[] }).pawClips ?? [])
  const before = await played()
  await button(page, 'Dengar pembicara 1').click()
  await expect.poll(async () => (await played()).length).toBeGreaterThan(before.length)
  await button(page, 'Saya adalah guru. / Saya bukan mahasiswa.').click()
  await check(page)
  await expect(page.getByRole('status')).toContainText('Belum tepat.')
  await forward(page)
  await finishSummary(page)
  await expect(heading(page, 'Besok kita ulang.')).toBeVisible()
  await capture('wait')
  await expect
    .poll(() => server.tables.progress.get(profile.id)?.lessons)
    .toMatchObject({
      'paw-01:palm': { sessionsDone: 1, bestAccuracy: 2 / 3 },
      'paw-01:four': { xpEarned: XP.lesson },
    })
  await page.reload()
  await expect(heading(page, 'Besok kita ulang.')).toBeVisible()
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)
  await page.clock.setFixedTime(tomorrow)
  await page.reload()
  const reviewPrompt = heading(page, 'Ketik “Saya adalah mahasiswa.”')
  await expect(reviewPrompt).toBeVisible()
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '63')
  expect(
    await reviewPrompt.evaluate((element) => {
      const text = document.createRange()
      text.selectNodeContents(element)
      return new Set(Array.from(text.getClientRects(), (rect) => rect.top)).size
    }),
  ).toBe(1)
  await capture('review')
  await write(page, 'わたしはがくせいです')
  await write(page, '先生じゃないです')
  await choose(page, 'Saya bukan guru. / Saya adalah guru.')
  await matchWords(page, 'review')
  await capture('review-summary', true)
  await finishSummary(page, () => capture('review-summary-goal'))
  await expect(page.getByText('Paw 01 selesai!')).toBeVisible()
  await capture('complete')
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
  await page.goto('http://localhost:5198/ulangan/sesi?jenis=pairs')
  await expect(heading(page, 'Pasangkan yang cocok')).toBeVisible()
})

test('Paw 01: an older account keeps mapped lessons and earns new evidence separately', async ({
  page,
}) => {
  const server = await signIn(page, 'migrated')
  await expect(heading(page, 'Kata baru')).toBeVisible()
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(before.progress.lessons['f-u1-l1']).toMatchObject({ fromLegacy: true })
  expect(before.user.stats.xpTotal).toBe(250)
  expect(Object.keys(before.srs.items).length).toBeGreaterThan(0)
  expect(before.progress.lessons['paw-01:palm']).toBeUndefined()
  await teachWords(page, 'one')
  await forward(page)
  await choose(page, 'Saya adalah mahasiswa.')
  await choose(page, 'Saya adalah guru.')
  await expect
    .poll(() => server.tables.progress.get(profile.id)?.lessons)
    .toMatchObject({
      ...before.progress.lessons,
      'paw-01:one': { sessionsDone: 1 },
    })
  await expect.poll(() => server.tables.srs.get(profile.id)?.items).toMatchObject(before.srs.items)
  await expect
    .poll(() => server.tables.srs.get(profile.id)?.items)
    .toHaveProperty('vocab:paw-01:student')
  await page.reload()
  await expect(heading(page, '〜じゃないです')).toBeVisible()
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

test('Paw 01: migrating completed teaching seeds SRS without inventing answers', () => {
  const now = Date.now()
  const state = migrate(accountState('new', now), now)
  const completion = now - 86_400_000
  state.progress.lessons[pawStepId('one')] = {
    sessionsDone: 1,
    timesCompleted: 1,
    bestAccuracy: 0.5,
    completedAt: completion,
  }
  state.srs.items[pawWordId('teacher')] = { ...newSrsItem(now), ok: 2 }
  const migrated = migrate(state, now)
  expect(migrated.progress).toEqual(state.progress)
  expect(migrated.srs.items).toMatchObject(state.srs.items)
  expect(migrated.srs.items[pawWordId('student')]).toEqual(newSrsItem(completion))
  expect(migrated.srs.items[pawWordId('exchange')]).toBeUndefined()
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

test('Paw 01: identifies second-person topics and corrects them to first person', () => {
  const intro = paw01.steps[2]!.exercises[0] as Write
  for (const pronoun of ['あなた', '貴方', 'アナタ', 'きみ']) {
    const answer = `はじめまして。${pronoun}はせんせいです。`
    expect(gradePawWrite(intro, answer)).toEqual({
      status: 'retry',
      reason: 'wrongTopic',
      fragment: pronoun,
    })
    expect(pawCorrection(intro, answer)).toMatchObject({
      jp: 'わたしはせんせいです',
      roleMeaning: { id: 'guru', en: 'teacher' },
    })
  }
  const unknownRole = 'あなたはエンジニアです'
  expect(pawCorrection(intro, unknownRole)).toMatchObject({ jp: 'わたしはエンジニアです' })
  expect(pawCorrection(intro, '貴方は教師です')).toMatchObject({ jp: 'わたしはせんせいです' })
  expect(pawCorrection(intro, '貴方は画家です')).toBeUndefined()
  expect(gradePawWrite(intro, 'わたしはせんせいです。あなたはせんせいじゃないです。')).toEqual({
    status: 'correct',
  })
})
