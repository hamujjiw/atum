import { readFileSync } from 'node:fs'
import { expect, test } from './base.ts'
import { passMemoryHint } from './helpers'
import { accountState, seedAccount, type Account } from './accounts.ts'
import stages from '../../content/stages.json' with { type: 'json' }
import items from '../../content/items.json' with { type: 'json' }
import type { Course, Item, Question, UnitContent } from '../../src/domain/content.ts'
import { allUnits } from '../../src/domain/courseView.ts'
import { buildReviewQuestions } from '../../src/domain/reviewQuestions.ts'
import { buildPractice, buildUnitPractice, PRACTICE_KINDS } from '../../src/domain/practice.ts'
import { buildFlashDeck } from '../../src/domain/flash.ts'
import { mixLessonSession } from '../../src/domain/sessionMix.ts'
import { diversifyLesson, varyLesson } from '../../src/domain/sessionVariety.ts'
import { activeSrs, taughtBefore, taughtItems } from '../../src/domain/taught.ts'
import { migrate } from '../../src/services/local/store.ts'

const course = stages as unknown as Course
const dictionary = Object.fromEntries((items as Item[]).map((i) => [i.id, i]))
const NOW = 1_800_000_000_000
const foreign = [
  'vocab:amerika',
  'vocab:misoshiru',
  'vocab:atarashii',
  'vocab:eiga',
  'retired:item',
]
const due = { lvl: 2, due: NOW - 1, ok: 3, ng: 0, last: NOW - 86_400_000 }
const units = Array.from(
  { length: 4 },
  (_, i) =>
    JSON.parse(
      readFileSync(new URL(`../../content/units/f-u${i + 1}.json`, import.meta.url), 'utf8'),
    ) as UnitContent,
)

function assertWithin(questions: Question[], allowed: Set<string>) {
  const allowedItems = [...allowed].flatMap((id) => (dictionary[id] ? [dictionary[id]!] : []))
  for (const q of questions) {
    for (const id of q.items) expect(allowed.has(id), `${q.id}: ${id}`).toBe(true)
    if ('choices' in q)
      for (const choice of q.choices) {
        const matches = Object.values(dictionary).filter(
          (i) => i.jp === choice || (q.type === 'L03' && i.meaning === choice),
        )
        if (matches.length)
          expect(
            allowedItems.some((i) => i.jp === choice || i.meaning === choice),
            `${q.id}: outside-path choice ${choice}`,
          ).toBe(true)
      }
  }
}

function seeded<T>(seed: number, run: () => T): T {
  const random = Math.random
  Math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  try {
    return run()
  } finally {
    Math.random = random
  }
}

