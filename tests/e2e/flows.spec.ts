import { resolvePlacementOutcome } from '../../src/domain/placement.ts'
import type { Course } from '../../src/domain/content.ts'
import { expect, test, type Page } from './base.ts'
import items from '../../content/items.json' with { type: 'json' }
import placement from '../../content/placement.json' with { type: 'json' }
import stages from '../../content/stages.json' with { type: 'json' }
import { accountState, seedAccount, seedVerifiedKana } from './accounts.ts'
import {
  applyPreset,
  DONT_KNOW,
  expectNoHorizontalScroll,
  freshStart,
  playUntil,
  summaryNext,
  settled,
  type Answerer,
  toMap,
} from './helpers.ts'

const placementCourse = stages as unknown as Course
/** Hasil penempatan untuk unit lama tertentu, dari fungsi pemetaan yang sama dengan aplikasi. */
const placedAt = (startUnitId: string, startCity: string) =>
  resolvePlacementOutcome({
    startUnitId,
    startCity,
    fukuokaUnitOrder: placementCourse.stages
      .filter((stage) => stage.city === 'fukuoka')
      .flatMap((stage) => stage.units.map((unit) => unit.id)),
    allUnitOrder: placementCourse.stages.flatMap((stage) => stage.units.map((unit) => unit.id)),
  })

const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' })

/** Tab di bar bawah. Nama tab bisa diikuti keterangan lencana, misalnya jumlah ulangan. */
const tab = (page: Page, name: string) =>
  page.getByRole('navigation').getByRole('link', { name: new RegExp(`^${name}`) })

async function onboard(page: Page, kana: RegExp) {
  await freshStart(page)
  await button(page, 'Mulai belajar').click()
  // Sapaan, lalu pilihan bahasa (bahasa Indonesia sudah terpilih).
  await button(page, 'Lanjut').click()
  await button(page, 'Lanjut').click()
  await button(page, 'Lewati').click()
  await button(page, /^Adopsi /).click()
  await page.getByRole('radio', { name: /Budaya/ }).click()
  await button(page, 'Lanjut').click()
  await page.getByRole('radio', { name: /Normal/ }).click()
  await button(page, 'Lanjut').click()
  await page.getByRole('radio', { name: kana }).click()
  await button(page, 'Lanjut').click()
}

async function beginPlacement(page: Page) {
  await onboard(page, /^Hiragana$/)
  await seedVerifiedKana(page)
  await button(page, 'Cari levelmu').click()
  await expect(page).toHaveURL(/\/tes$/)
  await expect(page.getByRole('heading', { name: 'Cek kosakata' })).toBeVisible()
}

const stagesById = new Map(stages.stages.map((stage) => [stage.id, stage.number]))
const vocab = placement.kosakata.flatMap((group) =>
  group.questions.map((question) => ({ ...question, stage: stagesById.get(group.stage)! })),
)

/** Mencatat teks yang diucapkan supaya soal dengar bisa dijawab. */
async function recordSpeech(page: Page) {
  await page.addInitScript(() => {
    const record = (text: string) => ((window as unknown as { spoken: string }).spoken = text)
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        speak: (utterance: SpeechSynthesisUtterance) => record(utterance.text),
        getVoices: () => [],
        cancel() {},
      },
    })
    // Tanpa Web Audio, klip rekaman tidak dipakai dan semua suara lewat speechSynthesis yang dicatat di atas.
    delete (window as { AudioContext?: unknown }).AudioContext
  })
}

/** Menjawab benar semua soal, kecuali soal kosakata dari tahap `failFrom` ke atas. */
function placementAnswers(failFrom?: number): Answerer {
  return async (page: Page) => {
    const screen = page.locator('main, [class*="screen"]').first()
    const text = await screen.innerText()
    // Teks Jepang dibaca tanpa furigana supaya kata berkanji bisa dicocokkan.
    const japanese = await screen.evaluate((element) => {
      const copy = element.cloneNode(true) as HTMLElement
      copy.querySelectorAll('rt').forEach((node) => node.remove())
      return copy.textContent ?? ''
    })
    const playback = page.getByRole('button', { name: 'Putar suara', exact: true })
    const listening = await playback.count()
    if (listening > 0) await playback.first().click()
    const spoken = await page.evaluate(() => (window as unknown as { spoken?: string }).spoken)
    const promptOf = (question: (typeof vocab)[number]) =>
      ('prompt' in question ? question.prompt : undefined) as
        { jp?: string; id?: string; before?: string; after?: string } | undefined
    const word = (meaning: string) =>
      new RegExp(`(^|[^\\p{L}])${meaning.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^\\p{L}]|$)`, 'u')
    // Soal dengar dikenali dari suaranya, karena pilihannya bisa sama dengan kalimat soal lain. Sisanya dari
    // yang paling khas: kalimat Jepang, kalimat rumpang, lalu arti satu kata (arti bisa muncul di pilihan soal
    // lain, jadi dicocokkan sebagai kata utuh dan paling akhir).
    const match =
      (listening > 0
        ? vocab.find(
            (question) =>
              !promptOf(question) && 'audioText' in question && question.audioText === spoken,
          )
        : undefined) ??
      vocab.find((question) => {
        const prompt = promptOf(question)
        return prompt?.jp !== undefined && japanese.includes(prompt.jp)
      }) ??
      vocab.find((question) => {
        const prompt = promptOf(question)
        return (
          prompt?.after !== undefined &&
          japanese.includes(prompt.before ?? '') &&
          japanese.includes(prompt.after) &&
          (!prompt.id || text.includes(prompt.id))
        )
      }) ??
      vocab.find((question) => {
        const prompt = promptOf(question)
        return (
          prompt?.id !== undefined &&
          prompt.jp === undefined &&
          prompt.after === undefined &&
          word(prompt.id).test(text)
        )
      })
    if (match && failFrom && match.stage >= failFrom) return DONT_KNOW
    if (match) return match.answer
    return listening > 0 ? (spoken ?? null) : null
  }
}

test('pengguna baru: pelajaran pertama, ringkasan, lalu ajakan login', async ({ page }) => {
  await onboard(page, /Belum sama sekali/)
  await expect(page).toHaveURL(/\/kana$/)
  await seedVerifiedKana(page)
  await button(page, 'Mulai dari dasar N5').click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-01$/)
  await page.goto('/pelajaran/f-u1-l1')
  await expect(page).toHaveURL(/\/pelajaran\/f-u1-l1/)
  // Sesi pertama dibuka dengan kartu huruf baru (huruf selalu di awal sesi): Fukuoka mulai dari sapaan, dengan romaji.
  await expect(page.getByText(/(Kata|Huruf) baru/).first()).toBeVisible()
  await playUntil(page, /Siap tanpa bantuan/)
  await button(page, 'Lanjut').click()
  await expect(page.getByText('Tanpa bantuan')).toBeVisible()
  await expect(page.locator('rt')).toHaveCount(0)
  await playUntil(page, /Pelajaran selesai|Nilai sempurna/)
  await summaryNext(page)
  await button(page, 'Lanjut').click()
  await expect(page.getByRole('heading', { name: 'Simpan progresmu' })).toBeVisible()
  await button(page, 'Nanti saja').click()
  // Sambutan Fukuoka tampil sekali sebelum peta pertama (Keputusan: Sambutan kota).
  await toMap(page)
  await expect(page.getByRole('button', { name: /^Pelajaran 1, Sebutkan peranmu/ })).toBeVisible()
})

