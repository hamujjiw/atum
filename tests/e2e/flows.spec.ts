import { readFileSync } from 'node:fs'
import { expect, test, type Page } from './base.ts'
import kana from '../../content/kana.json' with { type: 'json' }
import placement from '../../content/placement.json' with { type: 'json' }
import stages from '../../content/stages.json' with { type: 'json' }
import { kanaToRomaji } from '../../src/domain/romaji.ts'
import {
  applyPreset,
  DONT_KNOW,
  expectNoHorizontalScroll,
  freshStart,
  playUntil,
  summaryNext,
  settled,
  type Answerer,
} from './helpers.ts'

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

const romajiOfKana = new Map(
  Object.values(kana)
    .flatMap((sections) => Object.values(sections))
    .flat(2)
    .flatMap((cell) => (cell ? [[cell.kana, cell.romaji] as const] : [])),
)

const stagesById = new Map(stages.stages.map((stage) => [stage.id, stage.number]))
const vocab = placement.kosakata.flatMap((group) =>
  group.questions.map((question) => ({ ...question, stage: stagesById.get(group.stage)! })),
)

/** Mencatat teks yang diucapkan supaya soal dengar bisa dijawab. */
async function recordSpeech(page: Page) {
  await page.addInitScript(() => {
    const record = (text: string) => ((window as unknown as { spoken: string }).spoken = text)
    const synth = window.speechSynthesis as SpeechSynthesis | undefined
    if (synth) synth.speak = (utterance: SpeechSynthesisUtterance) => record(utterance.text)
    // Tanpa Web Audio, klip rekaman tidak dipakai dan semua suara lewat speechSynthesis yang dicatat di atas.
    delete (window as { AudioContext?: unknown }).AudioContext
  })
}

/** Menjawab benar semua soal, kecuali soal kosakata dari tahap `failFrom` ke atas. */
function placementAnswers(failFrom?: number): Answerer {
  return async (page: Page) => {
    const card = (await page.locator('[class*="kanaCard"]').allInnerTexts())[0]?.trim()
    // Soal pilih huruf: kartunya berisi romaji, jawabannya huruf dengan bunyi itu.
    if (card && /^[a-z]+$/.test(card)) {
      const options = await page
        .locator('[role="group"][aria-label="Jawabanmu"] button')
        .evaluateAll((buttons) =>
          buttons.map((button) => {
            const copy = button.cloneNode(true) as HTMLElement
            copy.querySelectorAll('[aria-hidden="true"]').forEach((node) => node.remove())
            return (copy.textContent ?? '').replace(/\s+/g, '')
          }),
        )
      return options.find((option) => romajiOfKana.get(option) === card) ?? null
    }
    if (card) return romajiOfKana.get(card) ?? kanaToRomaji(card)
    const screen = page.locator('main, [class*="screen"]').first()
    const text = await screen.innerText()
    // Teks Jepang dibaca tanpa furigana supaya kata berkanji bisa dicocokkan.
    const japanese = await screen.evaluate((element) => {
      const copy = element.cloneNode(true) as HTMLElement
      copy.querySelectorAll('rt').forEach((node) => node.remove())
      return copy.textContent ?? ''
    })
    const spoken = await page.evaluate(() => (window as unknown as { spoken?: string }).spoken)
    const listening = await page.getByRole('button', { name: 'Putar suara' }).count()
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
  // Sebelum pelajaran pertama, kucingmu tiba di Fukuoka; animasinya bisa dilewati.
  await expect(page).toHaveURL(/\/tiba/)
  await button(page, 'Lewati').click()
  await button(page, 'Mulai belajar').click()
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
  await expect(page).toHaveURL(/\/belajar/)
  await expect(page.getByRole('button', { name: /^Pelajaran 1, Menyapa orang/ })).toBeVisible()
})

