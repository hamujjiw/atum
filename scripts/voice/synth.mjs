// Membuat klip suara dari scripts/voice/texts.json dengan Azure Speech, lalu menyusun paket suara (pack.mjs).
// Pakai: `npm run voice`. Kunci dibaca dari AZURE_SPEECH_KEY dan AZURE_SPEECH_REGION, tidak pernah dicetak.
// Soal pelajaran memakai satu suara; kalimat kucing di obrolan dan cerita (`speaker` di texts.json) memakai
// suara kucing itu. Klip yang sudah ada di cache tidak dibuat ulang, jadi hanya teks baru yang ditagih. Cache
// tidak ikut git, jadi di awal ia diisi dari paket yang sudah ada (fillCacheFromPacks). Kalau lebih dari 300 klip
// harus dibuat, skrip berhenti kecuali dijalankan dengan VOICE_ALLOW_MANY=1.
// Pakai --refresh-keys <berkas JSON berisi daftar kunci> untuk merekam ulang klip yang sudah ada.
// Supaya jumlah permintaan sedikit (paket F0 membatasi permintaan per menit), beberapa teks dikirim dalam satu
// permintaan dengan jeda hening panjang di antaranya, lalu dipotong lagi di jeda itu. Kelompok yang jumlah
// potongannya tidak cocok dibuat ulang satu per satu.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { CACHE, RATE, encode, fillCacheFromPacks, pcm16, writePacks } from './pack.mjs'
import { VOICES, clipHash, spoken, voiceOf } from './shared.mjs'

const SLOW_RATE = 0.75
const GAP_MS = 1800
// Jeda di dalam satu teks (tanda 、 di versi pelan) jauh lebih pendek dari ini.
const SPLIT_MS = 1300
const BATCH = 12
const BATCH_CHARS = 300

const key = process.env.AZURE_SPEECH_KEY
const region = process.env.AZURE_SPEECH_REGION
if (!key || !region) throw new Error('AZURE_SPEECH_KEY dan AZURE_SPEECH_REGION belum diisi')
const endpoint = `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`

const texts = JSON.parse(readFileSync('scripts/voice/texts.json', 'utf8'))
const refreshArg = process.argv.indexOf('--refresh-keys')
const refreshKeys =
  refreshArg === -1 ? [] : JSON.parse(readFileSync(process.argv[refreshArg + 1], 'utf8'))
const entries = new Map(texts.map((entry) => [entry.key, entry]))
const refresh = new Set(
  refreshKeys.map((key) => {
    const entry = entries.get(key)
    if (!entry) throw new Error(`Kunci klip tidak dikenal: ${key}`)
    return clipHash(entry)
  }),
)
const ssml = (voice, rate, items) =>
  `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="ja-JP">` +
  `<voice name="${voice}"><prosody rate="${rate}">` +
  items.map((item) => `<s>${spoken(item)}</s>`).join(`<break time="${GAP_MS}ms"/>`) +
  `</prosody></voice></speak>`

const wait = (ms) => new Promise((done) => setTimeout(done, ms))
let requests = 0
let characters = 0

async function synthesize(voice, rate, items) {
  for (let attempt = 0; ; attempt += 1) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': key,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'riff-24khz-16bit-mono-pcm',
        'User-Agent': 'atum-voice',
      },
      body: ssml(voice, rate, items),
    })
    if (response.ok) {
      requests += 1
      characters += items.reduce((sum, item) => sum + item.text.length, 0)
      return pcm16(Buffer.from(await response.arrayBuffer()))
    }
    if (response.status === 401 || response.status === 403)
      throw new Error(`Azure menolak kunci (${response.status})`)
    if (attempt >= 8) throw new Error(`Azure gagal (${response.status})`)
    // 429 berarti batas permintaan per menit; tunggu sesuai Retry-After.
    const retry = Number(response.headers.get('retry-after'))
    await wait((Number.isFinite(retry) && retry > 0 ? retry : 2 ** attempt) * 1000)
  }
}

