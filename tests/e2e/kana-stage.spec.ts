import { N2_RELEASED } from '../../src/domain/city.ts'
import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { DONT_KNOW, freshStart, playUntil } from './helpers.ts'
import {
  gradeKanaAttempt,
  kanaAnswerCorrect,
  kanaPassed,
  kanaQuestions,
  KANA_GROUPS,
  PAW_KANA_GROUPS,
} from '../../src/domain/kanaGate.ts'
import {
  buildKanaFlashDeck,
  confusableAvailable,
  kanaFlashAvailable,
  planKanaSession,
} from '../../src/domain/kanaSession.ts'
import kanaTable from '../../content/kana.json' with { type: 'json' }
import items from '../../content/items.json' with { type: 'json' }
import type { Item, KanaTable } from '../../src/domain/content.ts'
import voice from '../../src/assets/voice/index.json' with { type: 'json' }
import loanwords from '../../content/kana-loanwords.json' with { type: 'json' }
import type { AppState } from '../../src/services/types.ts'

const tap = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const heading = (page: Page, name: string) => page.getByRole('heading', { name, exact: true })
const saved = (page: Page): Promise<AppState> =>
  page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1') ?? '{}'))

// Permintaan pemilik 30 Nov: hasil → lencana baru (bila ada) → Paw terbuka → perkenalan Atum.
/**
 * Pelajaran "Huruf bertitik" (keputusan pemilik 2 Desember 2026): aturan ゛ ゜ dengan romaji, lalu 10 soal. Tes kana
 * mengalihkan ke sini selama pelajarannya belum selesai.
 */
async function playMarksLesson(page: Page, check?: () => Promise<void>) {
  await expect(page).toHaveURL(/\/persiapan-kana\/bertitik$/)
  await expect(heading(page, 'Huruf bertitik')).toBeVisible()
  await expect(tap(page, 'Dengarkan が ga')).toBeVisible()
  await check?.()
  await tap(page, 'Mulai latihan').click()
  for (let n = 1; n <= 10; n += 1) {
    await expect(page.getByRole('progressbar', { name: `Soal ${n} dari 10` })).toBeVisible()
    const choices = page.getByRole('group').getByRole('button')
    await expect(choices).toHaveCount(3)
    await expect(tap(page, 'Lanjut')).toBeDisabled()
    await choices.first().click()
    await expect(page.getByText(/^Betul!$|^Jawabannya /)).toBeVisible()
    if (n === 1) await check?.()
    await tap(page, 'Lanjut').click()
  }
  await expect(heading(page, 'Huruf bertitik beres')).toBeVisible()
  await expect(page.getByText(/^\d+ dari 10 benar$/)).toBeVisible()
  await check?.()
  expect((await saved(page)).progress.kana?.marksLesson).toBe(true)
  await tap(page, 'Lanjut ke tes kana').click()
  await expect(page).toHaveURL(/\/persiapan-kana\/tes$/)
}

async function kanaIntroduction(page: Page, newBadge = false) {
  await expect(heading(page, 'Kana lulus')).toBeVisible()
  await tap(page, 'Lanjut').click()
  if (newBadge) {
    await expect(page.locator('[data-badge-earned="penakluk-kana"]')).toBeVisible()
    await tap(page, 'Lanjut').click()
  }
  await expect(heading(page, 'Paw terbuka!')).toBeVisible()
  await tap(page, 'Lanjut').click()
  await expect(heading(page, 'Aku Atum, temanmu dari Fukuoka ke kota berikutnya.')).toBeVisible()
}

async function kanaHandoff(page: Page) {
  await kanaIntroduction(page)
  await expect(tap(page, 'Mulai dari dasar N5')).toBeVisible()
  await expect(tap(page, 'Cari levelmu')).toHaveCount(0)
  await expect(heading(page, 'Mau mulai dari mana?')).toHaveCount(0)
}

