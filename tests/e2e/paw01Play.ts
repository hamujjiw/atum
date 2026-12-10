import { expect, type Page } from './base.ts'
import { dialogName } from './dialogName.ts'
import { paw01, pawWords } from '../../src/domain/paw01.ts'
import { t } from '../../src/strings/id.ts'
import { answerDrill, leaveSummary } from './pawDrill.ts'

type Step = (typeof paw01.steps)[number]
type Exercise = Step['exercises'][number]
type Line = { pattern: 'identity' | 'deny'; predicate: string }

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const praise = /^(?:Betul|Mantap|Keren|Hebat|Sip|Pas|Sugoi)!/

/** Jawaban benar soal ketik karangan Paw 01. */
export const writes: Record<string, string> = {
  'one-write-student': 'わたしはがくせいです',
  'one-write-teacher': 'わたしはせんせいです',
  'one-write-pupil': 'わたしはせいとです',
  'one-write-japanese': 'わたしはにほんじんです',
  'first-intro': 'リナです',
  'first-denial': '私は先生じゃないです。',
  respond: 'わたしはがくせいです',
  'palm-intro': '私 は 教師 です。',
  'palm-denial': '大学生じゃないです',
  'review-intro': 'わたしはがくせいです',
  'review-denial': '先生じゃないです',
}

export const step01 = (key: string) => paw01.steps.find((step) => step.key === key)!
export const session01 = (key: string, index: number) => step01(key).sessions![index]!
const question01 = (step: string, key: string) =>
  step01(step).exercises.find((question) => question.key === key)!

const meaning = (line: Line) => t.paw01[line.pattern](pawWords[line.predicate]!.meaning.id)
export const readLines = (question: Exercise) => {
  if (question.kind !== 'read' && question.kind !== 'listen') throw new Error(question.key)
  return question.choices[question.answer]!.map((line) => meaning(line as Line))
}
/** Jawaban soal baca satu kalimat; soal dialog memakai `readLines` (tiap kalimat di barisnya sendiri, G46). */
export const readAnswer = (question: Exercise) => readLines(question).join(' ')

/** Satu kartu kata yang sedang tampil; verifikasi teks Jepang dan artinya lalu ketuk Lanjut. */
export async function teachWord01(
  page: Page,
  key: string,
  onWord?: (key: string) => Promise<void>,
) {
  const word = pawWords[key]!
  await expect(page.getByText(word.jp, { exact: true })).toBeVisible()
  await expect(page.getByText(`= ${word.meaning.id}`, { exact: true })).toBeVisible()
  await onWord?.(key)
  await button(page, 'Lanjut').click()
}

/** Kartu kata sesi; hanya untuk kelompok awal (maks 2 kata) sebelum soal pertama. */
export async function teach01(
  page: Page,
  step: string,
  index: number,
  onWord?: (key: string) => Promise<void>,
) {
  const words = session01(step, index).cards.flatMap((card) => ('words' in card ? card.words : []))
  for (const key of words.slice(0, 2)) {
    await teachWord01(page, key, onWord)
  }
}

/** Lewati kartu kata atau kartu pola yang muncul di tengah sesi (alur selingan). */
async function passInterleavedCards(page: Page, onWord?: (key: string) => Promise<void>) {
  const cardHeading = page.getByRole('heading', { name: /^(?:Kata baru|Kanji baru|〜)/ })
  const ready = cardHeading
    .or(button(page, 'Periksa'))
    .or(page.getByRole('status', { name: /^0 dari/ }))
  for (let i = 0; i < 6; i++) {
    await ready.first().waitFor()
    if (!(await cardHeading.isVisible())) break
    if (
      onWord &&
      (await page.getByRole('heading', { name: 'Kata baru', exact: true }).isVisible())
    ) {
      for (const [key, word] of Object.entries(pawWords)) {
        if (await page.getByText(word.jp, { exact: true }).isVisible()) {
          await onWord(key)
          break
        }
      }
    }
    await button(page, 'Lanjut').click()
  }
}

export async function checkAnswer01(page: Page, step: string, key: string) {
  const question = question01(step, key)
  if (question.kind === 'match') {
    await expect(page.getByRole('status', { name: /^0 dari/ })).toBeVisible()
    for (const word of question.words.map((key) => pawWords[key]!)) {
      await page
        .getByRole('button', { name: new RegExp(`^${[...word.jp].join('\\s*')}$`, 'u') })
        .click()
      await button(page, word.meaning.id).click()
    }
  } else {
    if (question.kind === 'drill') await answerDrill(page, question)
    else if (question.kind === 'write') await page.getByRole('textbox').fill(writes[key]!)
    else await page.getByRole('button', { name: dialogName(readLines(question)) }).click()
    await button(page, 'Periksa').click()
    await expect(page.getByRole('status').filter({ hasText: praise })).toBeVisible()
  }
}

/** Jawab benar satu soal sesi Paw 01. */
export async function answer01(page: Page, step: string, key: string) {
  await checkAnswer01(page, step, key)
  await button(page, 'Lanjut').click()
}

/** Jawab benar soal sesi dari urutan `from` sampai sebelum `to` (otomatis melewati kartu selingan). */
export async function play01(
  page: Page,
  step: string,
  index: number,
  from = 0,
  to?: number,
  onWord?: (key: string) => Promise<void>,
) {
  for (const key of session01(step, index).exercises.slice(from, to)) {
    await passInterleavedCards(page, onWord)
    await answer01(page, step, key)
  }
}

/** Lewati layar streak, target harian, atau koban sampai sesi berikutnya (atau layar akhir) tampil. */
export async function settle01(page: Page) {
  const back = page
    .getByRole('progressbar', { name: 'Progres pelajaran' })
    .or(page.getByRole('heading', { name: /selesai!$|^Besok kita ulang\.$/ }))
  for (let round = 0; round < 6 && !(await back.count()); round++) {
    await button(page, 'Lanjut').click()
    await page.waitForTimeout(300)
  }
}

/** Ringkasan sesi lalu layar sesudahnya. */
export async function leave01(page: Page) {
  await expect(
    // Owner's milestone rule (30 Nov): the final palm uses its Paw result title.
    page.getByRole('heading', {
      name: /^(?:Pelajaran selesai!|Nilai sempurna!|Paw \d+ selesai!)$/,
    }),
  ).toBeVisible()
  await leaveSummary(page)
}

/** Satu sesi utuh: kartu (termasuk selingan), soal, ringkasan. */
export async function session01Play(page: Page, step: string, index: number) {
  await teach01(page, step, index)
  await play01(page, step, index)
  await leave01(page)
}
