import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import {
  gradeKanaAttempt,
  kanaAnswerCorrect,
  kanaPassed,
  kanaQuestions,
  KANA_GROUPS,
} from '../../src/domain/kanaGate.ts'
import kana from '../../content/kana.json' with { type: 'json' }
import voice from '../../src/assets/voice/index.json' with { type: 'json' }
import type { AppState } from '../../src/services/types.ts'

const tap = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const heading = (page: Page, name: string) => page.getByRole('heading', { name, exact: true })
const saved = (page: Page): Promise<AppState> =>
  page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1') ?? '{}'))

test('kana evidence requires correct reading and spelling in every family', () => {
  const questions = kanaQuestions(KANA_GROUPS)
  const clips = voice.clips as Record<string, unknown>
  for (const { banks } of KANA_GROUPS) {
    for (const bank of banks) {
      expect(bank.length).toBeGreaterThanOrEqual(3)
      expect(new Set(bank.map(([word]) => word)).size).toBe(bank.length)
      expect(bank.every(([word]) => clips[word] !== undefined)).toBe(true)
    }
  }
  for (const q of questions) {
    expect(clips[q.answer]).toBeDefined()
    if (q.kind === 'read') {
      expect(new Set(q.options).size).toBe(3)
      expect(q.options).toContain(q.answer)
      expect(q.options.every((option) => clips[option] !== undefined)).toBe(true)
    }
  }
  const answers = questions.map(({ answer }) => answer)
  expect(kanaPassed(gradeKanaAttempt(undefined, KANA_GROUPS, answers.slice(0, -1)).progress)).toBe(
    false,
  )
  const partial = gradeKanaAttempt(undefined, KANA_GROUPS, answers.with(1, 'sakka'))
  expect(partial.missed).toEqual(['hira-basic'])
  expect(kanaPassed(partial.progress)).toBe(false)
  const groups = KANA_GROUPS.filter((group) => partial.missed.includes(group.id))
  const retry = kanaQuestions(groups, partial.progress)
  expect(retry[1]?.answer).not.toBe(questions[1]?.answer)
  expect(
    kanaPassed(
      gradeKanaAttempt(
        partial.progress,
        groups,
        retry.map(({ answer }) => answer),
      ).progress,
    ),
  ).toBe(true)
  const type = questions.find((entry) => entry.kind === 'type')!
  expect(kanaAnswerCorrect(type, 'saka')).toBe(true)
  expect(kanaAnswerCorrect({ ...type, answer: 'は' }, 'wa')).toBe(false)
  expect(kanaAnswerCorrect({ ...type, answer: 'は' }, 'ha')).toBe(true)
  expect(kanaAnswerCorrect({ ...type, script: 'kata', answer: 'ホテル' }, 'hoteru')).toBe(true)
  expect(kanaAnswerCorrect({ ...type, script: 'kata', answer: 'ホテル' }, 'ほてる')).toBe(false)
  const loan = questions.find((q) => q.group === 'kata-loan' && q.kind === 'type')!
  expect(kanaAnswerCorrect(loan, 'pa-thi-')).toBe(true)
  expect(kanaAnswerCorrect(loan, 'pa-chi-')).toBe(false)
})

test('new learner studies a section, then completes the independent kana test', async ({
  page,
}) => {
  const state = accountState('new')
  delete state.progress.kana
  await seedAccount(page, state)
  await page.goto('/belajar')
  await expect(heading(page, 'Kana dulu')).toBeVisible()
  await tap(page, 'Belajar kana').click()
  await page.getByRole('link', { name: 'Huruf dasar', exact: true }).first().click()
  await expect(tap(page, 'あ')).toBeVisible()
  await expect(tap(page, 'お')).toBeVisible()
  await expect(tap(page, 'ん')).toBeVisible()
  await tap(page, 'Cek bagian ini').click()
  await tap(page, 'Lanjut').click()
  const group = KANA_GROUPS[0]
  await answerQuestions(page, [group], undefined, 1)
  await expect(heading(page, 'Latih bagian ini lagi')).toBeVisible()
  await expect(page.locator('strong', { hasText: 'か' })).toBeVisible()
  await tap(page, 'Tes ulang bagian ini').click()
  const first = (await saved(page)).progress.kana
  await answerQuestions(page, [group], first)
  await expect(heading(page, 'Lulus')).toBeVisible()
  await tap(page, 'Lanjut').click()
  await expect(page.getByRole('link', { name: 'Huruf dasar Lulus' })).toBeVisible()
  await page.goto('/tes')
  await expect(page).toHaveURL(/\/persiapan-kana$/)
  await tap(page, 'Tes kana').click()
  await tap(page, 'Lanjut').click()
  const evidence = (await saved(page)).progress.kana!
  expect((await saved(page)).user?.badges['penakluk-kana']).toBeUndefined()
  await answerQuestions(
    page,
    KANA_GROUPS.filter(({ id }) => !evidence.passed[id]),
    evidence,
  )
  await expect(heading(page, 'Kana lulus')).toBeVisible()
  const completed = await saved(page)
  expect(completed.srs.items['kana:hira:a']).toMatchObject({ lvl: 3 })
  expect(completed.srs.items['kana:kata:a']).toMatchObject({ lvl: 3 })
  expect(completed.user?.badges['penakluk-kana']).toEqual(expect.any(Number))
  expect(completed.user?.closet).toMatchObject({
    earned: 50,
    claims: { 'kana:hira': 1, 'kana:kata': 1 },
  })
  await page.goto('/kana')
  const progress = page.getByRole('progressbar', { name: /huruf dipelajari/ })
  await expect(progress).toHaveAttribute('aria-valuenow', '100')
  await expect(tap(page, 'Latihan')).toBeVisible()
  await page.getByRole('radio', { name: 'Katakana' }).click()
  await expect(progress).toHaveAttribute('aria-valuenow', '100')
  await expect(tap(page, 'Latihan')).toBeVisible()
  await page.goto('/persiapan-kana')
  await expect(tap(page, 'Mulai dari dasar N5')).toBeVisible()
  await tap(page, 'Cari levelmu').click()
  await expect(page).toHaveURL(/\/tes$/)
  await expect(heading(page, 'Cek kosakata')).toBeVisible()
  await tap(page, 'Kembali').click()
  await tap(page, 'Mulai dari dasar N5').click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-01$/)
  expect((await saved(page)).user?.closet).toEqual(completed.user?.closet)
})

