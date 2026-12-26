import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount, type Account } from './accounts.ts'
import stages from '../../content/stages.json' with { type: 'json' }
import type { Card, Course, ExamContent } from '../../src/domain/content.ts'
import { REASONS, SUGGESTED_GOAL } from '../../src/domain/focus.ts'
import { missedPawCards } from '../../src/domain/pawMissed.ts'
import { N2_RELEASED } from '../../src/domain/city.ts'
import { levelExamOf } from '../../src/domain/levelExam.ts'
import {
  allPawStageExams,
  buildPawMap,
  mapPaws,
  PAW_CITY_STAGE,
  pawsOfCity,
  pawStageExams,
} from '../../src/domain/pawMap.ts'
import {
  cityPlacementOutcome,
  firstOpenPlacementIndex,
  openPlacementLevels,
  placementCities,
  placementReach,
} from '../../src/domain/cityPlacement.ts'
import { readdirSync, readFileSync } from 'node:fs'
import { initialState } from '../../src/services/local/store.ts'
import { play01, teach01 } from './paw01Play.ts'

const labels = {
  paw: () => '',
  step: () => '',
  stage: Array.from({ length: 9 }, () => ''),
  exam: 'Ujian Fukuoka',
}
const toes = (page: Page) => page.locator('button[data-toe]')

async function openMap(page: Page, account: Account, lessons = {}, linked = false) {
  const state = accountState(account)
  if (linked) {
    state.auth = { status: 'linked', provider: 'email' }
  }
  Object.assign(state.progress.lessons, lessons)
  await seedAccount(page, state)
  await page.goto('/belajar')
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog[open]')).toHaveCount(0)
}

async function start(page: Page, title: string) {
  await toes(page).and(page.locator('[data-current]')).click()
  await expect(page.locator('#judul-pelajaran')).toHaveText(title)
  await page.getByRole('button', { name: /Mulai|Ulangi/ }).click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-01\?langkah=/)
}

test('peta Fukuoka: tiap unit adalah Paw kurikulum baru, terbuka berurutan', () => {
  const units = buildPawMap(initialState().progress, labels).flatMap((stage) => stage.units)
  expect(units.map((unit) => unit.meta.id)).toEqual(
    Array.from({ length: 24 }, (_, i) => `paw-${String(i + 1).padStart(2, '0')}`),
  )
  expect(units[0]!.lessons.map((lesson) => lesson.meta.id)).toEqual([
    'paw-01:one',
    'paw-01:two',
    'paw-01:three',
    'paw-01:four',
  ])
  expect(units.map((unit) => unit.status)).toEqual(['current', ...Array(23).fill('locked')])
})

test('akun baru: Paw 1 di peta membuka Kenalkan diri', async ({ page }) => {
  await openMap(page, 'new', {}, true)
  await expect(page.locator('[data-unit="paw-01"]')).toContainText('Kenalkan diri')
  await start(page, 'Sebutkan peranmu')
  await expect(page).toHaveURL(/\/pelajaran\/paw-01\?langkah=one$/)
  await expect(page.getByRole('heading', { name: 'Kata baru', exact: true })).toBeVisible()
  const next = page.getByRole('button', { name: 'Lanjut', exact: true })
  await teach01(page, 'one', 0)
  await play01(page, 'one', 0)
  await expect(page.getByText('Total XP', { exact: true })).toBeVisible()
  for (let i = 0; i < 5 && !page.url().endsWith('/belajar'); i++)
    await next.click({ timeout: 3000 }).catch(() => {})
  await expect(page).toHaveURL(/\/belajar$/)
  await expect(toes(page).and(page.locator('[data-current]'))).toHaveAccessibleName(
    /Sebutkan peranmu/,
  )
  await toes(page).and(page.locator('[data-current]')).click()
  await expect(page.getByText('Sesi 2 dari 4', { exact: true })).toBeVisible()
})

test('akun migrasi: progres lama tetap, Paw 1 lanjut dari langkah berikutnya', async ({ page }) => {
  const evidence = { completedAt: Date.now(), bestAccuracy: 1, timesCompleted: 1, sessionsDone: 1 }
  await openMap(page, 'migrated', { 'paw-01:one': evidence })
  await expect(toes(page).first()).toHaveAccessibleName(/Sebutkan peranmu.*selesai/i)
  await expect(page.locator('[data-toe-index="1"]')).toHaveText('Paw 1: Sangkal sebuah peran')
  await start(page, 'Sangkal sebuah peran')
  await expect(page).toHaveURL(/\/pelajaran\/paw-01\?langkah=two$/)
  await expect(page.getByRole('heading', { name: '〜じゃないです', exact: true })).toBeVisible()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(saved.progress.lessons['k1-u1-l1']).toMatchObject({ sessionsDone: 3 })
  expect(saved.progress.units['k1-u1']).toEqual({ status: 'completed' })
  expect(saved.progress.lessons['paw-01:one']).toMatchObject({ sessionsDone: 1 })
})

test('jari selesai diputar ulang: langkahnya sendiri, bukti lulus tetap, lalu kembali ke peta', async ({
  page,
}) => {
  const evidence = { completedAt: 1, bestAccuracy: 1, timesCompleted: 1, sessionsDone: 1 }
  await openMap(page, 'migrated', { 'paw-01:one': evidence }, true)
  await toes(page).first().click()
  await page.getByRole('button', { name: /^Ulangi/ }).click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-01\?langkah=one$/)
  await expect(page.getByRole('heading', { name: 'Kata baru', exact: true })).toBeVisible()
  const next = page.getByRole('button', { name: 'Lanjut', exact: true })
  await teach01(page, 'one', 0)
  await play01(page, 'one', 0)
  await expect(page.getByText('Total XP', { exact: true })).toBeVisible()
  for (let i = 0; i < 5 && !page.url().endsWith('/belajar'); i++)
    await next.click({ timeout: 3000 }).catch(() => {})
  await expect(page).toHaveURL(/\/belajar$/)
  await expect(toes(page).and(page.locator('[data-current]'))).toHaveAccessibleName(
    /Sangkal sebuah peran/,
  )
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(saved.progress.lessons['paw-01:one']).toMatchObject({
    completedAt: 1,
    sessionsDone: 1,
    timesCompleted: 2,
  })
})

