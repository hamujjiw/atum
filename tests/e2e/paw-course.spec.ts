import { expect, test, type Page } from './base'
import { dialogName } from './dialogName.ts'
import { accountState } from './accounts'
import { coursePawWords, gradeCoursePawWrite, type CoursePaw } from '../../src/domain/pawCourse'
// Tes memutar soal lengkap tiap Paw, bukan ringkasan indeks yang dimuat aplikasi sejak awal.
import { pawCourseFull as pawCourse } from '../../src/domain/pawCourseFull'
import { stepSessions } from '../../src/domain/pawDrill'
import { answerDrill, leaveSummary } from './pawDrill'

// PAW_VIEWPORT=360x640 memutar ulang Paw di HP terkecil yang didukung; bawaannya 375 x 660.
const [WIDTH, HEIGHT] = (process.env.PAW_VIEWPORT ?? '375x660').split('x').map(Number) as [
  number,
  number,
]
test.use({ viewport: { width: WIDTH, height: HEIGHT } })

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const only = process.env.PAW ? pawCourse.filter(({ id }) => id === process.env.PAW) : pawCourse

function fixture(paw: CoursePaw, now: number) {
  const state = accountState('new', now)
  for (const key of ['one', 'two', 'three', 'four', 'palm'])
    state.progress.lessons[`${paw.prev}:${key}`] = {
      completedAt: now,
      sessionsDone: 1,
      timesCompleted: 1,
      bestAccuracy: 1,
    }
  return state
}

type PendingCard =
  | { kind: 'word'; key: string }
  | { kind: 'kanji' }
  | { kind: 'pattern'; heading: string; example: string; name: string }

/**
 * Lewati kartu pengenalan yang sedang tampil (kartu muncul di sela soal, bukan semuanya di awal sesi)
 * sampai soal berikutnya terlihat; tiap kartu dicocokkan dengan sisa kartu sesi.
 */
async function passCards(
  page: Page,
  pending: PendingCard[],
  capture: (name: string) => Promise<void>,
  next: () => Promise<void>,
) {
  const exercise = button(page, 'Periksa').or(page.getByRole('status', { name: /^0 dari/ }))
  const cardHeading = page.getByRole('heading', {
    name: /^(?:Kata baru|Kanji baru)$/,
  })
  const patternHeadings = pending.flatMap((card) =>
    card.kind === 'pattern' ? [page.getByRole('heading', { name: card.heading, exact: true })] : [],
  )
  const card = patternHeadings.reduce((all, heading) => all.or(heading), cardHeading)
  while (pending.length > 0) {
    await card.or(exercise).first().waitFor()
    if (!(await card.first().isVisible())) return
    let index = -1
    if (await cardHeading.filter({ hasText: 'Kata baru' }).isVisible()) {
      for (const [at, entry] of pending.entries()) {
        if (
          entry.kind === 'word' &&
          (await page
            .getByText(`= ${coursePawWords[entry.key]!.meaning.id}`, { exact: true })
            .isVisible())
        ) {
          index = at
          break
        }
      }
      expect(index, `kartu kata yang tampil termasuk sisa kartu sesi`).toBeGreaterThanOrEqual(0)
      await capture('01-word')
    } else if (await cardHeading.filter({ hasText: 'Kanji baru' }).isVisible()) {
      index = pending.findIndex((entry) => entry.kind === 'kanji')
      expect(index).toBeGreaterThanOrEqual(0)
      await capture('03-kanji')
    } else {
      index = pending.findIndex((entry) => entry.kind === 'pattern' && patternHeadings.length > 0)
      for (const [at, entry] of pending.entries()) {
        if (
          entry.kind === 'pattern' &&
          (await page.getByRole('heading', { name: entry.heading, exact: true }).isVisible())
        ) {
          index = at
          await expect(button(page, `Dengarkan ${entry.example}`)).toBeVisible()
          await capture(`02-pattern-${entry.name}`)
          break
        }
      }
      expect(index).toBeGreaterThanOrEqual(0)
    }
    pending.splice(index, 1)
    await next()
  }
}

for (const paw of only) {
  const path = `/pelajaran/${paw.id}`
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
    await expect(page.getByRole('heading', { name: /^Selesaikan telapak/ })).toBeVisible()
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
    if (paw.id !== 'paw-05') return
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
      fixture(paw, today.getTime()),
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
      await page.screenshot({ animations: 'disabled', path: info.outputPath(`${name}.png`) })
    }
    let feedbackShown = false
    for (const step of paw.steps)
      for (const [sessionIndex, session] of stepSessions(step).entries()) {
        if (step.key === 'review' && sessionIndex === 0) {
          await expect(page.getByRole('heading', { name: 'Besok kita ulang.' })).toBeVisible()
          const tomorrow = new Date(today)
          tomorrow.setDate(tomorrow.getDate() + 1)
          await page.clock.setFixedTime(tomorrow)
          await page.goto(path)
        }
        // Kartu pengenalan diselingi soal (buildInterleavedCards): tiap kartu dicek saat muncul, di antara soal.
        const pending = session.cards.flatMap((card): PendingCard[] =>
          'words' in card
            ? card.words.map((key) => ({ kind: 'word', key }))
            : 'pattern' in card
              ? [
                  {
                    kind: 'pattern',
                    heading: card.use?.id ?? card.title,
                    example: card.examples[0]!.jp,
                    name: card.pattern,
                  },
                ]
              : [{ kind: 'kanji' }],
        )
        // Jawaban salah memakai Lanjut dan soalnya diulang di akhir sesi (bukan "Coba lagi" di tempat).
        const queue = session.exercises.map((key) =>
          step.exercises.find((entry) => entry.key === key)!,
        )
        for (let at = 0; at < queue.length; at++) {
          const q = queue[at]!
          if (at === session.exercises.length) {
            await expect(
              page.getByRole('heading', { name: 'Yuk, ulangi yang tadi salah' }),
            ).toBeVisible()
            await next()
          }
          await passCards(page, pending, capture, next)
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
            for (const key of q.words) {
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
              queue.push(q)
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
        await passCards(page, pending, capture, next)
        expect(pending, 'semua kartu pengenalan sesi ini sudah tampil').toHaveLength(0)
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
