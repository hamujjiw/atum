// Bagian pembuat klip di synth.mjs: mengubah PCM jadi MP3 yang sudah
// dipangkas dan disamakan kerasnya, lalu menyusun paket suara src/assets/voice/voice-{paket}.bin dan index.json.
import { Mp3Encoder } from '@breezystack/lamejs'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { midMarks, particleReading, sentInKatakana } from './shared.mjs'

const PARTICLES_DONE = 'scripts/voice/particles-done.json'

export const RATE = 24000
const KBPS = 40
export const CACHE = 'node_modules/.cache/atum-voice'
const OUT = 'src/assets/voice'
/** Batas satu paket: 512 KB agar 100% paket masuk cache Service Worker (<= 2 MB) dan unduhan utuh tetap kecil. */
export const PACK_LIMIT = 512 * 1024
export const SPLIT = 1000

export function pcm16(wav) {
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

/** Memangkas hening di ujung (-50 dB agar konsonan awal lembut r/h/f/s utuh), menyamakan kerasnya ke sekitar -16 dBFS RMS, puncak maksimal -1 dBFS. */
export function encode(samples) {
  const threshold = 0.003 * 32768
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

/**
 * Menyusun paket dari klip di cache. `clipHash(entry)` menunjuk berkas `${hash}.mp3` (dan `${hash}.json` berisi
 * status pemeriksaan kalau ada). Teks yang klipnya tidak ada tetap tanpa klip dan dibacakan suara perangkat.
 */
export function writePacks(texts, clipHash, speaker) {
  mkdirSync(OUT, { recursive: true })
  const clips = {}
  const packs = new Map()
  /** Paket yang sedang diisi untuk tiap nomor paket asal (paket lanjutan sesudah paket penuh). */
  const parts = new Map()
  const notes = []
  const status = {}
  const paused = []
  const katakana = []
  const withParticles = []
  for (const entry of texts) {
    const hash = clipHash(entry)
    if (!existsSync(join(CACHE, `${hash}.mp3`))) {
      notes.push(`${entry.key}\tgagal dibuat`)
      continue
    }
    const data = readFileSync(join(CACHE, `${hash}.mp3`))
    const meta = join(CACHE, `${hash}.json`)
    const result = existsSync(meta) ? JSON.parse(readFileSync(meta, 'utf8')) : { status: 'baik' }
    status[result.status] = (status[result.status] ?? 0) + 1
    if (result.status === 'periksa')
      notes.push(`${entry.key}\t${result.problems.join(', ')}\t${result.phonemes}`)
    if (entry.pack >= SPLIT) throw new Error(`nomor paket ${entry.pack} harus di bawah ${SPLIT}`)
    // Paket yang melewati PACK_LIMIT diteruskan ke paket lanjutan: bagian ke-n paket p bernomor n * SPLIT + p, jadi
    // nomor paket lain tidak bergeser.
    let id = parts.get(entry.pack) ?? entry.pack
    let pack = packs.get(id) ?? { chunks: [], size: 0 }
    if (pack.size > 0 && pack.size + data.length > PACK_LIMIT) {
      id += SPLIT
      pack = { chunks: [], size: 0 }
      parts.set(entry.pack, id)
    }
    packs.set(id, pack)
    clips[entry.key] = [id, pack.size, data.length]
    if (midMarks(entry).length) paused.push(entry.key)
    if (sentInKatakana(entry)) katakana.push(entry.key)
    if (particleReading(entry)) withParticles.push(entry.key)
    pack.chunks.push(data)
    pack.size += data.length
  }

  for (const name of readdirSync(OUT)) if (/^voice(-\d+)?\.bin$/.test(name)) rmSync(join(OUT, name))
  for (const [id, pack] of [...packs].sort(([a], [b]) => a - b)) {
    writeFileSync(join(OUT, `voice-${id}.bin`), Buffer.concat(pack.chunks))
    console.log(`paket ${id}: ${(pack.size / 1024).toFixed(1)} KB`)
  }
  writeFileSync(
    join(OUT, 'index.json'),
    `${JSON.stringify({ speaker, clips, paused, katakana })}\n`,
  )
  // Daftar klip yang sudah direkam dengan partikel わ/え, di luar index.json supaya aplikasi tidak ikut mengunduhnya.
  writeFileSync(PARTICLES_DONE, `${JSON.stringify(withParticles.sort(), null, 0)}\n`)
  writeFileSync(join(CACHE, 'periksa.txt'), `${notes.join('\n')}\n`)
  console.log(
    `${texts.length} klip → ${OUT}/voice-*.bin (${Object.entries(status)
      .map(([key, count]) => `${key} ${count}`)
      .join(', ')})`,
  )
  if (notes.length) console.log(`${notes.length} klip perlu didengar: ${CACHE}/periksa.txt`)
}

/**
 * Mengisi cache dari paket yang sudah ada. Cache tidak ikut git, jadi di sesi baru semua klip akan dianggap belum
 * ada padahal sudah tersimpan di src/assets/voice. Paket berisi MP3 yang sama persis dengan berkas cache (lihat
 * writePacks), jadi potongan bytenya cukup disalin. Hanya entri yang kuncinya sudah ada di index.json dan klipnya
 * belum ada di cache (klip bertanda baca di tengah hanya kalau tercatat di `paused`, kata は/へ yang dikirim dalam Katakana hanya kalau tercatat di `katakana`); teks yang kuncinya baru atau berubah tetap dibuat. Mengembalikan jumlah klip yang disalin.
 */
export function fillCacheFromPacks(texts, clipHash) {
  mkdirSync(CACHE, { recursive: true })
  const indexPath = join(OUT, 'index.json')
  if (!existsSync(indexPath)) return 0
  const { clips, paused = [], katakana = [] } = JSON.parse(readFileSync(indexPath, 'utf8'))
  const withPauses = new Set(paused)
  const inKatakana = new Set(katakana)
  const inParticles = new Set(
    existsSync(PARTICLES_DONE) ? JSON.parse(readFileSync(PARTICLES_DONE, 'utf8')) : [],
  )
  const packs = new Map()
  let taken = 0
  for (const entry of texts) {
    const target = join(CACHE, `${clipHash(entry)}.mp3`)
    const at = clips[entry.key]
    if (!at || existsSync(target)) continue
    // Klip bertanda baca di tengah hanya cocok kalau paketnya dibuat dengan jeda eksplisit (daftar `paused`).
    if (midMarks(entry).length && !withPauses.has(entry.key)) continue
    // Klip kata は/へ yang direkam dari hiragana terbaca "wa"/"e" (atau partikelnya terbaca "ha"); hanya salin
    // yang sudah direkam dari Katakana.
    if (sentInKatakana(entry) && !inKatakana.has(entry.key)) continue
    // Klip berpartikel は/へ yang direkam sebelum partikelnya dikirim sebagai わ/え dibuat ulang.
    if (particleReading(entry) && !inParticles.has(entry.key)) continue
    const [pack, offset, length] = at
    if (!packs.has(pack)) {
      const path = join(OUT, `voice-${pack}.bin`)
      packs.set(pack, existsSync(path) ? readFileSync(path) : null)
    }
    const data = packs.get(pack)
    if (!data || offset + length > data.length) continue
    writeFileSync(target, data.subarray(offset, offset + length))
    taken += 1
  }
  return taken
}
