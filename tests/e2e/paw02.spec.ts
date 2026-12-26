import type { Card } from '../../src/domain/content'
import { sessionQuestions, stepSessions } from '../../src/domain/pawDrill'
import { buildInterleavedCards } from '../../src/domain/pawInterleave'
import { paw02Questions } from '../../src/screens/lesson/pawQuestions'
import { dialogName } from './dialogName.ts'
import { answerDrill, leaveSummary } from './pawDrill'
import { expect, test, type Page } from './base'
import { passMemoryHint } from './helpers'
import { accountState } from './accounts'
import {
  gradePaw02Write,
  paw02,
  paw02Carriers,
  paw02StepItemIds,
  paw02WordId,
  paw02Words,
  type Paw02Step,
} from '../../src/domain/paw02'
import { KANJI_READ_LEVEL, newSrsItem } from '../../src/domain/srs'

type Paw02Card = Paw02Step['cards'][number]
type Paw02CardUnit =
  | { card: Card; kind: 'word'; key: string }
  | { card: Card; kind: 'pattern'; source: Extract<Paw02Card, { pattern: unknown }> }
  | { card: Card; kind: 'carrier'; carrier: string }

function buildPaw02Schedule(
  step: Paw02Step,
  session: ReturnType<typeof stepSessions<Paw02Card>>[number],
) {
  const stepQuestions = paw02Questions(step)
  const cardUnits: Paw02CardUnit[] = session.cards.flatMap<Paw02CardUnit>((card) => {
    if ('words' in card) {
      return card.words.map((key) => ({
        card: { kind: 'word', itemId: paw02WordId(key) },
        kind: 'word',
        key,
      }))
    }
    if ('pattern' in card) {
      return [
        {
          card: {
            kind: 'pattern',
            title: card.title,
            body: card.body.id,
            inline: true,
            examples: card.examples.map(({ jp, meaning }) => ({
              jp,
              meaning: meaning.id,
              audioText: jp,
            })),
          },
          kind: 'pattern',
          source: card,
        },
      ]
    }
    return [
      {
        card: { kind: 'word', itemId: `kanji:${paw02Carriers[card.carrier]!.char}` },
        kind: 'carrier',
        carrier: card.carrier,
      },
    ]
  })
  const schedule = buildInterleavedCards(
    cardUnits.map((unit) => unit.card),
    sessionQuestions(stepQuestions, session.exercises),
  )
  return {
    schedule,
    unitByCard: new Map<Card, Paw02CardUnit>(cardUnits.map((unit) => [unit.card, unit])),
  }
}

const path = '/pelajaran/paw-02'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const answers: Record<string, string> = {
  'relation-guided': 'リナさんは私の友達です。',
  'also-guided': '僕も大学生です',
  'ask-transfer': '先生ですか？',
  'relation-transfer': 'わたし の 妹 です。',
  'palm-ask': 'がくせいですか',
  'palm-relation': '私の姉です',
  'palm-also': 'ともだちも学生です',
  'review-ask': 'せんせいですか？',
  'review-relation': 'わたしの弟です',
  'review-also': '私も教師です',
}

test('Paw 02 gates access on Paw 01 production, not a legacy lesson', async ({ page }) => {
  const state = accountState('migrated')
  await page.addInitScript((data) => localStorage.setItem('atum:v1', JSON.stringify(data)), state)
  await page.goto(path)
  await expect(
    page.getByRole('heading', { name: 'Selesaikan telapak Kenalkan diri dulu.' }),
  ).toBeVisible()
  await button(page, 'Kenalkan diri').click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-01$/)
})