test('pengguna biasa bisa memilih dan mengulang sesi jari Paw yang sudah selesai', async ({
  page,
}) => {
  // Jari baru (belum ada sesi selesai): pemilih sesi belum tampil.
  await openMap(page, 'new', {}, true)
  await toes(page).first().click()
  await expect(page.getByRole('group', { name: 'Pilih sesi' })).toHaveCount(0)

  // Tengah jari (Sesi 1 selesai dari 4): Sesi 1–2 terbuka, Sesi 3–4 terkunci, ulang Sesi 1 tidak mundurkan progres/gandakan koban.
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  state.progress.lessons['paw-01:one'] = {
    completedAt: null,
    bestAccuracy: 1,
    timesCompleted: 0,
    sessionsDone: 1,
  }
  await page.evaluate((data) => localStorage.setItem('atum:v1', JSON.stringify(data)), state)
  await page.goto('/belajar')
  await page.evaluate(() => {
    const raw = JSON.parse(localStorage.getItem('atum:v1')!)
    raw.user.closet.earned = 50
    raw.user.closet.claims = { ...raw.user.closet.claims, 'sesi:paw-01:one:1': 1 }
    localStorage.setItem('atum:v1', JSON.stringify(raw))
  })
  await page.reload()
  await page.keyboard.press('Escape')
  await toes(page).first().click()
  const picker = page.getByRole('group', { name: 'Pilih sesi' })
  await expect(picker).toBeVisible()
  await expect(picker.getByRole('button', { name: 'Sesi 1' })).toBeEnabled()
  await expect(picker.getByRole('button', { name: 'Sesi 2' })).toBeEnabled()
  await expect(picker.getByRole('button', { name: 'Sesi 2' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(picker.getByRole('button', { name: 'Sesi 3' })).toBeDisabled()
  await expect(picker.getByRole('button', { name: 'Sesi 4' })).toBeDisabled()
  await expect(page.getByText('Sesi 2 dari 4', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: /^Mulai/ })).toBeVisible()

  await picker.getByRole('button', { name: 'Sesi 1' }).click()
  await expect(page.getByText('Sesi 1 dari 4', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: /^Ulangi/ }).click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-01\?langkah=one&sesi=1$/)
  await teach01(page, 'one', 0)
  await play01(page, 'one', 0)
  await expect(page.getByText('Total XP', { exact: true })).toBeVisible()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(saved.progress.lessons['paw-01:one']).toMatchObject({
    completedAt: null,
    sessionsDone: 1,
    timesCompleted: 0,
  })
  expect(saved.user.closet.earned).toBe(50)

  // URL langsung ke sesi atau jari yang belum terbuka tetap diarahkan ke sesi aktif berikutnya (Sesi 2: あなた).
  await page.goto('/pelajaran/paw-01?langkah=one&sesi=3')
  await expect(page.getByText('あなた')).toBeVisible()
  await page.goto('/pelajaran/paw-01?langkah=two&sesi=1')
  await expect(page.getByText('あなた')).toBeVisible()

  // Jari selesai (termasuk yang dilewati tes penempatan tanpa klaim koban sesi): semua sesi bisa dipilih,
  // membuka ?sesi=N yang dipilih, dan mengulangnya tidak membayar koban penyelesaian pertama.
  const doneState = accountState('migrated')
  doneState.auth = { status: 'linked', provider: 'email' }
  doneState.progress.lessons['paw-01:one'] = {
    completedAt: 1,
    bestAccuracy: 1,
    timesCompleted: 1,
    sessionsDone: 4,
  }
  await page.evaluate((data) => localStorage.setItem('atum:v1', JSON.stringify(data)), doneState)
  await page.goto('/belajar')
  await page.evaluate(() => {
    const raw = JSON.parse(localStorage.getItem('atum:v1')!)
    raw.user.closet.earned = 50
    raw.user.closet.claims = {}
    localStorage.setItem('atum:v1', JSON.stringify(raw))
  })
  await page.reload()
  await page.keyboard.press('Escape')
  await toes(page).first().click()
  const donePicker = page.getByRole('group', { name: 'Pilih sesi' })
  await expect(donePicker.getByRole('button', { name: 'Sesi 4' })).toBeEnabled()
  await donePicker.getByRole('button', { name: 'Sesi 2' }).click()
  await page.getByRole('button', { name: /^Ulangi/ }).click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-01\?langkah=one&sesi=2$/)
  await expect(page.getByText('あなた')).toBeVisible()
  await teach01(page, 'one', 1)
  await play01(page, 'one', 1)
  await expect(page.getByText('Total XP', { exact: true })).toBeVisible()
  const afterSkippedReplay = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(afterSkippedReplay.user.closet.claims['sesi:paw-01:one:2']).toBeUndefined()
})

test('semua Paw lulus membuka ujian tingkat yang dulu menunggu unit lama Fukuoka', () => {
  const course = stages as unknown as Course
  const { progress } = initialState()
  for (const stage of course.stages.filter(
    (stage) => stage.level === 'N5' && stage.city !== 'fukuoka',
  ))
    for (const unit of stage.units) progress.units[unit.id] = { status: 'completed' }
  expect(levelExamOf(course, progress, 'N5')?.unlocked).toBe(false)
  progress.lessons[`${mapPaws.at(-1)!.id}:palm`] = {
    completedAt: Date.now(),
    bestAccuracy: 1,
    timesCompleted: 1,
    sessionsDone: 1,
  }
  expect(levelExamOf(course, progress, 'N5')?.unlocked).toBe(true)
  const fukuokaExams = course.stages
    .filter((stage) => stage.city === 'fukuoka')
    .map((stage) => stage.exam!.id)
  const { examIds } = levelExamOf(course, progress, 'N5')!
  expect(examIds.some((id) => fukuokaExams.includes(id))).toBe(false)
  expect(examIds.filter((id) => id.startsWith('paw-'))).toEqual(pawStageExams.map(({ id }) => id))
})