test('kana evidence requires correct reading and spelling in every family', () => {
  const questions = kanaQuestions(KANA_GROUPS)
  const clips = voice.clips as Record<string, unknown>
  for (const { banks } of KANA_GROUPS) {
    for (const bank of banks) {
      expect(bank.length).toBeGreaterThanOrEqual(3)
      expect(new Set(bank.map(([word]) => word)).size).toBe(bank.length)
      expect(bank.every(([word]) => clips[word] !== undefined)).toBe(true)
    }
  }
  for (const q of questions) {
    expect(q.answer).toMatch(/^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u)
    expect(clips[q.answer]).toBeDefined()
    if (q.kind === 'read') {
      expect(new Set(q.options).size).toBe(3)
      expect(q.options).toContain(q.answer)
      expect(q.options.every((option) => clips[option] !== undefined)).toBe(true)
    }
  }
  const answers = questions.map(({ answer }) => answer)
  expect(kanaPassed(gradeKanaAttempt(undefined, KANA_GROUPS, answers.slice(0, -1)).progress)).toBe(
    false,
  )
  const partial = gradeKanaAttempt(undefined, KANA_GROUPS, answers.with(1, 'sakka'))
  expect(partial.missed).toEqual(['hira-basic'])
  expect(kanaPassed(partial.progress)).toBe(false)
  const groups = KANA_GROUPS.filter((group) => partial.missed.includes(group.id))
  const retry = kanaQuestions(groups, partial.progress)
  expect(retry[1]?.answer).not.toBe(questions[1]?.answer)
  expect(
    kanaPassed(
      gradeKanaAttempt(
        partial.progress,
        groups,
        retry.map(({ answer }) => answer),
      ).progress,
    ),
  ).toBe(true)
  const type = questions.find((entry) => entry.kind === 'type')!
  expect(kanaAnswerCorrect(type, 'saka')).toBe(true)
  expect(kanaAnswerCorrect({ ...type, answer: 'は' }, 'wa')).toBe(false)
  expect(kanaAnswerCorrect({ ...type, answer: 'は' }, 'ha')).toBe(true)
  expect(kanaAnswerCorrect({ ...type, script: 'kata', answer: 'ホテル' }, 'hoteru')).toBe(true)
  expect(kanaAnswerCorrect({ ...type, script: 'kata', answer: 'ホテル' }, 'ほてる')).toBe(false)
  // Katakana panjang jadi dengar lalu pilih (keputusan pemilik 28 November 2026, Pedoman G24); ketik ティ tetap
  // dinilai lewat isTypedCorrect.
  const loan = { ...type, script: 'kata' as const, answer: 'パーティー' }
  expect(kanaAnswerCorrect(loan, 'pa-thi-')).toBe(true)
  expect(kanaAnswerCorrect(loan, 'pa-chi-')).toBe(false)
  const listen = questions.find((q) => q.group === 'kata-loan' && q.kind === 'listen')
  if (listen?.kind !== 'listen') throw new Error('kata-loan needs a listen question')
  expect(new Set(listen.options).size).toBe(3)
  expect(listen.options).toContain(listen.answer)
  expect(kanaAnswerCorrect(listen, listen.answer)).toBe(true)
  expect(
    kanaAnswerCorrect(
      listen,
      listen.options.find((o) => o !== listen.answer)!,
    ),
  ).toBe(false)
})

