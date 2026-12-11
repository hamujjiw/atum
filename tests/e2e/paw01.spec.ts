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
import { newSrsItem } from '../../src/domain/srs.ts'
import { migrate } from '../../src/services/local/store.ts'
import { checkPaw01 } from '../../scripts/check-paw01.mjs'
import {
  answer01,
  leave01,
  play01,
  session01,
  session01Play,
  settle01,
  step01,
  teach01,
} from './paw01Play.ts'

const path = '/pelajaran/paw-01'
const palmCount = session01('palm', 0).exercises.length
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
  await settle01(page)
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

async function teachWords(page: Page, step: string, index: number, checkFit = false) {
  await teach01(page, step, index, async (key) => {
    if (!checkFit || !['title', 'pleased', 'evening'].includes(key)) return
    const term = page.getByText(pawWords[key]!.jp, { exact: true })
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
  })
}

test('Paw 01: typed evidence, separate listening, and next-day review on a new account', async ({
  page,
}, testInfo) => {
  test.setTimeout(300_000)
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
  await teachWords(page, 'one', 0)
  // Sesi 0 menyelingi 2 kata awal -> 2 soal pengenalan ringan -> kata ke-3 -> sisa sesi.
  await expect(page.getByRole('heading')).toHaveText('Apa artinya?')
  await expect(page.getByText('Kenalkan diri', { exact: true })).toBeVisible()
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')
  await button(page, 'Laporkan soal').click()
  await expect(page.getByRole('dialog', { name: 'Ada yang salah di soal ini?' })).toBeVisible()
  await capture('report')
  await button(page, 'Tutup').click()
  await expect(page.locator('ruby, [lang="ja-Latn"]')).toHaveCount(0)
  await play01(page, 'one', 0)
  // Sejak 31f3c597 (arahan pemilik 30 November, Keputusan bagian 5) ringkasan Paw dengan kombo memakai perayaan
  // close-up kucing, bukan konfeti.
  await expect(page.locator('[class*="celebration"]')).toBeAttached()
  await expect(page.locator('[class*="confetti"]')).toHaveCount(0)
  await capture('summary', true)
  await finishSummary(page, () => capture('summary-goal'))
  await expect
    .poll(() => server.tables.profiles.get(profile.id))
    .toMatchObject({
      stats: {
        lessonsCompleted: 1,
        streakCurrent: 1,
        lastGoalDate: localDate(today.getTime()),
      },
      history: { [localDate(today.getTime())]: { lessons: 1, reviews: 0 } },
    })
  await expect
    .poll(() => server.tables.progress.get(profile.id)?.lessons)
    .toMatchObject({ 'paw-01:one': { sessionsDone: 1, completedAt: null } })
  // Sesi 1: 2 kata baru -> soal pengenalan -> kartu pola 〜は〜です tepat sebelum soal kalimat pertama (G7, jadwal
  // buildInterleavedCards) -> latihan kalimat (read-student & hear-teacher).
  const intro = session01('one', 1).cards.flatMap((card) => ('words' in card ? card.words : []))
  const patternAt = session01('one', 1).exercises.findIndex((key) => {
    const q = step01('one').exercises.find((entry) => entry.key === key)!
    if (q.kind === 'match') return false
    return !(
      q.kind === 'drill' &&
      ['L02', 'L03', 'L04'].includes(q.type) &&
      q.words.length === 1 &&
      intro.includes(q.words[0]!) &&
      !/[。？！?!]/.test(q.type === 'L04' ? '' : (q.jp ?? ''))
    )
  })
  expect(patternAt).toBeGreaterThan(0)
  await teachWords(page, 'one', 1)
  await play01(page, 'one', 1, 0, patternAt)
  await expect(heading(page, '〜は〜です')).toBeVisible()
  await expect(page.getByText('は dibaca わ', { exact: true })).toBeVisible()
  await expect(button(page, 'Dengarkan わたしはがくせいです')).toBeVisible()
  await expect(button(page, 'Dengarkan わたしはせんせいです')).toBeVisible()
  await expectRaisedAudio(page, 'Dengarkan わたしはせんせいです')
  await capture('pattern')
  await forward(page)
  const readIdx = session01('one', 1).exercises.indexOf('read-student')
  const hearIdx = session01('one', 1).exercises.indexOf('hear-teacher')
  const read = async () => {
    await expect(page.getByRole('heading')).toHaveText('Apa artinya?')
    await expect(page.getByText('わたしはがくせいです')).toBeVisible()
    await capture('read')
    await button(page, 'Saya adalah guru.').click()
    await check(page)
    await expect(page.getByRole('status')).toContainText('Belum tepat.')
    await expectCue(page, 370)
    await capture('read-wrong')
    // Jawaban salah tidak diulang di tempat: lanjut, lalu soalnya muncul lagi di akhir sesi.
    await forward(page)
  }
  const readAgain = async () => {
    await forward(page)
    await expect(page.getByText('わたしはがくせいです')).toBeVisible()
    await choose(page, 'Saya adalah mahasiswa.')
    await expectCue(page, 1175)
  }
  const hear = async () => {
    await expect(page.getByRole('heading')).toHaveText('Apa yang kamu dengar?')
    await expectRaisedAudio(page, 'Dengar pembicara 1')
    await capture('listen')
    await choose(page, 'Saya adalah guru.')
  }
  // Urutan soal baca dan dengar mengikuti susunan sesi dari generator.
  const [first, second] = readIdx < hearIdx ? [readIdx, hearIdx] : [hearIdx, readIdx]
  await play01(page, 'one', 1, patternAt, first)
  await (first === readIdx ? read() : hear())
  await play01(page, 'one', 1, first + 1, second)
  await (second === readIdx ? read() : hear())
  await play01(page, 'one', 1, second + 1)
  await readAgain()
  await leave01(page)
  await expectCue(page, 988)
  await session01Play(page, 'one', 2)
  await session01Play(page, 'one', 3)
  await expect(heading(page, '〜じゃないです')).toBeVisible()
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
  await forward(page)
  await capture('negative-read')
  await play01(page, 'two', 0, 0, 1)
  await capture('negative-listen')
  await play01(page, 'two', 0, 1)
  await leave01(page)
  await expect
    .poll(() => server.tables.progress.get(profile.id)?.lessons)
    .toMatchObject({
      'paw-01:one': { sessionsDone: 4, timesCompleted: 1 },
      'paw-01:two': { sessionsDone: 1, completedAt: null },
    })
  await session01Play(page, 'two', 1)
  await session01Play(page, 'two', 2)
  await teachWords(page, 'three', 0, true)
  const firstIntroIdx = session01('three', 0).exercises.indexOf('first-intro')
  await play01(page, 'three', 0, 0, firstIntroIdx)
  await expect(page.getByRole('heading')).toHaveText('Kenalkan dirimu dengan です.')
  await capture('write')
  await input(page).fill('あなたはせんせいです')
  await check(page)
  const wrongTopic = page.locator('mark')
  await expect(wrongTopic).toHaveText('あなた')
  await expect(wrongTopic.locator('..')).toHaveText('あなたはせんせいです')
  await expect(page.getByRole('status')).toContainText('わたしはせんせいです')
  await expect(page.getByRole('status')).toContainText('Saya adalah guru.')
  await expect(page.getByRole('status')).not.toContainText('Satu kalimat')
  await expect(page.locator('[class*="fbMascot"]')).toBeVisible()
  await capture('anata-fix')
  await forward(page)
  await play01(page, 'three', 0, firstIntroIdx + 1)
  await forward(page)
  await expect(page.getByRole('heading')).toHaveText('Kenalkan dirimu dengan です.')
  await input(page).fill('わたしはがくせいです。わたしはがくせいじゃないです。')
  await check(page)
  await expect(page.getByRole('status')).toContainText('Satu kalimat: nama atau peran.')
  await expect(page.getByRole('status').locator('[lang="ja"]')).toHaveCount(0)
  await capture('clarify')
  await forward(page)
  await expect(input(page)).toBeEditable()
  await write(page, 'リナです')
  await leave01(page)
  await session01Play(page, 'three', 1)
  await session01Play(page, 'three', 2)
  await teachWords(page, 'four', 0, true)
  const respondIdx = session01('four', 0).exercises.indexOf('respond')
  await play01(page, 'four', 0, 0, respondIdx)
  await expect(page.getByRole('heading')).toHaveText('Balas: “Saya adalah mahasiswa.”')
  await capture('npc-reply')
  await input(page).fill('私 は 先 生 です。')
  await check(page)
  const wrongRole = page.locator('mark')
  await expect(page.getByText('Kenalkan diri', { exact: true })).toBeVisible()
  await expect(wrongRole.locator('rt')).toHaveText('せんせい')
  // Furigana tampil di semua kanji yang belum dipelajari (Keputusan bagian 6); di Paw 1 itu termasuk 私.
  await expect(wrongRole.locator('..').locator('rt')).toHaveText(['わたし', 'せんせい'])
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
  const markedAnswer = (await wrongRole.locator('..').boundingBox())!
  const sheet = (await page.locator('section[class*="feedback"]').boundingBox())!
  const prompt = (await page
    .getByText('わたしはせんせいです', { exact: true })
    .first()
    .boundingBox())!
  expect(markedAnswer.y - (prompt.y + prompt.height)).toBeGreaterThanOrEqual(28)
  // Lembar umpan balik menimpa bagian bawah layar dan soal tidak bergeser saat lembar muncul (Keputusan bagian 1,
  // 8b0ac86), jadi soal tidak lagi ditengahkan ke ruang di atas lembar; jawaban yang ditandai tetap terlihat utuh.
  expect(markedAnswer.y + markedAnswer.height).toBeLessThanOrEqual(sheet.y)
  await capture('wrong-role')
  await forward(page)
  await play01(page, 'four', 0, respondIdx + 1)
  await forward(page)
  await expect(page.getByRole('heading')).toHaveText('Balas: “Saya adalah mahasiswa.”')
  await input(page).fill('watashiwagakuseidesu')
  await expect(input(page)).toHaveValue('わたしわがくせいです')
  await check(page)
  await expect(page.getByRole('status')).toContainText('Tulis は, bukan わ')
  await expect(page.getByRole('status')).toContainText('わたしはがくせいです')
  await expect(page.getByRole('status')).toContainText('Saya adalah mahasiswa.')
  await capture('feedback')
  await forward(page)
  await input(page).fill('')
  await input(page).pressSequentially('watashihagakuseidesu')
  await expect(input(page)).toHaveValue('わたしはがくせいです')
  await check(page)
  await expect(page.getByRole('status').filter({ hasText: praise })).toBeVisible()
  await expect(page.locator('[class*="fbMascot"]')).toBeVisible()
  await capture('write-correct')
  await forward(page)
  await leave01(page)
  await teachWords(page, 'four', 1, true)
  await play01(page, 'four', 1)
  await leave01(page)
  await teachWords(page, 'four', 2, true)
  const matchIdx = session01('four', 2).exercises.indexOf('practice-words-4')
  await play01(page, 'four', 2, 0, matchIdx)
  await expect(page.getByRole('heading')).toHaveText('Pasangkan yang cocok')
  await expect(page.getByText(/Ketuk satu di kiri/)).toHaveCount(0)
  await capture('match')
  await answer01(page, 'four', 'practice-words-4')
  await play01(page, 'four', 2, matchIdx + 1)
  await leave01(page)
  await session01Play(page, 'four', 3)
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
  await play01(page, 'palm', 0, 1, 4)
  await input(page).fill('わたしはがくせいです')
  await check(page)
  await expect(page.getByRole('status')).toContainText('Pakai じゃないです')
  await forward(page)
  await play01(page, 'palm', 0, 5)
  await expect(heading(page, 'Coba lagi dua tugas ketik.')).toBeVisible()
  await capture('palm-retry')
  expect(server.tables.progress.get(profile.id)?.lessons).not.toHaveProperty('paw-01:palm')

  await button(page, 'Ulang bagian ini').click()
  await write(page, '私 は 教師 です。')
  const played = () =>
    page.evaluate(() => (window as Window & { pawClips?: number[] }).pawClips ?? [])
  const before = await played()
  await button(page, 'Dengar pembicara 1').click()
  await expect.poll(async () => (await played()).length).toBeGreaterThan(before.length)
  // G46: kalimat dialog tampil satu per baris, tanpa garis miring.
  await button(page, 'Saya adalah guru. Saya bukan mahasiswa.').click()
  await check(page)
  await expect(page.getByRole('status')).toContainText('Belum tepat.')
  await forward(page)
  await play01(page, 'palm', 0, 2, 4)
  await write(page, '大学生じゃないです', [])
  await play01(page, 'palm', 0, 5)
  await leave01(page)
  await expect(heading(page, 'Besok kita ulang.')).toBeVisible()
  await capture('wait')
  await expect
    .poll(() => server.tables.progress.get(profile.id)?.lessons)
    .toMatchObject({
      // Satu soal telapak salah; jumlah soalnya dibaca dari konten (11 sejak 67b7eb2, 12 sejak generator tidak lagi
      // bergantung pada isi klip suara).
      'paw-01:palm': { sessionsDone: 1, bestAccuracy: (palmCount - 1) / palmCount },
      'paw-01:four': { sessionsDone: 4, timesCompleted: 1 },
    })
  await page.reload()
  await expect(heading(page, 'Besok kita ulang.')).toBeVisible()
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)
  await page.clock.setFixedTime(tomorrow)
  await page.reload()
  const reviewPrompt = heading(page, 'Ketik “Saya adalah mahasiswa.”')
  await expect(reviewPrompt).toBeVisible()
  expect(
    await reviewPrompt.evaluate((element) => {
      const text = document.createRange()
      text.selectNodeContents(element)
      return new Set(Array.from(text.getClientRects(), (rect) => rect.top)).size
    }),
  ).toBe(1)
  await capture('review')
  // Ulangan dihitung per soal, pasangan per katanya (completePawStep); jumlahnya dibaca dari konten.
  const reviewWeight = step01('review').exercises.reduce(
    (total, question) => total + (question.kind === 'match' ? question.words.length : 1),
    0,
  )
  await play01(page, 'review', 0)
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
      history: { [localDate(tomorrow.getTime())]: { lessons: 1, reviews: reviewWeight } },
    })
  await page.goto('http://localhost:5198/ulangan/sesi?jenis=pairs')
  await expect(heading(page, 'Pasangkan yang cocok')).toBeVisible()
})