for (const account of ['new', 'migrated'] as Account[]) {
  test(`exact f-u1-l2 session 1 has no future distractors — ${account}`, () => {
    const state = migrate(accountState(account, NOW), NOW)
    state.progress.lessons['f-u1-l1'] = {
      sessionsDone: 2,
      completedAt: NOW,
      bestAccuracy: 1,
      timesCompleted: 1,
    }
    for (const id of units[0]!.lessons[0]!.sessions.flatMap((s) =>
      s.questions.flatMap((q) => q.items),
    ))
      state.srs.items[id] = { ...due }
    const active = activeSrs(course, state.progress, state.srs.items)
    const before = taughtBefore(course, 'f-u1-l2')!
    const session = units[0]!.lessons[1]!.sessions[0]!
    console.log(
      'EXACT_POSITION',
      account,
      'doumo active',
      !!active['vocab:doumo'],
      'doumo before lesson',
      before.has('vocab:doumo'),
      'doumo fallback',
      session.questions.flatMap((q) => q.items).includes('vocab:doumo'),
    )
    let inserts = 0
    for (let run = 1; run <= 64; run++) {
      const mixed = seeded(run, () =>
        mixLessonSession(
          session.questions,
          active,
          dictionary,
          NOW,
          undefined,
          () => true,
          [],
          (id) => before.has(id),
        ),
      )
      const introduced = new Set(before)
      for (const q of mixed.questions) {
        if (/^r\d+-/.test(q.id)) {
          assertWithin([q], introduced)
          inserts++
        } else for (const id of q.items) introduced.add(id)
      }
    }
    expect(inserts).toBeGreaterThan(0)
  })
  test(`every refresh choice respects its introduction point, 32 seeds per session — ${account}`, () => {
    const state = migrate(accountState(account, NOW), NOW)
    let checked = 0,
      sessions = 0
    const formats = new Set<string>()
    for (const [unitIndex, unit] of units.entries())
      for (const lesson of unit.lessons) {
        const before = taughtBefore(course, lesson.id)!
        for (const [sessionIndex, session] of lesson.sessions.entries()) {
          for (const id of [...Object.keys(state.srs.items), ...foreign])
            state.srs.items[id] = { ...due }
          const active = activeSrs(course, state.progress, state.srs.items)
          const earlier = lesson.sessions
            .slice(0, sessionIndex)
            .flatMap((s) => s.questions.flatMap((q) => q.items))
          const eligible = Object.fromEntries(
            Object.entries(active).filter(([id]) => before.has(id)),
          )
          const known = new Set([...Object.keys(eligible), ...earlier])
          const pool = [units[unitIndex - 1], unit].flatMap(
            (u) => u?.lessons.flatMap((l) => l.sessions.flatMap((s) => s.questions)) ?? [],
          )
          for (let seed = 1; seed <= 32; seed++)
            seeded(seed, () => {
              const varied = varyLesson(
                diversifyLesson(session.questions, pool, known, () => true),
                known,
                () => true,
              )
              const mixed = mixLessonSession(
                varied,
                active,
                dictionary,
                NOW,
                undefined,
                () => true,
                pool,
                (id) => before.has(id),
                earlier,
              )
              const introduced = new Set([...before, ...earlier])
              for (const q of mixed.questions) {
                if (/^r\d+-/.test(q.id)) {
                  assertWithin([q], introduced)
                  for (const id of q.items)
                    expect(
                      before.has(id),
                      `${lesson.id} s${sessionIndex + 1}, seed ${seed}: ${id}`,
                    ).toBe(true)
                  checked++
                  formats.add(q.type)
                } else for (const id of q.items) introduced.add(id)
              }
            })
          for (const q of session.questions)
            for (const id of q.items) state.srs.items[id] ??= { ...due }
          state.progress.lessons[lesson.id] = {
            completedAt: sessionIndex + 1 === lesson.sessions.length ? NOW : null,
            sessionsDone: sessionIndex + 1,
            bestAccuracy: 1,
            timesCompleted: 1,
          }
          sessions++
        }
      }
    expect(sessions).toBe(32)
    expect(checked).toBeGreaterThan(0)
    expect(formats.has('L02')).toBe(true)
    expect(formats.has('L03')).toBe(true)
    expect(formats.has('L04')).toBe(true)
    console.log(
      'TEMPORAL_CHOICES',
      account,
      sessions,
      'sessions x 32 seeds;',
      checked,
      'inserts; formats',
      [...formats].sort().join(','),
    )
  })
  for (const scenario of [
    'unanswered collision',
    'Kata refresh answer',
    'saved collision',
  ] as const) {
    test(`SRS write isolation: ${scenario} — ${account}`, async ({ page }) => {
      const state = migrate(accountState(account))
      state.progress.lessons['f-u1-l1'] = {
        sessionsDone: 2,
        completedAt: Date.now(),
        bestAccuracy: 1,
        timesCompleted: 1,
      }
      const old = { ...due, due: Date.now() - 1000 }
      state.srs.items = { 'vocab:amerika': { ...old, lvl: 5 }, 'kana:hira:a': { ...old } }
      state.srs.words = {
        'vocab:amerika': { ...old, lvl: 1, due: Date.now() + 86400000 },
        'vocab:ohayou': { ...old },
      }
      await seedAccount(page, state)
      await page.goto('/ulangan')
      await page.evaluate(async (scenario) => {
        const path = '/src/services/local/progressService.ts'
        const { progressService } = await import(path)
        if (scenario === 'unanswered collision')
          await progressService.completeReview({
            answers: [{ itemId: 'kana:hira:a', correct: true }],
            durationMs: 1000,
          })
        if (scenario === 'Kata refresh answer')
          await progressService.completeLesson({
            unitId: 'f-u1',
            lessonId: 'f-u1-l2',
            sessionsTotal: 2,
            accuracy: 1,
            perfect: true,
            itemIds: [],
            answers: [{ itemIds: ['vocab:ohayou'], correct: true }],
            durationMs: 1000,
          })
        if (scenario === 'saved collision') await progressService.saveWord('vocab:amerika')
      }, scenario)
      const after = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
      if (scenario === 'unanswered collision')
        expect(after.srs.items['vocab:amerika']).toEqual(state.srs.items['vocab:amerika'])
      if (scenario === 'Kata refresh answer') {
        expect(after.srs.words['vocab:ohayou'].due).toBeGreaterThan(Date.now())
        expect(after.srs.items['vocab:ohayou']).toBeUndefined()
      }
      if (scenario === 'saved collision')
        expect(
          activeSrs(course, after.progress, after.srs.items, after.srs.words)['vocab:amerika']!.due,
        ).toBeLessThanOrEqual(Date.now())
    })
  }

  test(`letter-saved words stay active, unmarked legacy words stay rested — ${account}`, async ({
    page,
  }) => {
    const state = accountState(account)
    state.srs.items['vocab:amerika'] = { ...due }
    state.srs.items['vocab:misoshiru'] = { ...due }
    await seedAccount(page, state)
    await page.goto('/ulangan')
    await expect(page.getByRole('button', { name: 'Dengar アメリカ', exact: true })).toHaveCount(0)
    await page.evaluate(async () => {
      const path = '/src/services/local/progressService.ts'
      const { progressService } = await import(path)
      await progressService.saveWord('vocab:amerika')
    })
    await expect(page.getByRole('button', { name: 'Dengar アメリカ', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Dengar みそしる', exact: true })).toHaveCount(0)
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
    expect(activeSrs(course, saved.progress, saved.srs.items)['vocab:amerika']?.savedFrom).toBe(
      'letter',
    )
    await page.evaluate(async () => {
      const path = '/src/services/local/progressService.ts'
      const { progressService } = await import(path)
      await progressService.completeReview({
        answers: [{ itemId: 'vocab:amerika', correct: true }],
        durationMs: 1000,
      })
    })
    await page.reload()
    await expect(page.getByRole('button', { name: 'Dengar アメリカ', exact: true })).toBeVisible()
    const reviewed = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
    expect(reviewed.srs.items['vocab:amerika'].savedFrom).toBe('letter')
    expect(reviewed.srs.items['vocab:amerika'].lvl).toBe(3)
  })

  test(`independent learning, focus, played lessons and placement stay active — ${account}`, async ({
    page,
  }) => {
    const state = migrate(accountState(account, NOW), NOW)
    const focus = course.focus![0]!
    const focusWord = focus.items.find((id) => dictionary[id]?.type === 'vocab')!
    state.progress.units[focus.id] = { status: 'completed' }
    state.progress.lessons['f-u3-l1'] = {
      sessionsDone: 1,
      completedAt: null,
      bestAccuracy: 1,
      timesCompleted: 0,
    }
    state.srs.items = {
      'kana:hira:a': { ...due },
      'kanji:一': { ...due },
      [focusWord]: { ...due },
      'vocab:amerika': { ...due, savedFrom: 'letter' },
    }
    state.srs.words = {
      'vocab:amerika': { ...due, lvl: 1 },
      'vocab:konnichiwa': { ...due },
      'vocab:ohayou': { ...due },
      'vocab:konbanwa': { ...due },
    }
    const active = activeSrs(course, state.progress, state.srs.items, state.srs.words)
    for (const id of ['kana:hira:a', 'kanji:一', focusWord, 'vocab:amerika'])
      expect(active[id]).toBeDefined()
    expect(taughtItems(course, state.progress).has('vocab:hajimemashite')).toBe(true)
    const placed = structuredClone(state.progress)
    placed.units['f-u1'] = { status: 'completed' }
    placed.placement = { result: 'f-u2', takenAt: NOW }
    expect(activeSrs(course, placed, { 'vocab:ohayou': due })['vocab:ohayou']).toBeDefined()
    for (const entry of [...Object.values(state.srs.items), ...Object.values(state.srs.words)])
      entry.due = Date.now() - 1
    await seedAccount(page, state)
    await page.goto('/ulangan')
    await expect(page.getByRole('button', { name: 'Dengar アメリカ', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Mulai ulangan', exact: true })).toBeVisible()
    await page.evaluate(async () => {
      const path = '/src/services/local/progressService.ts'
      const { progressService } = await import(path)
      await progressService.completeReview({
        answers: [{ itemId: 'vocab:amerika', correct: true }],
        durationMs: 1000,
      })
    })
    const after = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
    expect(after.srs.words['vocab:amerika'].lvl).toBe(2)
    expect(after.srs.items['vocab:amerika'].lvl).toBe(3)
    expect(after.srs.items['vocab:amerika'].savedFrom).toBe('letter')
  })

  test(`rested old word is introduced in the lesson — ${account}`, async ({ page }) => {
    const state = migrate(accountState(account))
    state.demo.admin = true
    state.progress.lessons['f-u1-l1'] = {
      sessionsDone: 2,
      completedAt: Date.now(),
      bestAccuracy: 1,
      timesCompleted: 1,
    }
    state.progress.lessons['f-u1-l2'] = {
      sessionsDone: 1,
      completedAt: null,
      bestAccuracy: 1,
      timesCompleted: 0,
    }
    state.srs.items['vocab:matane'] = { ...due }
    await seedAccount(page, state)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/pelajaran/f-u1-l2?sesi=2')
    // Soal huruf baru di pelajaran memilih kana yang didengar, tanpa romaji (Batas romaji, Keputusan bagian 1).
    for (const answer of ['ま', 'ね', 'リ']) {
      await page.getByRole('button', { name: 'Oke, sudah kenal', exact: true }).click()
      await passMemoryHint(page)
      await page
        .getByRole('group', { name: 'Jawabanmu', exact: true })
        .getByRole('button', { name: answer, exact: true })
        .click()
      await page.getByRole('button', { name: 'Periksa', exact: true }).click()
      await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    }
    await expect(page.getByText('Kata baru', { exact: true })).toBeVisible()
    await expect(page.getByRole('tooltip').filter({ hasText: 'sampai nanti' })).toBeVisible()
  })

  test(`Review only taught items — ${account}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    const state = accountState(account)
    for (const id of foreign) state.srs.items[id] = { ...due, due: Date.now() - 1 }
    await seedAccount(page, state)
    await page.goto('/ulangan')
    await expect(page.getByRole('heading', { name: 'Ulangan', exact: true })).toBeVisible()
    await expect(page.locator('[lang="ja"]').filter({ hasText: /アメリカ|みそしる/ })).toHaveCount(
      0,
    )
    await expect(page.getByRole('button', { name: 'Mulai ulangan', exact: true })).toHaveCount(0)
    await page.goto('/ulangan/sesi')
    await expect(page).toHaveURL(/\/ulangan$/)
    const before = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
    for (const id of foreign) expect(before.srs.items[id]).toBeDefined()
    // A completed current lesson releases its stored items; previewing future lessons does not.
    await page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('atum:v1')!)
      state.progress.lessons['f-u1-l1'] = {
        sessionsDone: 2,
        completedAt: Date.now(),
        bestAccuracy: 1,
        timesCompleted: 1,
      }
      state.srs.items['vocab:ohayou'] = {
        lvl: 2,
        due: Date.now() - 1,
        ok: 3,
        ng: 0,
        last: Date.now() - 86400000,
      }
      localStorage.setItem('atum:v1', JSON.stringify(state))
    })
    await page.reload()
    await expect(page.getByRole('button', { name: 'Mulai ulangan', exact: true })).toHaveCount(
      account === 'migrated' ? 1 : 0,
    )
    await expect(page.locator('[lang="ja"]').filter({ hasText: /アメリカ|みそしる/ })).toHaveCount(
      0,
    )
  })

  test(`active items, gaps and Hiroshima — ${account}`, () => {
    const state = migrate(accountState(account, NOW), NOW)
    for (const id of foreign) state.srs.items[id] = { ...due }
    const original = structuredClone(state.srs)
    expect(activeSrs(course, state.progress, state.srs.items)).toEqual({})
    // Migration completions after the first unfinished lesson cannot move position past the gap.
    state.progress.lessons['f-u3-l1'] = {
      completedAt: NOW,
      sessionsDone: 2,
      bestAccuracy: 1,
      timesCompleted: 1,
      fromLegacy: true,
    }
    expect(activeSrs(course, state.progress, state.srs.items)).toEqual({})
    for (const unit of allUnits(course).filter((u) => u.id.startsWith('f-'))) {
      for (const lesson of unit.lessons)
        state.progress.lessons[lesson.id] = {
          completedAt: NOW,
          sessionsDone: lesson.sessions,
          bestAccuracy: 1,
          timesCompleted: 1,
          fromLegacy: account === 'migrated',
        }
      for (const id of unit.items) state.srs.items[id] ??= { ...due }
    }
    const active = activeSrs(course, state.progress, state.srs.items)
    for (const unit of allUnits(course).filter((u) => u.id.startsWith('f-')))
      for (const id of unit.items) expect(active[id], id).toEqual(state.srs.items[id])
    expect(active['retired:item']).toBeUndefined()
    expect(active['vocab:atarashii']).toBeUndefined()
    for (const [id, entry] of Object.entries(original.items))
      expect(state.srs.items[id]).toEqual(entry)
  })

  test(`f-u1..f-u4 every session: refresh targets and choices are taught — ${account}`, () => {
    const state = migrate(accountState(account, NOW), NOW)
    let sessions = 0,
      inserted = 0
    for (const unit of units)
      for (const lesson of unit.lessons) {
        const own = new Set(lesson.sessions.flatMap((s) => s.questions.flatMap((q) => q.items)))
        for (const session of lesson.sessions) {
          // Both accounts are stressed with due old SRS, including words absent from the migration table.
          for (const id of [...Object.keys(state.srs.items), ...foreign])
            state.srs.items[id] = { ...due }
          const active = activeSrs(course, state.progress, state.srs.items)
          const taught = taughtItems(course, state.progress)
          const allowed = new Set([...taught, ...own])
          const mixed = mixLessonSession(
            session.questions,
            active,
            dictionary,
            NOW,
            undefined,
            () => true,
            [],
            (id) => taught.has(id),
          )
          assertWithin(mixed.questions, allowed)
          for (const id of own)
            if (!taught.has(id)) {
              const first = session.questions.find((q) => q.items.includes(id))
              if (first)
                expect(
                  mixed.questions.find((q) => q.items.includes(id))?.id,
                  `first introduction must precede testing: ${id}`,
                ).toBe(first.id)
            }
          for (const q of mixed.questions.filter((q) => /^r\d+-/.test(q.id))) {
            for (const id of q.items)
              expect(taught.has(id), `introduced before refresh: ${id}`).toBe(true)
            inserted++
          }
          for (const q of session.questions)
            for (const id of q.items) state.srs.items[id] ??= { ...due }
          sessions++
        }
        state.progress.lessons[lesson.id] = {
          completedAt: NOW,
          sessionsDone: lesson.sessions.length,
          bestAccuracy: 1,
          timesCompleted: 1,
        }
      }
    expect(sessions).toBe(32)
    expect(inserted).toBeGreaterThan(0)
    console.log('ACTIVE_PATH', account, sessions, 'sessions;', inserted, 'safe review inserts')
  })

  test(`review, practice, flash: no dictionary fallback or untaught pattern sentence — ${account}`, () => {
    for (let i = 0; i < 100; i++) {
      const questions = buildReviewQuestions(
        ['vocab:ohayou'],
        { 'vocab:ohayou': { ...due, lvl: 3 } },
        dictionary,
      )
      expect(questions).toHaveLength(1)
      expect(questions[0]?.type).toBe('L07')
    }
    const state = migrate(accountState(account, NOW), NOW)
    for (const unit of course.stages[0]!.units.slice(0, 4))
      state.progress.units[unit.id] = { status: 'completed' }
    for (const id of [...taughtItems(course, state.progress), ...foreign])
      state.srs.items[id] = { ...due }
    const active = activeSrs(course, state.progress, state.srs.items)
    const allowed = new Set(Object.keys(active))
    for (const kind of PRACTICE_KINDS)
      assertWithin(
        buildPractice(kind, active, dictionary, NOW, () => true),
        allowed,
      )
    assertWithin(
      buildFlashDeck(active, dictionary, 'all', () => true),
      allowed,
    )
    assertWithin(
      buildUnitPractice([...allowed], active, dictionary, [], NOW, () => true),
      allowed,
    )
    const id = 'vocab:ohayou'
    for (let i = 0; i < 20; i++) {
      const questions = buildReviewQuestions([id], { [id]: due }, dictionary, () => true)
      assertWithin(questions, new Set([id]))
      expect(questions).toHaveLength(0)
    }
    expect(buildReviewQuestions(['vocab:misoshiru'], {}, dictionary)).toEqual([])
    const fallback = buildReviewQuestions(
      [id],
      { [id]: due },
      dictionary,
      () => true,
      [],
      ['vocab:konnichiwa'],
    )
    assertWithin(fallback, new Set([id, 'vocab:konnichiwa']))
    expect(fallback).toEqual([])
    const fullFallback = ['vocab:konnichiwa', 'vocab:konbanwa', 'vocab:oyasuminasai']
    for (const lvl of [1, 2, 3]) {
      for (let i = 0; i < 20; i++) {
        const questions = buildReviewQuestions(
          [id],
          { [id]: { ...due, lvl } },
          dictionary,
          () => true,
          [],
          fullFallback,
        )
        expect(questions).toHaveLength(1)
        assertWithin(questions, new Set([id, ...fullFallback]))
        for (const question of questions)
          if ('choices' in question) {
            expect(question.choices).toHaveLength(4)
            expect(new Set(question.choices).size).toBe(4)
          }
      }
    }
    expect(
      buildReviewQuestions(['pattern:san'], { 'pattern:san': due }, dictionary, undefined, [
        {
          id: 'unsafe',
          type: 'L06',
          prompt: { id: 'Saya adalah orang Amerika.' },
          tokens: ['わたし', 'は', 'アメリカ', 'じん', 'です'],
          items: ['pattern:san', 'vocab:amerika'],
        },
      ]),
    ).toEqual([])
  })
}
