import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from './base.ts'
import { speechStart } from '../../src/domain/voice.ts'
import itemsJson from '../../content/items.json' with { type: 'json' }

const RATE = 24_000

test('titik mulai klip melewati hening awal dan menyisakan sedikit jeda', () => {
  const samples = new Float32Array(RATE)
  // 0,11 detik hening (seperti rekaman Azure), lalu suara.
  const onset = Math.round(0.11 * RATE)
  for (let index = onset; index < samples.length; index += 1) samples[index] = 0.3
  const start = speechStart(samples, RATE)
  // LEAD_PAD = 0.045 menyisakan jeda 45 ms sebelum bunyi (0.11 - 0.045 = 0.065).
  expect(start).toBeGreaterThan(0.06)
  expect(start).toBeLessThan(0.11)
  expect(0.11 - start).toBeGreaterThanOrEqual(0.015)
  // Desis di bawah -55 dB tetap dihitung hening; klip yang langsung bersuara mulai dari nol.
  samples.fill(0.001, 0, onset)
  expect(speechStart(samples, RATE)).toBeCloseTo(start, 5)
  expect(speechStart(new Float32Array([0.5, 0.5]), RATE)).toBe(0)
  expect(speechStart(new Float32Array(10), RATE)).toBe(0)
})

/** Teks yang diputar soal pelajaran dan kartu kata. */
function playedTexts(): string[] {
  const texts = new Set<string>()
  const walk = (value: unknown) => {
    if (Array.isArray(value)) value.forEach(walk)
    else if (value && typeof value === 'object')
      for (const [key, inner] of Object.entries(value)) {
        if (key === 'audioText' && typeof inner === 'string' && inner) texts.add(inner)
        else walk(inner)
      }
  }
  for (const file of readdirSync('content/units'))
    walk(JSON.parse(readFileSync(`content/units/${file}`, 'utf8')))
  for (const item of itemsJson as { type: string; audioText?: string }[])
    if (item.type !== 'kana' && item.audioText) texts.add(item.audioText)
  return [...texts]
}

test('soal dan kartu kata punya rekaman', async ({ page }) => {
  await page.goto('/')
  const texts = playedTexts()
  const missing = await page.evaluate(async (texts) => {
    const voicePath = '/src/services/local/voicePack.ts'
    const { voiceReady } = await import(/* @vite-ignore */ voicePath)
    await voiceReady
    const path = '/src/services/local/audioService.ts'
    const { voiceSource } = await import(/* @vite-ignore */ path)
    return texts.filter((text) => voiceSource(text) === 'missing')
  }, texts)
  console.log(`${texts.length} teks diputar, ${missing.length} tanpa rekaman`, missing)
  expect(missing).toEqual([])
})

test('klip yang sudah didekode dimulai < 30 ms setelah play, dengan offset melewati hening', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const starts: { at: number; offset: number }[] = []
    ;(window as unknown as { starts: typeof starts }).starts = starts
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (when, offset, duration) {
      // Buffer satu sampel dari pembuka audio tidak dihitung.
      if ((this.buffer?.length ?? 0) > 1)
        starts.push({ at: performance.now(), offset: offset ?? 0 })
      return start.call(this, when, offset, duration)
    }
  })
  await page.goto('/')
  await page.locator('body').click({ position: { x: 5, y: 5 } })
  const result = await page.evaluate(async () => {
    const voicePath = '/src/services/local/voicePack.ts'
    const { voiceReady } = await import(/* @vite-ignore */ voicePath)
    await voiceReady
    const path = '/src/services/index.ts'
    const { audioService } = await import(/* @vite-ignore */ path)
    const starts = (window as unknown as { starts: { at: number; offset: number }[] }).starts
    const text = 'ありがとうございます'
    const waitStart = async (count: number) => {
      for (let tries = 0; tries < 200 && starts.length < count; tries += 1)
        await new Promise((resolve) => setTimeout(resolve, 25))
    }
    audioService.play(text)
    await waitStart(1)
    audioService.stop()
    const tapped = performance.now()
    audioService.play(text)
    const second = starts[1]
    audioService.stop()
    return { first: starts[0], delay: second ? second.at - tapped : null, offset: second?.offset }
  })
  console.log('jeda ketukan kedua (ms)', result.delay, 'offset (s)', result.offset)
  expect(result.first, 'klip pertama diputar').toBeTruthy()
  expect(result.delay).not.toBeNull()
  expect(result.delay!).toBeLessThan(30)
  expect(result.offset!).toBeGreaterThan(0.05)
})

test('rekaman gagal dimuat: atum diam dan memberi tahu, tidak memakai suara bawaan browser', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const log = { browser: 0, failed: 0 }
    ;(window as unknown as { log: typeof log }).log = log
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        speaking: false,
        pending: false,
        getVoices: () => [{ name: 'Kyoko', lang: 'ja-JP', localService: true }],
        addEventListener: () => {},
        cancel: () => {},
        speak: () => (log.browser += 1),
      },
    })
    window.addEventListener('atum:audio-failed', () => (log.failed += 1))
  })
  await page.route(/voice-\d+[^/]*\.bin/, (route) => route.abort())
  await page.goto('/')
  await page.evaluate(async () => {
    const path = '/src/services/local/audioService.ts'
    const { audioService } = await import(/* @vite-ignore */ path)
    audioService.play('はじめまして。リナです。')
  })
  const log = () =>
    page.evaluate(() => (window as unknown as { log: { browser: number; failed: number } }).log)
  await expect.poll(async () => (await log()).failed, { timeout: 20_000 }).toBeGreaterThan(0)
  expect((await log()).browser).toBe(0)
})