test('new learner studies a section, then completes the independent kana test', async ({
  page,
}) => {
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  delete state.progress.kana
  delete state.user!.settings.arrivals
  await seedAccount(page, state)
  await page.goto('/belajar')
  await expect(page).toHaveURL(/\/kana$/)
  const progress = page.getByRole('progressbar', { name: /huruf dasar menuju Paw/ })
  await expect(progress).toHaveAttribute('aria-valuenow', '0')
  await expect(page.getByRole('button', { name: /^あ,? a/ })).toBeVisible()
  await page.getByRole('radio', { name: 'Katakana' }).click()
  await tap(page, 'Sudah hafal? Tes lewati kana').click()
  await tap(page, 'Kembali').click()
  await expect(page.getByRole('radio', { name: 'Katakana' })).toBeChecked()
  const group = PAW_KANA_GROUPS[0]
  await page.setViewportSize({ width: 375, height: 660 })
  await page.goto(`/persiapan-kana/belajar/${group.id}`)
  await expect(heading(page, 'Latihan kata')).toBeVisible()
  await expect(tap(page, `Putar audio ${group.banks[0]![0]![0]}`)).toBeVisible()
  const wordList = await page.getByRole('list').boundingBox()
  expect(wordList!.y).toBeGreaterThan(130)
  await expect(tap(page, 'Cek bagian ini')).toBeInViewport({ ratio: 1 })
  await tap(page, 'Cek bagian ini').click()
  await tap(page, 'Lanjut').click()
  await answerQuestions(page, [group], undefined, 1)
  await expect(heading(page, 'Latih bagian ini lagi')).toBeVisible()
  await expect(page.getByText(/^\d+ dari \d+ soal benar$/)).toBeVisible()
  await expect(page.locator('strong', { hasText: 'か' })).toBeVisible()
  await tap(page, 'Tes ulang bagian ini').click()
  const first = (await saved(page)).progress.kana
  await answerQuestions(page, [group], first)
  await expect(heading(page, 'Lulus')).toBeVisible()
  await tap(page, 'Lanjut').click()
  await expect(page).toHaveURL(/\/kana$/)
  // Jalur reguler (/persiapan-kana/tes langsung) tetap melalui pelajaran "Huruf bertitik" dan berakhir di dasar N5.
  await page.goto('/tes')
  await expect(page).toHaveURL(/\/kana$/)
  await expect(
    page
      .getByRole('dialog')
      .getByRole('button', { name: 'Sudah hafal? Tes lewati kana', exact: true }),
  ).toBeVisible()
  await page.goto('/persiapan-kana/tes')
  await playMarksLesson(page)
  await tap(page, 'Lanjut').click()
  const evidence = (await saved(page)).progress.kana!
  expect((await saved(page)).user?.badges['penakluk-kana']).toBeUndefined()
  await answerQuestions(
    page,
    PAW_KANA_GROUPS.filter(({ id }) => !evidence.passed[id]),
    evidence,
  )
  await expect(heading(page, 'Kana lulus')).toBeVisible()
  await expect(
    page.getByText(`${PAW_KANA_GROUPS.length} dari ${PAW_KANA_GROUPS.length} bagian dikuasai`),
  ).toBeVisible()
  const completed = await saved(page)
  expect(completed.srs.items['kana:hira:a']).toMatchObject({ lvl: 3 })
  expect(completed.srs.items['kana:kata:a']).toMatchObject({ lvl: 3 })
  expect(completed.srs.items['kana:kata:do']).toMatchObject({ lvl: 3 })
  expect(completed.user?.badges['penakluk-kana']).toEqual(expect.any(Number))
  expect(completed.user?.closet).toMatchObject({
    // 25 untuk tiap aksara, ditambah 5 karena target harian ikut tercapai.
    earned: 55,
    claims: { 'kana:hira': 1, 'kana:kata': 1 },
  })
  // Owner request, 30 Nov: a newly earned badge has its own screen before the handoff.
  await tap(page, 'Lanjut').click()
  await expect(page.locator('[data-badge-earned="penakluk-kana"]')).toBeVisible()
  await expect(heading(page, 'Penakluk Kana')).toBeVisible()
  await expect(
    page.getByText('Dasar hiragana dan katakana sudah kamu kuasai!', { exact: true }),
  ).toBeVisible()
  await expect(page.locator('[data-milestone-trophy]')).toHaveCount(0)
  await tap(page, 'Lanjut').click()
  await expect(heading(page, 'Paw terbuka!')).toBeVisible()
  expect((await saved(page)).user?.badges['penakluk-kana']).toBe(
    completed.user?.badges['penakluk-kana'],
  )
  await tap(page, 'Lanjut').click()
  await expect(heading(page, 'Aku Atum, temanmu dari Fukuoka ke kota berikutnya.')).toBeVisible()
  await expect(tap(page, 'Mulai dari dasar N5')).toBeVisible()
  await expect(tap(page, 'Cari levelmu')).toHaveCount(0)
  await expect(heading(page, 'Mau mulai dari mana?')).toHaveCount(0)
  await page.goto('/kana')
  const openProgress = page.getByRole('progressbar', { name: /huruf dipelajari/ })
  await expect(openProgress).toHaveAttribute('aria-valuenow', '68')
  await tap(page, 'Latihan').click()
  await expect(tap(page, 'Huruf mirip')).toBeVisible()
  await expect(tap(page, 'Kilat 1 menit')).toBeVisible()
  await expect(tap(page, 'Sudah hafal? Tes lewati kana')).toHaveCount(0)
  await page.getByRole('radio', { name: 'Katakana' }).click()
  await expect(openProgress).toHaveAttribute('aria-valuenow', '68')
  await expect(tap(page, 'Latihan')).toBeVisible()
  await page.goto('/persiapan-kana')
  await kanaHandoff(page)
  await tap(page, 'Mulai dari dasar N5').click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-01$/)
  await expect(heading(page, 'Kata baru')).toBeVisible()
  await expect(page.getByText('Paw 1', { exact: true })).toBeVisible()
  expect((await saved(page)).user?.closet).toEqual(completed.user?.closet)
  await page.goto('/belajar')
  await expect(page).toHaveURL(/\/belajar$/)
})

