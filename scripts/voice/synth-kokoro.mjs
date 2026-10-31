// Membuat klip suara dari scripts/voice/texts.json dengan model Kokoro (Apache 2.0, suara jf_alpha).
// Pakai: siapkan Python sekali (lihat scripts/voice/requirements.txt), lalu `npm run voice:kokoro`.
// Model dan suaranya diambil dari npm (kokoro-q8-shards dan kokoro-js) ke node_modules/.cache/atum-voice/kokoro.
// Pilihan: VOICE_PYTHON (Python yang sudah berisi paket di requirements.txt, bawaan .venv-voice/bin/python).
// Keluaran: src/assets/voice/voice-{paket}.bin (MP3 berurutan, satu berkas per paket) dan index.json (paket dan
// posisi tiap klip). Klip yang lolos dengan catatan dicantumkan di node_modules/.cache/atum-voice/periksa.txt.
import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { CACHE, encode, pcm16, writePacks } from './pack.mjs'

const VOICE = 'jf_alpha'
const MODEL = { name: 'kokoro-q8-shards', version: '1.0.0', parts: 6 }
// Bobot model dari npm dibandingkan dengan sidik model_quantized.onnx di onnx-community/Kokoro-82M-v1.0-ONNX.
const MODEL_SHA256 = 'fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478'
const VOICES = { name: 'kokoro-js', version: '1.2.1' }
const VERSION = 3
const KOKORO = join(CACHE, 'kokoro')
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

writePacks(texts, clipHash, `Kokoro:${VOICE}`)