const evidence = { completedAt: Date.now(), bestAccuracy: 1, timesCompleted: 1, sessionsDone: 1 }
const allPaws = Object.fromEntries(
  mapPaws.flatMap((paw) => paw.steps.map((step) => [`${paw.id}:${step.key}`, evidence])),
)

/** Semua teks Paw 01–18 (kalimat, kata, dan artinya), sumber yang boleh muncul di soal ujian Paw. */
const pawText = new Set<string>()
const collect = (value: unknown): void => {
  if (typeof value === 'string') pawText.add(value)
  else if (value && typeof value === 'object') Object.values(value).forEach(collect)
}
for (const file of readdirSync('content').filter((name) => /^paw-\d+\.json$/.test(name)))
  collect(JSON.parse(readFileSync(`content/${file}`, 'utf8')))

/** Ujian kota dalam mode ujian (Rancangan Ujian bagian 7): soal pertama fase Dengar memilih arti kalimat Paw. */
async function expectPawQuestion(page: Page) {
  await page.getByRole('button', { name: 'Mulai bagian 1' }).click()
  const choices = page.getByRole('group').getByRole('button')
  await expect(choices.first()).toBeVisible()
  for (const choice of await choices.allInnerTexts())
    for (const part of choice.split(/ \/ |\n/u)) expect(pawText, part).toContain(part.trim())
}

test('akun yang hanya menuntaskan Paw: ujian Fukuoka di peta menguji isi Paw', async ({ page }) => {
  await openMap(page, 'new', allPaws)
  await page.getByRole('button', { name: 'Lewati', exact: true }).click()
  await page.getByRole('button', { name: 'Ganti kota' }).click()
  await page.getByRole('button', { name: /Papan stasiun Fukuoka/ }).click()
  await page.getByRole('button', { name: 'Masuk ke Fukuoka' }).click()
  const exam = page.getByRole('button', { name: /^Ujian Fukuoka/ })
  await exam.scrollIntoViewIfNeeded()
  await exam.click()
  await expect(page).toHaveURL(new RegExp(`/ujian-tahap/${PAW_CITY_STAGE}$`))
  await expectPawQuestion(page)
})