// Tes 'pengguna lama tanpa penanda kota langsung di peta' dihapus: reset rilis N5 sengaja mengosongkan penanda kota,
// jadi setiap akun melihat sambutan kota lagi (Keputusan bagian 2).
test('tes penempatan: Fukuoka sempurna, tawaran tes Hiroshima, paling jauh Tahap 4 Hiroshima', async ({
  page,
}) => {
  await recordSpeech(page)
  const state = accountState('new')
  Object.assign(state.user!.settings, { romaji: 'always', furigana: 'never' })
  state.srs.items['kanji:月'] = { lvl: 1, due: 0, ok: 0, ng: 0, last: 0 }
  await seedAccount(page, state)
  await page.goto('/tes')
  await button(page, 'Lanjut').click()
  const checkpoints = new Set<string>()
  let furiganaSeen = false
  const answer: Answerer = async (current) => {
    const readings = await current.locator('rt').allTextContents()
    const visibleReadings = readings.filter(Boolean)
    furiganaSeen ||= visibleReadings.length > 0
    const annotatedChars = await current.locator('ruby').evaluateAll((nodes) =>
      nodes.map((node) =>
        Array.from(node.childNodes)
          .filter((child) => child.nodeType === Node.TEXT_NODE)
          .map((child) => child.textContent)
          .join(''),
      ),
    )
    expect(annotatedChars).not.toContain('月')
    expect(
      visibleReadings.every((text) => /^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u.test(text)),
    ).toBe(true)
    for (const label of await current
      .getByText(/^(Fukuoka|Hiroshima) · Kosakata \d$/)
      .allTextContents())
      checkpoints.add(label)
    return placementAnswers()(current)
  }
  await playUntil(page, /Cek kosakata Hiroshima/, answer)
  // Lulus melompat dua tahap: 1, 3, lalu 4, dan semua pos Fukuoka hampir sempurna, jadi tes Hiroshima ditawarkan.
  expect([...checkpoints]).toEqual([1, 3, 4].map((stage) => `Fukuoka · Kosakata ${stage}`))
  await expect(page.getByRole('heading', { name: 'Cek kosakata Hiroshima?' })).toBeVisible()
  checkpoints.clear()
  await button(page, 'Coba Hiroshima').click()
  await playUntil(page, /Hiroshima · Paw/, answer)
  // Bagian Hiroshima juga paling jauh melewati Tahap 4, jadi nilai sempurna mulai di Tahap 5 Hiroshima (Unit 9).
  expect([...checkpoints]).toEqual([1, 3, 4].map((stage) => `Hiroshima · Kosakata ${stage}`))
  await expect(
    page.getByRole('heading', {
      name: `Hiroshima · Paw ${placedAt('h-u9', 'hiroshima').startPawCode}`,
    }),
  ).toBeVisible()
  expect(furiganaSeen).toBe(true)
  await expect(page.getByText(/^Saran mulai · \d+ dari \d+ benar$/)).toBeVisible()
  await expectNoHorizontalScroll(page)
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(
    page.viewportSize()!.height,
  )
  await button(page, 'Mulai').click()
  // Lolos melewati Tahap 1: perayaan dengan set eksklusif Samurai.
  await expect(
    page.getByRole('heading', {
      name: `Langsung ke Paw ${placedAt('h-u9', 'hiroshima').startPawCode}!`,
    }),
  ).toBeVisible()
  await button(page, 'Pakai Samurai dan mulai').click()
  await expect(page).toHaveURL(placedAt('h-u9', 'hiroshima').arrivePath)
  const saved = await page.evaluate(
    () =>
      (
        JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as {
          user?: { closet?: { wear?: string } }
        }
      ).user?.closet?.wear,
  )
  expect(saved).toBe('samurai')
})

test('tes penempatan: tawaran Hiroshima ditolak, mulai dari awal Fukuoka', async ({ page }) => {
  await recordSpeech(page)
  await beginPlacement(page)
  await button(page, 'Lanjut').click()
  await playUntil(page, /Cek kosakata Hiroshima/, placementAnswers())
  await button(page, 'Mulai dari Fukuoka').click()
  await expect(page.getByRole('heading', { name: 'Fukuoka · Paw 01' })).toBeVisible()
  await expect(page.getByText('18 dari 18 benar', { exact: true })).toBeVisible()
  await expect(page.getByText('Saran mulai', { exact: false })).toHaveCount(0)
  await button(page, 'Mulai').click()
  await expect(page).toHaveURL(/\/pelajaran\/paw-01$/)
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1') ?? '{}').progress.units),
  ).toEqual({})
})

test('tes penempatan: gagal di Tahap 3, mundur ke Tahap 2, mulai di Unit 5', async ({ page }) => {
  await recordSpeech(page)
  await beginPlacement(page)
  await button(page, 'Lanjut').click()
  await playUntil(page, /Fukuoka · Paw/, placementAnswers(3))
  // Unit lama dipetakan proporsional ke 18 Paw (resolvePlacementOutcome, 4db4010): Unit 5 jatuh di Paw 06.
  await expect(
    page.getByRole('heading', {
      name: `Fukuoka · Paw ${placedAt('f-u5', 'fukuoka').startPawCode}`,
    }),
  ).toBeVisible()
})

test('tes penempatan: Tahap 2 setengah benar, unit di tahap itu diuji', async ({ page }) => {
  await recordSpeech(page)
  await beginPlacement(page)
  await button(page, 'Lanjut').click()
  // Tahap 1 benar semua, Tahap 2 hanya dua soal pertama yang benar, Tahap 3 tidak tahu.
  let stageTwo = 0
  let probedUnitThree = false
  const base = placementAnswers(3)
  await playUntil(page, /Fukuoka · Paw/, async (current) => {
    if (await current.getByText('Kalimat · Unit 3', { exact: true }).count()) probedUnitThree = true
    const label = await current.getByText('Fukuoka · Kosakata 2', { exact: true }).count()
    if (label > 0) {
      stageTwo += 1
      if (stageTwo > 2) return DONT_KNOW
    }
    return base(current)
  })
  // Tahap 2 berisi Unit 3 dan 4: Unit 3 yang diuji lebih dulu.
  expect(probedUnitThree).toBe(true)
  await expect(page.getByRole('heading', { name: /Fukuoka · Paw 0[34]$/ })).toBeVisible()
})

test('tes penempatan: merasa bisa hiragana belum cukup untuk membuka paw', async ({ page }) => {
  await onboard(page, /^Hiragana$/)
  await expect(page).toHaveURL(/\/kana$/)
  await page.goto('/pelajaran/paw-01')
  await expect(page).toHaveURL(/\/kana$/)
  await expect(
    page.getByRole('dialog').getByRole('button', { name: 'Tes kana', exact: true }),
  ).toBeVisible()
})

test('jari paw selesai: koban di bilah harian dan hadiah XP tetap terbang di peta', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai kanji/)
  // Tinggal satu sesi untuk menuntaskan jari pertama Hiroshima.
  const lastSession = stages.stages.find((stage) => stage.city === 'hiroshima')!.units[0]!
    .lessons[0]!.sessions
  await page.evaluate((sessions) => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
    state.progress.lessons['h-u1-l1'] = {
      completedAt: null,
      bestAccuracy: 1,
      timesCompleted: 0,
      sessionsDone: sessions - 1,
      xpEarned: 25,
    }
    // Pencapaian minggu aktif bergantung tanggal; diklaim dulu supaya koban tes hanya dari pelajaran.
    const year = new Date().getFullYear()
    for (const y of [year - 1, year, year + 1])
      for (let w = 1; w <= 53; w += 1)
        state.user.closet.claims[`minggu:${y}-W${String(w).padStart(2, '0')}`] = 1
    localStorage.setItem('atum:v1', JSON.stringify(state))
  }, lastSession)
  await page.goto('/pelajaran/h-u1-l1')
  await playUntil(page, /Pelajaran selesai|Nilai sempurna/)
  await summaryNext(page)
  // Kobannya terbang di ringkasan sesi; layar jari selesai menampilkannya diam.
  await expect(page.locator('[data-koban-anim="play"]')).toHaveCount(1)
  await button(page, 'Lanjut').click()
  await expect(page.getByRole('heading', { name: 'Jari ke-1 selesai!' })).toBeVisible()
  await expect(page.locator('[data-koban-anim="still"]')).toHaveCount(1)
  // Sesi baru (2) dan paw selesai pertama kali (4), ditambah target harian (5) kalau tercapai: bilah harian
  // berakhir di jumlah yang sama.
  const gained = Number((await page.getByText(/^\+\d+ koban$/).innerText()).replace(/\D/g, ''))
  expect(gained).toBeGreaterThanOrEqual(6)
  await expect(page.getByText(`${gained}/15 koban hari ini`)).toBeVisible()
  await button(page, 'Lanjut').click()
  await expect(page).toHaveURL(/\/belajar/)
  // XP sesi terbang ke bar atas, lalu hadiahnya hilang sendiri.
  await expect(page.getByRole('status').filter({ hasText: /^Dapat \d+ XP/ })).toBeAttached()
  await expect(page.getByText(/^Dapat \d+ XP/)).toHaveCount(0, { timeout: 10_000 })
})

