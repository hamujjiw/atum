import { expect, test, type Page } from '@playwright/test'
import kana from '../../content/kana.json' with { type: 'json' }
import placement from '../../content/placement.json' with { type: 'json' }
import { kanaToRomaji } from '../../src/domain/romaji.ts'
import {
  applyPreset,
  DONT_KNOW,
  expectNoHorizontalScroll,
  freshStart,
  playUntil,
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
  await page.getByRole('radio', { name: /Atum/ }).click()
  await button(page, 'Adopsi Atum').click()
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

const vocab = placement.kosakata.flatMap((group) =>
  group.questions.map((question) => ({ ...question, stage: group.stage })),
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
    const text = await page.locator('main, [class*="screen"]').first().innerText()
    const spoken = await page.evaluate(() => (window as unknown as { spoken?: string }).spoken)
    const listening = await page.getByRole('button', { name: 'Putar suara' }).count()
    const match = vocab.find((question) => {
      const prompt = question.prompt as
        { jp?: string; id?: string; before?: string; after?: string } | undefined
      if (!prompt) return listening > 0 && 'audioText' in question && question.audioText === spoken
      if (prompt.before !== undefined)
        return text.includes(`${prompt.before}`) && text.includes(prompt.after ?? '')
      // Teks Jepang lebih khas daripada arti (arti bisa muncul sebagai pilihan soal lain).
      if (prompt.jp) return text.includes(prompt.jp)
      return prompt.id ? text.includes(prompt.id) : false
    })
    if (match && failFrom && match.stage >= failFrom) return DONT_KNOW
    if (match) return match.answer
    return listening > 0 ? (spoken ?? null) : null
  }
}

test('pengguna baru: pelajaran pertama, ringkasan, lalu ajakan login', async ({ page }) => {
  await onboard(page, /Belum sama sekali/)
  await expect(page).toHaveURL(/\/pelajaran\/u1-l1/)
  await expect(page.getByText('Kata baru')).toBeVisible()
  await playUntil(page, /Siap tanpa bantuan/)
  await button(page, 'Lanjut').click()
  await expect(page.getByText('Tanpa bantuan')).toBeVisible()
  await expect(page.locator('rt')).toHaveCount(0)
  await playUntil(page, /Pelajaran selesai|Nilai sempurna/)
  await button(page, 'Lanjut').click()
  await expect(page.getByRole('heading', { name: 'Simpan progresmu' })).toBeVisible()
  await button(page, 'Nanti saja').click()
  await expect(page).toHaveURL(/\/belajar/)
  await expect(
    page.getByRole('button', { name: /^Pelajaran 1, Makanan dan minuman/ }),
  ).toBeVisible()
})

test('tes penempatan: semua tahap dikuasai, lompat sampai tahap terakhir yang ada', async ({
  page,
}) => {
  await recordSpeech(page)
  await onboard(page, /Sudah bisa hiragana Tes/)
  await expect(page).toHaveURL(/\/tes/)
  await playUntil(page, /Sekarang tes kosakata dasar/, placementAnswers())
  await button(page, 'Lanjut').click()
  await playUntil(page, /Kamu mulai dari Unit/, placementAnswers())
  await expect(page.getByText(/Hiragana: lulus 2 dari 2 tingkat/)).toBeVisible()
  // Lulus melompat dua tahap: 1, 3, 5, 7, lalu tahap terakhir.
  await expect(page.getByText(/Tahap 1 Langkah Pertama: 4 dari 4/)).toBeVisible()
  await expect(page.getByText(/Tahap 3 Kegiatan Harian: 4 dari 4/)).toBeVisible()
  await expect(page.getByText(/Tahap 8 Bentuk Biasa: 4 dari 4/)).toBeVisible()
  await expect(page.getByText(/Tahap 2 Angka/)).toHaveCount(0)
  await expect(page.getByRole('heading', { name: /Unit 56/ })).toBeVisible()
  await button(page, 'Mulai').click()
  // Lolos melewati Tahap 1: perayaan dengan kostum langka Samurai dan kostum yang ikut lengkap
  // (Tahap 1 sampai 7 penuh, ditambah 2 kostum Tahap 8 dari Unit 51 sampai 55).
  await expect(page.getByRole('heading', { name: 'Langsung ke Unit 56!' })).toBeVisible()
  await expect(page.getByText('+23 kostum lain juga masuk lemari')).toBeVisible()
  await expect(page.getByText('+15 lagi')).toBeVisible()
  await button(page, 'Pakai Samurai dan mulai').click()
  await expect(page).toHaveURL(/\/pelajaran\/u56-l1/)
  const saved = await page.evaluate(
    () =>
      (JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as { user?: { costume?: string } }).user
        ?.costume,
  )
  expect(saved).toBe('samurai')
})

