import paw25 from '../../content/paw-25.json' with { type: 'json' }
import paw43 from '../../content/paw-43.json' with { type: 'json' }
import { CAFE_LESSON } from '../../src/domain/cafe.ts'
import { KANA_GROUPS, kanaQuestions } from '../../src/domain/kanaGate.ts'
import { gradeCoursePawWrite, type CoursePawWrite } from '../../src/domain/pawCourse.ts'
import { pendingKanaPreview } from '../../src/hooks/useKanaInput.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expect, test, type Page } from './base.ts'

// Kontrak teks petunjuk ketik diperbarui agar menjelaskan konversi n akhir saat diperiksa atau lewat n'.
const HIRA_HINT =
  "Ketik romaji, jadi hiragana. n akhir jadi ん saat diperiksa (atau n'); - untuk ー."
const KATA_HINT =
  "Ketik romaji, jadi katakana. n akhir jadi ン saat diperiksa (atau n'); - bunyi panjang."
const PLACEHOLDER = 'Ketik romaji di sini'

function linkedAccount() {
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  return state
}

async function expectNoScroll(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height })
  const dims = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    sh: document.documentElement.scrollHeight,
    cw: document.documentElement.clientWidth,
    ch: document.documentElement.clientHeight,
  }))
  expect(dims.sw, `${width}x${height} horizontal overflow`).toBeLessThanOrEqual(dims.cw)
  expect(dims.sh, `${width}x${height} vertical overflow`).toBeLessThanOrEqual(dims.ch + 1)
}

test('ticket write: shows placeholder, romaji hint, structured feedback, and preserves paw-02 cue', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await seedAccount(page, linkedAccount())
  const sample = [
    {
      id: 'paw-25:neg-na-guided',
      type: 'L07',
      items: [],
      instruction: 'Bilang: “Kota ini tidak sepi.”',
      prompt: { id: 'Bilang: “Kota ini tidak sepi.”' },
      accept: ['この町は静かじゃないです'],
      bare: true,
    },
  ]
  await page.route('**/src/screens/lesson/pawTicket.ts*', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `import { gradePawTicketWrite } from '/src/screens/lesson/pawExam.ts'; export { gradePawTicketWrite }; export const pawTicketQuestions = () => ${JSON.stringify(sample)};`,
    }),
  )
  await page.setViewportSize({ width: 375, height: 660 })
  await page.goto('/tiket/okayama')
  await expect(page.getByText('Tes tiket ke Okayama')).toBeVisible()
  const input = page.getByRole('textbox', { name: 'Bilang: “Kota ini tidak sepi.”' })
  await expect(input).toBeVisible()
  await expect(input).toHaveAttribute('placeholder', PLACEHOLDER)
  await expect(page.getByText(HIRA_HINT, { exact: true })).toBeVisible()
  await expectNoScroll(page, 360, 640)
  await expectNoScroll(page, 375, 660)

  await input.fill('konomachiwashizukajanaidesu')
  await expect(input).toHaveValue('このまちわしずかじゃないです')
  await page.getByRole('button', { name: 'Periksa', exact: true }).click()

  const status = page.getByRole('status').last()
  await expect(status).toContainText('Tulis は, bukan わ.')
  await expect(status).toContainText('Jawaban yang benar:')
  const answer = status.locator('[class*="fbAnswer"]')
  await expect(answer).toBeVisible()
  await expect(answer.locator('ruby').first()).toBeVisible()
  const plainAnswer = await answer.evaluate((element) => {
    const copy = element.cloneNode(true) as HTMLElement
    copy.querySelectorAll('rt').forEach((node) => node.remove())
    return (copy.textContent ?? '').trim()
  })
  expect(plainAnswer).toBe('この町は静かじゃないです')
  await expectNoScroll(page, 360, 640)
  await expectNoScroll(page, 375, 660)

  const meta = await page.evaluate(async () => {
    const served = (path: string) => path
    const { pawTicketQuestions, gradePawTicketWrite } = await import(
      served('/src/screens/lesson/pawExam.ts')
    )
    const { t } = await import(served('/src/strings/id.ts'))
    let seed = 42
    const rng = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 2 ** 32
    }
    let cue: string | undefined
    for (let i = 0; i < 1000 && !cue; i += 1) {
      const qs = pawTicketQuestions('fukuoka', rng) as {
        id: string
        prompt?: { hint?: string }
      }[]
      const found = qs.find((q) => q.id === 'paw-02:relation-guided')
      if (found) cue = found.prompt?.hint
    }
    const clarify = gradePawTicketWrite(
      {
        id: 'paw-25:neg-na-guided',
        type: 'L07',
        items: [],
        prompt: { id: '' },
        accept: ['この町は静かじゃないです'],
      },
      'xyz',
    )
    return {
      cue,
      clarifyCorrect: clarify.correct,
      clarifyHasDetail: Boolean(clarify.detail),
      ticketBody: t.ticket.body('Hiroshima'),
    }
  })
  expect(meta).toEqual({
    cue: 'Rina itu temanmu.',
    clarifyCorrect: false,
    clarifyHasDetail: true,
    ticketBody: '20 soal dari semua tahap Hiroshima, termasuk ketik, tanpa bantuan.',
  })
})

