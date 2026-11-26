import { expect, test } from './base.ts'
import stagesJson from '../../content/stages.json' with { type: 'json' }
import placement from '../../content/placement.json' with { type: 'json' }
import type { Course } from '../../src/domain/content.ts'
import { buildCourseView } from '../../src/domain/courseView.ts'
import { CURRICULUM_VERSION } from '../../src/domain/progressModel.ts'
import { migrate } from '../../src/services/local/store.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll, playUntil } from './helpers.ts'

const course = stagesJson as unknown as Course
const hiroshima = course.stages.filter((stage) => stage.city === 'hiroshima')
const now = 1_800_000_000_000
const done = { status: 'completed' as const, testScore: 0.9 }

test('Hiroshima: tiap tahap punya pos tes dari dua unit barunya', () => {
  expect(hiroshima.flatMap((stage) => stage.units.map((unit) => unit.id))).toEqual(
    Array.from({ length: 18 }, (_, i) => `h-u${i + 1}`),
  )
  const checkpoints = placement.kosakata.filter((post) =>
    hiroshima.some((stage) => stage.id === post.stage),
  )
  expect(checkpoints.map((post) => post.stage)).toEqual(hiroshima.map((stage) => stage.id))
  for (const post of checkpoints) {
    const units = hiroshima.find((stage) => stage.id === post.stage)!.units
    expect(post.unit).toBe(units[1]!.id)
    expect(post.questions).toHaveLength(6)
    for (const [index, unit] of units.entries()) {
      const own = new Set(unit.items.filter((id) => id.startsWith('pattern:')))
      for (const [position, question] of post.questions.entries())
        if (position % 2 === index) expect(question.items.some((id) => own.has(id))).toBe(true)
    }
  }
})

// Pemetaan progres Hiroshima lama (v9 sampai v11) diganti reset rilis N5 (reset.spec.ts), jadi tes migrasinya dihapus.
test('Hiroshima: rute pelajaran pertama yang belum selesai', async ({ page }, testInfo) => {
  const state = accountState('new', now)
  // Pengguna versi sekarang baru tiba dari Fukuoka tanpa progres Hiroshima.
  for (const stage of course.stages.filter((stage) => stage.city === 'fukuoka'))
    for (const unit of stage.units) state.progress.units[unit.id] = done
  state.progress.units[hiroshima[0]!.kanaGate!] = done
  state.user!.settings.arrivals = ['fukuoka', 'hiroshima']
  await seedAccount(page, state)
  const lesson = 'h-u1-l1'
  expect(buildCourseView(course, migrate(state, now).progress).currentLessonId).toBe(lesson)
  await page.goto(`/pelajaran/${lesson}`)
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toBeVisible()
  await expect(page).toHaveURL(new RegExp(`/pelajaran/${lesson}$`))
  await expectNoHorizontalScroll(page)
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight))
    .toBeLessThanOrEqual(0)
  await page.screenshot({ path: testInfo.outputPath('hiroshima-new.png') })
  await playUntil(page, /Pelajaran selesai|Nilai sempurna/)
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(saved.user.contentVersion).toBe(CURRICULUM_VERSION)
  expect(saved.progress.lessons[lesson].sessionsDone).toBe(1)
})