test('Paw 02 omits ruby on a carrier the learner already knows', async ({ page }) => {
  const state = accountState('new')
  for (const key of ['paw-01:palm', 'paw-02:one', 'paw-02:two', 'paw-02:three']) {
    state.progress.lessons[key] = {
      completedAt: Date.now(),
      sessionsDone: 1,
      timesCompleted: 1,
      bestAccuracy: 1,
    }
  }
  const step = paw02.steps.find(({ key }) => key === 'four')!
  const sessions = stepSessions(step)
  const index = sessions.findIndex(({ cards }) =>
    cards.some((card) => 'carrier' in card && paw02Carriers[card.carrier]!.char === '国'),
  )
  state.progress.lessons['paw-02:four'] = {
    completedAt: null,
    sessionsDone: index,
    timesCompleted: 0,
    bestAccuracy: 1,
  }
  const now = Date.now()
  for (const earlier of sessions.slice(0, index)) {
    for (const id of paw02StepItemIds({ ...step, cards: earlier.cards })) {
      state.srs.items[id] = newSrsItem(now)
    }
  }
  state.srs.items['kanji:国'] = { ...newSrsItem(now), lvl: KANJI_READ_LEVEL }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript((data) => localStorage.setItem('atum:v1', JSON.stringify(data)), state)
  await page.goto(path)
  const session = sessions[index]!
  const { schedule, unitByCard } = buildPaw02Schedule(step, session)
  let checkedCountry = false
  const playSlot = async (slot: number) => {
    for (const item of schedule.get(slot) ?? []) {
      const unit = unitByCard.get(item)!
      if (unit.kind === 'word') {
        await expect(page.getByText(paw02Words[unit.key]!.jp, { exact: true })).toBeVisible()
        await button(page, 'Lanjut').click()
      } else if (unit.kind === 'carrier' && paw02Carriers[unit.carrier]!.char !== '国') {
        await expect(page.locator('ruby rt').first()).toHaveText(/\S/)
        await button(page, 'Lanjut').click()
        await passMemoryHint(page)
      } else if (unit.kind === 'carrier') {
        await expect(page.getByText('国', { exact: true })).toBeVisible()
        await expect(page.locator('ruby rt')).toHaveCount(0)
        checkedCountry = true
        return
      } else {
        await button(page, 'Lanjut').click()
      }
    }
  }
  const exercises = session.exercises.map((key) =>
    step.exercises.find((entry) => entry.key === key)!,
  )
  for (const [questionIndex, q] of exercises.entries()) {
    await playSlot(questionIndex)
    if (checkedCountry) break
    if (q.kind === 'drill') {
      await answerDrill(page, q)
      await button(page, 'Periksa').click()
      await button(page, 'Lanjut').click()
      continue
    }
    if (q.kind === 'match') {
      for (const key of q.words) {
        const word = paw02Words[key]!
        await page
          .getByRole('button', { name: new RegExp(`^${[...word.jp].join('\\s*')}$`, 'u') })
          .click()
        await button(page, word.meaning.id).click()
      }
      await button(page, 'Lanjut').click()
      continue
    }
    if (q.kind === 'write') {
      await page.getByRole('textbox').fill(answers[q.key]!)
    } else if (q.kind === 'carrier') {
      await button(page, paw02Words[q.target]!.meaning.id).click()
    } else {
      await page
        .getByRole('button', {
          name: dialogName(q.choices[0]!.map(({ meaning }) => meaning.id)),
        })
        .click()
    }
    await button(page, 'Periksa').click()
    await button(page, 'Lanjut').click()
  }
  if (!checkedCountry && exercises.length === 0) await playSlot(0)
  expect(checkedCountry).toBe(true)
})