test('kana test: shows placeholder and script hint, and finalizes pending romaji on submit', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const state = linkedAccount()
  state.progress.kana = {
    version: 1,
    passed: { 'hira-basic': true, 'hira-marks': true, 'kata-marks': true },
    marksLesson: true,
  }
  await seedAccount(page, state)
  const kataGroup = KANA_GROUPS.find(({ id }) => id === 'kata-basic')!
  const questions = kanaQuestions([kataGroup])
  await page.setViewportSize({ width: 375, height: 660 })
  await page.goto('/persiapan-kana/tes')
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()

  let checkedKata = false
  for (const q of questions) {
    if (q.kind === 'read') {
      const letter = 'ABC'[q.options.indexOf(q.answer)]!
      await page.getByRole('button', { name: `Putar pilihan ${letter}`, exact: true }).click()
    } else if (q.kind === 'type' && !checkedKata) {
      checkedKata = true
      const input = page.getByRole('textbox')
      await expect(input).toBeVisible()
      await expect(input).toBeFocused()
      await expect(input).toHaveAttribute('placeholder', PLACEHOLDER)
      await expect(page.getByText(KATA_HINT, { exact: true })).toBeVisible()
      await expectNoScroll(page, 360, 640)
      await expectNoScroll(page, 375, 660)
      await input.pressSequentially('penn')
      await expect(input).toHaveValue('ペnn')
    } else if (q.kind === 'type') {
      await page.getByRole('textbox').fill(q.answer)
    } else {
      await page.getByRole('button', { name: q.answer, exact: true }).click()
    }
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }

  expect(checkedKata).toBe(true)
  await expect(
    page.getByRole('heading', { name: 'Latih bagian ini lagi', exact: true }),
  ).toBeVisible()
  const correction = page.locator('[data-correction]')
  await expect(correction).toHaveCount(1)
  const firstType = questions.find((q) => q.kind === 'type')!
  await expect(correction.first()).toContainText(`ペン → ${firstType.answer}`)
  await expect(correction.first()).not.toContainText('nn')

  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('atum:v1')!)
    saved.progress.kana = {
      version: 1,
      passed: { 'hira-marks': true, 'kata-basic': true, 'kata-marks': true },
      marksLesson: true,
    }
    localStorage.setItem('atum:v1', JSON.stringify(saved))
  })
  const hiraGroup = KANA_GROUPS.find(({ id }) => id === 'hira-basic')!
  const hiraFirst = kanaQuestions([hiraGroup])[0]!
  await page.goto('/persiapan-kana/tes')
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  if (hiraFirst.kind === 'read') {
    const letter = 'ABC'[hiraFirst.options.indexOf(hiraFirst.answer)]!
    await page.getByRole('button', { name: `Putar pilihan ${letter}`, exact: true }).click()
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }
  await expect(page.getByRole('textbox')).toHaveAttribute('placeholder', PLACEHOLDER)
  await expect(page.getByText(HIRA_HINT, { exact: true })).toBeVisible()
})