test('kana: pelajari huruf baru dengan kartu kenalan', async ({ page }) => {
  await applyPreset(page, /^Tamu setelah sesi pertama/)
  await tab(page, 'Huruf').click()
  await expect(page.getByRole('heading', { name: 'Ayo belajar hiragana!' })).toBeVisible()
  await button(page, /^Pelajari huruf/).click()
  await expect(page.getByText('Huruf baru').first()).toBeVisible()
  await playUntil(page, /Huruf baru dipelajari|Nilai sempurna/)
  await summaryNext(page)
  await button(page, 'Lanjut').click()
  await expect(page.getByRole('progressbar', { name: '5 dari 104 huruf dipelajari' })).toBeVisible()
})

test('huruf: kanji menu signs use their own reading without changing lesson vocabulary', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai kanji/)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    delete state.srs.items['kanji:中']
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji' }).click()
  await button(page, /^中[,、]/).click()
  const menu = page.getByRole('listitem').filter({ hasText: /Menu restoran.*porsi sedang/ })
  await expect(menu.locator('rt')).toHaveText('ちゅう')

  const lessonWord = await page.evaluate(async () => {
    const contentPath = '/src/services/local/contentService.ts'
    const hintsPath = '/src/domain/hints.ts'
    const { displayGlossary } = await import(/* @vite-ignore */ contentPath)
    const { tokenize } = await import(/* @vite-ignore */ hintsPath)
    return tokenize('かばんの中に本やケータイがあります。', displayGlossary).find(
      ({ text }: { text: string }) => text === '中',
    )?.gloss
  })
  expect(lessonWord).toMatchObject({ id: 'vocab:naka', kana: 'なか', meaning: 'dalam' })
})

test('huruf: kanji dikenalkan lewat kartu kenalan dan dilatih di dalam kata', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await applyPreset(page, /^Mulai kanji/)
  await tab(page, 'Huruf').click()
  await page.getByRole('radio', { name: 'Kanji' }).click()
  await expect(page.getByRole('heading', { name: 'Kanji', exact: true })).toBeVisible()
  await expect(page.getByText('BETA', { exact: true })).toHaveCount(0)
  await expect(page.getByText('0/54', { exact: true })).toBeVisible()
  await page.screenshot({
    path: testInfo.outputPath('kanji-library-375x660.png'),
    animations: 'disabled',
  })
  await page.getByRole('button', { name: /^人,/ }).click()
  await expect(page.getByRole('dialog').locator('[lang="ja-Latn"]')).toHaveCount(0)
  await expect(page.getByRole('dialog').locator('[class*="sheetKana"] rt')).toHaveText('ひと')
  await expect(
    page
      .getByRole('dialog')
      .locator('[class*="exampleJp"]')
      .filter({ hasText: /^人/ })
      .first()
      .locator('rt'),
  ).toHaveText('ひと')
  await page.keyboard.press('Escape')
  await button(page, /^Pelajari 2 kanji/).click()
  await expect(page.getByText('Kata baru').first()).toBeVisible()
  await expect(page.getByText('ひと', { exact: true })).toBeVisible()
  await expect(page.locator('[lang="ja-Latn"]')).toHaveCount(0)
  await button(page, 'Oke, sudah kenal').click()
  await settled(page)
  await expect(page.locator('[lang="ja-Latn"]')).toHaveCount(0)
  await expect(page.getByRole('group', { name: 'Jawabanmu' })).toBeVisible()
  await page.screenshot({
    path: testInfo.outputPath('kanji-learn-375x660.png'),
    animations: 'disabled',
  })
  await page
    .locator('button')
    .filter({ hasText: /^orang$/ })
    .click()
  await button(page, 'Periksa').click()
  await expect(page.locator('[lang="ja-Latn"]')).toHaveCount(0)
  await button(page, 'Lanjut').click()
  await expect(page.getByText('Kanji baru').first()).toBeVisible()
  await expect(page.getByText('Bacaan on', { exact: true })).toBeVisible()
  await expect(page.getByText('Bacaan kun', { exact: true })).toBeVisible()
  await expect(page.getByText('Dipakai di', { exact: true })).toBeVisible()
  await expect(page.getByText('ひと').first()).toBeVisible()
  await playUntil(page, /Kanji baru dipelajari|Nilai sempurna/)
  await summaryNext(page)
  await button(page, 'Lanjut').click()
  await page.getByRole('radio', { name: 'Kanji' }).click()
  await expect(page.getByRole('progressbar', { name: 'Kanji N5: 2 dari 100 tercap' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Fukuoka 2/54', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Hiroshima 0/46', exact: true })).toBeAttached()
  await expect(page.getByText('2/54', { exact: true })).toBeVisible()
  for (const char of ['人', '名'])
    await expect(button(page, new RegExp(`^${char},`)).locator('rt')).toHaveCount(0)
  await expect(button(page, /^国,/).locator('rt')).toHaveText('くに')
  // Paw yang belum dikirim tetap tersedia dari tab Kanji.
  await expect(page.getByText(/dibuka setelah Unit \d+/)).toHaveCount(0)
  // Kata berkanji yang dijawab punya hafalan sendiri, terpisah dari butir pelajaran.
  const srs = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1') ?? '{}').srs)
  expect(Object.keys(srs.kanji ?? {}).some((id) => id.startsWith('kanjiword:'))).toBe(true)
  expect(Object.keys(srs.items).some((id) => id.startsWith('kanjiword:'))).toBe(false)
})

