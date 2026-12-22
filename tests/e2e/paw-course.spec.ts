import { expect, test, type Page } from './base'
import { dialogName } from './dialogName.ts'
import { accountState } from './accounts'
import type { Card } from '../../src/domain/content'
import { hasKanji } from '../../src/domain/hints'
import { MATCH_PAIRS } from '../../src/domain/matchPairs'
import {
  coursePawWordId,
  coursePawWords,
  gradeCoursePawWrite,
  type CoursePaw,
} from '../../src/domain/pawCourse'
// Tes memutar soal lengkap tiap Paw, bukan ringkasan indeks yang dimuat aplikasi sejak awal.
import { pawCourseFull as pawCourse } from '../../src/domain/pawCourseFull'
import { sessionQuestions, stepSessions } from '../../src/domain/pawDrill'
import { buildInterleavedCards } from '../../src/domain/pawInterleave'
import { pawReleased } from '../../src/domain/pawMap'
import { coursePawQuestions } from '../../src/screens/lesson/pawQuestions'
import { settled } from './helpers'
import { answerDrill, leaveSummary } from './pawDrill'

const N3_FIRST_PAW = 97

// PAW_VIEWPORT=360x640 memutar ulang Paw di HP terkecil yang didukung; bawaannya 375 x 660.
const [WIDTH, HEIGHT] = (process.env.PAW_VIEWPORT ?? '375x660').split('x').map(Number) as [
  number,
  number,
]
test.use({ viewport: { width: WIDTH, height: HEIGHT } })

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const only = process.env.PAW ? pawCourse.filter(({ id }) => id === process.env.PAW) : pawCourse

function fixture(paw: CoursePaw, now: number, admin = false) {
  const state = accountState('new', now)
  state.auth = { status: 'linked', provider: 'email' }
  if (admin) state.demo.admin = true
  for (const key of ['one', 'two', 'three', 'four', 'palm'])
    state.progress.lessons[`${paw.prev}:${key}`] = {
      completedAt: now,
      sessionsDone: 1,
      timesCompleted: 1,
      bestAccuracy: 1,
    }
  return state
}