// Tes migrasi akun lama dihapus: data versi lama kini di-reset rilis N5 (reset.spec.ts).
test('Paw 01: checks taught words and patterns in audio, choices, and independent prompts', () => {
  expect(checkPaw01(paw01)).toEqual([])
  const bad = structuredClone(paw01)
  const read = bad.steps[0]!.exercises[0]!
  if (read.kind !== 'read') throw new Error('expected reading exercise')
  read.choices[0]![0]!.predicate = 'hello'
  read.lines[0]!.pattern = 'deny'
  const palm = bad.steps.find(({ key }) => key === 'palm')!.exercises[0] as Write
  palm.prompt.id += ' わたしは'
  const fourStep = bad.steps.find(({ key }) => key === 'four')!
  const firstMatch = fourStep.exercises[0]!
  if (firstMatch.kind !== 'match') throw new Error('expected matching exercise')
  firstMatch.words[0] = 'not-taught'
  fourStep.exercises = fourStep.exercises.filter(
    (exercise) =>
      exercise === firstMatch ||
      !(
        (exercise.kind === 'drill' || exercise.kind === 'match') &&
        exercise.words.includes('hello')
      ),
  )
  const review = bad.steps.find(({ key }) => key === 'review')!.exercises
  review.splice(
    review.findLastIndex(({ kind }) => kind === 'match'),
    1,
  )
  expect(checkPaw01(bad)).toEqual(
    expect.arrayContaining([
      'paw-01: read-student: kata belum diajarkan: hello',
      'paw-01: read-student: pola belum diajarkan: deny',
      'paw-01: palm-intro: prompt membocorkan ejaan atau pola',
      'paw-01: practice-words-4: kata belum diajarkan: not-taught',
      'paw-01: kata belum dilatih: hello',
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
  expect(migrated.srs.items[pawWordId('hello')]).toBeUndefined()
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