test('exam mode: typed question shows romaji hint and review shows ask prompt', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 375, height: 660 })
  await seedAccount(page, linkedAccount())
  await page.goto('/buku-paw')
  await page.getByRole('button', { name: 'Cek hasil belajar', exact: true }).click()
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  await page.getByRole('checkbox', { name: /Paw 3 ·/ }).check()
  await page.getByRole('button', { name: 'Mulai tes', exact: true }).click()

  for (const part of [1, 2]) {
    await page.getByRole('button', { name: `Mulai bagian ${part}`, exact: true }).click()
    const skip = page.getByRole('button', { name: 'Nggak tahu, lanjut', exact: true })
    const done = page.getByRole('button', { name: 'Cek bagian', exact: true }).first()
    const next = page.getByRole('button', { name: 'Berikutnya', exact: true }).first()
    const proceed = page.getByRole('button', { name: 'Lanjut', exact: true })
    for (let step = 0; step < 5; step += 1) {
      await expect(
        page
          .getByText(`Soal ${step + 1}/`)
          .first()
          .or(proceed),
      ).toBeVisible()
      if (await proceed.isVisible()) break
      if (await skip.isVisible()) {
        await skip.click()
      } else if (await done.isVisible()) {
        await done.click()
        await page.getByRole('button', { name: 'Selesaikan bagian', exact: true }).click()
        break
      } else {
        await next.click()
      }
    }
    await proceed.click()
  }

  await page.getByRole('button', { name: 'Mulai bagian 3', exact: true }).click()
  const input = page.locator('input[lang="ja"]')
  await expect(input).toBeVisible()
  const typedPrompt = (await page.locator('#exam-prompt').innerText()).trim()
  expect(typedPrompt.length).toBeGreaterThan(0)
  await expect(page.getByText(HIRA_HINT, { exact: true })).toBeVisible()
  await expectNoScroll(page, 360, 640)
  await expectNoScroll(page, 375, 660)
  await input.fill('xyz')
  await page.getByRole('button', { name: 'Cek bagian', exact: true }).first().click()
  await page.getByRole('button', { name: 'Selesaikan bagian', exact: true }).click()

  await expect(page.getByRole('heading', { name: 'Hasil cek belajar' })).toBeVisible()
  await page.getByRole('button', { name: 'Lihat soal', exact: true }).click()
  const typedCard = page.locator('ol[class*="review"] > li').last()
  await expect(typedCard).toBeVisible()
  await expect(typedCard.locator('p[class*="reviewAsk"]')).toHaveText(typedPrompt)
})

test('lesson player: finalizes trailing n on check and shows handwritten ri note only for り', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await seedAccount(page, linkedAccount())
  let current: unknown[] = []
  await page.route('**/src/screens/lesson/pawTicket.ts*', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `export const gradePawTicketWrite = () => undefined; export const pawTicketQuestions = () => ${JSON.stringify(current)};`,
    }),
  )
  const open = async (question: unknown) => {
    current = [question]
    await page.setViewportSize({ width: 375, height: 660 })
    await page.goto('about:blank')
    await page.goto('/tiket/okayama')
  }

  await open({
    id: 'kana-test:n-hira',
    type: 'L07',
    items: [],
    prompt: { id: 'buku' },
    accept: ['ほん'],
    script: 'hira',
    bare: true,
  })
  const hiraInput = page.getByRole('textbox')
  await expect(hiraInput).toBeVisible()
  await hiraInput.pressSequentially('hon')
  await expect(hiraInput).toHaveValue('ほn')
  await page.getByRole('button', { name: 'Periksa', exact: true }).click()
  await expect(hiraInput).toHaveValue('ほん')
  await expect(hiraInput).toHaveAttribute('data-state', 'correct')

  await open({
    id: 'kana-test:n-kata',
    type: 'L07',
    items: [],
    prompt: { id: 'pena' },
    accept: ['ペン'],
    script: 'kata',
    bare: true,
  })
  const kataInput = page.getByRole('textbox')
  await expect(kataInput).toBeVisible()
  await kataInput.pressSequentially('penn')
  await expect(kataInput).toHaveValue('ペnn')
  await page.getByRole('button', { name: 'Periksa', exact: true }).click()
  await expect(kataInput).toHaveValue('ペン')
  await expect(kataInput).toHaveAttribute('data-state', 'correct')

  await open({
    id: 'kana-test:trace-ri',
    type: 'L08',
    items: [],
    kana: 'り',
    label: 'ri',
    guided: true,
  })
  await expect(page.locator('[class*="traceHelp"]')).toContainText(
    'Bentuk tulis tangan り punya 2 goresan terpisah; garis kanannya lebih panjang dari い.',
  )
  await expectNoScroll(page, 375, 660)

  await open({
    id: 'kana-test:trace-i',
    type: 'L08',
    items: [],
    kana: 'い',
    label: 'i',
    guided: true,
  })
  await expect(page.locator('[class*="traceHelp"]')).not.toContainText('Bentuk tulis tangan り')
})

