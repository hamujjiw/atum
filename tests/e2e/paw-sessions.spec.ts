import { expect, test } from './base.ts'
// Soal lengkap tiap Paw, bukan ringkasan indeks yang dimuat aplikasi sejak awal.
import { pawCourseFull as pawCourse } from '../../src/domain/pawCourseFull.ts'
import { paw01, pawSessionsDone } from '../../src/domain/paw01.ts'
import { drillQuestion, stepSessions } from '../../src/domain/pawDrill.ts'
import { initialState } from '../../src/services/local/store.ts'
import paw02 from '../../content/paw-02.json' with { type: 'json' }

type Exercise = { key: string; kind: string; type?: string; choices?: unknown[]; answer?: number }
type Step = {
  key: string
  cards: unknown[]
  exercises: Exercise[]
  sessions?: { cards: unknown[]; exercises: string[] }[]
}
const kindType: Record<string, string> = {
  write: 'L07',
  match: 'L05',
  read: 'L03',
  carrier: 'L03',
  listen: 'L02',
}
const typeOf = (q: Exercise) => (q.kind === 'drill' ? q.type! : kindType[q.kind]!)
const paws = [paw01, paw02, ...pawCourse].map(
  (paw) => paw as unknown as { id: string; steps: Step[] },
)

test('Paw 01 sampai 18: jari 1 sampai 3 tiga sesi, jari 4 dua sesi, tiap sesi bervariasi', () => {
  for (const paw of paws) {
    const minimum: Record<string, number> = {
      one: 3,
      two: 3,
      three: 3,
      four: 2,
      palm: 1,
      review: 1,
    }
    const seen = new Set<string>()
    for (const step of paw.steps) {
      const sessions = stepSessions(step)
      const where = `${paw.id}:${step.key}`
      expect(sessions.length, where).toBeGreaterThanOrEqual(minimum[step.key]!)
      const byKey = new Map(step.exercises.map((q) => [q.key, q]))
      for (const session of sessions) {
        // Batas bawah mengikuti MIN_SESSION = 6 (sessions.py) dan Pedoman G44 (sesi lebih pendek daripada diisi soal lama).
        expect(session.exercises.length, where).toBeGreaterThanOrEqual(6)
        expect(session.exercises.length, where).toBeLessThanOrEqual(17)
        const types = session.exercises.map((key) => typeOf(byKey.get(key)!))
        types.slice(1).forEach((type, index) => expect(type, where).not.toBe(types[index]))
        for (const key of session.exercises) {
          expect(seen.has(key), `${where}: ${key}`).toBe(false)
          seen.add(key)
        }
      }
    }
  }
})

test('sesi Paw: bukti lama selesai dihitung semua sesi, sesi tengah tidak menyelesaikan jari', () => {
  const { progress } = initialState()
  expect(pawSessionsDone(progress, 'one', 'paw-03')).toBe(0)
  progress.lessons['paw-03:one'] = {
    completedAt: null,
    bestAccuracy: 1,
    timesCompleted: 0,
    sessionsDone: 2,
  }
  expect(pawSessionsDone(progress, 'one', 'paw-03')).toBe(2)
  progress.lessons['paw-01:one'] = {
    completedAt: Date.now(),
    bestAccuracy: 1,
    timesCompleted: 1,
    sessionsDone: 1,
  }
  expect(pawSessionsDone(progress, 'one')).toBe(Infinity)
})

test('soal tambahan sesi jadi soal pemutar dengan jawaban yang benar', () => {
  const drills = paws.flatMap((paw) =>
    paw.steps.flatMap((step) => step.exercises.filter((q) => q.kind === 'drill')),
  )
  expect(drills.length).toBeGreaterThan(500)
  const local = (text: { id: string }) => text.id
  for (const drill of drills as unknown as Parameters<typeof drillQuestion>[0][]) {
    const question = drillQuestion(drill, local, drill.words, 1)
    expect(question).toMatchObject({ id: drill.key, type: drill.type })
    if ('choices' in question && drill.choices) {
      expect(question.choices).toContain(question.answer)
      expect(new Set(question.choices).size).toBe(question.choices.length)
    }
  }
})