// Tes migrasi akun lama dihapus: data versi lama kini di-reset rilis N5 (reset.spec.ts).
for (const [viewportWidth, viewportHeight] of [
  [360, 640],
  [375, 660],
]) {
  test(`kana question fits a ${viewportWidth} × ${viewportHeight} viewport and accepts IME composition`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: viewportWidth, height: viewportHeight })
    const state = accountState('new')
    // Pelajaran huruf bertitik sudah selesai, jadi tes kana langsung terbuka.
    state.progress.kana = { version: 1, passed: {}, marksLesson: true }
    await seedAccount(page, state)
    const fits = async () => {
      await expect(tap(page, 'Lanjut')).toBeInViewport({ ratio: 1 })
      const { width, height } = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight,
      }))
      expect(width).toBe(viewportWidth)
      expect(height).toBeLessThanOrEqual(viewportHeight + 1)
    }
    await page.goto('/persiapan-kana/tes')
    const gateQuestions = kanaQuestions(PAW_KANA_GROUPS)
    await expect(
      page.getByText(
        `±${Math.ceil(gateQuestions.length / 10)} menit, ${gateQuestions.length} soal baca & ketik`,
      ),
    ).toBeVisible()
    await fits()
    await tap(page, 'Lanjut').click()
    const first = gateQuestions[0]!
    if (first.kind !== 'read') throw new Error('Expected reading first')
    const choices = page.getByRole('group', { name: 'Jawabanmu' }).getByRole('button')
    const choice = choices.nth(first.options.indexOf(first.answer))
    await expect(tap(page, 'Lanjut')).toBeDisabled()
    await expect(choices).toHaveCount(3)
    await choice.click()
    await expect(choice).toHaveAttribute('aria-pressed', 'true')
    await tap(page, 'Laporkan soal').click()
    const report = page.getByRole('dialog', { name: 'Ada yang salah di soal ini?' })
    await expect(report).toBeVisible()
    await report.getByRole('button', { name: 'Tutup', exact: true }).click()
    await expect(report).toBeHidden()
    await expect(choice).toHaveAttribute('aria-pressed', 'true')
    await fits()
    const readingTitle = await heading(page, 'Pilih audio yang cocok').boundingBox()
    const readingChoices = await choices.last().boundingBox()
    const prompt = await page.locator('[lang="ja"]').filter({ hasText: first.answer }).boundingBox()
    const firstChoice = await choices.first().boundingBox()
    expect(firstChoice!.y - (prompt!.y + prompt!.height)).toBeGreaterThanOrEqual(28)
    expect(readingTitle!.y).toBeGreaterThan(viewportHeight / 10)
    const header = await page.getByRole('banner').boundingBox()
    const dock = await tap(page, 'Lanjut').boundingBox()
    const readingMidpoint = (readingTitle!.y + readingChoices!.y + readingChoices!.height) / 2
    const availableMidpoint = (header!.y + header!.height + dock!.y) / 2
    expect(Math.abs(readingMidpoint - availableMidpoint)).toBeLessThan(20)
    await tap(page, 'Lanjut').click()
    const audio = tap(page, 'Putar audio')
    await expect(audio).toBeInViewport({ ratio: 1 })
    const dictation = gateQuestions[1]!
    if (dictation.kind !== 'type') throw new Error('Expected typing second')
    await expect(page.getByText(`Hiragana: ${dictation.meaning[0]}`)).toBeInViewport({ ratio: 1 })
    const input = page.getByRole('textbox')
    await expect(input).toBeEnabled()
    await expectTypingLayout(page)
    await input.pressSequentially('SAKA')
    await expect(input).toHaveValue('さか')
    await audio.click()
    await expect(input).toHaveValue('さか')
    await input.dispatchEvent('compositionstart')
    await input.fill('さか')
    await input.dispatchEvent('compositionend', { data: 'さか' })
    await expect(input).toHaveValue('さか')
    await fits()
    const titleBounds = await heading(page, 'Dengar, lalu ketik').boundingBox()
    const inputBounds = await input.boundingBox()
    expect(titleBounds!.y).toBeGreaterThan(viewportHeight / 5)
    expect(inputBounds!.y + inputBounds!.height).toBeLessThan((viewportHeight * 4) / 5)
  })
}

async function onboardWithKana(page: Page, kanaLabel: RegExp) {
  await freshStart(page)
  await tap(page, 'Mulai belajar').click()
  await tap(page, 'Lanjut').click()
  await page.getByRole('button', { name: /^Adopsi / }).click()
  await page.getByRole('radio', { name: /Budaya/ }).click()
  await tap(page, 'Lanjut').click()
  await page.getByRole('radio', { name: /Normal/ }).click()
  await tap(page, 'Lanjut').click()
  await page.getByRole('radio', { name: kanaLabel }).click()
  await tap(page, 'Lanjut').click()
  const route = page.getByRole('list', { name: 'Rute belajarmu' })
  await expect(route.getByRole('listitem')).toHaveText([
    kanaLabel.test('Hiragana dan katakana') ? /Tes kana/ : /Kana/,
    /N5.*Fukuoka, Hiroshima/,
    /N4.*Okayama, Kobe/,
    /N3.*Osaka, Kyoto, Nagoya/,
    N2_RELEASED ? /N2.*Shizuoka, Yokohama, Tokyo, Sendai/ : /N2 segera hadir/,
  ])
  await expect(page.getByRole('main').locator('p')).toHaveText([
    N2_RELEASED ? 'Ikut JLPT N5 sampai N2' : 'Ikut JLPT N5 sampai N3',
  ])
  await expect(tap(page, 'Lanjut')).toBeInViewport({ ratio: 1 })
  await tap(page, 'Kembali').click()
  await expect(page.getByRole('radio', { name: kanaLabel })).toBeChecked()
  await tap(page, 'Lanjut').click()
  await tap(page, 'Lanjut').click()
}