test('paw-25 and paw-43 write grading accept natural variations and wrapping quotes', () => {
  const findWrite = (
    paw: { steps: { exercises: readonly Record<string, unknown>[] }[] },
    key: string,
  ) =>
    paw.steps.flatMap((step) => step.exercises).find((entry) => entry.key === key) as
      CoursePawWrite | undefined

  const palmKara = findWrite(paw25, 'palm-kara')!
  const reviewKara = findWrite(paw25, 'review-kara')!
  const palmFq = findWrite(paw43, 'palm-fq')!
  const fqWhat = findWrite(paw43, 'fq-what-guided')!
  const fqTransfer = findWrite(paw43, 'fq-transfer')!

  for (const good of [
    '有名ですから',
    'ゆうめいですから',
    '「有名ですから」',
    '"ゆうめいですから"',
    'とても有名ですから',
    '有名だから',
    'ゆうめいだからです',
  ]) {
    expect(gradeCoursePawWrite(palmKara, good), good).toBe('correct')
  }
  expect(gradeCoursePawWrite(palmKara, 'ゆめいですから')).toBe('pattern')
  expect(gradeCoursePawWrite(palmKara, '有名です')).toBe('pattern')

  expect(gradeCoursePawWrite(reviewKara, '安いですから')).toBe('correct')
  expect(gradeCoursePawWrite(reviewKara, '安いから')).toBe('correct')
  expect(gradeCoursePawWrite(reviewKara, 'とてもやすいですから')).toBe('correct')

  for (const good of [
    '明日やたいへ行く？',
    '明日は屋台に行く？',
    'あしたはやたいへいく？',
    'あしたやたいいく？',
    '明日屋台へ行くの？',
    'あしたはやたいいくの？',
  ]) {
    expect(gradeCoursePawWrite(palmFq, good), good).toBe('correct')
  }
  expect(gradeCoursePawWrite(palmFq, 'あしたやたいえいく')).toBe('particle')

  for (const good of [
    'きのうなにをした？',
    '昨日は何をした？',
    'きのうなにした？',
    '昨日何したの？',
  ]) {
    expect(gradeCoursePawWrite(fqWhat, good), good).toBe('correct')
  }
  expect(gradeCoursePawWrite(fqTransfer, '妹も来る？')).toBe('correct')
  expect(gradeCoursePawWrite(fqTransfer, 'いもうともくるの？')).toBe('correct')

  expect(pendingKanaPreview('')).toBeNull()
  expect(pendingKanaPreview('k')).toBeNull()
  expect(pendingKanaPreview('こえ')).toBeNull()
  expect(pendingKanaPreview('koe')).toBe('こえ')
  expect(pendingKanaPreview('ほn')).toBe('ほん')
  expect(pendingKanaPreview('ペnn', true)).toBe('ペン')
})

