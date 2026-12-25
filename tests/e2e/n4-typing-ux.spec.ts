import paw04 from '../../content/paw-04.json' with { type: 'json' }
import paw05 from '../../content/paw-05.json' with { type: 'json' }
import paw06 from '../../content/paw-06.json' with { type: 'json' }
import paw10 from '../../content/paw-10.json' with { type: 'json' }
import paw13 from '../../content/paw-13.json' with { type: 'json' }
import paw17 from '../../content/paw-17.json' with { type: 'json' }
import paw25 from '../../content/paw-25.json' with { type: 'json' }
import paw28 from '../../content/paw-28.json' with { type: 'json' }
import paw36 from '../../content/paw-36.json' with { type: 'json' }
import paw39 from '../../content/paw-39.json' with { type: 'json' }
import paw43 from '../../content/paw-43.json' with { type: 'json' }
import paw49 from '../../content/paw-49.json' with { type: 'json' }
import paw56 from '../../content/paw-56.json' with { type: 'json' }
import paw58 from '../../content/paw-58.json' with { type: 'json' }
import paw66 from '../../content/paw-66.json' with { type: 'json' }
import paw73 from '../../content/paw-73.json' with { type: 'json' }
import paw76 from '../../content/paw-76.json' with { type: 'json' }
import paw86 from '../../content/paw-86.json' with { type: 'json' }
import paw93 from '../../content/paw-93.json' with { type: 'json' }
import paw94 from '../../content/paw-94.json' with { type: 'json' }
import paw98 from '../../content/paw-98.json' with { type: 'json' }
import paw100 from '../../content/paw-100.json' with { type: 'json' }
import paw101 from '../../content/paw-101.json' with { type: 'json' }
import paw102 from '../../content/paw-102.json' with { type: 'json' }
import paw104 from '../../content/paw-104.json' with { type: 'json' }
import paw105 from '../../content/paw-105.json' with { type: 'json' }
import paw107 from '../../content/paw-107.json' with { type: 'json' }
import paw121 from '../../content/paw-121.json' with { type: 'json' }
import paw125 from '../../content/paw-125.json' with { type: 'json' }
import paw131 from '../../content/paw-131.json' with { type: 'json' }
import paw135 from '../../content/paw-135.json' with { type: 'json' }
import paw148 from '../../content/paw-148.json' with { type: 'json' }
import { isTypedCorrect } from '../../src/domain/answers.ts'
import { CAFE_LESSON, isDrinkOrder } from '../../src/domain/cafe.ts'
import { KANA_GROUPS, kanaQuestions } from '../../src/domain/kanaGate.ts'
import { gradeCoursePawWrite, type CoursePawWrite } from '../../src/domain/pawCourse.ts'
import { ticketQuestions } from '../../src/domain/ticket.ts'
import { pendingKanaPreview } from '../../src/hooks/useKanaInput.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expect, test, type Page } from './base.ts'