// Hotfix iPhone: baris koreksi salah -> benar di layar "Latih bagian ini lagi" harus satu baris, bukan satu
// potongan huruf per baris (kelas flex kolom .grow menang urutan CSS di build produksi).
test('kana retry screen shows each correction on one line at 375 × 667', async ({ page }) => {
  const state = accountState('new')
  delete state.progress.kana
  delete state.user!.settings.arrivals
  await seedAccount(page, state)
  await page.setViewportSize({ width: 375, height: 667 })
  const group = KANA_GROUPS.find(({ id }) => id === 'kata-small')!
  const questions = kanaQuestions([group])
  const listen = questions.findIndex((q) => q.kind === 'listen')
  expect(listen).toBeGreaterThan(-1)
  await page.goto(`/persiapan-kana/belajar/${group.id}`)
  await tap(page, 'Cek bagian ini').click()
  await tap(page, 'Lanjut').click()
  await answerQuestions(page, [group], undefined, listen)
  await expect(heading(page, 'Latih bagian ini lagi')).toBeVisible()
  const rows = page.locator('[data-correction]')
  await expect(rows).toHaveCount(1)
  await expect(rows.first()).toContainText(`→ ${questions[listen]!.answer}`)
  const tops = await rows.first().evaluate((el) => {
    const range = document.createRange()
    range.selectNodeContents(el)
    return [...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top))
  })
  expect(new Set(tops).size).toBe(1)
  await expect(rows.first().locator('strong').first()).toHaveCSS(
    'text-decoration-line',
    'underline',
  )
})

test('kana listening questions play their audio on their own', async ({ page }) => {
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  delete state.progress.kana
  delete state.user!.settings.arrivals
  state.user!.settings.autoAudio = true
  await seedAccount(page, state)
  await page.setViewportSize({ width: 375, height: 660 })
  // Satu kelompok dengan soal dengar-pilih dan satu dengan soal dengar-ketik.
  for (const kind of ['listen', 'type'] as const) {
    const group = KANA_GROUPS.find((candidate) =>
      kanaQuestions([candidate]).some((q) => q.kind === kind),
    )!
    const questions = kanaQuestions([group])
    await page.goto(`/persiapan-kana/belajar/${group.id}`)
    await tap(page, 'Cek bagian ini').click()
    await page.evaluate(async () => {
      const path = '/src/services/index.ts'
      const { audioService } = await import(/* @vite-ignore */ path)
      const played: string[] = []
      ;(window as unknown as { played: string[] }).played = played
      const play = audioService.play.bind(audioService)
      audioService.play = (text: string, ...rest: unknown[]) => {
        played.push(text)
        return play(text, ...rest)
      }
    })
    await tap(page, 'Lanjut').click()
    for (const q of questions) {
      if (q.kind !== 'read') {
        await expect(page.getByRole('heading', { name: /^Dengar, lalu/ })).toBeVisible()
        await expect
          .poll(() => page.evaluate(() => (window as unknown as { played: string[] }).played))
          .toContain(q.answer)
      }
      await tap(page, 'Aku belum tahu').click()
    }
  }
})

test('kana words are short and katakana words are familiar loanwords', () => {
  for (const group of KANA_GROUPS)
    for (const bank of group.banks)
      for (const [word] of bank) {
        expect([...word.replace(/[ゃゅょャュョァィゥェォ]/gu, '')].length).toBeLessThanOrEqual(
          loanwords.maxMora,
        )
        if (group.script === 'kata') expect(loanwords.words).toContain(word)
      }
  for (const q of kanaQuestions(KANA_GROUPS))
    if (q.kind === 'type' && q.script === 'kata')
      expect([...q.answer].length).toBeLessThanOrEqual(3)
})