test('mobile composition preview, blur recovery, cafe submit, and audio fallback hint', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const state = linkedAccount()
  state.progress.lessons[CAFE_LESSON] = {
    completedAt: Date.now(),
    sessionsDone: 3,
    timesCompleted: 1,
    bestAccuracy: 1,
    xpEarned: 20,
    cafePrepared: true,
  }
  await seedAccount(page, state)

  let current: unknown[] = []
  await page.route('**/src/screens/lesson/pawTicket.ts*', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `export const gradePawTicketWrite = () => undefined; export const pawTicketQuestions = () => ${JSON.stringify(current)};`,
    }),
  )
  const openTicket = async (question: unknown) => {
    current = [question]
    await page.setViewportSize({ width: 375, height: 660 })
    await page.goto('about:blank')
    await page.goto('/tiket/okayama')
  }

  // Simulasi Gboard Android: compositionstart tetap aktif selama mengetik romaji Latin "koe".
  await openTicket({
    id: 'kana-test:mobile-comp',
    type: 'L07',
    items: [],
    prompt: { id: 'koe · suara' },
    accept: ['こえ'],
    script: 'hira',
    bare: true,
  })
  const input = page.getByRole('textbox')
  await input.dispatchEvent('compositionstart')
  await input.fill('koe')
  await expect(input).toHaveValue('koe')
  await expect(page.locator('[data-kana-preview]')).toContainText('こえ')
  await expectNoScroll(page, 360, 640)
  // Blur tanpa compositionend harus tetap membersihkan komposisi dan mengubah romaji jadi hiragana.
  await input.blur()
  await expect(input).toHaveValue('こえ')
  await expect(page.locator('[data-kana-preview]')).toHaveCount(0)
  await page.getByRole('button', { name: 'Periksa', exact: true }).click()
  await expect(input).toHaveAttribute('data-state', 'correct')

  // Soal dengar huruf (seperti キャ di /pelajari-kana/kata): tampilkan petunjuk lembut saat audio gagal.
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('atum:v1')!)
    saved.user.settings.autoAudio = false
    localStorage.setItem('atum:v1', JSON.stringify(saved))
  })
  await openTicket({
    id: 'kana-test:listen-kya',
    type: 'L02',
    items: ['kana:kata:kya'],
    audioText: 'キャ',
    choices: ['キャ', 'キュ', 'キョ', 'シャ'],
    answer: 'キャ',
  })
  await expect(page.getByRole('button', { name: 'Putar suara', exact: true })).toBeVisible()
  await expect(page.locator('[data-audio-hint]')).toHaveCount(0)
  await page.evaluate(() => window.dispatchEvent(new Event('atum:audio-failed')))
  await expect(page.locator('[data-audio-hint]')).toBeVisible()
  await expectNoScroll(page, 360, 640)

  // Tes kana (/persiapan-kana/tes): petunjuk lembut muncul saat audio gagal diputar.
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('atum:v1')!)
    saved.progress.kana = {
      version: 1,
      passed: { 'hira-marks': true, 'kata-basic': true, 'kata-marks': true },
      marksLesson: true,
    }
    localStorage.setItem('atum:v1', JSON.stringify(saved))
  })
  await page.goto('/persiapan-kana/tes')
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Putar pilihan A', exact: true })).toBeVisible()
  await expect(page.locator('[data-audio-hint]')).toHaveCount(0)
  await page.evaluate(() => window.dispatchEvent(new Event('atum:audio-failed')))
  await expect(page.locator('[data-audio-hint]')).toBeVisible()
  await expectNoScroll(page, 360, 640)

  // Kafe (/ngobrol/kafe): tombol Kirim tetap aktif saat keyboard Android sedang komposisi Latin.
  await page.setViewportSize({ width: 375, height: 660 })
  await page.goto('/ngobrol/kafe')
  const cafeInput = page.getByRole('textbox')
  await cafeInput.dispatchEvent('compositionstart')
  await cafeInput.fill('ochawokudasai')
  const send = page.getByRole('button', { name: 'Kirim pesanan', exact: true })
  await expect(send).toBeEnabled()
  await send.click()
  await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeVisible()
})