test('migrated learner keeps prior progress but old kana SRS and placement cannot open paws', async ({
  page,
}) => {
  const state = accountState('migrated')
  delete state.progress.kana
  state.progress.placement = { result: 'f-u2', takenAt: Date.now() - 1000 }
  const sample = { lvl: 6, due: 1, ok: 9, ng: 0, last: 1 }
  for (const script of Object.values(kana))
    for (const cell of Object.values(script).flat(2)) if (cell) state.srs.items[cell.id] = sample
  await seedAccount(page, state)
  for (const path of [
    '/pelajaran/paw-01',
    '/pelajaran/f-u1-l1',
    '/ulangan-unit/f-u1',
    '/ujian-tahap/1',
    '/lompat-tahap/1',
    '/tes',
  ]) {
    await page.goto(path)
    await expect(page).toHaveURL(/\/persiapan-kana$/)
  }
  const migrated: AppState = await page.evaluate(async () => {
    const module = '/src/services/local/store.ts'
    const { store } = await import(module)
    return store.getState()
  })
  expect(migrated.progress.placement).toEqual(state.progress.placement)
  expect(migrated.progress.lessons['f-u1-l2']).toMatchObject({
    fromLegacy: true,
    timesCompleted: 1,
  })
  expect(migrated.srs.items['kana:hira:a']).toEqual(sample)

  await tap(page, 'Tes kana').click()
  await tap(page, 'Lanjut').click()
  await answerQuestions(page, KANA_GROUPS)
  await expect(heading(page, 'Kana lulus')).toBeVisible()
  await page.reload()
  await tap(page, 'Lanjutkan pelajaran').click()
  await expect(page).toHaveURL(/\/belajar$/)
  expect((await saved(page)).progress.lessons).toEqual(migrated.progress.lessons)
  expect((await saved(page)).srs.items['kana:hira:a']).toEqual(sample)
})

for (const [viewportWidth, viewportHeight] of [
  [360, 640],
  [375, 660],
]) {
  test(`kana question fits a ${viewportWidth} × ${viewportHeight} viewport and accepts IME composition`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: viewportWidth, height: viewportHeight })
    const state = accountState('new')
    delete state.progress.kana
    await seedAccount(page, state)
    const fits = async () => {
      await expect(tap(page, 'Lanjut')).toBeInViewport({ ratio: 1 })
      const { width, height } = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight,
      }))
      expect(width).toBe(viewportWidth)
      expect(height).toBeLessThanOrEqual(viewportHeight + 1)
    }
    await page.goto('/persiapan-kana/tes')
    await fits()
    await tap(page, 'Lanjut').click()
    const first = kanaQuestions(KANA_GROUPS)[0]!
    if (first.kind !== 'read') throw new Error('Expected reading first')
    const choices = page.getByRole('group', { name: 'Jawabanmu' }).getByRole('button')
    const choice = choices.nth(first.options.indexOf(first.answer))
    await expect(tap(page, 'Lanjut')).toBeDisabled()
    await expect(choices).toHaveCount(3)
    await choice.click()
    await expect(choice).toHaveAttribute('aria-pressed', 'true')
    await tap(page, 'Laporkan soal').click()
    const report = page.getByRole('dialog', { name: 'Ada yang salah di soal ini?' })
    await expect(report).toBeVisible()
    await report.getByRole('button', { name: 'Tutup', exact: true }).click()
    await expect(report).toBeHidden()
    await expect(choice).toHaveAttribute('aria-pressed', 'true')
    await fits()
    await tap(page, 'Lanjut').click()
    await tap(page, 'Putar audio').click()
    const input = page.getByRole('textbox')
    await input.dispatchEvent('compositionstart')
    await input.fill('さか')
    await input.dispatchEvent('compositionend', { data: 'さか' })
    await expect(input).toHaveValue('さか')
    await fits()
  })
}

async function answerQuestions(
  page: Page,
  groups: Parameters<typeof kanaQuestions>[0],
  progress?: AppState['progress']['kana'],
  failAt = -1,
) {
  for (const [index, q] of kanaQuestions(groups, progress).entries()) {
    if (q.kind === 'read') {
      const choice = 'ABC'[q.options.indexOf(q.answer)]
      await expect(page.getByText(q.answer, { exact: true })).toBeVisible()
      await tap(page, `Putar pilihan ${choice}`).click()
    } else {
      await tap(page, 'Putar audio').click()
      const answer = index === failAt ? 'satta' : q.answer === 'パーティー' ? 'pa-thi-' : q.answer
      const input = page.getByRole('textbox')
      await input.fill(answer)
      if (answer === 'pa-thi-') await expect(input).toHaveValue('パーティー')
    }
    await tap(page, 'Lanjut').click()
  }
}
