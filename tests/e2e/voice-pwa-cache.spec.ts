import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { play01, teach01 } from './paw01Play.ts'
import tahap30Exam from '../../content/exams/tahap-30-ujian.json' with { type: 'json' }

const isVoiceBinary = (url: string) => /\/voice-\d+[^?]*\.bin$/.test(url)

test('buka ulang PWA memakai cache klip dan paket tersimpan tanpa mengunduh ulang', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const starts: number[] = []
    ;(window as unknown as { starts: number[] }).starts = starts
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (when, offset, duration) {
      if ((this.buffer?.length ?? 0) > 1) starts.push(performance.now())
      return start.call(this, when, offset, duration)
    }
  })

  await seedAccount(page, accountState('new'))

  let kanaPackUrl = ''
  page.on('request', (request) => {
    const url = request.url()
    if (!kanaPackUrl && isVoiceBinary(url)) kanaPackUrl = url
  })

  await page.goto('/kana')
  const tileA = page.locator('button', { hasText: /^あ/ }).first()
  await expect(tileA).toBeVisible()
  await tileA.click()

  await expect
    .poll(() => page.evaluate(() => (window as unknown as { starts: number[] }).starts.length), {
      timeout: 10_000,
      message: 'klip pertama harus berbunyi saat kunjungan pertama',
    })
    .toBeGreaterThanOrEqual(1)
  await expect.poll(() => kanaPackUrl, { timeout: 5_000 }).not.toBe('')

  // Simpan paket penuh di cache PWA 'atum-v2', lalu sisakan hanya satu klip di 'atum-voice-clips-v1'
  // supaya setelah buka ulang PWA satu klip memakai cache klip dan klip lain memakai cache paket penuh.
  await page.evaluate(async (packUrl) => {
    const res = await fetch(packUrl)
    const pwaCache = await caches.open('atum-v2')
    await pwaCache.put(packUrl, res.clone())
    const clipCache = await caches.open('atum-voice-clips-v1')
    const keys = await clipCache.keys()
    for (const req of keys.slice(1)) await clipCache.delete(req)
  }, kanaPackUrl)

  const voiceNetworkHits: string[] = []
  await page.route('**/voice-*.bin*', (route) => {
    const url = route.request().url()
    if (isVoiceBinary(url)) voiceNetworkHits.push(url)
    return route.continue()
  })

  // Buka ulang halaman (simulasi PWA dibuka ulang: semua cache memori kosong).
  await page.reload()
  const reloadedA = page.locator('button', { hasText: /^あ/ }).first()
  const reloadedI = page.locator('button', { hasText: /^い/ }).first()
  await expect(reloadedA).toBeVisible()

  await reloadedA.click()
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { starts: number[] }).starts.length), {
      timeout: 10_000,
    })
    .toBeGreaterThanOrEqual(1)

  await page.keyboard.press('Escape')
  await reloadedI.click()
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { starts: number[] }).starts.length), {
      timeout: 10_000,
    })
    .toBeGreaterThanOrEqual(2)

  expect(
    voiceNetworkHits,
    'tidak ada unduhan jaringan untuk klip atau paket yang sudah di cache',
  ).toEqual([])
})

test('sinyal lemah mencoba ulang klip Range tanpa mengunduh paket utuh', async ({ page }) => {
  await page.addInitScript(() => {
    const starts: number[] = []
    ;(window as unknown as { starts: number[] }).starts = starts
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (when, offset, duration) {
      if ((this.buffer?.length ?? 0) > 1) starts.push(performance.now())
      return start.call(this, when, offset, duration)
    }
  })

  await seedAccount(page, accountState('new'))

  const rangeRequests: string[] = []
  const wholeRequests: string[] = []
  let failOnce = true

  await page.route('**/voice-*.bin*', (route) => {
    const url = route.request().url()
    if (!isVoiceBinary(url)) return route.continue()
    const range = route.request().headers()['range']
    if (!range) {
      wholeRequests.push(url)
      return route.abort('failed')
    }
    rangeRequests.push(range)
    if (failOnce) {
      failOnce = false
      return route.abort('failed')
    }
    return route.continue()
  })

  await page.goto('/kana')
  await page.evaluate(() => caches.delete('atum-voice-clips-v1'))
  const tileA = page.locator('button', { hasText: /^あ/ }).first()
  await expect(tileA).toBeVisible()
  await tileA.click()

  await expect
    .poll(() => page.evaluate(() => (window as unknown as { starts: number[] }).starts.length), {
      timeout: 10_000,
      message: 'klip tetap berbunyi setelah percobaan ulang Range',
    })
    .toBeGreaterThanOrEqual(1)
  expect(rangeRequests.length, 'klip Range dicoba ulang minimal sekali').toBeGreaterThanOrEqual(2)
  expect(wholeRequests, 'sinyal lemah tidak boleh memicu unduhan paket utuh').toEqual([])

  // Skenario putus total: semua percobaan Range gagal, tetap tidak boleh jatuh ke unduhan paket utuh.
  await page.unroute('**/voice-*.bin*')
  const failedRanges: string[] = []
  const failedWholes: string[] = []
  await page.route('**/voice-*.bin*', (route) => {
    const url = route.request().url()
    if (!isVoiceBinary(url)) return route.continue()
    const range = route.request().headers()['range']
    if (range) failedRanges.push(range)
    else failedWholes.push(url)
    return route.abort('failed')
  })

  await page.evaluate(() => caches.delete('atum-voice-clips-v1'))
  await page.reload()
  const tileU = page.locator('button', { hasText: /^う/ }).first()
  await expect(tileU).toBeVisible()
  await tileU.click()
  await page.waitForTimeout(1200)

  expect(failedRanges.length, 'mencoba ulang klip Range saat sinyal putus').toBeGreaterThanOrEqual(
    3,
  )
  expect(failedWholes, 'sinyal putus total tidak memicu unduhan paket utuh').toEqual([])
})