test('new learner choosing Hiragana dan katakana goes straight to kana test, then can take N5 placement', async ({
  page,
}) => {
  await onboardWithKana(page, /Hiragana dan katakana/)
  await expect(page).toHaveURL(/\/persiapan-kana\/tes$/)
  await expect(heading(page, 'Cek hiragana dan katakana dulu')).toBeVisible()
  await expect(tap(page, 'Belajar kana dulu saja')).toBeVisible()
  await tap(page, 'Mulai tes kana').click()

  // Fail once first to confirm supportive message and option to learn kana first
  await answerQuestions(page, PAW_KANA_GROUPS, undefined, 1)
  await expect(heading(page, 'Latih bagian ini lagi')).toBeVisible()
  await expect(
    page.getByText(/Tidak apa-apa! Latih dulu bagian yang masih ragu di tab Huruf/),
  ).toBeVisible()
  await expect(tap(page, 'Belajar kana dulu')).toBeVisible()

  // Retest the missed section and pass completely
  await tap(page, 'Tes ulang bagian ini').click()
  const afterFail = (await saved(page)).progress.kana!
  const remaining = PAW_KANA_GROUPS.filter(({ id }) => !afterFail.passed[id])
  expect(remaining).toHaveLength(1)
  await answerQuestions(page, remaining, afterFail)

  // Owner request: celebrate first, then let Atum guide the choice on its own screen.
  await expect(heading(page, 'Kana lulus')).toBeVisible()
  await expect(
    page.getByText(`${PAW_KANA_GROUPS.length} dari ${PAW_KANA_GROUPS.length} bagian dikuasai`),
  ).toBeVisible()
  await kanaIntroduction(page, true)
  await tap(page, 'Lanjut').click()
  await expect(heading(page, 'Mau mulai dari mana?')).toBeVisible()
  const n5 = page.getByRole('button', { name: 'N5: Fukuoka, Hiroshima', exact: true })
  const n4 = page.getByRole('button', { name: 'N4: Okayama, Kobe', exact: true })
  const n3 = page.getByRole('button', { name: 'N3: Osaka, Kyoto, Nagoya', exact: true })
  await expect(n5).toHaveAttribute('aria-pressed', 'true')
  await expect(n4).toBeVisible()
  await expect(n3).toBeVisible()
  await expect(n5.locator('[data-ruby-base]')).toHaveText(['福岡', '広島'])
  await expect(n4.locator('[data-ruby-base]')).toHaveText(['岡山', '神戸'])
  await expect(n3.locator('[data-ruby-base]')).toHaveText(['大阪', '京都', '名古屋'])
  await expect(n4.locator('rt').last()).toHaveText('こうべ')
  for (const choice of [n5, n4, n3]) {
    const separator = choice.getByText('、', { exact: true }).first()
    await expect(separator).toBeVisible()
    await expect(separator).toHaveAttribute('lang', 'ja')
    await expect(separator.locator('rt')).toHaveCount(0)
  }
  const n5Badge = n5.getByText('N5', { exact: true })
  const n4Badge = n4.getByText('N4', { exact: true })
  const n3Badge = n3.getByText('N3', { exact: true })
  expect((await n5Badge.boundingBox())?.x).toBe((await n4Badge.boundingBox())?.x)
  expect((await n5Badge.boundingBox())?.x).toBe((await n3Badge.boundingBox())?.x)
  await expect(page.getByRole('button', { name: /^N2:/ })).toHaveCount(0)

  // Choosing placement opens /tes directly
  await tap(page, 'Cari levelmu').click()
  await expect(page).toHaveURL(/\/tes$/)
  await expect(heading(page, 'Tes Fukuoka')).toBeVisible()
  await tap(page, 'Kembali').click()
  await expect(page).toHaveURL(/\/persiapan-kana$/)
  await expect(heading(page, 'Mau mulai dari mana?')).toBeVisible()
  await expect(n5).toHaveAttribute('aria-pressed', 'true')
  await expect(n4).toBeVisible()
})

test('kana shortcut N5 can start Fukuoka without city placement', async ({ page }) => {
  await onboardWithKana(page, /Hiragana dan katakana/)
  await tap(page, 'Mulai tes kana').click()
  await answerQuestions(page, PAW_KANA_GROUPS)
  await kanaIntroduction(page, true)
  await tap(page, 'Lanjut').click()
  await expect(heading(page, 'Mau mulai dari mana?')).toBeVisible()
  await tap(page, 'Lanjut').click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-01$/)
  expect((await saved(page)).progress.placement).toBeNull()
})