test('ujian tingkat akun Paw membuka Simulasi JLPT penuh tiga bagian, bukan bank unit lama', async ({
  page,
}) => {
  const course = stages as unknown as Course
  const state = accountState('new')
  Object.assign(state.progress.lessons, allPaws)
  for (const stage of course.stages.filter(
    (stage) => stage.level === 'N5' && stage.city !== 'fukuoka',
  ))
    for (const unit of stage.units) state.progress.units[unit.id] = { status: 'completed' }
  await seedAccount(page, state)
  const loaded: string[] = []
  page.on('request', (request) => loaded.push(request.url()))
  await page.goto('/ujian-jlpt/N5')
  await expect(page.getByRole('heading', { name: 'Kosakata dan huruf' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Mulai bagian 1' })).toBeVisible()
  expect(loaded.some((url) => /content\/exams\/paw-/.test(url))).toBe(false)
})

test('bank ujian Paw: tiap kalimat sekali, tiap bank punya soal dengan dan tanpa bantuan', async ({
  page,
}) => {
  await page.goto('/')
  const { banks, expected } = await page.evaluate(
    async ([examPath, mapPath, coursePath, paw02Path]) => {
      const { pawExams } = (await import(/* @vite-ignore */ examPath!)) as {
        pawExams: Record<string, ExamContent>
      }
      const { pawsOfCity, PAWS_PER_STAGE } = await import(/* @vite-ignore */ mapPath!)
      const { coursePaw } = await import(/* @vite-ignore */ coursePath!)
      const { paw02 } = await import(/* @vite-ignore */ paw02Path!)
      const banks = Object.values(pawExams).map((exam) => ({
        id: exam.id,
        size: exam.questions.length,
        aided: exam.questions.filter((question) => !question.bare).length,
        bare: exam.questions.filter((question) => question.bare).length,
        kanji: exam.questions
          .filter((question) => question.items.some((id) => id.startsWith('kanji:')))
          .map((question) => ({ paw: question.id.split(':')[0]!, bare: question.bare === true })),
        texts: exam.questions.map((question) =>
          question.type === 'L02'
            ? question.audioText
            : question.type === 'L03'
              ? question.prompt.jp
              : question.id,
        ),
      }))
      const liveCities = [
        'fukuoka',
        'hiroshima',
        'okayama',
        'kobe',
        'osaka',
        'kyoto',
        'nagoya',
      ] as const
      const expected = Object.fromEntries(
        liveCities.map((city) => {
          const paws = pawsOfCity(city) as { id: string }[]
          let kanjiGroups = 0
          for (let i = 0; i < paws.length; i += PAWS_PER_STAGE) {
            const hasKanji = paws
              .slice(i, i + PAWS_PER_STAGE)
              .some((paw) =>
                paw.id === 'paw-02'
                  ? paw02.carriers.length > 0
                  : (coursePaw(paw.id)?.carriers.length ?? 0) > 0,
              )
            if (hasKanji) kanjiGroups += 1
          }
          return [city, { paws: paws.length, size: paws.length * 2 + kanjiGroups }]
        }),
      )
      return { banks, expected }
    },
    [
      '/src/screens/lesson/pawExam.ts',
      '/src/domain/pawMap.ts',
      '/src/domain/pawCourse.ts',
      '/src/domain/paw02.ts',
    ],
  )
  // Satu bank per tahap ditambah ujian kota untuk seluruh 7 kota rilis (keputusan pemilik 19 Des 2026: paket 1+2).
  const liveCities = [
    'fukuoka',
    'hiroshima',
    'okayama',
    'kobe',
    'osaka',
    'kyoto',
    'nagoya',
  ] as const
  expect(banks.map((bank) => bank.id).sort()).toEqual(
    [
      ...allPawStageExams.map(({ id }) => id),
      ...liveCities.map((city) => `paw-${city}-ujian`),
      // Kota N2 sudah punya bank ujian selama masih terkunci, supaya siap saat dirilis.
      ...['shizuoka', 'yokohama', 'tokyo', 'sendai'].map((city) => `paw-${city}-ujian`),
    ].sort(),
  )
  for (const bank of banks) {
    expect(bank.aided, bank.id).toBeGreaterThan(0)
    expect(bank.bare, bank.id).toBeGreaterThan(0)
    expect(new Set(bank.texts).size, bank.id).toBe(bank.size)
  }
  for (const city of liveCities) {
    expect(expected[city]!.paws, city).toBe(24)
    expect(banks.find((bank) => bank.id === `paw-${city}-ujian`)?.size, city).toBe(
      expected[city]!.size,
    )
  }
})

// Tes penempatan melompati Paw, jadi ujian kota harus benar-benar menguji isi tiap Paw (permintaan pemilik
// 30 November 2026), bukan hanya jumlah soalnya.
test('ujian kota menguji kata, pola, dan kanji tiap Paw kotanya, berurutan per kelompok Paw', async ({
  page,
}) => {
  await page.goto('/')
  const cities = await page.evaluate(
    async ([examPath, mapPath, coursePath]) => {
      const { pawExams, patternsOfQuestion } = await import(/* @vite-ignore */ examPath!)
      const { pawsOfCity, PAWS_PER_STAGE } = await import(/* @vite-ignore */ mapPath!)
      const { coursePaw } = await import(/* @vite-ignore */ coursePath!)
      return (['fukuoka', 'hiroshima', 'okayama', 'kobe', 'osaka', 'kyoto', 'nagoya'] as const).map(
        (city) => {
          const exam = pawExams[`paw-${city}-ujian`] as ExamContent
          const paws = (pawsOfCity(city) as { id: string }[]).map((paw) => {
            const course = coursePaw(paw.id) as {
              patterns: Record<string, unknown>
              carriers: { char: string }[]
            } | null
            return {
              id: paw.id,
              patterns: course ? Object.keys(course.patterns) : null,
              kanji: course ? course.carriers.map((carrier) => carrier.char) : [],
            }
          })
          return {
            city,
            size: PAWS_PER_STAGE as number,
            paws,
            questions: exam.questions.map((question) => ({
              id: question.id,
              type: question.type,
              paw: question.id.split(':')[0]!,
              bare: question.bare === true,
              text:
                question.type === 'L02'
                  ? question.audioText
                  : question.type === 'L03'
                    ? question.prompt.jp
                    : '',
              kanji: question.items.filter((id) => id.startsWith('kanji:')),
              own: question.items.some((id) =>
                id.startsWith(`vocab:${question.id.split(':')[0]}:`),
              ),
              patterns: patternsOfQuestion(question.id) as string[],
            })),
          }
        },
      )
    },
    ['/src/screens/lesson/pawExam.ts', '/src/domain/pawMap.ts', '/src/domain/pawCourse.ts'],
  )
  // 11 Paw Kobe–Nagoya hanya memiliki kalimat berkosakata baru pada salah satu dari 2 polanya; pola keduanya
  // hanya punya contoh berkosakata Paw sebelumnya, atau (paw-119 dan paw-154) contoh berkosakata barunya tidak
  // punya pengecoh yang mirip (G44), jadi tetap diwajibkan >= 1 kata baru dan 2 pola Paw berbeda.
  const singleOwnVocabPaws = new Set([
    'paw-80',
    'paw-103',
    'paw-112',
    'paw-119',
    'paw-120',
    'paw-129',
    'paw-141',
    'paw-148',
    'paw-149',
    'paw-154',
    'paw-166',
  ])
  for (const { city, size, paws, questions } of cities) {
    const ids = paws.map((paw) => paw.id)
    const group = (paw: string) => Math.floor(ids.indexOf(paw) / size)
    // Soal berurutan per kelompok Paw (satu tahap peta), dan hanya dari Paw kota itu.
    const order = questions.map((question) => group(question.paw))
    expect(
      order.every((value) => value >= 0),
      city,
    ).toBe(true)
    expect(order, city).toEqual([...order].sort((a, b) => a - b))
    for (const paw of paws) {
      const sentences = questions.filter((q) => q.paw === paw.id && q.kanji.length === 0)
      // Dua kalimat per Paw, satu dengan dan satu tanpa bantuan, memakai pola Paw itu sendiri (bukan kata lepas).
      expect(sentences.map((q) => q.bare).sort(), paw.id).toEqual([false, true])
      for (const sentence of sentences) {
        if (!singleOwnVocabPaws.has(paw.id)) expect(sentence.own, `${paw.id} kata`).toBe(true)
        expect(
          sentence.patterns.length,
          `${paw.id} pola (${sentence.id}: ${sentence.text})`,
        ).toBeGreaterThan(0)
        if (paw.patterns)
          for (const pattern of sentence.patterns)
            expect(paw.patterns, `${paw.id} pola`).toContain(pattern)
      }
      if (singleOwnVocabPaws.has(paw.id))
        expect(
          sentences.some((s) => s.own),
          `${paw.id} minimal 1 kata baru`,
        ).toBe(true)
      if ((paw.patterns?.length ?? 2) > 1)
        expect(
          new Set(sentences.flatMap((q) => q.patterns)).size,
          `${paw.id} pola beda`,
        ).toBeGreaterThanOrEqual(2)
    }
    // Tiap kelompok Paw yang mengajarkan kanji punya satu kartu kanji tanpa bantuan dari kanji kelompok itu.
    for (let start = 0; start < ids.length; start += size) {
      const members = paws.slice(start, start + size)
      const taught = members.flatMap((paw) => paw.kanji)
      const cards = questions.filter(
        (q) => q.kanji.length > 0 && members.some((paw) => paw.id === q.paw),
      )
      if (members.some((paw) => paw.patterns) && taught.length === 0) continue
      expect(cards, `${city} kelompok ${start / size + 1}`).toHaveLength(1)
      expect(cards[0]!.bare).toBe(true)
      if (taught.length > 0)
        expect(
          cards[0]!.kanji.some((id) => taught.includes(id.slice('kanji:'.length))),
          `${city} kelompok ${start / size + 1} kanji`,
        ).toBe(true)
    }
  }
})

// Kota N2 belum terbuka, tetapi tes kotanya harus sudah lengkap sebelum `N2_RELEASED` menyala.
test('ujian kota N2 menguji dua kalimat berpola dari tiap Paw tanpa kalimat kembar', async ({
  page,
}) => {
  await page.goto('/')
  const cities = await page.evaluate(
    async ([examPath, mapPath]) => {
      const { pawExams, patternsOfQuestion } = await import(/* @vite-ignore */ examPath!)
      const { pawsOfCity } = await import(/* @vite-ignore */ mapPath!)
      return ['shizuoka', 'yokohama', 'tokyo', 'sendai'].map((city) => ({
        city,
        paws: (pawsOfCity(city) as { id: string }[]).map((paw) => paw.id),
        questions: (pawExams[`paw-${city}-ujian`] as ExamContent).questions
          .filter((question) => !question.items.some((id) => id.startsWith('kanji:')))
          .map((question) => ({
            paw: question.id.split(':')[0]!,
            text:
              question.type === 'L02'
                ? question.audioText
                : question.type === 'L03'
                  ? question.prompt.jp
                  : '',
            patterns: (patternsOfQuestion(question.id) as string[]).length,
          })),
      }))
    },
    ['/src/screens/lesson/pawExam.ts', '/src/domain/pawMap.ts'],
  )
  for (const { city, paws, questions } of cities) {
    expect(paws, city).toHaveLength(24)
    expect(new Set(questions.map(({ text }) => text)).size, city).toBe(questions.length)
    for (const paw of paws) {
      const own = questions.filter((question) => question.paw === paw)
      expect(own, paw).toHaveLength(2)
      for (const question of own)
        expect(question.patterns, `${paw}: ${question.text}`).toBeGreaterThan(0)
    }
  }
})

test('tes penempatan: bank Kyoto/Nagoya mengisi soal dengar dari rekaman dan applyPlacement tidak menghapus review menunggu', async ({
  page,
}) => {
  await page.goto('/')
  const counts = await page.evaluate(
    async ([examPath, voicePath, cityPath]) => {
      const { ensureVoiceIndex } = await import(/* @vite-ignore */ voicePath!)
      await ensureVoiceIndex()
      const { placementExam, pawExams } = await import(/* @vite-ignore */ examPath!)
      const out: Record<string, { before: number; after: number; sameOrder: boolean }> = {}
      for (const city of (await import(/* @vite-ignore */ cityPath!)).CITY_IDS) {
        const id = `paw-${city}-ujian`
        const raw = pawExams[id] as ExamContent
        const built = placementExam(id) as ExamContent
        out[city] = {
          before: raw.questions.filter((q) => q.type === 'L02').length,
          after: built.questions.filter((q) => q.type === 'L02').length,
          sameOrder:
            raw.questions.length === built.questions.length &&
            raw.questions.every((q, i) => q.id === built.questions[i]!.id),
        }
      }
      return out
    },
    ['/src/screens/lesson/pawExam.ts', '/src/services/local/voicePack.ts', '/src/domain/city.ts'],
  )
  for (const [city, stat] of Object.entries(counts)) {
    expect(stat.sameOrder, city).toBe(true)
    expect(stat.after, `${city} L02`).toBeGreaterThan(0)
  }

  // Paw Fukuoka yang telapaknya sudah lulus tapi ulangan (review) esok harinya belum dimainkan tetap utuh
  // saat pengguna menerima hasil tes penempatan di kota berikutnya.
  const pendingReview = await page.evaluate(
    async ([storePath, progressPath]) => {
      const { store } = await import(/* @vite-ignore */ storePath!)
      const { progressService } = await import(/* @vite-ignore */ progressPath!)
      const now = Date.now() - 86_400_000
      store.setState((state: Record<string, unknown>) => {
        const progress = state.progress as {
          units: Record<string, { status: string }>
          lessons: Record<string, unknown>
        }
        const units = { ...progress.units }
        const lessons = { ...progress.lessons }
        for (let i = 1; i <= 24; i += 1) {
          const id = `paw-${String(i).padStart(2, '0')}`
          units[id] = { status: 'completed' }
          lessons[`${id}:palm`] = {
            completedAt: now,
            bestAccuracy: 1,
            timesCompleted: 1,
            sessionsDone: 1,
          }
        }
        delete lessons['paw-01:review']
        return { ...state, progress: { ...progress, units, lessons } }
      })
      await progressService.applyPlacement({
        startUnit: 'paw-29',
        skippedUnitIds: Array.from(
          { length: 28 },
          (_, i) => `paw-${String(i + 1).padStart(2, '0')}`,
        ),
        knownScripts: [],
        knownKanaIds: [],
      })
      const next = store.getState() as { progress: { lessons: Record<string, unknown> } }
      return {
        fukuokaReview: next.progress.lessons['paw-01:review'] ?? null,
        hiroshimaPalm: Boolean(next.progress.lessons['paw-25:palm']),
      }
    },
    ['/src/services/local/store.ts', '/src/services/local/progressService.ts'],
  )
  expect(pendingReview.fukuokaReview).toBeNull()
  expect(pendingReview.hiroshimaPalm).toBe(true)
})

test('tes penempatan: Paw terbuka sampai sebelum kelompok pertama yang banyak salah', () => {
  const paws = pawsOfCity('fukuoka').map((paw) => paw.id)
  const questions = paws.flatMap((paw) => [`${paw}:a`, `${paw}:b`])
  const answer = (wrong: string[]) =>
    questions.map((questionId) => ({ questionId, correct: !wrong.includes(questionId) }))
  expect(placementReach('fukuoka', questions, answer([]))).toBe(24)
  expect(placementReach('fukuoka', questions, answer(['paw-01:a', 'paw-02:b']))).toBe(0)
  expect(placementReach('fukuoka', questions, answer(['paw-01:a', 'paw-05:a', 'paw-05:b']))).toBe(4)
  // Soal yang belum dijawab karena tes berhenti lebih awal dihitung salah.
  expect(placementReach('fukuoka', questions, answer([]).slice(0, 13))).toBe(6)
  const partial = cityPlacementOutcome(1, false, 4)
  expect(partial.startUnit).toBe('paw-29')
  expect(partial.skippedUnitIds).toHaveLength(28)
  expect(cityPlacementOutcome(0, true, 0).startUnit).toBe('paw-25')
  expect(cityPlacementOutcome(0, false, 24).startUnit).toBe('paw-24')
  // Keputusan pemilik 19 Desember 2026 (Paket 1): semua 7 kota aktif (N5..N3) masuk tes penempatan; kota N2 ikut begitu
  // `N2_RELEASED` menyala.
  expect(placementCities.map((c) => c.id)).toEqual([
    'fukuoka',
    'hiroshima',
    'okayama',
    'kobe',
    'osaka',
    'kyoto',
    'nagoya',
    ...(N2_RELEASED ? ['shizuoka', 'yokohama', 'tokyo', 'sendai'] : []),
  ])
  expect(cityPlacementOutcome(2, true, 0)).toMatchObject({
    startUnit: 'paw-73',
    arrivePath: '/pelajaran/paw-73',
  })
  expect(cityPlacementOutcome(3, true, 0).startUnit).toBe('paw-97')
  const last = placementCities.length * 24
  const finishAll = cityPlacementOutcome(placementCities.length - 1, true, 0)
  expect(finishAll).toMatchObject({ startUnit: `paw-${last}`, arrivePath: '/belajar' })
  expect(finishAll.skippedUnitIds).toHaveLength(last)
  expect(firstOpenPlacementIndex(() => false)).toBe(0)
  expect(firstOpenPlacementIndex((id) => Number(id.slice(4)) <= 24)).toBe(1)
  expect(firstOpenPlacementIndex((id) => Number(id.slice(4)) <= last)).toBe(-1)
  // Pilihan level: tiap level mulai dari kota pertamanya yang belum tuntas, dan level yang tuntas tidak ditawarkan.
  const levels = (done: (paw: number) => boolean) =>
    openPlacementLevels((id) => done(Number(id.slice(4)))).map((e) => `${e.level}:${e.cityIndex}`)
  const n2 = N2_RELEASED ? ['N2:7'] : []
  expect(levels(() => false)).toEqual(['N5:0', 'N4:2', 'N3:4', ...n2])
  expect(levels((paw) => paw <= 24)).toEqual(['N5:1', 'N4:2', 'N3:4', ...n2])
  expect(levels((paw) => paw <= 72)).toEqual(['N4:3', 'N3:4', ...n2])
  expect(levels((paw) => paw > 48 && paw <= 144)).toEqual(['N5:0', 'N3:6', ...n2])
  expect(levels(() => true)).toEqual([])
})

test('telapak lulus: bantalan menjadi langkah ulang yang terbuka esok hari', () => {
  const { progress } = initialState()
  const done = (completedAt: number) => ({
    completedAt,
    bestAccuracy: 1,
    timesCompleted: 1,
    sessionsDone: 1,
  })
  for (const key of ['one', 'two', 'three', 'four'])
    progress.lessons[`paw-01:${key}`] = done(Date.now())
  progress.lessons['paw-01:palm'] = done(Date.now())
  const paw = () => buildPawMap(progress, labels)[0]!.units[0]!
  expect(paw().meta.test.id).toBe('paw-01:review')
  expect(paw().test.status).toBe('locked')
  progress.lessons['paw-01:palm'] = done(Date.now() - 2 * 86_400_000)
  expect(paw().test.status).toBe('current')
  progress.lessons['paw-01:review'] = done(Date.now())
  expect(paw().meta.test.id).toBe('paw-01:palm')
  expect(paw().test.status).toBe('done')
})

test('jari bersesi banyak: tetap jari sekarang sampai semua sesinya selesai, bukti lama tetap selesai', () => {
  const step = mapPaws[0]!.steps[1]!
  const original = step.sessions
  step.sessions = [{}, {}, {}]
  try {
    const { progress } = initialState()
    const toe = () => buildPawMap(progress, labels)[0]!.units[0]!.lessons[1]!
    progress.lessons['paw-01:one'] = {
      completedAt: Date.now(),
      bestAccuracy: 1,
      timesCompleted: 1,
      sessionsDone: 1,
    }
    expect(toe()).toMatchObject({ status: 'current', sessionsDone: 0, meta: { sessions: 3 } })
    const partial = { completedAt: null, bestAccuracy: 1, timesCompleted: 0, sessionsDone: 1 }
    progress.lessons['paw-01:two'] = partial
    expect(toe()).toMatchObject({ status: 'current', sessionsDone: 1 })
    progress.lessons['paw-01:two'] = { ...partial, sessionsDone: 3 }
    expect(toe()).toMatchObject({ status: 'done', sessionsDone: 3 })
    expect(buildPawMap(progress, labels)[0]!.units[0]!.lessons[2]!.status).toBe('current')
    progress.lessons['paw-01:two'] = { ...partial, sessionsDone: 1, completedAt: Date.now() }
    expect(toe()).toMatchObject({ status: 'done', sessionsDone: 3 })
  } finally {
    step.sessions = original
  }
})

for (const size of [
  { width: 375, height: 667 },
  { width: 1280, height: 800 },
])
  test(`kembali ke tab peta: jari aktif di tengah layar, bukan dasar peta (${size.width}x${size.height})`, async ({
    page,
  }) => {
    await page.setViewportSize(size)
    await openMap(page, 'new')
    const toe = toes(page).and(page.locator('[data-current]'))
    const nav = (path: string) => page.locator(`a[href="${path}"]:visible`).last()
    const atBottom = () =>
      page.evaluate(() => scrollY >= document.documentElement.scrollHeight - innerHeight - 80)
    // Tunggu layarnya benar-benar berganti; ketukan yang terlalu cepat membatalkan perpindahan sebelumnya.
    const viaWords = async () => {
      await nav('/kata').click()
      await expect(toe).toHaveCount(0)
      await nav('/belajar').click()
      await expect(toe).toHaveCount(1)
    }
    await expect(toe).toBeInViewport()
    for (const path of ['/kata', '/ulangan', '/profil']) {
      await nav(path).click()
      await expect(page).toHaveURL(new RegExp(path))
      await page.mouse.wheel(0, 20_000)
      await nav('/belajar').click()
      await expect(page).toHaveURL(/\/belajar/)
      await page.waitForTimeout(600)
      await expect(toe).toBeInViewport()
      expect(await atBottom()).toBe(false)
    }
    // Gulir sendiri di peta lalu pindah tab: posisinya dipulihkan, kecuali dasar peta.
    await page.mouse.move(size.width / 2, size.height / 2)
    await page.mouse.wheel(0, 600)
    await page.waitForTimeout(300)
    const kept = await page.evaluate(() => scrollY)
    await viaWords()
    await expect
      .poll(async () => Math.abs((await page.evaluate(() => scrollY)) - kept))
      .toBeLessThan(4)
    await page.mouse.wheel(0, 50_000)
    await expect.poll(atBottom).toBe(true)
    await viaWords()
    await expect.poll(atBottom).toBe(false)
    await expect(toe).toBeInViewport()
  })

// Akun admin membuka semua Paw, jadi tiap Paw punya jari berjalan. Dulu ref jari aktif dan [data-current] jatuh ke
// Paw terakhir sehingga peta tergulir ke dasar saat dibuka, sepulang pelajaran, dan kembali dari tab lain
// (laporan pemilik 28 November 2026, akun admin di iPhone).
for (const admin of [false, true])
  test(`peta dibuka, sepulang pelajaran, dan kembali dari tab: jari aktif terlihat${admin ? ', admin' : ''}`, async ({
    page,
  }) => {
    test.setTimeout(240_000)
    await page.setViewportSize({ width: 390, height: 844 })
    const state = accountState('new')
    state.auth = { status: 'linked', provider: 'email' }
    if (admin) state.demo.admin = true
    await seedAccount(page, state)
    const toe = toes(page).and(page.locator('[data-current]'))
    const nav = (path: string) => page.locator(`a[href="${path}"]:visible`).last()
    const check = async () => {
      await page.waitForTimeout(600)
      await expect(page.locator('[data-current]')).toHaveCount(1)
      await expect(toe).toBeInViewport()
      expect(
        await page.evaluate(
          () => scrollY < document.documentElement.scrollHeight - innerHeight - 80,
        ),
      ).toBe(true)
    }
    // Buka aplikasi.
    await page.goto('/belajar')
    await page.keyboard.press('Escape')
    await expect(toe).toHaveAccessibleName(/Sebutkan peranmu/)
    await check()
    // Selesai pelajaran: satu sesi jari pertama, lalu kembali ke peta.
    await toe.click()
    await page.locator('[data-start]').click()
    await expect(page).toHaveURL(/\/pelajaran\/paw-01\?langkah=one/)
    const next = page.getByRole('button', { name: 'Lanjut', exact: true })
    await teach01(page, 'one', 0)
    await play01(page, 'one', 0)
    for (let round = 0; round < 8 && !page.url().endsWith('/belajar'); round++)
      await next.click({ timeout: 3000 }).catch(() => {})
    await expect(page).toHaveURL(/\/belajar$/)
    await check()
    // Kembali dari tab lain.
    await nav('/kata').click()
    await expect(page).toHaveURL(/\/kata/)
    await nav('/belajar').click()
    await expect(page).toHaveURL(/\/belajar/)
    await check()
  })

// Paket fokus disembunyikan sampai dibangun ulang per kota (Keputusan bagian 2, Tujuan belajar): tujuan hanya
// menyarankan target harian.
const reasonLabel = {
  budaya: 'Budaya dan hiburan',
  kerja: 'Kerja atau magang',
  studi: 'Studi',
  penasaran: 'Cuma penasaran',
} as const
const goalLabel = { 1: 'Santai', 2: 'Normal', 4: 'Serius' } as const

for (const reason of REASONS)
  test(`onboarding tujuan ${reason}: target harian disarankan dan tujuan tersimpan`, async ({
    page,
  }) => {
    const state = accountState('new')
    state.user!.onboarding = null
    state.user!.mascot = 'atum'
    await seedAccount(page, state)
    await page.goto('/onboarding')
    await page.getByRole('radio', { name: reasonLabel[reason], exact: true }).click()
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    const recommended = page.getByRole('radio').filter({ hasText: 'Disarankan' })
    await expect(recommended).toHaveCount(1)
    await expect(recommended).toContainText(goalLabel[SUGGESTED_GOAL[reason]])
    await expect(recommended).toHaveAttribute('aria-checked', 'true')
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    await page.getByRole('radio', { name: 'Hiragana dan katakana' }).click()
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    await expect(page.getByRole('list', { name: 'Rute belajarmu' })).toContainText('Tes kana')
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    await expect(page).not.toHaveURL(/\/onboarding/)
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
    expect(saved.user.onboarding).toMatchObject({ reason, dailyGoal: SUGGESTED_GOAL[reason] })
  })

for (const admin of [false, true])
  for (const reason of REASONS)
    test(`peta tanpa paket fokus untuk tujuan ${reason}${admin ? ', admin' : ''}`, async ({
      page,
    }) => {
      const state = accountState('new')
      state.user!.onboarding!.reason = reason
      Object.assign(state.progress.lessons, allPaws)
      if (admin) state.demo.admin = true
      state.user!.settings.city = 'fukuoka'
      await seedAccount(page, state)
      await page.goto('/belajar')
      await page.keyboard.press('Escape')
      await expect(page.locator('[data-unit="paw-24"]')).toBeVisible()
      await expect(page.locator('[aria-labelledby="fokus-judul"]')).toHaveCount(0)
      await expect(page.getByText(/paket fokus/i)).toHaveCount(0)
      await page.goto(`/pelajaran/fokus-${reason}-l1`)
      await expect(
        page.getByRole('heading', { name: 'Konten pelajaran ini sedang disiapkan' }),
      ).toBeVisible()
    })

test('akun migrasi: kata sesi sebelumnya yang belum pernah dilihat tampil sebagai Kata baru di sesi berikutnya', async ({
  page,
}) => {
  // Keputusan bagian 1 (Sesi Paw, 10 Desember 2026): pembagian sesi bisa berubah di tengah jari, jadi kata sesi
  // sebelumnya yang belum ada di hafalan dikenalkan di depan sesi sekarang (src/domain/pawMissed.ts).
  const paw = JSON.parse(readFileSync('content/paw-01.json', 'utf8')) as {
    words: { key: string; jp: string }[]
    steps: { key: string; sessions: { cards: { words?: string[]; pattern?: string }[] }[] }[]
  }
  const sessions = paw.steps.find((step) => step.key === 'one')!.sessions
  const words = (cards: { words?: string[]; pattern?: string }[]) =>
    cards.flatMap((card) => card.words ?? [])
  // Sesi pertama yang masih punya ruang G10 untuk satu kartu tambahan.
  const index = sessions.findIndex(
    ({ cards }, i) => i > 0 && (cards.some((card) => card.pattern) ? 2 : 3) > words(cards).length,
  )
  expect(index).toBeGreaterThan(0)
  const earlier = sessions.slice(0, index).flatMap(({ cards }) => words(cards))
  const missed = earlier.at(-1)!
  const seen = earlier.slice(0, -1)
  const state = accountState('migrated')
  state.progress.lessons['paw-01:one'] = {
    completedAt: null,
    bestAccuracy: 1,
    timesCompleted: 0,
    sessionsDone: index,
  }
  const now = Date.now()
  for (const key of seen)
    state.srs.items[`vocab:paw-01:${key}`] = { lvl: 1, due: now, ok: 1, ng: 0, last: now }
  await seedAccount(page, state)
  await page.goto('/pelajaran/paw-01?langkah=one')
  await expect(page.getByRole('heading', { name: 'Kata baru', exact: true })).toBeVisible()
  const jp = paw.words.find((word) => word.key === missed)!.jp
  await expect(page.getByText(jp, { exact: true }).first()).toBeVisible()
})

/** Akun yang sudah menuntaskan Paw 1 sampai 41, dengan kata Paw 41 yang lolos `seen` sudah dikenalkan. */
function pastPaw41(seen: (key: string) => boolean) {
  const paw = JSON.parse(readFileSync('content/paw-41.json', 'utf8')) as {
    words: { key: string }[]
  }
  const now = Date.now()
  const state = accountState('new', now)
  for (let number = 1; number <= 41; number++)
    for (const key of ['one', 'two', 'three', 'four', 'palm', 'review'])
      state.progress.lessons[`paw-${String(number).padStart(2, '0')}:${key}`] = {
        completedAt: now,
        bestAccuracy: 1,
        timesCompleted: 1,
        sessionsDone: 3,
        xpEarned: 10,
      }
  for (const { key } of paw.words)
    if (seen(key))
      state.srs.items[`vocab:paw-41:${key}`] = { lvl: 1, due: now, ok: 1, ng: 0, last: now }
  return state
}

// Vたり、Vたりします menyusul ke Paw 41 sesudah banyak pelajar melewatinya (Keputusan bagian 2).
const TARI = 'V1たり、V2たりします'
const isTari = (key: string) => key.endsWith('-tari')
for (const { name, seen, session } of [
  { name: 'belum kenal', seen: (key: string) => !isTari(key), session: 1 },
  {
    name: 'baru sesi pertama',
    seen: (key: string) => !isTari(key) || key === 'read-tari' || key === 'see-tari',
    session: 2,
  },
  { name: 'sudah kenal', seen: () => true, session: null },
])
  test(`pola susulan Paw 41 di Ulangan: ${name}`, async ({ page }) => {
    await seedAccount(page, pastPaw41(seen))
    await page.goto('/ulangan')
    await page.getByText('Pola', { exact: true }).first().click()
    await expect(page.getByRole('searchbox')).toBeVisible()
    const added = page.locator('section[aria-labelledby="pat-new"]')
    await expect(page.getByText(TARI, { exact: true })).toHaveCount(1)
    if (session === null) {
      await expect(added).toHaveCount(0)
      return
    }
    await added.getByRole('button').click()
    await expect(page).toHaveURL(new RegExp(`paw-41\\?langkah=three&sesi=${session}$`))
    await expect(page.getByRole('heading', { name: 'Kata baru', exact: true })).toBeVisible()
  })

test('kartu pola sesi sebelumnya ikut tampil kalau seluruh katanya belum pernah dikenalkan', () => {
  // Pelajar di tengah jari saat Paw 41 bertambah pola langsung masuk sesi 2, yang soalnya sudah memakai polanya.
  const word = (itemId: string) => ({ kind: 'word', itemId }) as Card
  const pattern = { kind: 'pattern', title: TARI } as Card
  const earlier = [{ cards: [word('a'), pattern], taught: ['a'] }]
  const session = (...ids: string[]) => ({ cards: ids.map(word), taught: ids })
  const none = () => false
  expect(missedPawCards(earlier, session('b', 'c'), none)).toEqual([word('a'), pattern])
  expect(missedPawCards(earlier, session('b', 'c', 'd'), none)).toEqual([pattern])
  expect(missedPawCards(earlier, session('b'), (id) => id === 'a')).toEqual([])
})