test('peta otomatis menyiapkan audio pembuka Paw berikutnya saat indeks siap', async ({ page }) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/belajar')
  await expect(page.locator('[data-current]').first()).toBeVisible()

  await expect
    .poll(
      async () =>
        page.evaluate(async () => {
          const cache = await caches.open('atum-voice-clips-v1')
          return (await cache.keys()).length
        }),
      {
        timeout: 10_000,
        message: 'audio pembuka Paw berikutnya harus tersimpan di cache sejak peta',
      },
    )
    .toBeGreaterThan(0)
})

test('sesi Paw menyiapkan suara soal aktif dan soal berikutnya lewat Range tanpa paket utuh', async ({
  page,
}) => {
  const wholeRequests: string[] = []
  await page.route('**/voice-*.bin*', (route) => {
    const url = route.request().url()
    if (isVoiceBinary(url) && !route.request().headers()['range']) wholeRequests.push(url)
    return route.continue()
  })

  await seedAccount(page, accountState('new'))
  await page.goto('/pelajaran/paw-01')
  await expect(page.getByRole('progressbar', { name: 'Progres pelajaran' })).toBeVisible()

  await expect
    .poll(
      async () =>
        page.evaluate(async () => {
          const cache = await caches.open('atum-voice-clips-v1')
          return (await cache.keys()).length
        }),
      {
        timeout: 10_000,
        message: 'klip suara sesi Paw harus tersimpan di cache saat soal aktif dimuat',
      },
    )
    .toBeGreaterThanOrEqual(3)

  expect(wholeRequests, 'preload sesi tidak mengunduh paket utuh').toEqual([])
})

test('tengah sesi melewati 6 soal pertama: suara soal ke-7 langsung berbunyi tanpa unduhan baru', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const starts: number[] = []
    ;(window as unknown as { starts: number[] }).starts = starts
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (when, offset, duration) {
      if ((this.buffer?.length ?? 0) > 1) starts.push(performance.now())
      return start.call(this, when, offset, duration)
    }
  })

  const lateVoiceHits: string[] = []
  let trackLate = false
  await page.route('**/voice-*.bin*', (route) => {
    const url = route.request().url()
    if (trackLate && isVoiceBinary(url)) lateVoiceHits.push(url)
    return route.continue()
  })

  await seedAccount(page, accountState('new'))
  await page.goto('/pelajaran/paw-01')

  // Lewati kartu awal dan 6 soal pertama (melampaui batas predecode lama 5 klip).
  await teach01(page, 'one', 0)
  await play01(page, 'one', 0, 0, 6)

  // Sekarang berada di soal ke-7 (one-02-l04, pilih pilihan berbahasa Jepang).
  const jpChoice = page.locator('button[aria-pressed]').first()
  await expect(jpChoice).toBeVisible()
  // Beri sedikit waktu bila predecode soal ke-7 baru selesai, lalu ukur ketukan tanpa jaringan.
  await page.waitForTimeout(200)
  trackLate = true

  const beforeCount = await page.evaluate(
    () => (window as unknown as { starts: number[] }).starts.length,
  )
  await jpChoice.evaluate((el) => {
    el.addEventListener(
      'click',
      () => {
        ;(window as unknown as { tapAt: number }).tapAt = performance.now()
      },
      { capture: true, once: true },
    )
  })
  await jpChoice.click()

  await expect
    .poll(() => page.evaluate(() => (window as unknown as { starts: number[] }).starts.length), {
      timeout: 3_000,
      message: 'suara pilihan di soal ke-7 harus langsung berbunyi',
    })
    .toBeGreaterThan(beforeCount)

  const delayMs = await page.evaluate((idx) => {
    const win = window as unknown as { starts: number[]; tapAt?: number }
    const started = win.starts[idx]
    return started == null || win.tapAt == null ? null : started - win.tapAt
  }, beforeCount)

  expect(
    delayMs,
    'jeda mulai suara di soal ke-7 harus sangat singkat (sudah terdecode)',
  ).not.toBeNull()
  expect(
    delayMs!,
    'jeda mulai suara di soal ke-7 dari event klik < 30 ms (sudah siap di AudioBuffer)',
  ).toBeLessThan(30)
  expect(lateVoiceHits, 'soal ke-7 tidak boleh perlu mengunduh klip baru dari jaringan').toEqual([])
})

