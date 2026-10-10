// Membuat klip suara dari scripts/voice/texts.json lewat VOICEVOX Engine yang berjalan di komputer ini.
// Pakai: jalankan VOICEVOX Engine (port 50021), lalu `npm run voice`.
// Pilihan: VOICEVOX_URL, VOICEVOX_SPEAKER (nama karakter), VOICEVOX_STYLE (nama gaya).
// Keluaran: src/assets/voice/voice-{paket}.bin (MP3 berurutan, satu berkas per paket), index.json (paket dan
// posisi tiap klip), dan scripts/voice/policy.md (syarat pemakaian suara, termasuk cara menulis kreditnya).
import { Mp3Encoder } from '@breezystack/lamejs'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ENGINE = process.env.VOICEVOX_URL ?? 'http://127.0.0.1:50021'
const SPEAKER = process.env.VOICEVOX_SPEAKER ?? '春日部つむぎ'
const STYLE = process.env.VOICEVOX_STYLE ?? 'ノーマル'
const RATE = 24000
const KBPS = 40
const VERSION = 2
// Kata satu suku kata (partikel, 二, 五): vokal paling pendek (detik) dan kenaikan nada. VOICEVOX memberi vokal
// kurang dari 0,2 detik yang cepat memudar jadi desah, jadi vokalnya dipanjangkan dan nadanya sedikit dinaikkan.
const ONE_MORA_VOWEL = 0.34
const ONE_MORA_LIFT = 0.3
const CACHE = 'node_modules/.cache/atum-voice'
const OUT = 'src/assets/voice'

const texts = JSON.parse(readFileSync('scripts/voice/texts.json', 'utf8'))

async function api(path, init) {
  const response = await fetch(`${ENGINE}${path}`, init)
  if (!response.ok) throw new Error(`${path}: ${response.status} ${await response.text()}`)
  return response
}

const speakers = await (await api('/speakers')).json()
const speaker = speakers.find((entry) => entry.name === SPEAKER)
const style = speaker?.styles.find((entry) => entry.name === STYLE)
if (!speaker || !style) {
  console.error(`Suara "${SPEAKER}" gaya "${STYLE}" tidak ada. Pilihan yang tersedia:`)
  for (const entry of speakers)
    console.error(`  ${entry.name}: ${entry.styles.map((item) => item.name).join(', ')}`)
  process.exit(1)
}
const info = await (await api(`/speaker_info?speaker_uuid=${speaker.speaker_uuid}`)).json()
writeFileSync('scripts/voice/policy.md', `# ${SPEAKER}\n\n${info.policy}\n`)

async function synthesize(entry) {
  const query = await (
    await api(`/audio_query?speaker=${style.id}&text=${encodeURIComponent(entry.text)}`, {
      method: 'POST',
    })
  ).json()
  query.speedScale = entry.slow ? 0.75 : 0.95
  query.intonationScale = 1.1
  query.prePhonemeLength = 0.08
  query.postPhonemeLength = 0.2
  query.outputSamplingRate = RATE
  query.outputStereo = false
  if (entry.slow) query.pauseLengthScale = 1.3
  if (entry.oneMora)
    for (const phrase of query.accent_phrases)
      for (const mora of phrase.moras) {
        mora.vowel_length =
          mora.vowel === 'N'
            ? mora.vowel_length * 1.8
            : Math.max(mora.vowel_length * 1.8, ONE_MORA_VOWEL)
        if (mora.pitch > 0) mora.pitch += ONE_MORA_LIFT
      }
  const wav = await (
    await api(`/synthesis?speaker=${style.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(query),
    })
  ).arrayBuffer()
  return encode(pcm16(Buffer.from(wav)))
}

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
  end = Math.min(samples.length, end + RATE * 0.18)
  const clip = samples.slice(start, end)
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

mkdirSync(CACHE, { recursive: true })
mkdirSync(OUT, { recursive: true })
const clips = {}
const packs = new Map()
let made = 0
for (const [position, entry] of texts.entries()) {
  const hash = createHash('sha1')
    .update(
      JSON.stringify([
        VERSION,
        SPEAKER,
        STYLE,
        entry.text,
        entry.slow,
        // Hanya kata satu suku kata yang punya pengaturan tambahan; klip lain tetap memakai cache lama.
        ...(entry.oneMora ? [[ONE_MORA_VOWEL, ONE_MORA_LIFT]] : []),
      ]),
    )
    .digest('hex')
  const file = join(CACHE, `${hash}.mp3`)
  if (!existsSync(file)) {
    writeFileSync(file, await synthesize(entry))
    made += 1
  }
  const data = readFileSync(file)
  const pack = packs.get(entry.pack) ?? { chunks: [], size: 0 }
  packs.set(entry.pack, pack)
  clips[entry.key] = [entry.pack, pack.size, data.length]
  pack.chunks.push(data)
  pack.size += data.length
  if ((position + 1) % 50 === 0) console.log(`${position + 1}/${texts.length}`)
}

for (const name of readdirSync(OUT)) if (/^voice(-\d+)?\.bin$/.test(name)) rmSync(join(OUT, name))
for (const [id, pack] of [...packs].sort(([a], [b]) => a - b)) {
  writeFileSync(join(OUT, `voice-${id}.bin`), Buffer.concat(pack.chunks))
  console.log(`paket ${id}: ${(pack.size / 1024 / 1024).toFixed(1)} MB`)
}
writeFileSync(
  join(OUT, 'index.json'),
  `${JSON.stringify({ speaker: `VOICEVOX:${SPEAKER}`, clips })}\n`,
)
console.log(`${texts.length} klip (${made} baru) → ${OUT}/voice-*.bin`)