test('huruf: kanji baru tetap berfurigana dengan bantuan baca mati', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  const state = accountState('new')
  Object.assign(state.user!.settings, { romaji: 'always', furigana: 'never' })
  await seedAccount(page, state)
  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji' }).click()
  const tiles = page.getByRole('button').filter({ has: page.locator('[lang="ja"] ruby') })
  // rt sengaja selebar 0 supaya huruf dasar tidak melebar (Jp.module.css); teks bacaannya di rt > span.
  await expect(tiles.first().locator('rt > span')).toBeVisible()
  const clipped = await tiles.evaluateAll((nodes) =>
    nodes.flatMap((node) => {
      const reading = node.querySelector('rt > span') ?? node.querySelector('rt')
      const tileBox = node.getBoundingClientRect()
      const box = reading?.getBoundingClientRect()
      return !reading?.textContent?.trim() ||
        !box ||
        box.left < tileBox.left - 1 ||
        box.right > tileBox.right + 1
        ? [node.getAttribute('aria-label')]
        : []
    }),
  )
  expect(clipped).toEqual([])
  await expect(button(page, /^月,/).locator('rt')).toHaveText('げつ')
  await button(page, /^人,/).click()
  const sheet = page.getByRole('dialog')
  await expect(sheet.locator('rt').first()).toHaveText(/\S/)
  await expect(sheet.locator('rt[lang="ja-Latn"]')).toHaveCount(0)
  await button(page, 'Tutup').click()
  await button(page, /^Pelajari 2 kanji/).click()
  const listen = button(page, 'Dengarkan')
  const continueButton = button(page, 'Oke, sudah kenal')
  await expect(page.getByText('Kata baru', { exact: true })).toBeVisible()
  await continueButton.click()
  await page.getByRole('group', { name: 'Jawabanmu' }).getByText('orang', { exact: true }).click()
  await button(page, 'Periksa').click()
  await button(page, 'Lanjut').click()
  await expect(page.getByText('Kanji baru', { exact: true })).toBeVisible()
  const glyphReading = page.locator('[class*="kana"][lang="ja"] ruby rt')
  await expect(glyphReading).toHaveText('ひと')
  const sizes = await glyphReading.evaluate((rt) => ({
    reading: parseFloat(getComputedStyle(rt).fontSize),
    glyph: parseFloat(getComputedStyle(rt.closest('ruby')!).fontSize),
  }))
  expect(sizes.reading).toBeCloseTo(Math.max(11, sizes.glyph * 0.5), 1)
  for (const [width, height] of [
    [375, 660],
    [360, 640],
  ] as const) {
    await page.setViewportSize({ width, height })
    await expect(listen).toBeInViewport({ ratio: 1 })
    await expect(continueButton).toBeInViewport({ ratio: 1 })
    const listenBounds = (await listen.boundingBox())!
    const dockBounds = (await continueButton.locator('..').boundingBox())!
    expect(listenBounds.y + listenBounds.height).toBeLessThan(dockBounds.y)
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(
      height,
    )
  }
})

test('huruf: tes baca tidak memberi furigana pada gabungan kanji yang sudah dikenal', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0.999
  })
  const state = accountState('new')
  for (const [char, lvl] of [
    ['人', 1],
    ['今', 1],
    ['日', 2],
  ] as const)
    state.srs.items[`kanji:${char}`] = { lvl, due: 0, ok: 1, ng: 0, last: 0 }
  await seedAccount(page, state)
  await page.goto('/latihan-kana/kanji')
  await playUntil(page, /^Pilih cara bacanya$/)
  const prompt = page.locator('[class*="bubbleStack"] [lang="ja"]')
  await expect(prompt).toContainText('今日')
  await expect(prompt.locator('rt')).toHaveCount(0)
  await expect(page.getByRole('group', { name: 'Jawabanmu' }).getByText('きょう')).toBeVisible()
})

for (const [char, reading] of [
  ['日', 'にち'],
  ['大', 'だい'],
]) {
  test(`huruf: kanji tunggal ${char} memakai bacaannya sendiri`, async ({ page }) => {
    const state = accountState('new')
    for (const item of items)
      if (item.type === 'kanji' && item.jp !== char)
        state.srs.items[item.id] = { lvl: 1, due: 0, ok: 1, ng: 0, last: 0 }
    await seedAccount(page, state)
    await page.goto('/pelajari-kana/kanji')
    const next = button(page, 'Oke, sudah kenal')
    await expect(next).toBeVisible()
    if (await page.getByText('Kata baru', { exact: true }).isVisible()) {
      await next.click()
      await page.getByRole('group', { name: 'Jawabanmu' }).getByRole('button').first().click()
      await button(page, 'Periksa').click()
      await button(page, 'Lanjut').click()
    }
    await expect(page.getByText('Kanji baru', { exact: true })).toBeVisible()
    const glyph = page.locator('[class*="kana"][lang="ja"] ruby')
    await expect(glyph).toContainText(char)
    await expect(glyph.locator('rt')).toHaveText(reading)
  })
}

/**
 * Bank soal lompat Paw diganti soal pasti (jawaban ほん, pengecoh えき), seperti tes lompat tahap lama yang mengganti
 * JSON ujiannya: penjawab memilih ほん untuk lulus dan えき untuk gagal.
 */
const routeSkipExam = (page: Page) =>
  page.route('**/src/screens/lesson/pawExam.ts*', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `const exam = { id: 'paw-19:lompat', passScore: 0.8, questions: [1, 2, 3, 4].map((n) => ({
        id: 'q' + n, items: [], type: 'L09', prompt: { before: 'これは', after: 'です' }, choices: ['ほん', 'えき'], answer: 'ほん' })) }
        export const pawExams = {}
        export const pawSkipExam = () => exam
        export const loadExam = () => Promise.resolve(null)`,
    }),
  )

/** Langkah Paw 19 yang tercatat di progres. */
const paw19Steps = (page: Page) =>
  page.evaluate(() =>
    Object.keys(
      (JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as { progress: { lessons: object } })
        .progress.lessons,
    ).filter((id) => id.startsWith('paw-19:')),
  )

test('lompat unit: tes Paw dari lembar unit, gagal tetap di unit itu', async ({ page }) => {
  await routeSkipExam(page)
  await applyPreset(page, /^Mulai kanji/)
  // Peta Hiroshima kini peta Paw: unit pertamanya Paw 19.
  await button(page, 'Panduan unit 19').click()
  await button(page, 'Sudah paham? Lompati unit ini').click()
  await expect(page).toHaveURL(/\/ulangan-unit\/paw-19\?lompat=1/)
  await playUntil(page, /^Belum lulus$/, async () => 'えき')
  expect(await paw19Steps(page)).toEqual([])
})

test('lompat unit: tes Paw lulus menandai semua langkah Paw itu selesai', async ({ page }) => {
  await routeSkipExam(page)
  await applyPreset(page, /^Mulai kanji/)
  await button(page, 'Panduan unit 19').click()
  await button(page, 'Sudah paham? Lompati unit ini').click()
  await expect(page).toHaveURL(/\/ulangan-unit\/paw-19\?lompat=1/)
  await playUntil(page, /Unit 19 selesai/, async () => 'ほん')
  const steps = await paw19Steps(page)
  for (const key of ['one', 'two', 'three', 'four', 'palm'])
    expect(steps).toContain(`paw-19:${key}`)
})

test('lompat tahap: tes peta Paw memuat bank ujian Paw tahap yang dilewati', async ({ page }) => {
  // Pelajar aktif berada di peta Paw Hiroshima Tahap 1 (id 2001). Lompat ke Tahap 3 (id 2003) menguji bank ujian Paw
  // Tahap 1 dan 2, bukan ujian tahap unit lama. Penandaan Paw yang dilewati saat lulus diuji di
  // placement-migration-safety.spec.ts (T31b); bank Paw dibangun di kode, jadi tidak bisa dibuat pasti lulus di sini.
  const loaded: string[] = []
  page.on('request', (request) => loaded.push(request.url()))
  await applyPreset(page, /^Pelajar aktif/)
  await expect(button(page, 'Lompat ke Tahap 1')).toHaveCount(0)
  await button(page, 'Lompat ke Tahap 3').click()
  await expect(page.getByText('Kerjakan tes berisi materi Tahap 1 sampai 2.')).toBeVisible()
  await button(page, 'Mulai tes').click()
  await expect(page).toHaveURL(/\/lompat-tahap\/2003/)
  await expect(page.locator('[role="group"][aria-label="Jawabanmu"] button').first()).toBeVisible()
  expect(loaded.some((url) => /content\/exams\/tahap-/.test(url))).toBe(false)
})