test('tiba di Fukuoka: kucing tuan rumah bisa diketuk, lalu lanjut ke peta', async ({ page }) => {
  await applyPreset(page, /^Pelajar aktif/)
  await page.goto('/tiba')
  // Selama animasi berjalan, tombol mulai belum bisa dipakai.
  await expect(page.getByRole('heading', { name: 'Kamu sudah tiba!' })).toBeVisible()
  await expect(button(page, 'Mulai belajar')).toBeDisabled()
  await button(page, 'Lewati').click()
  await expect(button(page, 'Mulai belajar')).toBeEnabled()
  await expect(page.getByRole('img', { name: 'Kucing tuan rumah ketemu: 0 dari 4' })).toBeVisible()
  await page.getByRole('button', { name: 'Mochi' }).click()
  await expect(page.getByRole('status').getByText(/Anginnya adem/)).toBeVisible()
  await expect(page.getByRole('img', { name: 'Kucing tuan rumah ketemu: 1 dari 4' })).toBeVisible()
  await expectNoHorizontalScroll(page)
  await button(page, 'Mulai belajar').click()
  await expect(page).toHaveURL(/\/belajar/)
  // Sudah tercatat: membuka peta lagi tidak mengulang animasinya.
  await page.reload()
  await expect(page).toHaveURL(/\/belajar/)
})

