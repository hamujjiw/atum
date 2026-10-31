// Merender video promosi bingkai demi bingkai dari halaman tools/promo-video (lewat npm run dev).
// node tools/promo-video/render.mjs <audio.wav> <keluaran.mp4> [alamat dev server]
// FFMPEG menunjuk ke ffmpeg yang punya libx264; bawaannya `ffmpeg` dari PATH.
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const [audio, output, base = 'http://localhost:5173'] = process.argv.slice(2)
if (!audio || !output) throw new Error('Pakai: node render.mjs <audio.wav> <keluaran.mp4> [alamat]')
const timeline = JSON.parse(readFileSync(new URL('./timeline.json', import.meta.url), 'utf8'))
const frames = Math.round(timeline.duration * timeline.fps)

const ffmpeg = spawn(
  process.env.FFMPEG ?? 'ffmpeg',
  [
    '-y',
    '-loglevel',
    'error',
    '-f',
    'image2pipe',
    '-framerate',
    String(timeline.fps),
    '-i',
    '-',
    '-i',
    audio,
    '-c:v',
    'libx264',
    '-preset',
    'slow',
    '-crf',
    '18',
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-shortest',
    '-movflags',
    '+faststart',
    output,
  ],
  { stdio: ['pipe', 'inherit', 'inherit'] },
)
const finished = new Promise((resolve, reject) =>
  ffmpeg.on('close', (code) =>
    code === 0 ? resolve() : reject(new Error(`ffmpeg berhenti (${code})`)),
  ),
)

const browser = await chromium.launch(
  process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {},
)
const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 })
await page.goto(`${base}/tools/promo-video/index.html`)
await page.waitForFunction(
  () => typeof window.seek === 'function' && document.querySelectorAll('svg').length > 10,
)
await page.evaluate(async () => {
  await document.fonts.ready
  await Promise.all([...document.images].map((image) => image.decode().catch(() => undefined)))
})

// Selalu maju: animasi dengan fill none yang sudah selesai keluar dari document.getAnimations().
for (let frame = 0; frame < frames; frame += 1) {
  await page.evaluate((t) => window.seek(t), frame / timeline.fps)
  const image = await page.screenshot({ type: 'jpeg', quality: 95 })
  if (!ffmpeg.stdin.write(image))
    await new Promise((resolve) => ffmpeg.stdin.once('drain', resolve))
  if (frame % 90 === 0) console.log(`bingkai ${frame}/${frames}`)
}
ffmpeg.stdin.end()
await browser.close()
await finished
console.log(`selesai: ${output}`)
