// Mengemas ulang seluruh paket suara src/assets/voice/voice-*.bin dan index.json secara lokal tanpa jaringan
// dan tanpa mengubah satu byte pun dari klip MP3 yang sudah ada.
// Jalankan `node scripts/voice/texts.mjs` lebih dulu (atau pakai `npm run voice:repack`).
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { classifyVoicePack, VOICE_BUCKET_SET } from './buckets.mjs'
import { PACK_LIMIT, SPLIT } from './pack.mjs'

const OUT = 'src/assets/voice'
const INDEX_PATH = join(OUT, 'index.json')
const TEXTS_PATH = 'scripts/voice/texts.json'
const SW_PACK_LIMIT = 2 * 1024 * 1024

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex')
const compareKeys = (a, b) => a.localeCompare(b, 'ja') || (a < b ? -1 : a > b ? 1 : 0)

if (!existsSync(TEXTS_PATH)) {
  throw new Error(`Berkas ${TEXTS_PATH} belum ada. Jalankan \`node scripts/voice/texts.mjs\` dulu.`)
}
if (!existsSync(INDEX_PATH)) {
  throw new Error(`Berkas ${INDEX_PATH} tidak ditemukan.`)
}

const rawOldIndex = readFileSync(INDEX_PATH)
const oldIndex = JSON.parse(rawOldIndex.toString('utf8'))
const oldClips = oldIndex.clips ?? {}
const oldKeys = Object.keys(oldClips)
const speaker = oldIndex.speaker
const paused = Array.isArray(oldIndex.paused) ? oldIndex.paused : []
const katakana = Array.isArray(oldIndex.katakana) ? oldIndex.katakana : []

const textsList = JSON.parse(readFileSync(TEXTS_PATH, 'utf8'))
const targetPackByKey = new Map()
for (const entry of textsList) {
  targetPackByKey.set(entry.key, entry.pack)
}

const oldBinNames = readdirSync(OUT).filter((name) => /^voice(-\d+)?\.bin$/.test(name))
const oldPackBuffers = new Map()
let oldTotalBinBytes = 0
let oldMaxPackBytes = 0
let oldOver2MB = 0
for (const name of oldBinNames) {
  const buf = readFileSync(join(OUT, name))
  oldTotalBinBytes += buf.length
  if (buf.length > oldMaxPackBytes) oldMaxPackBytes = buf.length
  if (buf.length > SW_PACK_LIMIT) oldOver2MB += 1
  const match = /^voice-(\d+)\.bin$/.exec(name)
  if (match) oldPackBuffers.set(Number(match[1]), buf)
}

const beforeHashes = new Map()
const records = []
let orphanCount = 0
const orphanBasePacks = new Set()
let sumClipBytes = 0

for (const key of oldKeys) {
  const [oldPack, offset, length] = oldClips[key]
  const src = oldPackBuffers.get(oldPack)
  if (!src) throw new Error(`Paket asal voice-${oldPack}.bin hilang untuk kunci: ${key}`)
  if (offset < 0 || length < 0 || offset + length > src.length) {
    throw new Error(
      `Rentang tidak valid [${oldPack}, ${offset}, ${length}] (ukuran ${src.length}) untuk kunci: ${key}`,
    )
  }
  const slice = src.subarray(offset, offset + length)
  beforeHashes.set(key, sha256(slice))
  sumClipBytes += slice.length
  const mapped = targetPackByKey.get(key)
  let basePack
  if (mapped !== undefined) {
    basePack = mapped
  } else {
    orphanCount += 1
    basePack = ((oldPack % SPLIT) + SPLIT) % SPLIT
    orphanBasePacks.add(basePack)
  }
  if (!Number.isInteger(basePack) || basePack < 0 || basePack >= SPLIT) {
    throw new Error(`Nomor paket asal tidak valid (${basePack}) untuk kunci: ${key}`)
  }
  records.push({ key, basePack, data: slice })
}

records.sort((a, b) => a.basePack - b.basePack || compareKeys(a.key, b.key))

const packs = new Map()
const parts = new Map()
const placed = new Map()

for (const { key, basePack, data } of records) {
  let id = parts.get(basePack) ?? basePack
  let pack = packs.get(id) ?? { chunks: [], size: 0 }
  if (pack.size > 0 && pack.size + data.length > PACK_LIMIT) {
    id += SPLIT
    pack = { chunks: [], size: 0 }
    parts.set(basePack, id)
  }
  packs.set(id, pack)
  placed.set(key, [id, pack.size, data.length])
  pack.chunks.push(data)
  pack.size += data.length
}

const builtPacks = new Map()
let newTotalBinBytes = 0
for (const [id, pack] of [...packs].sort(([a], [b]) => a - b)) {
  const merged = Buffer.concat(pack.chunks, pack.size)
  builtPacks.set(id, merged)
  newTotalBinBytes += merged.length
}
if (newTotalBinBytes !== sumClipBytes) {
  throw new Error(
    `Total byte tidak cocok sebelum penulisan: ${newTotalBinBytes} vs ${sumClipBytes}`,
  )
}