/** Memotong rekaman satu kelompok di jeda hening panjang. */
function split(samples) {
  const frame = RATE / 100
  const quiet = 0.004 * 32768
  const parts = []
  let start = -1
  let silent = 0
  for (let at = 0; at < samples.length; at += frame) {
    let peak = 0
    for (let i = at; i < Math.min(samples.length, at + frame); i += 1)
      peak = Math.max(peak, Math.abs(samples[i]))
    if (peak > quiet) {
      if (start < 0) start = at
      silent = 0
    } else if (start >= 0) {
      silent += 10
      if (silent >= SPLIT_MS) {
        parts.push(samples.subarray(start, at - ((silent - 10) * frame) / 10))
        start = -1
        silent = 0
      }
    }
  }
  if (start >= 0) parts.push(samples.subarray(start))
  return parts
}

function save(item, samples) {
  writeFileSync(join(CACHE, `${item.id}.mp3`), encode(samples))
}

mkdirSync(CACHE, { recursive: true })
const taken = fillCacheFromPacks(texts, clipHash)
const jobs = texts
  .map((entry) => ({
    id: clipHash(entry),
    text: entry.text,
    slow: entry.slow,
    rate: entry.slow ? SLOW_RATE : 1,
    speaker: entry.speaker,
    voice: voiceOf(entry),
  }))
  .filter((job, index, all) => all.findIndex((other) => other.id === job.id) === index)
  .filter((job) => refresh.has(job.id) || !existsSync(join(CACHE, `${job.id}.mp3`)))

console.log(`${taken} klip diambil dari paket, ${jobs.length} perlu dibuat dengan Azure.`)
// Suara huruf berubah-ubah tiap direkam, jadi rekamannya dipilih dari banyak percobaan, bukan dibuat di sini.
const letters = jobs.filter((job) => job.speaker === 'kana')
if (letters.length) {
  console.error(
    `Berhenti: ${letters.length} klip huruf belum ada (${letters.slice(0, 5).map((job) => job.text)}). ` +
      'Buat dulu dengan tools/voice/huruf.py.',
  )
  process.exit(1)
}
const MANY = 300
if (jobs.length > MANY && process.env.VOICE_ALLOW_MANY !== '1') {
  console.error(
    `Berhenti: ${jobs.length} klip perlu dibuat (batas ${MANY}). Biasanya ini berarti paket di src/assets/voice tidak ` +
      'cocok dengan texts.json. Periksa dulu; kalau memang disengaja, jalankan dengan VOICE_ALLOW_MANY=1.',
  )
  process.exit(1)
}

const groups = Object.values(Object.groupBy(jobs, (job) => `${job.voice}|${job.rate}`))
const batches = groups.flatMap((group) => {
  const list = []
  let current = []
  let size = 0
  for (const job of group) {
    if (current.length && (current.length >= BATCH || size + job.text.length > BATCH_CHARS)) {
      list.push(current)
      current = []
      size = 0
    }
    current.push(job)
    size += job.text.length
  }
  if (current.length) list.push(current)
  return list
})

if (jobs.length)
  console.log(`Membuat ${jobs.length} klip baru dengan Azure (${batches.length} kelompok)…`)
let done = 0
let single = 0
for (const batch of batches) {
  const { voice, rate } = batch[0]
  const parts = split(await synthesize(voice, rate, batch))
  if (parts.length === batch.length) batch.forEach((item, index) => save(item, parts[index]))
  else
    for (const item of batch) {
      single += 1
      save(item, await synthesize(voice, rate, [item]))
    }
  done += batch.length
  if (done % 240 < batch.length) console.log(`${done}/${jobs.length}`)
}
if (jobs.length)
  console.log(
    `${requests} permintaan, ${characters} karakter teks, ${single} klip dibuat ulang satu per satu.`,
  )

writePacks(texts, clipHash, `Azure:${VOICES.guide}`)