for (const partial of [false, true]) {
  test(`kana shortcut N4 opens Okayama and ${partial ? 'keeps a partial placement' : 'falls back to Hiroshima'}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    await onboardWithKana(page, /Hiragana dan katakana/)
    await tap(page, 'Mulai tes kana').click()
    await answerQuestions(page, PAW_KANA_GROUPS)
    await kanaIntroduction(page, true)
    await tap(page, 'Lanjut').click()
    await page.getByRole('button', { name: 'N4: Okayama, Kobe', exact: true }).click()
    await expect(tap(page, 'Lanjut')).toBeInViewport({ ratio: 1 })
    await tap(page, 'Lanjut').click()
    await expect(heading(page, 'Tes Okayama')).toBeVisible()

    const answers: string[] = partial
      ? await page.evaluate(async () => {
          const path = '/src/screens/lesson/pawExam.ts'
          const { pawExams } = await import(/* @vite-ignore */ path)
          return pawExams['paw-okayama-ujian'].questions
            .slice(0, 5)
            .map((q: { answer: string }) => q.answer)
        })
      : []
    const result = partial ? /^Mulai dari Paw 51$/ : /^Mulai dari awal Hiroshima$/
    await tap(page, 'Lanjut').click()
    await playUntil(page, result, async () => answers.shift() ?? DONT_KNOW)
    await tap(page, partial ? 'Mulai Paw 51' : 'Mulai Hiroshima').click()
    await tap(page, 'Mulai tanpa aksesori').click()
    const paw = partial ? 'paw-51' : 'paw-25'
    await expect(page).toHaveURL(new RegExp(`/pelajaran/${paw}$`))
    const { progress } = await saved(page)
    expect(progress.placement?.result).toBe(paw)
    expect(Object.keys(progress.units).filter((id) => id.startsWith('paw-'))).toHaveLength(
      partial ? 50 : 24,
    )
    expect(progress.units[paw]).toBeUndefined()
  })
}

// Keputusan pemilik 19 Desember 2026 (Opsi B): setelah kembali ke /kana, tombol "Sudah hafal? Tes lewati kana"
// tetap langsung menuju tes (tanpa dialihkan ke "Huruf bertitik") dan menampilkan pilihan level setelah lulus.
test('new learner can skip directly to kana test from /kana without marks lesson and choose level', async ({
  page,
}) => {
  await onboardWithKana(page, /Hiragana dan katakana/)
  await expect(page).toHaveURL(/\/persiapan-kana\/tes$/)
  await tap(page, 'Belajar kana dulu saja').click()
  await expect(page).toHaveURL(/\/kana$/)
  await expect(page.getByRole('dialog', { name: 'Mulai dari kana' })).toBeVisible()
  await tap(page, 'Lewati').click()
  await page.reload()
  await tap(page, 'Sudah hafal? Tes lewati kana').click()
  await expect(page).toHaveURL(/\/persiapan-kana\/tes\?lewati=1$/)
  await expect(heading(page, 'Uji Bebas Romaji')).toBeVisible()
  await expect(page.getByText(/Lulus untuk langsung lewati kana dan buka kosakata\./)).toBeVisible()
  await tap(page, 'Mulai tes kana').click()
  await answerQuestions(page, PAW_KANA_GROUPS)
  await kanaIntroduction(page, true)
  await tap(page, 'Lanjut').click()
  await expect(heading(page, 'Mau mulai dari mana?')).toBeVisible()
  await expect(tap(page, 'Cari levelmu')).toBeVisible()
  await tap(page, 'Lanjut').click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-01$/)
})

test('kana pacing: ~12-question learn session, short words, look-alikes, and 1-min quick quiz', async ({
  page,
}) => {
  const table = kanaTable as unknown as KanaTable
  const dict = Object.fromEntries((items as unknown as Item[]).map((item) => [item.id, item]))
  const hasAudio = () => true

  // 1. Fresh 5-character learn session stays around 12 questions and includes short words
  const firstPlan = planKanaSession('learn', table, 'hira', {}, dict, hasAudio)
  expect(firstPlan).not.toBeNull()
  expect(firstPlan!.questions.length).toBeGreaterThanOrEqual(10)
  expect(firstPlan!.questions.length).toBeLessThanOrEqual(14)
  expect(firstPlan!.questions.some((q) => q.type === 'L01' && q.prompt.jp.length >= 2)).toBe(true)

  // 2. Look-alike drills cover さ/ち, ぬ/め (hira) and シ/ツ, ソ/ン (kata)
  const hiraLookalikeSrs = Object.fromEntries(
    ['kana:hira:sa', 'kana:hira:chi', 'kana:hira:nu', 'kana:hira:me'].map((id) => [
      id,
      { lvl: 1, due: 0, ok: 1, ng: 0, last: Date.now() },
    ]),
  )
  expect(confusableAvailable(table, 'hira', hiraLookalikeSrs)).toBe(true)
  const hiraConfusable = planKanaSession(
    'confusable',
    table,
    'hira',
    hiraLookalikeSrs,
    dict,
    hasAudio,
  )
  expect(hiraConfusable).not.toBeNull()
  expect(hiraConfusable!.questions.length).toBeGreaterThanOrEqual(6)

  const kataLookalikeSrs = Object.fromEntries(
    ['kana:kata:shi', 'kana:kata:tsu', 'kana:kata:so', 'kana:kata:n'].map((id) => [
      id,
      { lvl: 1, due: 0, ok: 1, ng: 0, last: Date.now() },
    ]),
  )
  expect(confusableAvailable(table, 'kata', kataLookalikeSrs)).toBe(true)
  const kataConfusable = planKanaSession(
    'confusable',
    table,
    'kata',
    kataLookalikeSrs,
    dict,
    hasAudio,
  )
  expect(kataConfusable).not.toBeNull()
  expect(kataConfusable!.questions.length).toBeGreaterThanOrEqual(6)

  // 3. 1-minute quick quiz deck works and UI fits 375 × 660 without scroll
  expect(kanaFlashAvailable(table, 'hira', hiraLookalikeSrs)).toBe(true)
  const flashDeck = buildKanaFlashDeck(table, 'hira', hiraLookalikeSrs, dict, hasAudio)
  expect(flashDeck.length).toBeGreaterThanOrEqual(8)

  const state = accountState('new')
  delete state.progress.kana
  Object.assign(state.srs.items, hiraLookalikeSrs)
  await seedAccount(page, state)
  await page.setViewportSize({ width: 375, height: 660 })
  await page.goto('/kana')
  await expect(page.getByRole('progressbar', { name: /^Menuju Paw: 4 dari 142/ })).toBeVisible()
  await tap(page, 'Latihan').click()
  await expect(tap(page, 'Huruf mirip')).toBeVisible()
  await expect(tap(page, 'Kilat 1 menit')).toBeVisible()

  await tap(page, 'Kilat 1 menit').click()
  await expect(page).toHaveURL(/\/kana\/kilat\/hira$/)
  await expect(heading(page, 'Kilat hiragana')).toBeVisible()
  await tap(page, 'Mulai').click()
  await expect(page.getByText('60')).toBeVisible()
  const dims = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    sh: document.documentElement.scrollHeight,
  }))
  expect(dims.sw).toBe(375)
  expect(dims.sh).toBeLessThanOrEqual(661)
})

async function answerQuestions(
  page: Page,
  groups: Parameters<typeof kanaQuestions>[0],
  progress?: AppState['progress']['kana'],
  failAt = -1,
) {
  for (const [index, q] of kanaQuestions(groups, progress).entries()) {
    if (q.kind === 'read') {
      const choice = 'ABC'[q.options.indexOf(q.answer)]
      await expect(page.getByText(q.answer, { exact: true })).toBeVisible()
      await tap(page, `Putar pilihan ${choice}`).click()
    } else if (q.kind === 'listen') {
      await expect(heading(page, 'Dengar, lalu pilih tulisannya')).toBeVisible()
      const pick = index === failAt ? q.options.find((option) => option !== q.answer)! : q.answer
      await tap(page, pick).click()
    } else {
      await expectTypingLayout(page)
      await tap(page, 'Putar audio').click()
      const answer = index === failAt ? 'satta' : q.answer === 'パーティー' ? 'pa-thi-' : q.answer
      const input = page.getByRole('textbox')
      await input.fill(answer)
      if (answer === 'pa-thi-') await expect(input).toHaveValue('パーティー')
    }
    await tap(page, 'Lanjut').click()
  }
}

async function expectTypingLayout(page: Page) {
  const bubble = tap(page, 'Putar audio').locator('..')
  const input = page.getByRole('textbox')
  const title = heading(page, 'Dengar, lalu ketik')
  const progress = page.getByRole('banner')
  const action = tap(page, 'Lanjut')
  await expect(input).toBeInViewport({ ratio: 1 })
  const [promptBox, inputBox, titleBox, headerBox, actionBox] = await Promise.all(
    [bubble, input, title, progress, action].map((element) => element.boundingBox()),
  )
  if (!promptBox || !inputBox || !titleBox || !headerBox || !actionBox)
    throw new Error('The typing prompt, answer and controls must be visible')

  expect(inputBox.y - (promptBox.y + promptBox.height)).toBeGreaterThanOrEqual(28)
  const contentMiddle = (titleBox.y + inputBox.y + inputBox.height) / 2
  const availableMiddle = (headerBox.y + headerBox.height + actionBox.y) / 2
  expect(Math.abs(contentMiddle - availableMiddle)).toBeLessThan(24)
}

for (const [width, height] of [
  [360, 640],
  [375, 660],
]) {
  test(`marks lesson fits ${width} × ${height}: rule, question, feedback, done`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height })
    const state = accountState('new')
    state.auth = { status: 'linked', provider: 'email' }
    state.progress.kana = { version: 1, passed: {} }
    await seedAccount(page, state)
    await page.goto('/persiapan-kana/bertitik')
    let shot = 0
    await playMarksLesson(page, async () => {
      const size = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.scrollHeight,
      ])
      expect(size).toEqual([width, height])
      // Romaji hanya di tahap kana (Keputusan bagian 1 Batas romaji): kartu aturan menampilkannya.
      if (process.env.KANA_SHOTS)
        await page.screenshot({
          path: `${process.env.KANA_SHOTS}/bertitik-${width}-${(shot += 1)}.png`,
          animations: 'disabled',
        })
      void info
    })
    await expect(heading(page, 'Uji Bebas Romaji')).toBeVisible()
    const gate = kanaQuestions(PAW_KANA_GROUPS)
    expect(gate.filter((question) => question.group.endsWith('-marks'))).toHaveLength(8)
    await expect(page.getByText(`${gate.length} soal baca & ketik`, { exact: false })).toBeVisible()
  })
}