test('pengguna lama yang belum melihat animasi tiba diarahkan ke sana dari peta', async ({
  page,
}) => {
  await applyPreset(page, /^Pelajar aktif/)
  await page.evaluate(() => {
    const raw = localStorage.getItem('atum:v1')
    if (!raw) throw new Error('state belum ada')
    const state = JSON.parse(raw)
    delete state.user.settings.arrivals
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.goto('/belajar')
  await expect(page).toHaveURL(/\/tiba/)
})

test('tes penempatan: Fukuoka sempurna, tawaran tes Hiroshima, paling jauh Tahap 4 Hiroshima', async ({
  page,
}) => {
  await recordSpeech(page)
  await onboard(page, /Sudah bisa hiragana Tes/)
  await expect(page).toHaveURL(/\/tes/)
  await playUntil(page, /Sekarang tes kosakata dasar/, placementAnswers())
  await button(page, 'Lanjut').click()
  await playUntil(page, /Mau coba tes untuk Hiroshima/, placementAnswers())
  await expect(page.getByText(/Hiragana: lulus 2 dari 2 tingkat/)).toBeVisible()
  // Katakana ikut diuji walau di onboarding hanya memilih hiragana.
  await expect(page.getByText(/Katakana: lulus 2 dari 2 tingkat/)).toBeVisible()
  // Lulus melompat dua tahap: 1, 3, lalu 4, dan semua pos Fukuoka hampir sempurna, jadi tes Hiroshima ditawarkan.
  await expect(page.getByText(/Tahap 1 Hari Pertama: 6 dari 6/)).toBeVisible()
  await expect(page.getByText(/Tahap 3 Makan dan Minum: 6 dari 6/)).toBeVisible()
  await expect(page.getByText(/Tahap 4 Angka dan Belanja: [56] dari 6/)).toBeVisible()
  await expect(page.getByText(/Tahap 2 Kenalan/)).toHaveCount(0)
  await button(page, 'Coba tes Hiroshima').click()
  await playUntil(page, /Kamu mulai di Hiroshima/, placementAnswers())
  // Bagian Hiroshima juga paling jauh melewati Tahap 4, jadi nilai sempurna mulai di Tahap 5 Hiroshima (Unit 9).
  await expect(page.getByText(/Hiroshima · Tahap 1 Hari-hariku: [56] dari 6/)).toBeVisible()
  await expect(page.getByText(/Hiroshima · Tahap 4 Yang Kusuka: [56] dari 6/)).toBeVisible()
  await expect(page.getByText(/Hiroshima · Tahap 5 /)).toHaveCount(0)
  await expect(page.getByRole('heading', { name: /Hiroshima, Unit 9:/ })).toBeVisible()
  await expect(page.getByText(/Semua unit Fukuoka dan Hiroshima Unit 1 sampai 8/)).toBeVisible()
  await button(page, 'Mulai').click()
  // Lolos melewati Tahap 1: perayaan dengan set eksklusif Samurai.
  await expect(page.getByRole('heading', { name: /^Langsung ke Unit/ })).toBeVisible()
  await button(page, 'Pakai Samurai dan mulai').click()
  await expect(page).toHaveURL(/\/tiba\?.*lanjut=.*h-u9-l1/)
  await button(page, 'Lewati').click()
  await button(page, 'Mulai belajar').click()
  await expect(page).toHaveURL(/\/pelajaran\/h-u9-l1/)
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
  await onboard(page, /Sudah bisa hiragana Tes/)
  await playUntil(page, /Sekarang tes kosakata dasar/, placementAnswers())
  await button(page, 'Lanjut').click()
  await playUntil(page, /Mau coba tes untuk Hiroshima/, placementAnswers())
  await button(page, 'Mulai dari Fukuoka').click()
  await expect(page.getByRole('heading', { name: /Kamu mulai dari Unit 1:/ })).toBeVisible()
  await expect(page.getByText(/ditandai selesai di peta/)).toHaveCount(0)
})

test('tes penempatan: gagal di Tahap 3, mundur ke Tahap 2, mulai di Unit 5', async ({ page }) => {
  await recordSpeech(page)
  await onboard(page, /Sudah bisa hiragana Tes/)
  await playUntil(page, /Sekarang tes kosakata dasar/, placementAnswers(3))
  await button(page, 'Lanjut').click()
  await playUntil(page, /Kamu mulai dari Unit/, placementAnswers(3))
  await expect(page.getByRole('heading', { name: /Unit 5:/ })).toBeVisible()
  await expect(page.getByText(/Tahap 1 Hari Pertama: 6 dari 6/)).toBeVisible()
  await expect(page.getByText(/Tahap 2 Kenalan: 6 dari 6/)).toBeVisible()
  await expect(page.getByText(/Tahap 3 Makan dan Minum: 0 dari 6/)).toBeVisible()
})

test('tes penempatan: Tahap 2 setengah benar, unit di tahap itu diuji', async ({ page }) => {
  await recordSpeech(page)
  await onboard(page, /Sudah bisa hiragana Tes/)
  await playUntil(page, /Sekarang tes kosakata dasar/, placementAnswers())
  await button(page, 'Lanjut').click()
  // Tahap 1 benar semua, Tahap 2 hanya dua soal pertama yang benar, Tahap 3 tidak tahu.
  let stageTwo = 0
  const base = placementAnswers(3)
  await playUntil(page, /Kamu mulai dari Unit/, async (current) => {
    const label = await current.getByText(/^Kosakata · Tahap 2$/).count()
    if (label > 0) {
      stageTwo += 1
      if (stageTwo > 2) return DONT_KNOW
    }
    return base(current)
  })
  await expect(page.getByText(/Tahap 2 Kenalan: 2 dari 6/)).toBeVisible()
  // Tahap 2 berisi Unit 3 dan 4: Unit 3 yang diuji lebih dulu.
  await expect(page.getByText(/^Unit 3 /)).toBeVisible()
  await expect(page.getByRole('heading', { name: /Unit (3|4):/ })).toBeVisible()
})

test('tes penempatan: huruf dasar belum lancar, langsung mulai dari awal', async ({ page }) => {
  await onboard(page, /Sudah bisa hiragana Tes/)
  // Dua salah sudah membuat 3 dari 4 mustahil, jadi putaran berhenti dini tanpa menunggu soal sisanya.
  for (let i = 0; i < 2; i += 1) await button(page, 'Aku belum tahu').click()
  await expect(page.getByRole('heading', { name: /Unit 1/ })).toBeVisible()
  await expect(page.getByText(/Hiragana: lulus 0 dari 2 tingkat/)).toBeVisible()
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
  await button(page, 'Siap!').click()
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
  await expect(page.getByRole('progressbar', { name: /^2 \/ \d+ tercap$/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Fukuoka 2/54', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Hiroshima 0/46', exact: true })).toBeAttached()
  await expect(page.getByText('2/54', { exact: true })).toBeVisible()
  // Paw yang belum dikirim tetap tersedia dari tab Kanji.
  await expect(page.getByText(/dibuka setelah Unit \d+/)).toHaveCount(0)
  // Kata berkanji yang dijawab punya hafalan sendiri, terpisah dari butir pelajaran.
  const srs = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1') ?? '{}').srs)
  expect(Object.keys(srs.kanji ?? {}).some((id) => id.startsWith('kanjiword:'))).toBe(true)
  expect(Object.keys(srs.items).some((id) => id.startsWith('kanjiword:'))).toBe(false)
})

test('kata: koleksi kata bergambar dengan progres sendiri', async ({ page }) => {
  await applyPreset(page, /^Pelajar aktif/)
  const lessonItems = await page.evaluate(
    () => Object.keys(JSON.parse(localStorage.getItem('atum:v1') ?? '{}').srs.items).length,
  )
  await tab(page, 'Kata').click()
  await expect(page.getByRole('heading', { name: 'Koleksi kata' })).toBeVisible()
  await expect(page.getByRole('progressbar', { name: /^0 dari \d+ kata dipelajari/ })).toBeVisible()
  await button(page, /^Pelajari kata/).click()
  // Kartu kata baru bisa dibalik untuk melihat artinya sebelum menjawab.
  await expect(page.getByText('Kata baru').first()).toBeVisible()
  await button(page, 'Balik kartu').click()
  await expect(button(page, 'Lihat depan')).toBeVisible()
  await playUntil(page, /Kata baru terkumpul|Nilai sempurna/)
  for (let step = 0; step < 3 && !page.url().endsWith('/kata'); step += 1)
    await button(page, 'Lanjut').click()
  await expect(page.getByRole('progressbar', { name: /^3 dari \d+ kata dipelajari/ })).toBeVisible()
  // Progres tab Kata disimpan terpisah dan tidak menambah butir pelajaran.
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1') ?? '{}').srs)
  expect(Object.keys(saved.words)).toHaveLength(3)
  expect(Object.keys(saved.items)).toHaveLength(lessonItems)
})

test('lompat unit: tes dari lembar unit, gagal kembali ke unit', async ({ page }) => {
  await applyPreset(page, /^Mulai kanji/)
  await button(page, 'Panduan unit 1').click()
  await button(page, 'Sudah paham? Lompati unit ini').click()
  await expect(page).toHaveURL(/\/ulangan-unit\/h-u1\?lompat=1/)
  await playUntil(page, /Unit 1 selesai|Belum lulus/)
})

test('lompat tahap: tes berisi materi tahap yang dilewati, lulus langsung masuk tahap tujuan', async ({
  page,
}) => {
  // Soal ujian Tahap 2 dan 3 diganti soal satu pilihan supaya tes lompat pasti lulus.
  for (const stage of [2, 3]) {
    const exam = JSON.parse(readFileSync(`content/exams/tahap-${stage}-ujian.json`, 'utf8')) as {
      questions: { id: string; items: string[] }[]
    }
    exam.questions = exam.questions.map((question) => ({
      id: question.id,
      items: question.items,
      type: 'L09',
      prompt: { before: 'これは', after: 'です' },
      choices: ['ほん'],
      answer: 'ほん',
    }))
    await page.route(`**/content/exams/tahap-${stage}-ujian.json*`, (route) =>
      route.fulfill({
        contentType: 'application/javascript',
        body: `export default ${JSON.stringify(exam)}`,
      }),
    )
  }
  // Pelajar aktif sedang di Hiroshima Tahap 1 (id 2), jadi lompat ke Tahap 3 (id 4) menguji tahap id 2 dan 3.
  await applyPreset(page, /^Pelajar aktif/)
  await expect(button(page, 'Lompat ke Tahap 1')).toHaveCount(0)
  await button(page, 'Lompat ke Tahap 3').click()
  await expect(page.getByText('Kerjakan tes berisi materi Tahap 1 sampai 2.')).toBeVisible()
  await button(page, 'Mulai tes').click()
  await expect(page).toHaveURL(/\/lompat-tahap\/4/)
  await playUntil(page, /Selamat datang di Tahap 3/)
  const units = await page.evaluate(
    () =>
      (
        JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as {
          progress: { units: Record<string, { status: string }> }
        }
      ).progress.units,
  )
  for (const id of ['h-u1', 'h-u2', 'h-u3', 'h-u4', 'tahap-2-ujian', 'tahap-3-ujian'])
    expect(units[id]?.status).toBe('completed')
  expect(units['h-u5']?.status).toBeUndefined()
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
  await page.getByRole('tab', { name: 'Corak' }).click()
  await page.getByRole('radio', { name: 'Loreng', exact: true }).click()
  await page.getByRole('tab', { name: 'Warna' }).click()
  await page.getByRole('radio', { name: 'Krem' }).click()
  await page.getByRole('tab', { name: 'Mata' }).click()
  await page.getByRole('radio', { name: 'Hijau' }).click()
  await page.getByRole('tab', { name: 'Bentuk' }).click()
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
  await applyPreset(page, /^Pelajar aktif/)
  await tab(page, 'Profil').click()
  await button(page, /^Ubah penampilan/).click()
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
  await page.goto('/pelajari-kata')
  expect(await fits()).toBe(true)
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

test('mode gelap mengikuti HP dan bisa diatur di pengaturan', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await applyPreset(page, /^Pelajar aktif/)
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  expect(await background()).toBe('rgb(15, 28, 36)')
  await page.goto('/pengaturan')
  await page.getByRole('radio', { name: 'Terang' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  expect(await background()).toBe('rgb(255, 249, 242)')
  await page.getByRole('radio', { name: 'Ikuti HP' }).click()
  await expect(page.locator('html')).not.toHaveAttribute('data-theme')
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

test('tantangan kilat: 60 detik, hasil tersimpan, dan bisa main lagi', async ({ page }) => {
  await page.clock.install()
  await applyPreset(page, /^Mulai Tahap 3/)
  await page.goto('/ulangan')
  await page.getByRole('button', { name: /Tantangan kilat/ }).click()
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
  for (let panel = 0; panel < 4; panel += 1) {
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
  await expect(page.getByText('2 dari 2 pertanyaan benar.')).toBeVisible()
  const kept = await page.evaluate(
    () => JSON.parse(localStorage.getItem('atum:v1') ?? '{}').progress.lessons['cerita-f-u4'],
  )
  expect(kept).toMatchObject({ timesCompleted: 1, bestAccuracy: 1 })
  await page.getByRole('button', { name: 'Kembali ke peta' }).click()
  await expect(page).toHaveURL(/\/belajar/)
})

test('romaji berhenti: pemberitahuan sekali sebelum pelajaran pertama tanpa romaji', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai Tahap 3/)
  await page.goto('/pelajaran/h-u5-l1')
  await expect(page.getByRole('heading', { name: 'Kamu sudah bisa kana!' })).toBeVisible()
  await button(page, 'Siap!').click()
  await expect(page.getByRole('heading', { name: 'Kamu sudah bisa kana!' })).toHaveCount(0)
  await page.goto('/pelajaran/h-u5-l1')
  await expect(page.getByText('Pola baru').first()).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Kamu sudah bisa kana!' })).toHaveCount(0)
})