for (const paw of only) {
  const path = `/pelajaran/${paw.id}`
  const released = pawReleased(paw.id, false)
  const writes = paw.steps.flatMap((step) => step.exercises).filter((q) => q.kind === 'write')
  const SOUND = { は: 'わ', を: 'お', へ: 'え' } as Record<string, string>
  const particleAt = (text: string) =>
    Math.max(...Object.keys(SOUND).map((p) => text.lastIndexOf(p)))
  const wrongParticle = (text: string) => {
    const at = particleAt(text)
    return `${text.slice(0, at)}${SOUND[text[at]!]}${text.slice(at + 1)}`
  }

  test(`${paw.id} is locked until the previous palm`, async ({ page }) => {
    const state = accountState('new')
    await page.addInitScript((data) => localStorage.setItem('atum:v1', JSON.stringify(data)), state)
    await page.goto(path)
    // Paw dari kota yang belum rilis (HIDDEN_CITIES / N2) menampilkan pesan belum rilis untuk pengguna biasa.
    const lockedHeading = released ? /^Selesaikan telapak/ : 'Paw ini belum rilis.'
    await expect(page.getByRole('heading', { name: lockedHeading })).toBeVisible()
  })

  test(`${paw.id} grades the pattern, not the exact string`, () => {
    for (const q of writes) {
      expect(gradeCoursePawWrite(q, q.example), q.key).toBe('correct')
      expect(gradeCoursePawWrite(q, `${q.example}。`), q.key).toBe('correct')
      expect(gradeCoursePawWrite(q, `${q.example}。${q.example}`), q.key).toBe('clarify')
      if (particleAt(q.example) >= 0)
        expect(gradeCoursePawWrite(q, wrongParticle(q.example)), q.key).toBe('particle')
    }
  })

  test(`${paw.id} accepts a possessive without repeating the noun`, () => {
    if (paw.id !== 'paw-03') return
    const review = writes.find(({ key }) => key === 'review-kono')!
    expect(gradeCoursePawWrite(review, 'そのえんぴつはわたしのです')).toBe('correct')
    expect(gradeCoursePawWrite(review, 'その鉛筆は私の鉛筆です。')).toBe('correct')
  })

  test(`${paw.id} prices: exact amount, item optional`, () => {
    if (paw.id !== 'paw-06') return
    const review = writes.find(({ key }) => key === 'review-price')!
    expect(gradeCoursePawWrite(review, 'ジュースは2100円です')).toBe('pattern')
    expect(gradeCoursePawWrite(review, 'にひゃくえんです')).toBe('correct')
    expect(gradeCoursePawWrite(review, 'ジュースは200円です')).toBe('correct')
  })

  test(`${paw.id}: teach, practice, produce, and recall the next day`, async ({ page }, info) => {
    test.setTimeout(240_000)
    const today = new Date()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.clock.setFixedTime(today)
    await page.addInitScript(
      (data) => {
        if (!sessionStorage.getItem('paw-fixture')) {
          localStorage.setItem('atum:v1', JSON.stringify(data))
          sessionStorage.setItem('paw-fixture', '1')
        }
      },
      fixture(paw, today.getTime(), !released),
    )
    await page.goto(path)
    const next = () => button(page, 'Lanjut').click()
    const check = () => button(page, 'Periksa').click()
    const shots = new Set<string>()
    const capture = async (name: string) => {
      if (shots.has(name)) return
      shots.add(name)
      await page.evaluate(() => document.fonts.ready)
      expect(
        await page.evaluate(() => [
          document.documentElement.scrollWidth,
          document.documentElement.scrollHeight,
        ]),
      ).toEqual([WIDTH, HEIGHT])
      if (process.env.PAW_SHOTS)
        await page.screenshot({ animations: 'disabled', path: info.outputPath(`${name}.png`) })
    }
    let feedbackShown = false
    for (const step of paw.steps)
      for (const [sessionIndex, session] of stepSessions(step).entries()) {
        // Mode admin (dipakai untuk menguji Paw N2 yang belum rilis) langsung membuka langkah ulangan tanpa menunggu besok.
        if (step.key === 'review' && sessionIndex === 0 && released) {
          await expect(page.getByRole('heading', { name: 'Besok kita ulang.' })).toBeVisible()
          const tomorrow = new Date(today)
          tomorrow.setDate(tomorrow.getDate() + 1)
          await page.clock.setFixedTime(tomorrow)
          await page.goto(path)
        }
        type CourseCard = (typeof session.cards)[number]
        type CardUnit =
          | { card: Card; kind: 'word'; key: string }
          | { card: Card; kind: 'pattern'; source: Extract<CourseCard, { pattern: unknown }> }
          | { card: Card; kind: 'carrier'; carrier: string }
        const cardUnits: CardUnit[] = session.cards.flatMap<CardUnit>((card) => {
          if ('words' in card) {
            return card.words.map((key) => ({
              card: { kind: 'word', itemId: coursePawWordId(key) },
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
                  use: card.use?.id,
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
              card: { kind: 'word', itemId: `kanji:${card.carrier}` },
              kind: 'carrier',
              carrier: card.carrier,
            },
          ]
        })
        const schedule = buildInterleavedCards(
          cardUnits.map((unit) => unit.card),
          sessionQuestions(coursePawQuestions(paw, step), session.exercises),
        )
        const unitByCard = new Map<Card, CardUnit>(cardUnits.map((unit) => [unit.card, unit]))
        const playCardSlot = async (slot: number) => {
          for (const item of schedule.get(slot) ?? []) {
            const unit = unitByCard.get(item)!
            if (unit.kind === 'word') {
              const word = coursePawWords[unit.key]!
              const owner = Number(/^vocab:paw-(\d+):/.exec(coursePawWordId(unit.key))?.[1] ?? 0)
              const expectedText =
                (owner >= N3_FIRST_PAW
                  ? word.spellings?.find((spelling) => hasKanji(spelling))
                  : undefined) ?? word.jp
              await expect(
                page.getByRole('heading', { name: 'Kata baru', exact: true }),
              ).toBeVisible()
              // Kartu kata N3/N2 menampilkan ejaan kanji berfurigana <ruby>; bandingkan teks dasarnya tanpa <rt>.
              await expect
                .poll(() =>
                  page.evaluate(() => {
                    const node = document.querySelector('[class*="word"][lang="ja"]')
                    if (!node) return ''
                    const copy = node.cloneNode(true) as HTMLElement
                    copy.querySelectorAll('rt').forEach((rt) => rt.remove())
                    return (copy.textContent ?? '').trim()
                  }),
                )
                .toBe(expectedText)
              await capture('01-word')
              await next()
            } else if (unit.kind === 'pattern') {
              const card = unit.source
              await expect(
                page.getByRole('heading', { name: card.use?.id ?? card.title, exact: true }),
              ).toBeVisible()
              await expect(button(page, `Dengarkan ${card.examples[0]!.jp}`)).toBeVisible()
              await capture(`02-pattern-${card.pattern}`)
              await next()
            } else {
              await expect(page.getByRole('heading', { name: 'Kanji baru' })).toBeVisible()
              await capture('03-kanji')
              await next()
              // Halaman cara ingat hanya ada untuk kanji yang punya petunjuk dan petunjuknya sudah termuat.
              await settled(page)
              if (await page.getByRole('heading', { name: 'Cara ingat' }).isVisible()) {
                await capture('03-kanji-hint')
                await next()
              }
            }
          }
        }
        const exercises = session.exercises.map((key) =>
          step.exercises.find((entry) => entry.key === key)!,
        )
        let retryLater: string | undefined
        for (const [questionIndex, q] of exercises.entries()) {
          await playCardSlot(questionIndex)
          await expect(page.locator('[lang="ja-Latn"]')).toHaveCount(0)
          const answers = page.locator(
            '[class*="centerExercises"] > div > :is([class*="typeField"], [role="group"][aria-label="Jawabanmu"], [class*="matchGrid"])',
          )
          if (await answers.count()) {
            const gap = await answers.evaluate(
              (el) =>
                el.getBoundingClientRect().top -
                el.previousElementSibling!.getBoundingClientRect().bottom,
            )
            expect(gap).toBeGreaterThanOrEqual(28)
          }
          await capture(`04-${q.kind}${'focus' in q && q.focus ? '-first' : ''}`)
          if (q.kind === 'drill') {
            await answerDrill(page, q)
            await check()
            await expect(page.getByText('Belum tepat.', { exact: true })).toHaveCount(0)
            await next()
            continue
          }
          if (q.kind === 'match') {
            for (const key of q.words.slice(0, MATCH_PAIRS)) {
              const word = coursePawWords[key]!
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
            if (
              !feedbackShown &&
              particleAt(q.example) >= 0 &&
              step.key !== 'palm' &&
              step.key !== 'review'
            ) {
              feedbackShown = true
              await input.fill(wrongParticle(q.example))
              await check()
              await expect(page.getByRole('status').last()).toContainText(
                `Tulis ${q.example[particleAt(q.example)]}, bukan ${SOUND[q.example[particleAt(q.example)]!]}.`,
              )
              // Contoh berkanji tampil dengan furigana (G45); bandingkan tanpa teks rt.
              await expect
                .poll(() =>
                  page
                    .getByRole('status')
                    .last()
                    .evaluate((element) => {
                      const copy = element.cloneNode(true) as HTMLElement
                      copy.querySelectorAll('rt').forEach((rt) => rt.remove())
                      return copy.textContent ?? ''
                    }),
                )
                .toContain(q.example)
              await capture('05-write-feedback')
              await next()
              retryLater = q.example
              continue
            }
            await input.fill(q.example)
          } else if (q.kind === 'carrier') {
            await button(page, coursePawWords[q.target]!.meaning.id).click()
          } else {
            await page
              .getByRole('button', {
                name: dialogName(q.choices[0]!.map(({ meaning }) => meaning.id)),
              })
              .click()
          }
          await check()
          await expect(page.getByText('Belum tepat.', { exact: true })).toHaveCount(0)
          await next()
        }
        if (exercises.length === 0) await playCardSlot(0)
        if (retryLater) {
          await expect(page.getByText('Yuk, ulangi yang tadi salah', { exact: true })).toBeVisible()
          await next()
          await page.getByRole('textbox').fill(retryLater)
          await check()
          await expect(page.getByText('Belum tepat.', { exact: true })).toHaveCount(0)
          await next()
        }
        await expect(page.getByText('Total XP', { exact: true })).toBeVisible()
        await capture('06-summary')
        await leaveSummary(page)
      }
    await expect(
      page.getByRole('heading', { name: `Paw ${paw.id.slice(4)} selesai!` }),
    ).toBeVisible()
    await capture('07-complete')
  })
}

test('soal tulis menerima padanan wajar: お店, 大好き, すごく, 紅葉饅頭', () => {
  const paw25 = pawCourse.find(({ id }) => id === 'paw-25')!
  const write = (key: string) =>
    paw25.steps.flatMap((step) => step.exercises).find((q) => q.key === key)!
  const suki = write('palm-suki')
  const neg = write('palm-neg')
  if (suki.kind !== 'write' || neg.kind !== 'write') throw new Error('bukan soal tulis')
  for (const text of [
    'もみじまんじゅうがだいすきです',
    '私はもみじまんじゅうが大好きです。',
    'もみじまんじゅうがすごくすきです',
    'もみじまんじゅうが凄く好きです',
    '紅葉饅頭がとても好きです',
  ])
    expect(gradeCoursePawWrite(suki, text), text).toBe('correct')
  for (const text of ['もみじまんじゅうがすきです', 'もみじまんじゅうがきらいです'])
    expect(gradeCoursePawWrite(suki, text), text).not.toBe('correct')
  for (const text of ['このおみせはたかくないです', 'このお店は高くありません。'])
    expect(gradeCoursePawWrite(neg, text), text).toBe('correct')
  for (const text of ['この店はあまり高くないです', 'この店は安いです', 'このおみせはたかいです'])
    expect(gradeCoursePawWrite(neg, text), text).not.toBe('correct')
  const manager = pawCourse
    .find(({ id }) => id === 'paw-65')!
    .steps.flatMap((step) => step.exercises)
    .find((q) => q.key === 'palm-write-b2')!
  if (manager.kind !== 'write') throw new Error('bukan soal tulis')
  expect(gradeCoursePawWrite(manager, '店長はスタッフにお店をそうじさせます')).toBe('correct')
  expect(gradeCoursePawWrite(manager, 'お店長はスタッフに店をそうじさせます')).not.toBe('correct')
  for (const [id, key, text] of [
    ['paw-101', 's1-write-1', '人気のお店だから、行列が長いわけですね'],
    ['paw-168', 's2-write-3', '小さなお店ながらも、町を支えるお店です'],
  ] as const) {
    const q = pawCourse
      .find((paw) => paw.id === id)!
      .steps.flatMap((step) => step.exercises)
      .find((item) => item.key === key)!
    if (q.kind !== 'write') throw new Error('bukan soal tulis')
    expect(gradeCoursePawWrite(q, text), text).toBe('correct')
  }
})