test('respons text/html fallback tidak meracuni cache klip dan klip terlapor tetap dapat didekode', async ({
  page,
}) => {
  await seedAccount(page, accountState('new'))
  let serveHtml = true
  const rangesAfter: string[] = []
  await page.route('**/voice-*.bin*', (route) => {
    const url = route.request().url()
    if (!isVoiceBinary(url)) return route.continue()
    if (serveHtml) {
      return route.fulfill({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        body: '<!doctype html><html><body>fallback</body></html>',
      })
    }
    const range = route.request().headers()['range']
    if (range) rangesAfter.push(range)
    return route.continue()
  })

  await page.goto('/kana')
  await page.evaluate(async () => {
    await caches.delete('atum-voice-clips-v1')
    const served = (p: string) => p
    const { clipBuffer, ensureVoiceIndex } = await import(
      served('/src/services/local/voicePack.ts')
    )
    await ensureVoiceIndex()
    const ctx = new AudioContext()
    try {
      const failed = await clipBuffer(ctx, 'かさ', false)
      if (failed !== null) throw new Error('HTML fallback tidak boleh dianggap klip valid')
    } finally {
      await ctx.close()
    }
  })

  const poisoned = await page.evaluate(async () => {
    const cache = await caches.open('atum-voice-clips-v1')
    return (await cache.keys()).length
  })
  expect(poisoned, 'HTML fallback tidak boleh masuk ke cache klip').toBe(0)

  serveHtml = false
  const decoded = await page.evaluate(async () => {
    const served = (p: string) => p
    const { clipBuffer, ensureVoiceIndex } = await import(
      served('/src/services/local/voicePack.ts')
    )
    await ensureVoiceIndex()
    const ctx = new AudioContext()
    try {
      const out = []
      for (const text of ['かさ', 'にほんじん', 'せいと']) {
        const clip = await clipBuffer(ctx, text, false)
        out.push({
          text,
          ok: Boolean(clip && clip.buffer.duration > 0.1 && clip.start < clip.buffer.duration),
        })
      }
      return out
    } finally {
      await ctx.close()
    }
  })
  expect(decoded).toEqual([
    { text: 'かさ', ok: true },
    { text: 'にほんじん', ok: true },
    { text: 'せいと', ok: true },
  ])
  expect(
    rangesAfter.length,
    'Range harus tetap aktif setelah respons HTML fallback',
  ).toBeGreaterThanOrEqual(3)

  // Soal pesan kue di tahap-30-ujian tidak boleh lagi memakai pertanyaan "のみものは？".
  const bad = (tahap30Exam.questions as { prompt?: { jp?: string }; answer?: string }[]).filter(
    (q) => q.prompt?.jp === 'のみものは？' && (q.answer ?? '').includes('ケーキ'),
  )
  expect(bad).toEqual([])
})

test('tes kana memuat awal opsi audio A/B/C sebelum tombol pilihan diketuk', async ({ page }) => {
  const state = accountState('new')
  state.progress.kana = { version: 1, passed: {}, marksLesson: true }
  await seedAccount(page, state)

  const preloaded: string[] = []
  await page.route('**/voice-*.bin*', (route) => {
    const url = route.request().url()
    if (isVoiceBinary(url) && route.request().headers()['range']) preloaded.push(url)
    return route.continue()
  })
  await page.goto('/persiapan-kana/tes')
  await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeVisible()
  await expect.poll(() => preloaded.length, { timeout: 10_000 }).toBeGreaterThanOrEqual(3)
})