test('tes penempatan: gagal di Tahap 3, mundur ke Tahap 2, mulai di Unit 13', async ({ page }) => {
  await recordSpeech(page)
  await onboard(page, /Sudah bisa hiragana Tes/)
  await playUntil(page, /Sekarang tes kosakata dasar/, placementAnswers(3))
  await button(page, 'Lanjut').click()
  await playUntil(page, /Kamu mulai dari Unit/, placementAnswers(3))
  await expect(page.getByRole('heading', { name: /Unit 13/ })).toBeVisible()
  await expect(page.getByText(/Tahap 1 Langkah Pertama: 4 dari 4/)).toBeVisible()
  await expect(page.getByText(/Tahap 2 Angka dan Waktu: 4 dari 4/)).toBeVisible()
  await expect(page.getByText(/Tahap 3 Kegiatan Harian: 0 dari 4/)).toBeVisible()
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
  await expect(page.getByText(/Tahap 2 Angka dan Waktu: 2 dari 4/)).toBeVisible()
  // Pencarian unit mulai dari tengah Tahap 2.
  await expect(page.getByText(/^Unit 9 /)).toBeVisible()
  await expect(page.getByRole('heading', { name: /Unit (6|7|8|9|10|11|12):/ })).toBeVisible()
})

test('tes penempatan: huruf dasar belum lancar, langsung mulai dari awal', async ({ page }) => {
  await onboard(page, /Sudah bisa hiragana Tes/)
  for (let i = 0; i < 4; i += 1) await button(page, 'Aku belum tahu').click()
  await expect(page.getByRole('heading', { name: /Unit 1/ })).toBeVisible()
  await expect(page.getByText(/Hiragana: lulus 0 dari 2 tingkat/)).toBeVisible()
})

test('jari paw selesai: XP mengisi cincin pertumbuhan kucing', async ({ page }) => {
  await applyPreset(page, /^Mulai kanji/)
  // Dua sesi pertama Unit 6 Pelajaran 1 sudah selesai, jadi sesi ini menuntaskan jarinya.
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
    state.progress.lessons['u6-l1'] = {
      completedAt: null,
      bestAccuracy: 1,
      timesCompleted: 0,
      sessionsDone: 2,
      xpEarned: 25,
    }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.goto('/pelajaran/u6-l1')
  await playUntil(page, /Pelajaran selesai|Nilai sempurna/)
  await button(page, 'Lanjut').click()
  await expect(page.getByRole('heading', { name: 'Jari ke-1 selesai!' })).toBeVisible()
  await expect(page.getByRole('progressbar', { name: /^Level \d+$/ })).toBeVisible()
  await expect(page.getByText(/^\+3\d XP$/)).toBeVisible()
  await expect(page.getByText(/XP lagi ke Lv \d+/)).toBeVisible()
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
  await button(page, 'Lanjut').click()
  await expect(page.getByText(/2 dari 104 huruf dipelajari/)).toBeVisible()
})

test('huruf: kanji beta dikenalkan lewat kartu kenalan', async ({ page }) => {
  await applyPreset(page, /^Mulai kanji/)
  await tab(page, 'Huruf').click()
  await page.getByRole('radio', { name: 'Kanji' }).click()
  await expect(page.getByText('BETA', { exact: true })).toBeVisible()
  await button(page, /^Pelajari kanji/).click()
  await expect(page.getByText('Kanji baru').first()).toBeVisible()
  await expect(page.getByText('Bacaan on')).toBeVisible()
  await playUntil(page, /Kanji baru dipelajari|Nilai sempurna/)
  await button(page, 'Lanjut').click()
  await page.getByRole('radio', { name: 'Kanji' }).click()
  await expect(page.getByText(/2 dari 104 kanji dipelajari/)).toBeVisible()
})

test('lompat unit: tes dari lembar unit, gagal kembali ke unit', async ({ page }) => {
  await applyPreset(page, /^Mulai kanji/)
  await button(page, 'Panduan unit 6').click()
  await button(page, 'Sudah paham? Lompati unit ini').click()
  await expect(page).toHaveURL(/\/ulangan-unit\/u6\?lompat=1/)
  await playUntil(page, /Unit 6 selesai|Belum lulus/)
})

test('ujian tahap 1 bisa dimainkan setelah semua unit lulus', async ({ page }) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await page.getByRole('button', { name: /Ujian Tahap 1/ }).click()
  await expect(page).toHaveURL(/\/ujian-tahap\/1/)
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
  await expect(page.getByRole('heading', { name: 'Pilih teman belajarmu' })).toBeVisible()
  await expect(button(page, 'Pilih teman belajarmu')).toBeDisabled()
  await page.getByRole('radio', { name: /Ace/ }).click()
  await button(page, 'Adopsi Ace').click()
  await expect(page).toHaveURL(/\/onboarding/)
  const saved = await page.evaluate(
    () =>
      (JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as { user?: { mascot?: string } }).user,
  )
  expect(saved?.mascot).toBe('ace')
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
  expect(await background()).toBe('rgb(18, 21, 28)')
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
  await button(page, /Pasangkan cepat/).click()
  await playUntil(page, /Latihan selesai|Nilai sempurna/)
})

/** Menggores satu goresan: ikuti jalurnya, atau jalan terbalik kalau `reverse`. */
async function drawStroke(page: Page, index: number, reverse = false) {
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
  for (const point of rest) await page.mouse.move(point.x, point.y, { steps: 2 })
  await page.mouse.up()
}

test('kana: menulis huruf mengikuti urutan goresan', async ({ page }) => {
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
  for (const index of [0, 1, 2]) await drawStroke(page, index)
  await expect(page.getByText('Rapi!')).toBeVisible()
  await expect(page.getByText('Urutan goresannya sudah benar.')).toBeVisible()
})