const newClips = {}
for (const key of [...placed.keys()].sort(compareKeys)) {
  newClips[key] = placed.get(key)
}

const serializedIndex = `${JSON.stringify({ speaker, clips: newClips, paused, katakana })}\n`

mkdirSync(OUT, { recursive: true })
for (const name of oldBinNames) rmSync(join(OUT, name))
for (const [id, merged] of builtPacks) {
  writeFileSync(join(OUT, `voice-${id}.bin`), merged)
}
writeFileSync(INDEX_PATH, serializedIndex)

// Verifikasi ulang langsung dari disk: jumlah klip, SHA-256 tiap klip, ukuran paket, dan ember.
const rawVerifyIndex = readFileSync(INDEX_PATH)
const verifyIndex = JSON.parse(rawVerifyIndex.toString('utf8'))
const verifyKeys = Object.keys(verifyIndex.clips)
if (verifyKeys.length !== oldKeys.length) {
  throw new Error(`Jumlah klip berubah: sebelum ${oldKeys.length}, sesudah ${verifyKeys.length}`)
}
if (verifyIndex.speaker !== speaker) {
  throw new Error(`Speaker berubah: sebelum ${speaker}, sesudah ${verifyIndex.speaker}`)
}
if (JSON.stringify(verifyIndex.paused) !== JSON.stringify(paused)) {
  throw new Error('Daftar paused berubah saat repack')
}
if (JSON.stringify(verifyIndex.katakana ?? []) !== JSON.stringify(katakana)) {
  throw new Error('Daftar katakana berubah saat repack')
}

const verifyPackBuffers = new Map()
const newBinNames = readdirSync(OUT).filter((name) => /^voice(-\d+)?\.bin$/.test(name))
let newMaxPackBytes = 0
let newMaxPackId = -1
let newOver2MB = 0
let newOverLimit = 0
for (const name of newBinNames) {
  const buf = readFileSync(join(OUT, name))
  const match = /^voice-(\d+)\.bin$/.exec(name)
  if (!match) throw new Error(`Nama berkas paket tak terduga: ${name}`)
  const id = Number(match[1])
  verifyPackBuffers.set(id, buf)
  if (buf.length > newMaxPackBytes) {
    newMaxPackBytes = buf.length
    newMaxPackId = id
  }
  if (buf.length > SW_PACK_LIMIT) newOver2MB += 1
  if (buf.length > PACK_LIMIT) newOverLimit += 1
}

const bucketCounts = new Map()
for (const key of verifyKeys) {
  const expectedHash = beforeHashes.get(key)
  if (!expectedHash) throw new Error(`Kunci baru tak terduga setelah repack: ${key}`)
  const [packId, offset, length] = verifyIndex.clips[key]
  const buf = verifyPackBuffers.get(packId)
  if (!buf || offset < 0 || length < 0 || offset + length > buf.length) {
    throw new Error(
      `Rentang verifikasi tidak valid untuk ${key}: [${packId}, ${offset}, ${length}]`,
    )
  }
  const actualHash = sha256(buf.subarray(offset, offset + length))
  if (actualHash !== expectedHash) {
    throw new Error(`SHA-256 tidak cocok untuk klip ${key}: ${actualHash} !== ${expectedHash}`)
  }
  const bucket = classifyVoicePack(packId)
  if (!VOICE_BUCKET_SET.has(bucket)) {
    throw new Error(`Ember tidak valid (${bucket}) untuk paket ${packId}`)
  }
  bucketCounts.set(bucket, (bucketCounts.get(bucket) ?? 0) + 1)
}
if (newOver2MB > 0) {
  throw new Error(`Ditemukan ${newOver2MB} paket > 2 MB setelah repack`)
}

console.log(
  JSON.stringify(
    {
      clipsBefore: oldKeys.length,
      clipsAfter: verifyKeys.length,
      sha256Verified: verifyKeys.length,
      pausedPreserved: paused.length,
      orphanClips: orphanCount,
      orphanBasePacks: [...orphanBasePacks].sort((a, b) => a - b),
      packsBefore: oldBinNames.length,
      packsAfter: newBinNames.length,
      maxPackBeforeBytes: oldMaxPackBytes,
      maxPackAfterBytes: newMaxPackBytes,
      maxPackAfterId: newMaxPackId,
      over2MBBefore: oldOver2MB,
      over2MBAfter: newOver2MB,
      overPackLimitAfter: newOverLimit,
      totalBinBytesBefore: oldTotalBinBytes,
      totalBinBytesAfter: newTotalBinBytes,
      indexRawBytesBefore: rawOldIndex.length,
      indexRawBytesAfter: rawVerifyIndex.length,
      indexGzipBytesBefore: gzipSync(rawOldIndex).length,
      indexGzipBytesAfter: gzipSync(rawVerifyIndex).length,
      bucketClipCounts: Object.fromEntries(
        [...bucketCounts.entries()].sort(([a], [b]) => a.localeCompare(b)),
      ),
    },
    null,
    2,
  ),
)