test('ngobrol dengan kucing lain ditawarkan setelah pelajaran percakapan', async ({ page }) => {
  // Pelajar aktif sudah menyelesaikan Unit 1 dan 2, jadi dua obrolan terbuka.
  await applyPreset(page, /^Pelajar aktif/)
  await page.getByRole('button', { name: /^Ngobrol sama/ }).click()
  await expect(page).toHaveURL(/\/ngobrol/)
  const replies = page.getByRole('group', { name: 'Pilih balasanmu' })
  const typing = page.getByLabel('Ketik balasanmu')
  for (let turn = 0; turn < 5; turn += 1) {
    const done = page.getByText('Obrolan selesai!')
    // Kucing berjalan masuk dan lawan bicara mengetik dulu, jadi di mesin yang sibuk butuh lebih dari 5 detik.
    await expect(replies.or(typing).or(done)).toBeVisible({ timeout: 15_000 })
    if (await done.isVisible()) break
    if (await typing.isVisible()) {
      // Balasan ketik tidak dinilai salah: yang meleset jauh tetap diberi contoh cara bilangnya.
      await typing.fill('hai')
      await button(page, 'Kirim').click()
      await expect(page.getByText(/^(Pas!|Hampir benar!|Begini cara bilangnya)$/)).toBeVisible()
    } else {
      await replies.getByRole('button').first().click()
      await button(page, 'Periksa').click()
    }
    await button(page, 'Lanjut').click()
  }
  await expect(page.getByText('Obrolan selesai!')).toBeVisible()
  await summaryNext(page)
  await button(page, 'Lanjut').click()
  await expect(page).toHaveURL(/\/belajar/)
  const chats = await page.evaluate(
    () =>
      (
        JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as {
          progress: { lessons: Record<string, { timesCompleted: number }> }
        }
      ).progress.lessons.ngobrol?.timesCompleted,
  )
  expect(chats).toBe(1)
  // Obrolan kedua tetap tersedia tanpa membuka dialog otomatis.
  const offer = page.getByRole('dialog', { name: /^Mau coba ngobrol dengan/ })
  await expect(page.getByRole('button', { name: /^Ngobrol sama/ })).toBeVisible()
  await expect(offer).toBeHidden()
  await tab(page, 'Profil').click()
  await tab(page, 'Belajar').click()
  await page.waitForTimeout(1000)
  await expect(offer).toBeHidden()
})

test('ujian tahap 1 bisa dimainkan setelah semua unit lulus', async ({ page }) => {
  await applyPreset(page, /^Siap ujian tahap/)
  // Semua unit Kota 1 lulus, jadi peta sudah pindah ke Hiroshima; ujian tahapnya dibuka langsung.
  await page.goto('/ujian-tahap/1')
  await playUntil(page, /Tahap 1 selesai|Belum lulus/)
})

test('keluar akun dari profil', async ({ page }) => {
  await applyPreset(page, /^Pelajar aktif/)
  await tab(page, 'Profil').click()
  await button(page, 'Keluar').click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Keluar' }).click()
  await expect(page).toHaveURL(/\/mulai/)
})

test('profil: kucing bisa dielus', async ({ page }) => {
  await applyPreset(page, /^Pelajar aktif/)
  await tab(page, 'Profil').click()
  const cat = page.getByRole('button', { name: /Ketuk untuk mengelus/ })
  await cat.click()
  await expect(page.getByText('Ayo semangat!').first()).toBeVisible()
  for (let tap = 0; tap < 4; tap += 1) await cat.click()
  await expect(page.getByText('Sayang kamu!').first()).toBeVisible()
})

test('kenalan: cerita singkat lalu adopsi kucing', async ({ page }) => {
  await freshStart(page)
  await button(page, 'Mulai belajar').click()
  await expect(page.getByRole('heading', { name: 'Halo, ini atum!' })).toBeVisible()
  await expect(button(page, 'Lewati')).toHaveCount(0)
  await button(page, 'Lanjut').click()
  await expect(page.getByRole('heading', { name: 'Mau belajar pakai bahasa apa?' })).toBeVisible()
  await expect(page.getByRole('radio', { name: /Bahasa Indonesia/ })).toBeChecked()
  for (let step = 0; step < 4; step += 1) await button(page, 'Lanjut').click()
  await expect(page.getByRole('heading', { name: 'Buat kucingmu' })).toBeVisible()
  // Empat kartu karakter sudah tidak ada: yang dipilih sifatnya, dan nama kucing wajib diisi.
  await expect(page.getByRole('radio', { name: /^Ace/ })).toHaveCount(0)
  await page.getByRole('radio', { name: /^Lincah/ }).click()
  await page.getByLabel('Nama kucingmu').fill('')
  await expect(button(page, 'Kasih nama dulu')).toBeDisabled()
  await page.getByLabel('Nama kucingmu').fill('Kuro')
  await button(page, 'Adopsi Kuro').click()
  await expect(page).toHaveURL(/\/onboarding/)
  const saved = await page.evaluate(
    () =>
      (JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as { user?: { mascot?: string } }).user,
  )
  expect(saved?.mascot).toBe('ace')
})

test('adopsi: corak, warna, mata, bentuk, dan nama kucing disimpan', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await freshStart(page)
  await button(page, 'Mulai belajar').click()
  await button(page, 'Lanjut').click()
  await button(page, 'Lanjut').click()
  await button(page, 'Lewati').click()
  await expect(page.getByRole('heading', { name: 'Buat kucingmu' })).toBeVisible()
  for (const trait of ['Rajin', 'Mager', 'Lincah', 'Manja']) {
    await expect(page.getByRole('radio', { name: new RegExp(`^${trait}`) })).toBeInViewport({
      ratio: 1,
    })
  }
  await page.getByRole('tab', { name: 'Corak' }).click()
  await page.getByRole('radio', { name: 'Loreng', exact: true }).click()
  await page.getByRole('tab', { name: 'Warna' }).click()
  await page.getByRole('radio', { name: 'Krem' }).click()
  await page.getByRole('tab', { name: 'Mata' }).click()
  for (const choice of await page.getByRole('tabpanel').getByRole('radio').all()) {
    const thumbnailIsUnclipped = await choice.locator('svg[data-face-box]').evaluate((svg) => {
      const face = svg.getBoundingClientRect()
      for (let parent = svg.parentElement; parent; parent = parent.parentElement) {
        const box = parent.getBoundingClientRect()
        const style = getComputedStyle(parent)
        if (/(hidden|clip|auto|scroll)/.test(style.overflowY)) {
          if (face.top < box.top - 1 || face.bottom > box.bottom + 1) return false
        }
        if (/(hidden|clip|auto|scroll)/.test(style.overflowX)) {
          if (face.left < box.left - 1 || face.right > box.right + 1) return false
        }
      }
      return true
    })
    expect(thumbnailIsUnclipped, 'Eye color choices must show the complete face').toBe(true)
  }
  await page.getByRole('radio', { name: 'Hijau' }).click()
  await page.getByRole('tab', { name: 'Bentuk' }).click()
  for (const choice of await page.getByRole('tabpanel').getByRole('radio').all()) {
    await expect(choice).toBeInViewport({ ratio: 1 })
  }
  await page
    .getByRole('radiogroup', { name: 'Bulu' })
    .getByRole('radio', { name: 'Panjang' })
    .click()
  await page
    .getByRole('radiogroup', { name: 'Telinga' })
    .getByRole('radio', { name: 'Lipat' })
    .click()
  await page
    .getByRole('radiogroup', { name: 'Ekor' })
    .getByRole('radio', { name: 'Pendek' })
    .click()
  await page.getByLabel('Nama kucingmu').fill('Tama')
  await expectNoHorizontalScroll(page)
  // Semua pilihan tetap muat satu layar di HP kecil.
  await expect(button(page, 'Adopsi Tama')).toBeInViewport()
  await button(page, 'Adopsi Tama').click()
  await expect(page).toHaveURL(/\/onboarding/)
  const saved = await page.evaluate(
    () =>
      (
        JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as {
          user?: { mascot?: string; settings?: { look?: unknown; catName?: string } }
        }
      ).user,
  )
  expect(saved?.mascot).toBe('atum')
  expect(saved?.settings?.look).toEqual({
    pattern: 'tabby',
    color: 'krem',
    eyes: 'hijau',
    coat: 'panjang',
    ears: 'lipat',
    tail: 'pendek',
  })
  expect(saved?.settings?.catName).toBe('Tama')
})

