import { expect, test } from './base.ts'
import itemsJson from '../../content/items.json' with { type: 'json' }
import stagesJson from '../../content/stages.json' with { type: 'json' }
import unitFU1 from '../../content/units/f-u1.json' with { type: 'json' }
import unitFU3 from '../../content/units/f-u3.json' with { type: 'json' }
import type { Course, Item, Question } from '../../src/domain/content.ts'
import { allUnits } from '../../src/domain/courseView.ts'
import type { ProgressDoc } from '../../src/domain/progressModel.ts'
import { mixLessonSession } from '../../src/domain/sessionMix.ts'
import { newSrsItem, type SrsItem } from '../../src/domain/srs.ts'
import { activeSrs, restedItems, taughtBefore } from '../../src/domain/taught.ts'

const course = stagesJson as unknown as Course
const dictionary = Object.fromEntries((itemsJson as Item[]).map((item) => [item.id, item]))
const NOW = 1_800_000_000_000
const OLD = ['vocab:atarashii', 'vocab:eiga', 'vocab:hai']

/** Akun lama: hafalan berisi kata Fukuoka lama yang jatuh tempo. */
function oldSrs(): Record<string, SrsItem> {
  return Object.fromEntries(
    OLD.map((id) => [id, { ...newSrsItem(NOW - 5 * 86_400_000), due: NOW - 1 }]),
  )
}

function progressUntil(unitId: string, legacy: boolean): ProgressDoc {
  const lessons: ProgressDoc['lessons'] = {}
  for (const unit of allUnits(course)) {
    if (unit.id === unitId) break
    for (const lesson of unit.lessons)
      lessons[lesson.id] = {
        completedAt: NOW - 1000,
        bestAccuracy: 1,
        timesCompleted: 1,
        sessionsDone: lesson.sessions,
        ...(legacy ? { fromLegacy: true } : { xpEarned: 10 }),
      }
  }
  return { lessons, units: {}, placement: null, guestLessonUsed: false }
}

function mixAt(
  unit: { lessons: { id: string; sessions: { questions: unknown[] }[] }[] },
  progress: ProgressDoc,
) {
  const lesson = unit.lessons[0]!
  const questions = lesson.sessions[0]!.questions as Question[]
  const pool = unit.lessons.flatMap((l) => l.sessions.flatMap((s) => s.questions)) as Question[]
  const before = taughtBefore(course, lesson.id)!
  const srs = activeSrs(oldSrs(), restedItems(course, progress))
  const allowed = (id: string) => !/^(vocab|pattern):/.test(id) || before.has(id)
  return mixLessonSession(questions, srs, dictionary, NOW, undefined, undefined, pool, allowed)
}

test('akun lama di f-u1-l1: nol sisipan, kata lama diistirahatkan', () => {
  expect(taughtBefore(course, 'f-u1-l1')!.size).toBe(0)
  const progress = progressUntil('f-u1', false)
  const result = mixAt(unitFU1, progress)
  expect(result.refreshed).toBe(0)
  const used = result.questions.flatMap((q) => q.items)
  for (const id of OLD) expect(used).not.toContain(id)
  // Semua kata lama diistirahatkan, data hafalannya tetap utuh.
  const srs = oldSrs()
  expect(Object.keys(activeSrs(srs, restedItems(course, progress)))).toEqual([])
  expect(Object.keys(srs)).toEqual(OLD)
})

test('akun lama di f-u3: hai boleh disisipkan, atarashii dan eiga tidak', () => {
  const before = taughtBefore(course, 'f-u3-l1')!
  expect(before.has('vocab:hai')).toBe(true)
  expect(before.has('vocab:atarashii')).toBe(false)
  const rested = restedItems(course, progressUntil('f-u3', false))
  expect(Object.keys(activeSrs(oldSrs(), rested))).toEqual(['vocab:hai'])
  const result = mixAt(unitFU3, progressUntil('f-u3', false))
  const refreshedItems = result.questions.filter((q) => /^r\d+-/.test(q.id)).flatMap((q) => q.items)
  expect(refreshedItems).not.toContain('vocab:atarashii')
  expect(refreshedItems).not.toContain('vocab:eiga')
})

test('posisi: pelajaran selesai karena migrasi dihitung sampai celah pertama', () => {
  // Fukuoka selesai karena migrasi sampai f-u3: hai (f-u2) aktif, atarashii (kota lain) tetap istirahat.
  const rested = restedItems(course, progressUntil('f-u3', true))
  expect(Object.keys(activeSrs(oldSrs(), rested))).toEqual(['vocab:hai'])
  // Celah di depan menahan posisi: f-u1-l2 belum selesai, jadi butir f-u2 belum dianggap diajarkan.
  const gap = progressUntil('f-u3', true)
  delete gap.lessons['f-u1-l2']
  expect(Object.keys(activeSrs(oldSrs(), restedItems(course, gap)))).toEqual([])
})

test('pengguna di Hiroshima: semua kata Fukuoka aktif', () => {
  const units = allUnits(course)
  const hiroshima = units.find((unit) => !unit.id.startsWith('f-'))!
  const rested = restedItems(course, progressUntil(hiroshima.id, true))
  const fukuoka = units.filter((unit) => unit.id.startsWith('f-')).flatMap((unit) => unit.items)
  expect(fukuoka.length).toBeGreaterThan(100)
  expect(fukuoka.filter((id) => rested.has(id))).toEqual([])
  expect(rested.has('vocab:atarashii')).toBe(true)
})
