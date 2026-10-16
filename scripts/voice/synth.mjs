// Membuat klip suara dari scripts/voice/texts.json dengan model Kokoro (Apache 2.0, suara jf_alpha).
// Pakai: siapkan Python sekali (lihat scripts/voice/requirements.txt), lalu `npm run voice`.
// Model dan suaranya diambil dari npm (kokoro-q8-shards dan kokoro-js) ke node_modules/.cache/atum-voice/kokoro.
// Pilihan: VOICE_PYTHON (Python yang sudah berisi paket di requirements.txt, bawaan .venv-voice/bin/python).
// Keluaran: src/assets/voice/voice-{paket}.bin (MP3 berurutan, satu berkas per paket) dan index.json (paket dan
// posisi tiap klip). Klip yang lolos dengan catatan dicantumkan di node_modules/.cache/atum-voice/periksa.txt.
import { Mp3Encoder } from '@breezystack/lamejs'
import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const VOICE = 'jf_alpha'
const MODEL = { name: 'kokoro-q8-shards', version: '1.0.0', parts: 6 }
// Bobot model dari npm dibandingkan dengan sidik model_quantized.onnx di onnx-community/Kokoro-82M-v1.0-ONNX.
const MODEL_SHA256 = 'fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478'
const VOICES = { name: 'kokoro-js', version: '1.2.1' }
const RATE = 24000
const KBPS = 40
const VERSION = 3
const CACHE = 'node_modules/.cache/atum-voice'
const KOKORO = join(CACHE, 'kokoro')
const OUT = 'src/assets/voice'
const PYTHON =
  process.env.VOICE_PYTHON ??
  (existsSync('.venv-voice/bin/python') ? '.venv-voice/bin/python' : 'python3')

const texts = JSON.parse(readFileSync('scripts/voice/texts.json', 'utf8'))

/** Ambil isi paket npm tanpa memasangnya ke proyek. */
function unpack({ name, version }) {
  const dir = join(KOKORO, `${name}-${version}`)
  if (!existsSync(join(dir, 'package'))) {
    mkdirSync(dir, { recursive: true })
    const file = execFileSync('npm', ['pack', `${name}@${version}`, '--pack-destination', dir], {
      encoding: 'utf8',
    })
      .trim()
      .split('\n')
      .pop()
    execFileSync('tar', ['xzf', join(dir, file), '-C', dir])
    rmSync(join(dir, file))
  }
  return join(dir, 'package')
}

function prepareModel() {
  const model = join(KOKORO, 'kokoro-q8.onnx')
  if (!existsSync(model)) {
    const dir = unpack(MODEL)
    const parts = Array.from({ length: MODEL.parts }, (_, index) =>
      readFileSync(join(dir, `kokoro-q8.part${index}.bin`)),
    )
    writeFileSync(model, Buffer.concat(parts))
  }
  const sha = createHash('sha256').update(readFileSync(model)).digest('hex')
  if (sha !== MODEL_SHA256) throw new Error(`Sidik model Kokoro tidak cocok: ${sha}`)
  const voice = join(unpack(VOICES), 'voices', `${VOICE}.bin`)
  return { model, voice }
}

const clipHash = (entry) =>
  createHash('sha1')
    .update(JSON.stringify([VERSION, 'kokoro', VOICE, entry.text, entry.slow]))
    .digest('hex')

function pcm16(wav) {
  let at = 12
  while (at < wav.length) {
    const id = wav.toString('ascii', at, at + 4)
    const size = wav.readUInt32LE(at + 4)
    if (id === 'data')
      return new Int16Array(
        wav.buffer.slice(wav.byteOffset + at + 8, wav.byteOffset + at + 8 + size),
      )
    at += 8 + size
  }
  throw new Error('WAV tanpa data')
}

/** Memangkas hening di ujung, menyamakan kerasnya ke sekitar -16 dBFS RMS, puncak maksimal -1 dBFS. */
function encode(samples) {
  const threshold = 0.01 * 32768
  let start = samples.findIndex((value) => Math.abs(value) > threshold)
  let end = samples.findLastIndex((value) => Math.abs(value) > threshold)
  if (start < 0) start = end = 0
  start = Math.max(0, start - RATE * 0.05)
  end = Math.min(samples.length, end + RATE * 0.12)
  const clip = new Int16Array(Math.round(RATE * 0.06) + (end - start) + Math.round(RATE * 0.12))
  clip.set(samples.subarray(start, end), Math.round(RATE * 0.06))
  let peak = 1
  let energy = 0
  for (const value of clip) {
    peak = Math.max(peak, Math.abs(value))
    energy += value * value
  }
  const rms = Math.sqrt(energy / Math.max(1, clip.length))
  const gain = Math.min((0.158 * 32768) / Math.max(1, rms), (0.89 * 32768) / peak)
  const scaled = Int16Array.from(clip, (value) =>
    Math.max(-32768, Math.min(32767, Math.round(value * gain))),
  )
  const encoder = new Mp3Encoder(1, RATE, KBPS)
  const parts = []
  for (let offset = 0; offset < scaled.length; offset += 1152)
    parts.push(encoder.encodeBuffer(scaled.subarray(offset, offset + 1152)))
  parts.push(encoder.flush())
  return Buffer.concat(parts.map((part) => Buffer.from(part)))
}