test('profil: penampilan kucing bisa diubah dan nama dipakai di kartu kucing', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await applyPreset(page, /^Pelajar aktif/)
  await tab(page, 'Profil').click()
  await button(page, /^Ubah penampilan/).click()
  await expect(button(page, 'Simpan')).toBeInViewport({ ratio: 1 })
  await page.getByRole('tab', { name: 'Sifat' }).focus()
  await page.keyboard.press('End')
  await expect(page.getByRole('tab', { name: 'Bentuk' })).toBeFocused()
  await expect(page.getByRole('tab', { name: 'Bentuk' })).toHaveAttribute('aria-selected', 'true')
  await expect(button(page, 'Simpan')).toBeInViewport({ ratio: 1 })
  await page.getByRole('tab', { name: 'Corak' }).click()
  await page.getByRole('radio', { name: 'Loreng', exact: true }).click()
  await page.getByRole('tab', { name: 'Warna' }).click()
  await page.getByRole('radio', { name: 'Oranye' }).click()
  await page.getByLabel('Nama kucingmu').fill('Bubu')
  await button(page, 'Simpan').click()
  await expect(page.getByRole('heading', { name: /^Bubu/ })).toBeVisible()
  const saved = await page.evaluate(
    () =>
      (
        JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as {
          user?: { settings?: { look?: unknown; catName?: string } }
        }
      ).user,
  )
  expect(saved?.settings?.look).toMatchObject({ pattern: 'tabby', color: 'oranye', eyes: 'asli' })
  expect(saved?.settings?.catName).toBe('Bubu')
})

test.describe('cat creator landscape', () => {
  // Mobile WebKit does not expose wheel input; exercise real scroll chaining in both desktop engines.
  test.use({ isMobile: false, hasTouch: false })

  test('profil: pilihan kucing tetap bisa digulir di layar mendatar', async ({ page }) => {
    await page.setViewportSize({ width: 667, height: 375 })
    await applyPreset(page, /^Pelajar aktif/)
    await tab(page, 'Profil').click()
    await button(page, /^Ubah penampilan/).click()
    const sheet = page.getByRole('dialog', { name: 'Buat kucingmu' })
    await sheet.evaluate(async (dialog) => {
      await Promise.all(dialog.getAnimations().map((animation) => animation.finished))
    })
    const bounds = (await sheet.boundingBox())!
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
    await page.mouse.wheel(0, 600)
    const choice = sheet.getByRole('radio', { name: /^Manja/ })
    await expect(choice).toBeInViewport({ ratio: 1 })
    await choice.hover()
    // End the first wheel gesture so the next one hit-tests the choices, not the previous scroller.
    await page.waitForTimeout(300)
    await page.mouse.wheel(0, -600)
    await expect(sheet.getByRole('tab', { name: 'Sifat' })).toBeInViewport({ ratio: 1 })
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
    await page.mouse.wheel(0, 600)
    await expect(choice).toBeInViewport({ ratio: 1 })
    await choice.click()
    await expect(button(page, 'Simpan')).toBeInViewport({ ratio: 1 })
    await button(page, 'Simpan').click()
    await button(page, /^Ubah penampilan/).click()
    await expect(sheet.getByRole('radio', { name: /^Manja/ })).toHaveAttribute(
      'aria-checked',
      'true',
    )
  })
})

test('onboarding: pilihan alasan muat satu layar di HP kecil', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await freshStart(page)
  await button(page, 'Mulai belajar').click()
  await button(page, 'Lanjut').click()
  await button(page, 'Lanjut').click()
  await button(page, 'Lewati').click()
  await button(page, /^Adopsi /).click()
  await page.getByRole('radio', { name: /Budaya/ }).waitFor()
  await settled(page)
  expect(
    await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight),
  ).toBe(true)
  await expect(page.getByRole('radio', { name: /Menjadi anime/ })).toHaveCount(0)
  await expect(button(page, 'Lanjut')).toBeDisabled()
})

test('tentang, sumber, dan privasi punya halaman sendiri', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await applyPreset(page, /^Pelajar aktif/)
  await page.goto('/pengaturan')
  const pages = [
    ['Tentang atum', 'Cara belajarnya'],
    ['Sumber materi dan lisensi', 'KanjiVG'],
    ['Privasi dan data', 'Hak kamu'],
  ]
  for (const [title, marker] of pages) {
    await button(page, new RegExp(`^${title}`)).click()
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
    await expect(page.getByText(marker, { exact: true }).first()).toBeVisible()
    await expectNoHorizontalScroll(page)
    await page.getByRole('button', { name: 'Kembali' }).click()
  }
})

test('soal muat satu layar di HP kecil tanpa perlu digulir', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await applyPreset(page, /^Pelajar aktif/)
  const fits = async () => {
    await page.locator('h1').first().waitFor()
    await settled(page)
    return page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight)
  }
  await page.goto('/pelajaran/h-u1-l1')
  expect(await fits()).toBe(true)
})

test('tidak ada gulir ke samping di layar 360 px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await applyPreset(page, /^Pelajar aktif/)
  for (const name of ['Belajar', 'Ulangan', 'Huruf', 'Profil']) {
    await tab(page, name).click()
    await expectNoHorizontalScroll(page)
  }
})

