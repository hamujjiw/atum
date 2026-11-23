import { expect, test } from './base.ts'
import { assessmentEvidence } from '../../src/domain/assessment.ts'
import type { Question } from '../../src/domain/content.ts'

const questions: Question[] = [
  {
    id: 'listen',
    type: 'L02',
    items: [],
    audioText: 'がくせい',
    choices: ['学生'],
    answer: '学生',
  },
  {
    id: 'read',
    type: 'L03',
    items: [],
    prompt: { jp: '学生' },
    choices: ['Murid'],
    answer: 'Murid',
  },
  { id: 'order', type: 'L06', items: [], prompt: { id: 'Saya murid' }, tokens: ['学生', 'です'] },
]

test('assessment evidence counts first attempts by tested skill, without inventing untested skills', () => {
  const report = assessmentEvidence(questions, [
    { questionId: 'listen', correct: false },
    { questionId: 'listen', correct: true },
    { questionId: 'read', correct: true },
    { questionId: 'unknown', correct: true },
  ])
  expect(report.total).toBe(2)
  expect(report.correct).toBe(1)
  expect(report.skills).toEqual([
    { skill: 'listening', correct: 0, total: 1 },
    { skill: 'reading', correct: 1, total: 1 },
  ])
  expect(report.mistakes.map((question) => question.id)).toEqual(['listen'])
})

test('assessment history returns the real prior best, preserves higher scores, and gives no repeat rewards', async ({
  page,
}) => {
  await page.goto('/')
  const results = await page.evaluate(async () => {
    const storePath = '/src/services/local/store.ts'
    const servicePath = '/src/services/local/progressService.ts'
    const { initialState, store } = await import(/* @vite-ignore */ storePath)
    const { progressService } = await import(/* @vite-ignore */ servicePath)
    store.replace(initialState())
    const unit = { unitId: 'f-u1', score: 0.5, passScore: 0.8, durationMs: 1000, answers: [] }
    const exam = { examId: 'jlpt-n5', badge: null, score: 0.5, passScore: 0.8, answers: [] }
    const unitFirst = await progressService.completeUnitTest(unit)
    const unitUp = await progressService.completeUnitTest({ ...unit, score: 0.9 })
    const unitDown = await progressService.completeUnitTest({ ...unit, score: 0.6 })
    const unitRepeat = await progressService.completeUnitTest({ ...unit, score: 1 })
    const examFirst = await progressService.completeStageExam(exam)
    const examUp = await progressService.completeStageExam({ ...exam, score: 0.9 })
    const examDown = await progressService.completeStageExam({ ...exam, score: 0.6 })
    const examRepeat = await progressService.completeStageExam({ ...exam, score: 1 })
    return {
      unitFirst,
      unitUp,
      unitDown,
      unitRepeat,
      examFirst,
      examUp,
      examDown,
      examRepeat,
      units: store.getState().progress.units,
    }
  })
  for (const kind of ['unit', 'exam'] as const) {
    expect(results[`${kind}First`].previousBest).toBeUndefined()
    expect(results[`${kind}Up`].previousBest).toBe(0.5)
    expect(results[`${kind}Down`].previousBest).toBe(0.9)
    expect(results[`${kind}Down`].passed).toBe(false)
    expect(results[`${kind}Repeat`].previousBest).toBe(0.9)
    expect(results[`${kind}Repeat`].xpGained).toBe(0)
    expect(results[`${kind}Repeat`].kobanGained).toBe(0)
  }
  expect(results.units['f-u1']).toMatchObject({ status: 'completed', testScore: 1 })
  expect(results.units['jlpt-n5']).toMatchObject({ status: 'completed', testScore: 1 })
})

test('N5 compares raw records even when changed exam lengths round to the same percent', async ({
  page,
}) => {
  for (const [before, record] of [
    [(32 / 34) * 100, 'Rekor baru · +0,3 poin'],
    [(34 / 36) * 100, 'Rekor tetap'],
    [94.49, 'Rekor tetap 94%'],
  ] as const) {
    await page.goto(`/_hasil-tes?mode=n5&score=${(34 / 36) * 100}&before=${before}`)
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    const skills = page.getByRole('region', { name: 'Kemampuanmu' })
    await expect(skills.getByText('34/36 benar', { exact: true })).toBeVisible()
    await expect(skills.getByText(record, { exact: true })).toBeVisible()
    await expect(skills.getByText(/\+0 poin/)).toHaveCount(0)
    await expect(skills.getByText(/Rekor sebelumnya/)).toHaveCount(0)
  }
})