test('Paw 02: teach, understand, produce, and recall the next day', async ({ page }, info) => {
  test.setTimeout(150_000)
  const today = new Date()
  const state = accountState('new', today.getTime())
  state.auth = { status: 'linked', provider: 'email' }
  state.user!.settings.romaji = 'always'
  for (const key of ['one', 'two', 'three', 'four', 'palm']) {
    state.progress.lessons[`paw-01:${key}`] = {
      completedAt: today.getTime(),
      sessionsDone: 1,
      timesCompleted: 1,
      bestAccuracy: 1,
    }
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.setFixedTime(today)
  await page.addInitScript((data) => {
    if (!sessionStorage.getItem('paw-fixture')) {
      localStorage.setItem('atum:v1', JSON.stringify(data))
      sessionStorage.setItem('paw-fixture', '1')
    }
    Reflect.set(window, 'pawClips', 0)
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer) Reflect.set(window, 'pawClips', Reflect.get(window, 'pawClips') + 1)
      return start.apply(this, args)
    }
  }, state)
  await page.goto(path)
  const progress = () => page.getByRole('progressbar')
  const check = () => button(page, 'Periksa').click()
  const next = () => button(page, 'Lanjut').click()
  const capture = async (name: string) => {
    if (info.project.name !== 'webkit') return
    await page.evaluate(() => document.fonts.ready)
    expect(
      await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.scrollHeight,
      ]),
    ).toEqual([375, 660])
    await page.screenshot({
      animations: 'disabled',
      scale: 'css',
      path: info.outputPath(`${name}.png`),
    })
  }
  const saved = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).progress.lessons)
  let stepPosition = 0
  for (const step of paw02.steps)
    for (const [sessionIndex, session] of stepSessions(step).entries()) {
      if (step.key === 'review' && sessionIndex === 0) {
        await expect(page.getByRole('heading', { name: 'Besok kita ulang.' })).toBeVisible()
        await expect.poll(saved).not.toHaveProperty('paw-02:review')
        await capture('16-wait')
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)
        await page.clock.setFixedTime(tomorrow)
        await page.goto(path)
        await expect(
          page.getByRole('textbox', { name: 'Tanya: “Apakah kamu guru?”' }),
        ).toBeVisible()
        await capture('17-review')
      }
      const { schedule, unitByCard } = buildPaw02Schedule(step, session)
      const playCardSlot = async (slot: number) => {
        const batch = schedule.get(slot)
        if (!batch) return
        for (const item of batch) {
          const unit = unitByCard.get(item)!
          if (unit.kind === 'word') {
            await expect(page.getByText(paw02Words[unit.key]!.jp, { exact: true })).toBeVisible()
            if (unit.key === 'who') await capture('01-word')
            await next()
          } else if (unit.kind === 'pattern') {
            const card = unit.source
            await expect(page.getByRole('heading', { name: card.title })).toBeVisible()
            const speaker = button(page, `Dengarkan ${card.examples[0]!.jp}`)
            await expect(speaker).toBeVisible()
            if (card.pattern === 'ask') {
              const before = await page.evaluate(() => Reflect.get(window, 'pawClips'))
              await speaker.click()
              await expect
                .poll(() => page.evaluate(() => Reflect.get(window, 'pawClips')))
                .toBeGreaterThan(before)
              expect(
                await speaker.evaluate((element) => getComputedStyle(element).boxShadow),
              ).not.toBe('none')
            }
            await capture(
              { ask: '02', relation: '05', also: '08' }[card.pattern] + `-pattern-${card.pattern}`,
            )
            await next()
          } else {
            const carrier = paw02.carriers.find(({ word }) => word === unit.carrier)!
            await expect(page.getByRole('heading', { name: 'Kanji baru' })).toBeVisible()
            await expect(button(page, 'Dengarkan')).toHaveAttribute('title', 'Dengarkan')
            await expect(button(page, 'Putar pelan')).toHaveCount(0)
            await expect(
              page
                .locator('[lang="ja"]')
                .filter({ hasText: new RegExp([...carrier.jp].join('[ぁ-ゖ]*'), 'u') })
                .first(),
            ).toBeVisible()
            const example = page.getByText('Dipakai di', { exact: true })
            if (carrier.char === carrier.jp) {
              await expect(example).toHaveCount(0)
              if (carrier.word === 'person')
                await expect(page.locator('ruby rt')).toHaveText('ひと')
              if (carrier.word === 'country')
                await expect(page.locator('ruby rt')).toHaveText('くに')
            } else {
              await expect(example).toBeVisible()
              await expect(page.locator('ruby rt').first()).toHaveText('な')
              await expect(page.getByText('nama', { exact: true })).toHaveCount(1)
            }
            await capture(`10-kanji-${unit.carrier}`)
            await next()
            await passMemoryHint(page)
          }
        }
      }
      let retryLater: string | undefined
      let sessionDone = 0
      const sessionTotal = session.exercises.length
      for (const [questionIndex, q] of session.exercises
        .map((key) => step.exercises.find((entry) => entry.key === key)!)
        .entries()) {
        await playCardSlot(questionIndex)
        const progressValue = String(Math.round((100 * sessionDone++) / sessionTotal))
        await expect(progress()).toHaveAttribute('aria-valuenow', progressValue)
        await expect(page.locator('[lang="ja-Latn"]')).toHaveCount(0)
        if (q.kind === 'drill') {
          await answerDrill(page, q)
          await check()
          await next()
          continue
        }
        if (q.kind === 'listen' && q.focus === 'first') {
          await expect(
            page.getByRole('heading', { name: 'Apa kata pembicara pertama?' }),
          ).toBeVisible()
          await expect(button(page, 'Dengar pembicara 1')).toBeVisible()
          await expect(button(page, 'Dengar pembicara 2')).toBeVisible()
          const options = page.getByRole('group', { name: 'Jawabanmu' }).getByRole('button')
          await expect(options).toHaveCount(3)
          await page.evaluate(() => document.fonts.ready)
          for (const option of await options.all()) {
            await expect(option).not.toContainText('/')
            const lines = await option
              .locator('span')
              .last()
              .evaluate((element) => {
                const text = document.createRange()
                text.selectNodeContents(element)
                return new Set(Array.from(text.getClientRects(), ({ top }) => top)).size
              })
            expect(lines).toBe(1)
          }
        }
        if (q.key === 'relation-guided') {
          await expect(page.getByRole('textbox')).toHaveAccessibleDescription('Rina itu temanmu.')
          await expect(page.getByText('Rina itu temanmu.', { exact: true })).toBeVisible()
        }
        const screenshot = (
          {
            'ask-listen': '03-listen',
            'ask-read': '04-read',
            'ask-words': '04-match',
            'relation-read': '06-relation-read',
            'relation-guided': '07-write-relation',
            'also-guided': '09-write-also',
            'carrier-person': '11-read-kanji',
            'palm-ask': '14-palm',
            'palm-listen': '15-palm-listen',
          } as Record<string, string>
        )[q.key]
        if (screenshot) {
          const answersArea = page.locator(
            '[class*="centerExercises"] > div > :is([class*="typeField"], [role="group"][aria-label="Jawabanmu"], [class*="matchGrid"])',
          )
          if (await answersArea.count()) {
            const gap = await answersArea.evaluate(
              (el) =>
                el.getBoundingClientRect().top -
                el.previousElementSibling!.getBoundingClientRect().bottom,
            )
            expect(gap).toBeGreaterThanOrEqual(28)
          }
          await capture(screenshot)
        }
        if (q.kind === 'match') {
          for (const key of q.words) {
            const word = paw02Words[key]!
            await page
              .getByRole('button', { name: new RegExp(`^${[...word.jp].join('\\s*')}$`, 'u') })
              .click()
            await button(page, word.meaning.id).click()
          }
          await next()
          continue
        }
        if (q.kind === 'write') {
          const input = page.getByRole('textbox')
          if (q.key === 'relation-guided') {
            await input.fill('わたしはともだちです')
            await check()
            await expect(page.getByRole('status')).toContainText('の menghubungkan dua kata benda.')
            await expect(page.getByRole('status')).toContainText('わたしのともだちです')
            await expect(page.getByRole('status').locator('ruby')).toHaveCount(0)
            await capture('07-write-feedback')
            // Jawaban salah lanjut ke soal berikutnya dan diulang di akhir sesi.
            await next()
            sessionDone--
            retryLater = q.key
            continue
          }
          await input.fill(answers[q.key]!)
        } else if (q.kind === 'carrier') {
          const ruby = page.locator('ruby rt')
          const word = paw02Words[q.target]!
          if (q.target === 'country') await expect(ruby).toHaveText('くに')
          if (q.target === 'person') await expect(ruby).toHaveText('ひと')
          await button(page, word.meaning.id).click()
        } else {
          await page
            .getByRole('button', {
              name: dialogName(q.choices[0]!.map(({ meaning }) => meaning.id)),
            })
            .click()
        }
        await check()
        await expect(page.getByRole('status')).not.toContainText('Belum tepat.')
        await next()
        if (step.key === 'palm' && questionIndex === 0)
          await expect.poll(saved).not.toHaveProperty('paw-02:palm')
      }
      if (retryLater) {
        await expect(page.getByText('Yuk, ulangi yang tadi salah', { exact: true })).toBeVisible()
        await next()
        await expect(progress()).toHaveAttribute(
          'aria-valuenow',
          String(Math.round((100 * sessionDone) / sessionTotal)),
        )
        await page.getByRole('textbox').fill(answers[retryLater]!)
        await check()
        await expect(page.getByRole('status')).not.toContainText('Belum tepat.')
        await next()
      }
      await expect(page.getByText('Total XP', { exact: true })).toBeVisible()
      if (stepPosition++ === 3) await capture('13-summary')
      await leaveSummary(page)
    }
  await expect(page.getByRole('heading', { name: 'Paw 02 selesai!' })).toBeVisible()
  await expect.poll(saved).toHaveProperty('paw-02:review.sessionsDone', 1)
  await capture('18-complete')
})