test('tema bawaan terang walau HP gelap; Ikuti HP dan Gelap tetap bisa dipilih', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await applyPreset(page, /^Pelajar aktif/)
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  expect(await background()).toBe('rgb(255, 249, 242)')
  await page.goto('/pengaturan')
  await expect(page.getByRole('radio', { name: 'Terang' })).toBeChecked()
  await page.getByRole('radio', { name: 'Ikuti HP' }).click()
  await expect(page.locator('html')).not.toHaveAttribute('data-theme')
  expect(await background()).toBe('rgb(15, 28, 36)')
  await page.reload()
  await expect(page.locator('html')).not.toHaveAttribute('data-theme')
  await page.getByRole('radio', { name: 'Gelap' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('radio', { name: 'Terang' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  expect(await background()).toBe('rgb(255, 249, 242)')
})

test('tema tersimpan dipasang sejak dokumen dimuat, sebelum aplikasi', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await applyPreset(page, /^Pelajar aktif/)
  for (const [theme, expected] of [
    ['dark', 'dark'],
    ['system', null],
    ['light', 'light'],
  ] as const) {
    await page.evaluate((value) => {
      const state = JSON.parse(localStorage.getItem('atum:v1')!)
      state.user.settings.theme = value
      localStorage.setItem('atum:v1', JSON.stringify(state))
    }, theme)
    // Aplikasi tidak dimuat sama sekali: atributnya hanya bisa dari skrip awal di index.html.
    await page.route('**/src/main.tsx', (route) => route.abort())
    await page.reload()
    await expect(page.locator('#root')).toBeEmpty()
    expect(await page.locator('html').getAttribute('data-theme')).toBe(expected)
    await page.unroute('**/src/main.tsx')
  }
})

test('akun baru di HP gelap: halaman dimuat terang tanpa kedipan gelap', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  // Sebelum aplikasi terpasang pun atributnya sudah terang (dipasang di index.html).
  const html = await (await page.request.get('/')).text()
  expect(html).toContain('data-theme="light"')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(
    'rgb(255, 249, 242)',
  )
})

test('ulangan: latihan pilihan dan daftar kosakata', async ({ page }) => {
  await applyPreset(page, /^Pelajar aktif/)
  await tab(page, 'Ulangan').click()
  await expect(page.getByRole('heading', { name: 'Kosakatamu' })).toBeVisible()
  await page.getByRole('radio', { name: 'Lemah' }).click()
  await page.getByText('Latihan pilihan', { exact: true }).click()
  await button(page, /Pasangkan cepat/).click()
  await playUntil(page, /Latihan selesai|Nilai sempurna/)
})

/** Menggores satu goresan: ikuti jalurnya, atau jalan terbalik kalau `reverse`. */
async function drawStroke(page: Page, index: number, reverse = false, sameFrame = false) {
  const points = await page.evaluate(
    ([strokeIndex, backwards]) => {
      const svg = document.querySelector<SVGSVGElement>('svg[aria-label^="Area menulis"]')
      const path = svg?.querySelectorAll<SVGPathElement>('path')[Number(strokeIndex) + 1]
      const matrix = svg?.getScreenCTM()
      if (!path || !matrix) return []
      const total = path.getTotalLength()
      const list = Array.from({ length: 20 }, (_, i) => {
        const point = path.getPointAtLength((total * i) / 19)
        const screen = new DOMPoint(point.x, point.y).matrixTransform(matrix)
        return { x: screen.x, y: screen.y }
      })
      return backwards ? list.reverse() : list
    },
    [index, reverse] as const,
  )
  const [first, ...rest] = points
  if (!first) throw new Error('Area menulis tidak ada')
  await page.mouse.move(first.x, first.y)
  await page.mouse.down()
  if (sameFrame) {
    await page.evaluate((points) => {
      const svg = document.querySelector('svg[aria-label^="Area menulis"]')!
      for (const point of points)
        svg.dispatchEvent(
          new PointerEvent('pointermove', {
            bubbles: true,
            pointerId: 1,
            pointerType: 'mouse',
            buttons: 1,
            clientX: point.x,
            clientY: point.y,
          }),
        )
      svg.dispatchEvent(
        new PointerEvent('pointerup', {
          bubbles: true,
          pointerId: 1,
          pointerType: 'mouse',
          buttons: 0,
        }),
      )
    }, rest)
  } else for (const point of rest) await page.mouse.move(point.x, point.y, { steps: 2 })
  await page.mouse.up()
}

test('kana: menulis huruf mengikuti urutan goresan', async ({ page }) => {
  // Bunyi efek dihitung dari osilator Web Audio yang dibuat `audioService.cue`.
  await page.addInitScript(() => {
    const counter = { oscillators: 0 }
    Object.assign(window, { counter })
    const original = AudioContext.prototype.createOscillator
    AudioContext.prototype.createOscillator = function (...args) {
      counter.oscillators += 1
      return original.apply(this, args)
    }
  })
  await applyPreset(page, /^Tamu setelah sesi pertama/)
  await tab(page, 'Huruf').click()
  await button(page, /^Pelajari huruf/).click()
  for (let step = 0; step < 40; step += 1) {
    await settled(page)
    if (await page.getByRole('heading', { name: 'Tulis huruf ini' }).isVisible()) break
    if (await button(page, 'Oke, sudah kenal').isVisible())
      await button(page, 'Oke, sudah kenal').click()
    else if (await button(page, 'Lanjut').isVisible()) await button(page, 'Lanjut').click()
    else if (await page.locator('[role="group"][aria-label="Jawabanmu"] button').count()) {
      await page.locator('[role="group"][aria-label="Jawabanmu"] button').first().click()
      await button(page, 'Periksa').click()
    } else await page.waitForTimeout(200)
  }
  await expect(page.getByText('Goresan 1 dari 3')).toBeVisible()
  await drawStroke(page, 0, true)
  await expect(page.getByText('Goresan 1 dari 3')).toBeVisible()
  const sounds = () =>
    page.evaluate(
      () => (window as unknown as { counter: { oscillators: number } }).counter.oscillators,
    )
  for (const index of [0, 1, 2]) await drawStroke(page, index)
  const before = await sounds()
  await expect(page.getByText('Rapi!')).toBeVisible()
  await expect(page.getByText('Urutan goresannya sudah benar.')).toBeVisible()
  // Benar di soal menulis huruf juga berbunyi lewat layanan yang sama dengan soal lain.
  await expect.poll(sounds).toBeGreaterThan(before)
})

test('kana: urutan goresan keliru dikoreksi tanpa membuat jawaban salah', async ({ page }) => {
  await applyPreset(page, /^Tamu setelah sesi pertama/)
  await tab(page, 'Huruf').click()
  await button(page, /^Pelajari huruf/).click()
  for (let step = 0; step < 40; step += 1) {
    await settled(page)
    if (await page.getByRole('heading', { name: 'Tulis huruf ini' }).isVisible()) break
    if (await button(page, 'Oke, sudah kenal').isVisible())
      await button(page, 'Oke, sudah kenal').click()
    else if (await button(page, 'Lanjut').isVisible()) await button(page, 'Lanjut').click()
    else if (await page.locator('[role="group"][aria-label="Jawabanmu"] button').count()) {
      await page.locator('[role="group"][aria-label="Jawabanmu"] button').first().click()
      await button(page, 'Periksa').click()
    } else await page.waitForTimeout(200)
  }
  await expect(page.getByText('Goresan 1 dari 3')).toBeVisible()
  await page.waitForTimeout(600) // soal masuk dengan gerak; menggores sebelum selesai meleset dari jalurnya
  await drawStroke(page, 2)
  await expect(page.getByText('Belum goresan itu. Mulai dari titik biru.')).toBeVisible()
  for (const index of [0, 1, 2]) await drawStroke(page, index)
  await expect(page.getByText('Rapi!')).toBeVisible()
  await expect(page.getByText('Hurufnya benar. Ingat urutan goresan tadi.')).toBeVisible()
  await expect(page.getByText(/Hurufnya jadi, tapi/)).toHaveCount(0)
})

test('kanji: menulis kanji mengikuti urutan goresan dan memperlihatkan artinya', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai kanji/)
  await tab(page, 'Huruf').click()
  await page.getByRole('radio', { name: 'Kanji' }).click()
  await button(page, /^Pelajari 2 kanji/).click()
  for (let step = 0; step < 40; step += 1) {
    await settled(page)
    if (await page.getByRole('heading', { name: 'Tulis huruf ini' }).isVisible()) break
    if (await button(page, 'Oke, sudah kenal').isVisible())
      await button(page, 'Oke, sudah kenal').click()
    else if (await button(page, 'Lanjut').isVisible()) await button(page, 'Lanjut').click()
    else if (await page.locator('[role="group"][aria-label="Jawabanmu"] button').count()) {
      await page.locator('[role="group"][aria-label="Jawabanmu"] button').first().click()
      await button(page, 'Periksa').click()
    } else await page.waitForTimeout(200)
  }
  // 人 dikenalkan di paw pertama; kedua goresannya dipandu.
  await expect(page.getByRole('heading', { name: 'Tulis huruf ini' })).toBeVisible()
  await expect(page.getByText('Goresan 1 dari 2')).toBeVisible()
  await expect(page.getByText('orang', { exact: true }).first()).toBeVisible()
  await page.waitForTimeout(600) // soal masuk dengan gerak; menggores sebelum selesai meleset dari jalurnya
  await drawStroke(page, 0)
  await expect(page.getByText('Goresan 2 dari 2')).toBeVisible()
  await drawStroke(page, 1)
  await expect(page.getByText('Rapi!')).toBeVisible()
})

test('kanji: titik goresan dalam satu frame tidak hilang', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await applyPreset(page, /^Mulai kanji/)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
    state.srs.items['kanji:人'] = { lvl: 5, due: 0, ok: 4, ng: 0, last: 0 }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.goto('/latihan-kana/kanji')
  await expect(page.getByRole('heading', { name: 'Tulis dari ingatan' })).toBeVisible()
  await page.locator('svg[aria-label^="Area menulis"]').hover()
  await drawStroke(page, 0, false, true)
  await expect(page.getByText('Goresan 2 dari 2')).toBeVisible()
  await drawStroke(page, 1, false, true)
  await expect(button(page, 'Lanjut')).toBeVisible()
})