/** Simpan klip yang sudah jadi di folder kerja ke cache, termasuk sisa proses yang terhenti di tengah. */
function collect(work) {
  if (!existsSync(work)) return
  for (const name of readdirSync(work)) {
    if (!/^[0-9a-f]{40}\.json$/.test(name)) continue
    const result = JSON.parse(readFileSync(join(work, name), 'utf8'))
    const wav = join(work, `${result.id}.wav`)
    if (result.status === 'gagal' || !existsSync(wav)) {
      console.error(`Gagal: ${result.text} (${result.problems.join(', ')})`)
      continue
    }
    writeFileSync(join(CACHE, `${result.id}.json`), JSON.stringify(result))
    writeFileSync(join(CACHE, `${result.id}.mp3`), encode(pcm16(readFileSync(wav))))
  }
  rmSync(work, { recursive: true, force: true })
}

mkdirSync(KOKORO, { recursive: true })
mkdirSync(OUT, { recursive: true })

const work = join(CACHE, 'kokoro-kerja')
collect(work)
const jobs = texts
  .map((entry) => ({ id: clipHash(entry), text: entry.text, words: entry.words, slow: entry.slow }))
  .filter((job, index, all) => all.findIndex((other) => other.id === job.id) === index)
  .filter((job) => !existsSync(join(CACHE, `${job.id}.mp3`)))

if (jobs.length) {
  const { model, voice } = prepareModel()
  mkdirSync(work)
  writeFileSync(join(work, 'jobs.json'), JSON.stringify(jobs))
  console.log(`Membuat ${jobs.length} klip baru dengan Kokoro (${VOICE})…`)
  const run = spawnSync(
    PYTHON,
    ['-I', 'scripts/voice/kokoro.py', model, voice, join(work, 'jobs.json'), work],
    { stdio: 'inherit' },
  )
  collect(work)
  if (run.status !== 0) throw new Error(`kokoro.py terhenti (${run.status ?? run.signal})`)
}

const clips = {}
const packs = new Map()
const notes = []
const status = {}
for (const entry of texts) {
  const hash = clipHash(entry)
  // Teks yang gagal dibuat tetap tanpa klip dan dibacakan suara perangkat.
  if (!existsSync(join(CACHE, `${hash}.mp3`))) {
    notes.push(`${entry.key}\tgagal dibuat`)
    continue
  }
  const data = readFileSync(join(CACHE, `${hash}.mp3`))
  const result = JSON.parse(readFileSync(join(CACHE, `${hash}.json`), 'utf8'))
  status[result.status] = (status[result.status] ?? 0) + 1
  if (result.status === 'periksa')
    notes.push(`${entry.key}\t${result.problems.join(', ')}\t${result.phonemes}`)
  const pack = packs.get(entry.pack) ?? { chunks: [], size: 0 }
  packs.set(entry.pack, pack)
  clips[entry.key] = [entry.pack, pack.size, data.length]
  pack.chunks.push(data)
  pack.size += data.length
}

for (const name of readdirSync(OUT)) if (/^voice(-\d+)?\.bin$/.test(name)) rmSync(join(OUT, name))
for (const [id, pack] of [...packs].sort(([a], [b]) => a - b)) {
  writeFileSync(join(OUT, `voice-${id}.bin`), Buffer.concat(pack.chunks))
  console.log(`paket ${id}: ${(pack.size / 1024 / 1024).toFixed(1)} MB`)
}
writeFileSync(join(OUT, 'index.json'), `${JSON.stringify({ speaker: `Kokoro:${VOICE}`, clips })}\n`)
writeFileSync(join(CACHE, 'periksa.txt'), `${notes.join('\n')}\n`)
console.log(
  `${texts.length} klip → ${OUT}/voice-*.bin (${Object.entries(status)
    .map(([key, count]) => `${key} ${count}`)
    .join(', ')})`,
)
if (notes.length) console.log(`${notes.length} klip perlu didengar: ${CACHE}/periksa.txt`)