// Petunjuk cukup satu kalimat: n akhir sudah terlihat di pratinjau (→ ほん) sebelum diperiksa.
const HIRA_HINT = 'Ketik huruf biasa, otomatis jadi hiragana.'
const KATA_HINT = 'Ketik huruf biasa, otomatis jadi katakana. Bunyi panjang pakai -'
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
  await expect(page.locator('[data-kana-toggle]')).toHaveCount(0)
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
  await page.getByRole('checkbox', { name: /Paw 3:/ }).check()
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
  // Regresi: kembali dari tinjauan bagian menjaga mode katakana dan memfinalkan ペn menjadi ペン (bukan ペん).
  const examToggle = page.locator('[data-kana-toggle]')
  await examToggle.getByRole('button', { name: 'Katakana', exact: true }).click()
  await input.pressSequentially('pen')
  await expect(input).toHaveValue('ペn')
  await page.getByRole('button', { name: 'Cek bagian', exact: true }).first().click()
  await page.getByRole('button', { name: /Kembali ke soal/ }).click()
  await expect(examToggle.getByRole('button', { name: 'Katakana', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await examToggle.getByRole('button', { name: 'Hiragana', exact: true }).click()
  await expect(input).toHaveValue('ペン')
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
    id: 'kana-test:trace-sa',
    type: 'L08',
    items: [],
    kana: 'さ',
    label: 'sa',
    guided: true,
  })
  await expect(page.locator('[class*="traceHelp"]')).toContainText('Bentuk tulis tangan さ punya 3')
  await expectNoScroll(page, 375, 660)

  await open({
    id: 'kana-test:trace-so',
    type: 'L08',
    items: [],
    kana: 'そ',
    label: 'so',
    guided: true,
  })
  await expect(page.locator('[class*="traceHelp"]')).toContainText(
    'Bentuk tulis tangan そ ditulis 1',
  )

  await open({
    id: 'kana-test:trace-i',
    type: 'L08',
    items: [],
    kana: 'い',
    label: 'i',
    guided: true,
  })
  await expect(page.locator('[class*="traceHelp"]')).not.toContainText('Bentuk tulis tangan')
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
  const karaGuided = findWrite(paw25, 'kara-guided')!
  expect(gradeCoursePawWrite(karaGuided, 'おいしいから')).toBe('correct')
  expect(gradeCoursePawWrite(karaGuided, 'とても美味しいからです')).toBe('pattern')

  // Audit lintas Paw: へ↔に, negatif sopan setara, 私は opsional, は waktu opsional, angka Arab↔kanji.
  const paw49Doko = findWrite(paw49, 's2-write-doko')!
  expect(gradeCoursePawWrite(paw49Doko, 'どこに行くんですか')).toBe('correct')
  expect(gradeCoursePawWrite(paw49Doko, 'どこえ行くんですか')).toBe('particle')

  const paw98Nihon = findWrite(paw98, 's1-write-2')!
  expect(gradeCoursePawWrite(paw98Nihon, 'けんしゅうせいとして日本へ来ました')).toBe('correct')

  const paw100Atsui = findWrite(paw100, 's2-write-3')!
  expect(gradeCoursePawWrite(paw100Atsui, '今年の夏は去年ほど暑くありません')).toBe('correct')
  expect(gradeCoursePawWrite(paw100Atsui, '今年の夏は去年ほど暑くない')).toBe('pattern')

  const paw28Wakaru = findWrite(paw28, 'meaning-guided')!
  expect(gradeCoursePawWrite(paw28Wakaru, 'わたしはこのことばのいみが分かります')).toBe('correct')
  expect(gradeCoursePawWrite(paw28Wakaru, '私はこのことばのいみが分かります')).toBe('correct')
  expect(gradeCoursePawWrite(paw28Wakaru, 'わたしわこのことばのいみが分かります')).toBe('particle')

  const paw104Wasure = findWrite(paw104, 's3-write-1')!
  expect(gradeCoursePawWrite(paw104Wasure, '忘れっぽいです')).toBe('correct')
  expect(gradeCoursePawWrite(paw104Wasure, '私わ忘れっぽいです')).toBe('particle')

  const paw17Ashita = findWrite(paw17, 'ni-guided')!
  expect(gradeCoursePawWrite(paw17Ashita, '明日は駅に行きます')).toBe('correct')
  expect(gradeCoursePawWrite(paw17Ashita, '明日わ駅に行きます')).toBe('particle')

  const paw105Jog = findWrite(paw105, 's3-write-2')!
  expect(gradeCoursePawWrite(paw105Jog, '1日おきにジョギングをします')).toBe('correct')

  // Guard partikel tujuan 買い物に, にきまっています, sambungan までに, kata berawalan は (はやく), dan 4 negatif sopan.
  const paw36Shop = findWrite(paw36, 'purpose-shop-guided')!
  expect(gradeCoursePawWrite(paw36Shop, 'デパートへ買い物に行きます')).toBe('correct')
  expect(gradeCoursePawWrite(paw36Shop, 'デパートへ買い物へ行きます')).toBe('pattern')

  const paw135Kima = findWrite(paw135, 's2-write-1')!
  expect(gradeCoursePawWrite(paw135Kima, 'その話はうそにきまっています')).toBe('correct')
  expect(gradeCoursePawWrite(paw135Kima, 'その話はうそへきまっています')).toBe('pattern')

  const paw39Made = findWrite(paw39, 'must-return-guided')!
  expect(gradeCoursePawWrite(paw39Made, '明日までに本を返さなければなりません')).toBe('correct')
  expect(gradeCoursePawWrite(paw39Made, '明日はまでに本を返さなければなりません')).toBe('pattern')

  const paw66Hayaku = findWrite(paw66, 's2-write-polite')!
  expect(gradeCoursePawWrite(paw66Hayaku, '明日は早く帰らせていただけませんか')).toBe('correct')
  expect(gradeCoursePawWrite(paw66Hayaku, '明日ははやく帰らせていただけませんか')).toBe('correct')

  const paw102Wake = findWrite(paw102, 's2-write-1')!
  for (const politeNeg of [
    'ブランドのかばんが好きなわけではありません',
    'ブランドのかばんが好きなわけじゃありません',
    'ブランドのかばんが好きなわけではないです',
    'ブランドのかばんが好きなわけじゃないです',
  ]) {
    expect(gradeCoursePawWrite(paw102Wake, politeNeg), politeNeg).toBe('correct')
  }
  expect(gradeCoursePawWrite(paw102Wake, 'ブランドのかばんが好きなわけじゃない')).toBe('pattern')

  // Guard きょうと vs きょうはと, じゅうじ setelah 毎晩は, dan 行きたがっています dengan に.
  const paw121Kyoto = findWrite(paw121, 's1-write-1')!
  expect(gradeCoursePawWrite(paw121Kyoto, 'きょうとにきてはじめてまいこをみました')).toBe('correct')
  expect(gradeCoursePawWrite(paw121Kyoto, 'きょうはとにきてはじめてまいこをみました')).toBe(
    'pattern',
  )

  const paw13Bed = findWrite(paw13, 'freq-guided')!
  expect(gradeCoursePawWrite(paw13Bed, '毎晩は十時に寝ます')).toBe('correct')
  expect(gradeCoursePawWrite(paw13Bed, '毎晩はじゅうじに寝ます')).toBe('correct')

  const paw93Kitano = findWrite(paw93, 's3-write-ikitagaru')!
  expect(gradeCoursePawWrite(paw93Kitano, '妹は北野に行きたがっています')).toBe('correct')

  // Laporan s1-write-kariru (paw-73) + variasi sistemik bunyi panjang katakana (ー), 事 -> こと, dan ことにします.
  const paw73Kariru = findWrite(paw73, 's1-write-kariru')!
  for (const good of [
    'アパートを借りることにしました',
    'apa-to wo kariru koto ni shimashita',
    'apaato wo kariru koto ni shimashita',
    'あぱあとをかりることにしました',
    '私はアパートを借りることにしました',
    'わたしはあぱあとをかりることにしました',
    'アパートを借りる事にしました',
    'アパートを借りることにします',
    'apaato wo kariru koto ni shimasu',
  ]) {
    expect(gradeCoursePawWrite(paw73Kariru, good), good).toBe('correct')
  }
  expect(gradeCoursePawWrite(paw73Kariru, 'apaato o kariru koto ni shimashita')).toBe('particle')
  expect(gradeCoursePawWrite(paw73Kariru, 'apato wo kariru koto ni shimashita')).toBe('pattern')
  expect(gradeCoursePawWrite(paw73Kariru, 'アパートを借りる')).toBe('pattern')

  // Sistemik bunyi panjang ー di soal tulis Paw lain (o/i/u/e/a) + isTypedCorrect & Cafe.
  const paw06Coffee = findWrite(paw06, 'only-transfer')!
  for (const good of ['koohii dake kudasai', 'kouhii dake kudasai', 'ko-hi- dake kudasai']) {
    expect(gradeCoursePawWrite(paw06Coffee, good), good).toBe('correct')
  }
  const paw06Juice = findWrite(paw06, 'order-transfer')!
  expect(gradeCoursePawWrite(paw06Juice, 'juusu wo futatsu kudasai')).toBe('correct')
  const paw10Elev = findWrite(paw10, 'palm-doko')!
  expect(gradeCoursePawWrite(paw10Elev, 'erebeetaa ha doko desuka')).toBe('correct')

  expect(
    isTypedCorrect(
      {
        id: 't-apart',
        type: 'L07',
        prompt: { id: 'apartemen' },
        accept: ['アパート'],
        items: [],
        scriptInsensitive: true,
      },
      'apaato',
    ),
  ).toBe(true)
  expect(
    isTypedCorrect(
      {
        id: 't-apart-strict',
        type: 'L07',
        prompt: { id: 'apartemen' },
        accept: ['アパート'],
        items: [],
        script: 'kata',
      },
      'apaato',
    ),
  ).toBe(false)
  expect(isDrinkOrder('koohii wo kudasai', { jp: 'コーヒー' })).toBe(true)
  expect(isDrinkOrder('juusu wo kudasai', { jp: 'ジュース' })).toBe(true)

  // Sistemik: へ -> に lintas kata kerja lain (mis. 引っ越す di paw-73), のです <-> んです, なければならない 4-arah,
  // dan kanji tata bahasa IME (方/良い/よい/欲しい/代わりに/訳/出来る).
  const paw73Tenkin = findWrite(paw73, 's2-write-tenkin')!
  expect(gradeCoursePawWrite(paw73Tenkin, '転勤で神戸に引っ越すことになりました')).toBe('correct')
  expect(gradeCoursePawWrite(paw73Tenkin, '転勤で神戸に引っ越す事になりました')).toBe('correct')

  const paw49Onaka = findWrite(paw49, 's1-write-onaka')!
  expect(gradeCoursePawWrite(paw49Onaka, 'おなかが空いたのです')).toBe('correct')
  expect(gradeCoursePawWrite(paw49Doko, 'どこに行くのですか')).toBe('correct')

  const paw56Kusuri = findWrite(paw56, 's1-write-kusuri')!
  for (const good of [
    '薬を飲んだ方がいいです',
    '薬を飲んだほうがよいです',
    '薬を飲んだ方が良いです',
    '薬を飲んだ方がよいです',
  ]) {
    expect(gradeCoursePawWrite(paw56Kusuri, good), good).toBe('correct')
  }
  expect(gradeCoursePawWrite(paw56Kusuri, '薬を飲んだ方が良い')).toBe('pattern')

  const paw39Med = findWrite(paw39, 'must-med-guided')!
  for (const good of [
    '毎日薬を飲まなければなりません',
    '毎日薬を飲まなければいけません',
    '毎日薬を飲まなくてはいけません',
    '毎日薬を飲まなくてはなりません',
  ]) {
    expect(gradeCoursePawWrite(paw39Med, good), good).toBe('correct')
  }

  const paw76Kasa = findWrite(paw76, 's1-write-kasa')!
  expect(gradeCoursePawWrite(paw76Kasa, 'かさを貸して欲しいです')).toBe('correct')
  const paw94Toufu = findWrite(paw94, 's2-write-toufu')!
  expect(gradeCoursePawWrite(paw94Toufu, '肉の代わりにとうふを入れます')).toBe('correct')
  const paw101Wake = findWrite(paw101, 's1-write-1')!
  expect(gradeCoursePawWrite(paw101Wake, '人気の店だから、行列が長い訳ですね')).toBe('correct')
  const paw86Sanka = findWrite(paw86, 's3-write-sanka')!
  expect(gradeCoursePawWrite(paw86Sanka, 'じゅうみんいがいも祭りにさんか出来ます')).toBe('correct')

  // Guard へ sebelum 何に乗れば (paw-58) + 事さえ/事から/事か + 出来立て.
  const paw58Korakuen = findWrite(paw58, 's3-write-b')!
  expect(gradeCoursePawWrite(paw58Korakuen, '後楽園へ何に乗ればいいですか')).toBe('correct')
  expect(gradeCoursePawWrite(paw58Korakuen, '後楽園に何に乗ればいいですか')).toBe('pattern')
  const paw107Sae = findWrite(paw107, 's1-write-2')!
  expect(gradeCoursePawWrite(paw107Sae, '見物の人が多くて、歩く事さえできません')).toBe('correct')
  const paw125Kara = findWrite(paw125, 's3-write-a')!
  expect(gradeCoursePawWrite(paw125Kara, '声が似ている事から家族だと分かります')).toBe('correct')
  const paw148KotoKa = findWrite(paw148, 's3-write-a')!
  expect(gradeCoursePawWrite(paw148KotoKa, '命は、なんと大切な事か')).toBe('correct')
  const paw131Tate = findWrite(paw131, 's3-write-1')!
  expect(gradeCoursePawWrite(paw131Tate, '出来立ての和菓子を食べました')).toBe('correct')

  // Ujian tiket kota menerima kata katakana lewat papan ketik romaji bawaan (scriptInsensitive + ー).
  const katakanaDict = {
    ap: {
      id: 'ap',
      type: 'vocab' as const,
      jp: 'アパート',
      audioText: 'アパート',
      meaning: 'apartemen',
    },
    co: {
      id: 'co',
      type: 'vocab' as const,
      jp: 'コーヒー',
      audioText: 'コーヒー',
      meaning: 'kopi',
    },
  }
  const ticketQs = ticketQuestions([], katakanaDict, ['ap', 'co'], () => 0)
  const typedTicket = ticketQs.filter((q) => q.type === 'L07')
  expect(typedTicket.length).toBe(2)
  for (const q of typedTicket) {
    expect(q.scriptInsensitive).toBe(true)
    const romaji = q.accept.includes('アパート') ? 'apaato' : 'koohii'
    expect(isTypedCorrect(q, romaji), q.id).toBe(true)
  }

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

test('soal jumlah menerima pencacah lain yang sama benarnya dan bentuk あります', () => {
  // Laporan 25 Desember 2026: さらは五枚です ditolak padahal lazim untuk piring.
  const byExample = (
    paw: { steps: readonly { exercises: readonly unknown[] }[] },
    example: string,
  ) =>
    (paw.steps.flatMap((step) => step.exercises) as CoursePawWrite[]).find(
      (entry) => entry.kind === 'write' && entry.example === example,
    )!
  const sara = byExample(paw04, 'さらは五つです')
  const saraAsk = byExample(paw04, 'さらはいくつですか')
  const hako = byExample(paw04, 'はこは三つです')
  const kami = byExample(paw05, 'かみは二まいです')
  const tomodachi = byExample(paw05, '友だちは二人です')
  const juice = byExample(paw06, 'ジュースを二つください')
  const pan = byExample(paw06, 'パンを三つください')
  const good: [CoursePawWrite, string][] = [
    [sara, 'さらは五枚です'],
    [sara, 'お皿はごまいです'],
    [sara, 'さらは５枚です。'],
    [sara, 'お皿が五枚あります'],
    [sara, 'さらが五つあります'],
    [saraAsk, 'お皿は何枚ですか'],
    [saraAsk, 'さらはいくつありますか'],
    [hako, 'はこは三個です'],
    [hako, 'はこは3こです'],
    [hako, '箱が三つあります'],
    [kami, '紙が二枚あります'],
    [tomodachi, '友だちが二人います'],
    [juice, 'ジュースを二杯ください'],
    [juice, 'ジュースをにほんください'],
    [pan, 'パンを三個ください'],
  ]
  for (const [question, answer] of good)
    expect(gradeCoursePawWrite(question, answer), answer).toBe('correct')
  const wrong: [CoursePawWrite, string][] = [
    [sara, 'さらは四枚です'],
    [sara, 'お皿は五杯です'],
    [sara, 'お皿は十五枚です'],
    [saraAsk, 'お皿は何杯ですか'],
    [hako, '箱は三枚です'],
    [hako, '箱は四個です'],
    [juice, 'ジュースを三杯ください'],
    [tomodachi, '友だちが二人あります'],
  ]
  for (const [question, answer] of wrong)
    expect(gradeCoursePawWrite(question, answer), answer).not.toBe('correct')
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
    prompt: { id: 'koe (suara)' },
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

  // Soal dengar huruf (seperti キャ di /pelajari-kana/kata): saat unduhan klip suara gagal, klik Putar suara
  // memicu petunjuk lembut melalui jalur nyata audioService (tanpa dispatch event buatan).
  await page.route(/voice-\d+[^/]*\.bin/, (route) => route.abort())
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
  const playBtn = page.getByRole('button', { name: 'Putar suara', exact: true })
  await expect(playBtn).toBeVisible()
  await expect(page.locator('[data-audio-hint]')).toHaveCount(0)
  await playBtn.click()
  await expect(page.locator('[data-audio-hint]')).toBeVisible()
  await expectNoScroll(page, 360, 640)

  // Tes kana (/persiapan-kana/tes): petunjuk lembut muncul saat audio opsi gagal diputar.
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
  const optionA = page.getByRole('button', { name: 'Putar pilihan A', exact: true })
  await expect(optionA).toBeVisible()
  await expect(page.locator('[data-audio-hint]')).toHaveCount(0)
  await optionA.click()
  await expect(page.locator('[data-audio-hint]')).toBeVisible()
  await expectNoScroll(page, 360, 640)
  await page.unroute(/voice-\d+[^/]*\.bin/)

  // Kafe (/ngobrol/kafe): pratinjau kana muncul dan tombol Kirim tetap aktif saat komposisi Latin.
  await page.setViewportSize({ width: 375, height: 660 })
  await page.goto('/ngobrol/kafe')
  const cafeInput = page.getByRole('textbox')
  await cafeInput.dispatchEvent('compositionstart')
  await cafeInput.fill('ochawokudasai')
  await expect(page.locator('[data-kana-preview]')).toContainText('おちゃをください')
  const send = page.getByRole('button', { name: 'Kirim pesanan', exact: true })
  await expect(send).toBeEnabled()
  await send.click()
  await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeVisible()
})

test('kana script toggle: mixed katakana and hiragana in paw write, exam, and cafe', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const state = linkedAccount()
  state.progress.lessons[CAFE_LESSON] = {
    completedAt: Date.now(),
    sessionsDone: 3,
    bestAccuracy: 1,
    timesCompleted: 1,
    cafePrepared: true,
  }
  await seedAccount(page, state)

  // Soal tulis campuran (persis laporan paw-31 turnoff-transfer): テレビをけしてください.
  const sample = [
    {
      id: 'paw-31:turnoff-transfer',
      type: 'L07',
      prompt: { id: 'Bilang: “Tolong matikan TV-nya.”' },
      accept: ['テレビを消してください'],
      items: ['paw-31:tv'],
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

  const toggle = page.locator('[data-kana-toggle]')
  await expect(toggle).toBeVisible()
  const hiraBtn = toggle.getByRole('button', { name: 'Hiragana', exact: true })
  const kataBtn = toggle.getByRole('button', { name: 'Katakana', exact: true })
  await expect(hiraBtn).toHaveAttribute('aria-pressed', 'true')
  await expect(kataBtn).toHaveAttribute('aria-pressed', 'false')
  await expectNoScroll(page, 360, 640)
  await expectNoScroll(page, 375, 660)

  const input = page.getByRole('textbox')
  await kataBtn.click()
  await expect(kataBtn).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText(KATA_HINT, { exact: true })).toBeVisible()
  await input.pressSequentially('terebi')
  await expect(input).toHaveValue('テレビ')

  await hiraBtn.click()
  await expect(hiraBtn).toHaveAttribute('aria-pressed', 'true')
  await input.pressSequentially('wokeshitekudasai')
  await expect(input).toHaveValue('テレビをけしてください')

  // n akhir dalam mode katakana difinalkan sebagai ン saat berganti ke hiragana (bukan ん), dan dhi -> ディ.
  await input.fill('')
  await kataBtn.click()
  await input.pressSequentially('medhia')
  await expect(input).toHaveValue('メディア')
  await input.fill('')
  await input.pressSequentially('ra-men')
  await expect(input).toHaveValue('ラーメn')
  await hiraBtn.click()
  await expect(input).toHaveValue('ラーメン')

  // Kembali ketik jawaban lengkap テレビをけしてください lalu periksa.
  await input.fill('')
  await kataBtn.click()
  await input.pressSequentially('terebi')
  await hiraBtn.click()
  await input.pressSequentially('wokeshitekudasai')
  await expect(input).toHaveValue('テレビをけしてください')
  await page.getByRole('button', { name: 'Periksa', exact: true }).click()
  await expect(page.getByText('Belum tepat.', { exact: true })).toHaveCount(0)
  await expect(toggle).toHaveCount(0)

  // Kafe (/ngobrol/kafe): ketik コーヒー pakai katakana lalu をください pakai hiragana.
  await page.goto('/ngobrol/kafe')
  const cafeToggle = page.locator('[data-kana-toggle]')
  await expect(cafeToggle).toBeVisible()
  const cafeInput = page.getByRole('textbox')
  await cafeToggle.getByRole('button', { name: 'Katakana', exact: true }).click()
  await cafeInput.pressSequentially('ko-hi-')
  await expect(cafeInput).toHaveValue('コーヒー')
  await cafeToggle.getByRole('button', { name: 'Hiragana', exact: true }).click()
  await cafeInput.pressSequentially('wokudasai')
  await expect(cafeInput).toHaveValue('コーヒーをください')
  await page.getByRole('button', { name: 'Kirim pesanan', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeVisible()
})