for (const mistake of [false, true]) {
  test(`kanji: produksi mandiri ${mistake ? 'dengan kesalahan tidak' : 'tanpa kesalahan'} menguasai huruf`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    await applyPreset(page, /^Mulai kanji/)
    await page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
      state.srs.items['kanji:人'] = { lvl: 5, due: 0, ok: 4, ng: 0, last: 0 }
      localStorage.setItem('atum:v1', JSON.stringify(state))
    })
    await page.goto('/latihan-kana/kanji')
    await expect(page.getByRole('heading', { name: 'Tulis dari ingatan' })).toBeVisible()
    const canvas = page.locator('svg[aria-label^="Area menulis"]')
    await expect(canvas).toBeVisible()
    await expect(canvas).toHaveAttribute('aria-label', /orang/)
    await expect(page.locator('[class*="traceKana"]')).toHaveCount(0)
    await expect(canvas.locator('[class*="traceBase"]:visible')).toHaveCount(0)
    await expect(canvas.locator('[class*="traceGuide"]')).toHaveCount(0)
    await page.waitForTimeout(600)
    if (mistake) await drawStroke(page, 0, true)
    await drawStroke(page, 0)
    await expect(page.getByText('Goresan 2 dari 2')).toBeVisible()
    const nativeDragAllowed = await canvas.evaluate((svg) =>
      [svg, svg.querySelector('[class*="traceDone"]')!].map((target) =>
        target.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true })),
      ),
    )
    expect(nativeDragAllowed).toEqual([false, false])
    await drawStroke(page, 1)
    await expect(button(page, 'Lanjut')).toBeVisible()
    await expect(page.getByText(/Hurufnya jadi, tapi/)).toHaveCount(0)
    await playUntil(page, /Latihan selesai|Nilai sempurna/)
    const item = await page.evaluate(
      () => JSON.parse(localStorage.getItem('atum:v1') ?? '{}').srs.items['kanji:人'],
    )
    expect(item.lvl).toBe(mistake ? 3 : 6)
    expect(item.ng).toBe(mistake ? 1 : 0)
  })
}

// Pemilik, 29 November 2026: urutan goresan yang keliru tetap dianggap benar, tapi urutan yang benar ditunjukkan
// dan goresannya baru diterima sesuai urutan.
test('kanji: urutan goresan keliru dikoreksi tanpa membuat jawaban salah', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await applyPreset(page, /^Mulai kanji/)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
    state.srs.items['kanji:人'] = { lvl: 5, due: 0, ok: 4, ng: 0, last: 0 }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.goto('/latihan-kana/kanji')
  await expect(page.getByRole('heading', { name: 'Tulis dari ingatan' })).toBeVisible()
  const canvas = page.locator('svg[aria-label^="Area menulis"]')
  await page.waitForTimeout(600)
  await drawStroke(page, 1)
  await expect(page.getByText('Belum goresan itu. Mulai dari titik biru.')).toBeVisible()
  await expect(canvas.locator('[class*="traceDone"]')).toHaveCount(0)
  await expect(canvas.locator('[class*="traceGuide"]')).toHaveCount(1)
  await drawStroke(page, 0)
  await expect(page.getByText('Goresan 2 dari 2')).toBeVisible()
  await expect(canvas.locator('[class*="traceGuide"]')).toHaveCount(0)
  await drawStroke(page, 1)
  await expect(button(page, 'Lanjut')).toBeVisible()
  await expect(page.getByText(/Hurufnya jadi, tapi/)).toHaveCount(0)
  await playUntil(page, /Latihan selesai|Nilai sempurna/)
  const item = await page.evaluate(
    () => JSON.parse(localStorage.getItem('atum:v1') ?? '{}').srs.items['kanji:人'],
  )
  expect(item.lvl).toBe(6)
  expect(item.ng).toBe(0)
})

test('tantangan kilat: 60 detik, hasil tersimpan, dan bisa main lagi', async ({ page }) => {
  await page.clock.install()
  await applyPreset(page, /^Mulai Tahap 3/)
  await page.goto('/ulangan')
  // Mode latihan kini dilipat di bawah 'Latihan pilihan'.
  const flashMode = page.getByRole('button', { name: /Tantangan kilat/ })
  if (!(await flashMode.isVisible()))
    await page.getByText('Latihan pilihan', { exact: true }).click()
  await flashMode.click()
  await expect(page.getByRole('heading', { name: 'Tantangan kilat' })).toBeVisible()
  await page.getByRole('radio', { name: 'Semua kata' }).click()
  await page.getByRole('button', { name: 'Mulai', exact: true }).click()
  await expect(page.getByText(/^Skor/)).toBeVisible()
  await page.keyboard.press('1')
  await page.clock.fastForward(1000)
  await page.clock.fastForward(61_000)
  await expect(page.getByText(/Waktu habis!|Rekor baru!/)).toBeVisible()
  const kilat = await page.evaluate(
    () => JSON.parse(localStorage.getItem('atum:v1') ?? '{}').progress.lessons.kilat,
  )
  expect(kilat.timesCompleted).toBe(1)
  await page.getByRole('button', { name: 'Main lagi' }).click()
  await expect(page.getByText(/^Skor/)).toBeVisible()
})

test('cerita bergambar: dibuka dari lembar unit yang lulus, dibaca, lalu dijawab', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai kanji/)
  await page.goto('/cerita/f-u4')
  await expect(page.getByText('Hari pertama di kelas')).toBeVisible()
  // Romaji per huruf menyela teks Jepang, jadi bandingkan tanpa rt.
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.querySelectorAll('[lang="ja"]')].some((node) => {
          const copy = node.cloneNode(true) as HTMLElement
          copy.querySelectorAll('rt').forEach((rt) => rt.remove())
          return copy.textContent?.includes('はじめまして')
        }),
      ),
    )
    .toBe(true)
  await page.getByRole('button', { name: 'Lihat artinya' }).click()
  await expect(page.getByText('Salam kenal.').first()).toBeVisible()
  // Satu panel, dengan artinya terbuka, muat di 375 x 660 tanpa gulir.
  await page.setViewportSize({ width: 375, height: 660 })
  await page.waitForTimeout(300)
  const overflow = await page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight,
  )
  expect(overflow).toBeLessThanOrEqual(1)
  // Panel cerita kini dibaca per dialog (6 bagian), jadi Lanjut ditekan sampai soal paham pertama muncul.
  for (
    let part = 0;
    part < 12 && !(await page.getByText('Paham ceritanya?').isVisible());
    part += 1
  ) {
    await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeEnabled()
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }
  for (const answer of ['Ace', 'Sedikit']) {
    await expect(page.getByText('Paham ceritanya?')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeDisabled()
    await page.getByRole('button', { name: answer, exact: true }).click()
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }
  await expect(page.getByRole('heading', { name: 'Cerita selesai!' })).toBeVisible()
  // Ringkasan bertahap (Summary): akurasi di langkah pertama, tombol ke peta di langkah terakhir.
  await expect(page.getByRole('group', { name: 'Akurasi: 2/2' })).toBeVisible()
  const kept = await page.evaluate(
    () => JSON.parse(localStorage.getItem('atum:v1') ?? '{}').progress.lessons['cerita-f-u4'],
  )
  expect(kept).toMatchObject({ timesCompleted: 1, bestAccuracy: 1 })
  const back = page.getByRole('button', { name: 'Kembali ke peta' })
  for (let step = 0; step < 4 && !(await back.isVisible()); step++)
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  await back.click()
  await expect(page).toHaveURL(/\/belajar/)
})

// Tes pemberitahuan romaji berhenti dihapus: RomajiNotice tidak lagi ditawarkan (Keputusan bagian 1, Batas romaji).