test('Paw 02 grading distinguishes a statement, a relationship and “too”', () => {
  const [ask, relation, also] = ['palm-ask', 'palm-relation', 'palm-also'].map((key) =>
    paw02.steps.flatMap((step) => step.exercises).find((entry) => entry.key === key)!,
  )
  if (ask?.kind !== 'write' || relation?.kind !== 'write' || also?.kind !== 'write')
    throw new Error('Missing production prompts')
  expect(gradePaw02Write(ask, '大学生ですか？')).toBe('correct')
  expect(gradePaw02Write(ask, 'がくせいです')).toBe('ask')
  expect(gradePaw02Write(relation, 'リナさんは 私の姉です。')).toBe('correct')
  expect(gradePaw02Write(relation, 'あなたの姉です')).toBe('relation')
  expect(gradePaw02Write(also, '友達も学生です')).toBe('correct')
  expect(gradePaw02Write(also, '私の友達も学生です')).toBe('correct')
  expect(gradePaw02Write(also, 'わたしのともだちもがくせいです')).toBe('correct')
  expect(gradePaw02Write(also, '僕の友達も学生です')).toBe('correct')
  expect(gradePaw02Write(also, 'わたくしの友達も学生です')).toBe('correct')
  expect(gradePaw02Write(also, 'あなたの友達も学生です')).toBe('also')
  expect(gradePaw02Write(also, '私の妹も学生です')).toBe('also')
  expect(gradePaw02Write(also, '友達は学生です')).toBe('also')
  expect(gradePaw02Write(also, '友達も学生です。友達も先生です。')).toBe('clarify')
})

test('Paw 02 grading rejects extra clauses in a single-answer prompt', () => {
  const review = paw02.steps
    .flatMap((step) => step.exercises)
    .find((entry) => entry.key === 'review-also')
  if (review?.kind !== 'write') throw new Error('Missing review production prompt')
  expect(gradePaw02Write(review, '私も先生です。')).toBe('correct')
  expect(gradePaw02Write(review, '私も先生です。私は先生じゃないです')).toBe('clarify')
  expect(gradePaw02Write(review, '私は学生です。私も先生です')).toBe('clarify')
})
