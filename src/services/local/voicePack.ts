import {
  loadVoiceBucket,
  VOICE_BUCKET_URLS,
  type VoiceBucketModule,
} from 'virtual:atum-voice-loader'
import { speechStart, voiceKey, type VoiceSpeaker } from '@/domain/voice'
import { VOICE_BUCKETS, type VoiceBucket } from '@/domain/voiceBuckets'
import { isNativeApp, remoteAssetUrl } from '../platform'

/** Indeks klip: kunci teks → [nomor paket, posisi byte, panjang byte]. Satu paket per tahap. */
interface VoiceIndex {
  speaker: string
  clips: Record<string, [number, number, number]>
}

// Paket suara bersifat opsional: kalau belum dibuat, semua suara memakai mesin suara perangkat. Indeksnya dipecah
// saat build/dev menjadi modul virtual per ember (`virtual:atum-voice-index/*`, tanpa daftar `paused`), masing-masing
// membawa URL paket `voice-*.bin` miliknya sendiri, sehingga layar pertama tidak membundel ratusan URL paket maupun
// indeks utuh. Rute sesi menunggu ember yang dibutuhkan lewat `voiceGate` di router.
// Pratinjau artifact menerbitkan paket di sebelah halaman dengan nama dari pola ini, misalnya voice-{pack}.mp3,
// jadi berkas paketnya tidak ikut dibundel.
const template = import.meta.env.VITE_VOICE_URL as string | undefined

let index: VoiceIndex | undefined
const packUrls = new Map<number, string>()
const sizes = new Map<number, number>()
const loadedBuckets = new Set<VoiceBucket>()
const loadingBuckets = new Map<VoiceBucket, Promise<void>>()
let indexGeneration = 0
export let voiceSpeaker: string | null = null

function mergeBucket(bucket: VoiceBucket, mod: VoiceBucketModule) {
  if (!index) {
    index = { speaker: mod.speaker ?? '', clips: Object.create(null) as VoiceIndex['clips'] }
  }
  if (mod.speaker && !voiceSpeaker) {
    voiceSpeaker = mod.speaker
    index.speaker = mod.speaker
  }
  for (const [key, range] of Object.entries(mod.clips)) {
    index.clips[key] = [range[0], range[1], range[2]]
  }
  if (template) {
    for (const [pack] of Object.values(mod.clips)) {
      if (!packUrls.has(pack)) packUrls.set(pack, template.replace('{pack}', String(pack)))
    }
  } else {
    for (const [rawPack, url] of Object.entries(mod.urls)) {
      const pack = Number(rawPack)
      if (Number.isInteger(pack))
        packUrls.set(pack, import.meta.env.MODE === 'mobile' ? remoteAssetUrl(url, 'voice') : url)
    }
  }
  sizes.clear()
  loadedBuckets.add(bucket)
}

/** Pasang indeks suara utuh. Dipakai pemeriksa suara di Node (scripts/voice/check-played.mjs) dan tes. */
export function setVoiceIndex(data: VoiceIndex) {
  indexGeneration += 1
  index = data
  voiceSpeaker = data.speaker ?? null
  sizes.clear()
  loadedBuckets.clear()
  for (const bucket of VOICE_BUCKETS) loadedBuckets.add(bucket)
  if (template) {
    for (const [pack] of Object.values(data.clips)) {
      if (!packUrls.has(pack)) packUrls.set(pack, template.replace('{pack}', String(pack)))
    }
  }
}

type ByteResponse = Pick<Response, 'status' | 'ok' | 'arrayBuffer'> & {
  headers: Pick<Headers, 'get'>
  body?: ReadableStream<Uint8Array> | null
}

const isHtml = (response: Pick<ByteResponse, 'headers'>) =>
  (response.headers.get('content-type') ?? '').toLowerCase().includes('text/html')
const isStaleAsset = (response: Pick<ByteResponse, 'status' | 'headers'>) =>
  response.status === 404 || isHtml(response)

/** Dipicu saat berkas suara berhash (voice-index-*.js / voice-*.bin) dibalas HTML fallback SPA setelah deploy baru. */
export const STALE_VOICE_ASSET_EVENT = 'atum:stale-voice-asset'

function notifyStaleAsset() {
  if (typeof window === 'undefined' || navigator.onLine === false) return
  if (import.meta.env.MODE === 'mobile') {
    if (isNativeApp()) {
      const activeBuckets = [...loadedBuckets]
      void import('../native/voiceManifest')
        .then(({ refreshRemoteVoiceBuckets }) => refreshRemoteVoiceBuckets(activeBuckets))
        .then((fresh) => {
          if (!fresh) return
          packs.clear()
          ready.clear()
          bytes.clear()
          noRangePacks.clear()
          for (const [bucket, mod] of fresh) mergeBucket(bucket, mod)
        })
        .catch(() => {})
    }
    return
  }
  window.dispatchEvent(new Event(STALE_VOICE_ASSET_EVENT))
}

/** Muat ember indeks suara yang diminta; ember yang sempat gagal (luring) dibersihkan agar bisa dicoba ulang. */
export function ensureVoiceBuckets(buckets: readonly VoiceBucket[]): Promise<void> {
  if (typeof window === 'undefined' || buckets.length === 0) return Promise.resolve()
  const tasks: Promise<void>[] = []
  const seen = new Set<VoiceBucket>()
  for (const bucket of buckets) {
    if (seen.has(bucket) || loadedBuckets.has(bucket)) continue
    seen.add(bucket)
    let pending = loadingBuckets.get(bucket)
    if (!pending) {
      const gen = indexGeneration
      const work = (
        import.meta.env.MODE === 'mobile' && isNativeApp()
          ? import('../native/voiceManifest')
              .then(({ loadRemoteVoiceBucket }) => loadRemoteVoiceBucket(bucket))
              .catch(() => null)
              .then((remote) => remote ?? loadVoiceBucket(bucket))
          : loadVoiceBucket(bucket)
      )
        .then((mod) => {
          if (gen !== indexGeneration) return
          mergeBucket(bucket, mod)
        })
        .catch(() => {
          // Tanpa indeks semua suara memakai mesin suara perangkat; coba ulang saat diminta lagi.
          // Bila SW belum aktif dan deploy baru membalas fallback HTML, jadwalkan muat ulang tertunda di luar sesi aktif.
          const url = VOICE_BUCKET_URLS?.[bucket]
          if (import.meta.env.PROD && url && navigator.onLine !== false) {
            void fetch(url, { method: 'HEAD', cache: 'no-store' })
              .then((response) => {
                if (isStaleAsset(response)) notifyStaleAsset()
              })
              .catch(() => {})
          }
        })
        .finally(() => {
          if (loadingBuckets.get(bucket) === work) loadingBuckets.delete(bucket)
        })
      loadingBuckets.set(bucket, work)
      pending = work
    }
    tasks.push(pending)
  }
  return tasks.length === 0 ? Promise.resolve() : Promise.all(tasks).then(() => undefined)
}

/** Semua ember yang diminta sudah selesai dimuat (atau indeks penuh dipasang lewat `setVoiceIndex`). */
export function isVoiceBucketsReady(buckets: readonly VoiceBucket[]): boolean {
  return buckets.every((bucket) => loadedBuckets.has(bucket))
}

/** Minimal satu ember indeks suara sudah dimuat ke memori. */
export function hasAnyVoiceBucket(): boolean {
  return loadedBuckets.size > 0
}

/** Muat seluruh ember indeks suara secara paralel; ember yang sempat gagal dicoba ulang saat diminta lagi. */
export function ensureVoiceIndex(): Promise<void> {
  return ensureVoiceBuckets(VOICE_BUCKETS)
}

/**
 * Thenable malas yang baru memuat indeks suara saat ditunggu (dan mencoba ulang bila sebelumnya gagal),
 * sehingga mengimpor modul ini tidak langsung memicu unduhan potongan indeks sebelum render pertama.
 */
export const voiceReady: PromiseLike<void> = {
  then(onfulfilled, onrejected) {
    return ensureVoiceIndex().then(onfulfilled, onrejected)
  },
}

const packs = new Map<number, Promise<ArrayBuffer | null>>()
const cachedPacks = new Map<number, Promise<ArrayBuffer | null>>()
const ready = new Set<number>()
const bytes = new Map<string, Promise<ArrayBuffer | null>>()
const decoded = new Map<string, Promise<AudioBuffer | null>>()
/** Klip yang sudah didekode, beserta detik suara pertamanya, supaya ketukan berikutnya langsung diputar. */
const playable = new Map<string, Clip>()
// Paket yang pernah membalas 200 alih-alih 206 dicatat; begitu origin yang sama mengembalikan paket utuh
// valid untuk permintaan Range (mis. Cloudflare Workers static assets), paket berikutnya langsung memakai
// unduhan tunggal agar tidak membuka 4 unduhan paralel berulang.
const noRangePacks = new Set<number>()
let originIgnoresRange = false

const RANGE_RETRY_DELAYS_MS = [200, 500]
const RETRYABLE_STATUS = new Set([408, 425, 429, 500, 502, 503, 504])
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Seluruh indeks suara sudah selesai dimuat (atau dipasang lewat `setVoiceIndex`). */
export function isVoiceIndexReady(): boolean {
  return loadedBuckets.size === VOICE_BUCKETS.length
}

export const isVoiceIndexLoaded = isVoiceIndexReady

/** Cache persisten browser untuk byte klip suara (termasuk request Range yang dilewati Service Worker). */
const VOICE_CACHE = 'atum-voice-clips-v1'
const MAX_SW_VOICE_PACK_BYTES = 2 * 1024 * 1024
let cachePromise: Promise<Cache | null> | null = null

function getCacheStorage(): CacheStorage | null {
  if (typeof window === 'undefined') return null
  try {
    return 'caches' in window ? window.caches : null
  } catch {
    // Safari mode privat / iframe terisolasi dapat melempar SecurityError saat membaca window.caches.
    return null
  }
}

function voiceCache(): Promise<Cache | null> {
  const storage = getCacheStorage()
  if (!storage) return Promise.resolve(null)
  if (!cachePromise) {
    try {
      cachePromise = storage.open(VOICE_CACHE).catch(() => {
        cachePromise = null
        return null
      })
    } catch {
      return Promise.resolve(null)
    }
  }
  return cachePromise
}

function packTag(pack: number): string {
  const url = packUrls.get(pack)
  if (!url || url.startsWith('data:')) return String(pack)
  const segment = url.split('?')[0]?.split('/').pop()
  return segment || String(pack)
}

const cacheUrl = (pack: number, offset: number, length: number) =>
  `https://atum.voice.cache/v1/${packTag(pack)}/${offset}-${length}`

async function readCache(
  pack: number,
  offset: number,
  length: number,
): Promise<ArrayBuffer | null> {
  const cache = await voiceCache()
  if (!cache) return null
  try {
    const hit = await cache.match(cacheUrl(pack, offset, length))
    if (!hit || isHtml(hit)) return null
    const data = await hit.arrayBuffer()
    if (data.byteLength !== length) {
      void cache.delete(cacheUrl(pack, offset, length)).catch(() => undefined)
      return null
    }
    return data
  } catch {
    return null
  }
}

function writeCache(pack: number, offset: number, length: number, data: ArrayBuffer) {
  void voiceCache().then((cache) => {
    if (!cache) return
    try {
      void cache
        .put(
          cacheUrl(pack, offset, length),
          new Response(data.slice(0), { headers: { 'Content-Type': 'audio/mpeg' } }),
        )
        .catch(() => undefined)
    } catch {
      // QuotaExceededError / SecurityError sinkron: abaikan, klip tetap tersimpan di memori.
    }
  })
}

function deleteCache(pack: number, offset: number, length: number) {
  void voiceCache().then((cache) => {
    if (!cache) return
    try {
      void cache.delete(cacheUrl(pack, offset, length)).catch(() => undefined)
    } catch {
      // Abaikan kegagalan penyimpanan.
    }
  })
}

export function hasClip(text: string, slow = false, speaker?: VoiceSpeaker): boolean {
  return Boolean(index?.clips[voiceKey(text, slow, speaker)])
}

function loadPack(pack: number): Promise<ArrayBuffer | null> {
  let data = packs.get(pack)
  if (!data) {
    const url = packUrls.get(pack)
    const expected = packSize(pack)
    data = url
      ? (import.meta.env.MODE === 'mobile' && isNativeApp() && /^https?:\/\//i.test(url)
          ? import('../native/http').then(({ nativeFetchBytes }) => nativeFetchBytes(url))
          : fetch(url)
        )
          .then(async (response: ByteResponse) => {
            if (isStaleAsset(response)) {
              notifyStaleAsset()
              return null
            }
            if (!response.ok) return null
            const buffer = await response.arrayBuffer()
            return Number.isFinite(expected) && buffer.byteLength < expected ? null : buffer
          })
          .catch(() => null)
      : Promise.resolve(null)
    remember(pack, data)
  }
  return data
}

function remember(pack: number, data: Promise<ArrayBuffer | null>) {
  packs.set(pack, data)
  // Unduhan yang gagal dicoba lagi saat klip berikutnya diputar.
  void data.then((buffer) => {
    if (packs.get(pack) !== data) return
    if (buffer) ready.add(pack)
    else packs.delete(pack)
  })
}

/** Baca paket lengkap yang sudah tersimpan di Cache Storage (misalnya dari Service Worker PWA). */
async function readCachedPack(pack: number): Promise<ArrayBuffer | null> {
  const storage = getCacheStorage()
  if (!storage) return null
  const url = packUrls.get(pack)
  if (!url || url.startsWith('data:')) return null
  let pending = cachedPacks.get(pack)
  if (!pending) {
    const fullUrl = new URL(url, window.location.href).href
    try {
      pending = storage
        .match(fullUrl)
        .then((hit) => {
          if (!hit || !hit.ok || isHtml(hit)) return null
          return hit.arrayBuffer()
        })
        .then(async (buffer) => {
          const expected = packSize(pack)
          if (buffer && Number.isFinite(expected) && buffer.byteLength < expected) {
            cachedPacks.delete(pack)
            const names = await storage.keys().catch(() => [] as string[])
            await Promise.all(
              names.map((name) =>
                storage
                  .open(name)
                  .then((cache) => cache.delete(fullUrl))
                  .catch(() => undefined),
              ),
            )
            return null
          }
          if (buffer && !ready.has(pack)) remember(pack, Promise.resolve(buffer))
          else if (!buffer) cachedPacks.delete(pack)
          return buffer
        })
        .catch(() => {
          cachedPacks.delete(pack)
          return null
        })
      cachedPacks.set(pack, pending)
    } catch {
      return null
    }
  }
  return pending
}

/** Isi satu klip: cek cache klip, lalu paket tersimpan di memori/PWA, baru ambil Range paralel dengan coba ulang. */
async function clipBytes(
  pack: number,
  offset: number,
  length: number,
): Promise<ArrayBuffer | null> {
  const cached = await readCache(pack, offset, length)
  if (cached) return cached
  const url = packUrls.get(pack)
  const whole = (persistSlice = false) =>
    loadPack(pack).then((data) => {
      if (!data || data.byteLength < offset + length) return null
      const slice = data.slice(offset, offset + length)
      if (persistSlice) writeCache(pack, offset, length, slice)
      return slice
    })
  const isSameOriginHttp = (() => {
    if (!url || url.startsWith('data:') || typeof window === 'undefined') return false
    try {
      const parsed = new URL(url, window.location.href)
      return parsed.origin === window.location.origin && /^https?:$/.test(parsed.protocol)
    } catch {
      return false
    }
  })()
  const needsSliceCache = () =>
    (noRangePacks.has(pack) || (originIgnoresRange && isSameOriginHttp)) &&
    !(packSize(pack) <= MAX_SW_VOICE_PACK_BYTES)
  if (
    ready.has(pack) ||
    noRangePacks.has(pack) ||
    (originIgnoresRange && isSameOriginHttp) ||
    !url ||
    url.startsWith('data:')
  )
    return whole(needsSliceCache())
  const cachedPack = await readCachedPack(pack)
  if (cachedPack && cachedPack.byteLength >= offset + length)
    return cachedPack.slice(offset, offset + length)
  const expectedRangePrefix = `bytes ${offset}-${offset + length - 1}/`
  for (let attempt = 0; attempt <= RANGE_RETRY_DELAYS_MS.length; attempt += 1) {
    if (attempt > 0) await pause(RANGE_RETRY_DELAYS_MS[attempt - 1]!)
    if (ready.has(pack) || noRangePacks.has(pack) || (originIgnoresRange && isSameOriginHttp))
      return whole(needsSliceCache())
    try {
      const response: ByteResponse =
        import.meta.env.MODE === 'mobile' && isNativeApp() && /^https?:\/\//i.test(url)
          ? await (
              await import('../native/http')
            ).nativeFetchBytes(url, {
              Range: `bytes=${offset}-${offset + length - 1}`,
            })
          : await fetch(url, {
              headers: { Range: `bytes=${offset}-${offset + length - 1}` },
            })
      // Fallback SPA (text/html) atau 404 setelah deploy baru tidak boleh mematikan Range atau meracuni cache klip.
      if (isStaleAsset(response)) {
        notifyStaleAsset()
        return null
      }
      if (response.status === 206) {
        const contentRange = response.headers.get('content-range')
        if (contentRange && !contentRange.startsWith(expectedRangePrefix)) continue
        const data = await response.arrayBuffer()
        if (data.byteLength === length) {
          writeCache(pack, offset, length, data)
          return data
        }
        continue
      }
      if (response.ok) {
        // Server mengabaikan Range dan mengirim paket utuh: catat sebelum await agar permintaan paralel lain
        // berbagi satu unduhan dan tidak mengunduh paket besar berkali-kali.
        noRangePacks.add(pack)
        if (packs.has(pack)) {
          void response.body?.cancel?.().catch(() => undefined)
          return whole()
        }
        const expected = packSize(pack)
        const pending = response
          .arrayBuffer()
          .then((buffer) =>
            Number.isFinite(expected) && buffer.byteLength < expected ? null : buffer,
          )
          .catch(() => null)
        remember(pack, pending)
        const data = await pending
        if (!data || data.byteLength < offset + length) {
          noRangePacks.delete(pack)
          continue
        }
        if (isSameOriginHttp && (!Number.isFinite(expected) || data.byteLength >= expected)) {
          originIgnoresRange = true
        }
        const slice = data.slice(offset, offset + length)
        writeCache(pack, offset, length, slice)
        return slice
      }
      if (!RETRYABLE_STATUS.has(response.status)) return null
    } catch {
      // Sinyal lemah/putus sesaat: coba ulang klip kecilnya, jangan jatuh ke unduh paket utuh.
    }
  }
  return null
}

/** Isi klip menurut kuncinya; satu unduhan dipakai bersama oleh preload dan pemutar. */
function clipData(key: string): Promise<ArrayBuffer | null> {
  const range = index?.clips[key]
  if (!range) return Promise.resolve(null)
  let data = bytes.get(key)
  if (!data) {
    data = clipBytes(...range)
    bytes.set(key, data)
    void data.then((result) => {
      if (!result) bytes.delete(key)
    })
  }
  return data
}

export interface ClipRef {
  text: string
  slow?: boolean
  speaker?: VoiceSpeaker
}

const PARALLEL = 4
const waiting: string[] = []
const wantDecode = new Map<string, AudioContext>()
let active = 0
let decodeEpoch = 0

function decodeKey(context: AudioContext, key: string): Promise<Clip | null> {
  const epoch = decodeEpoch
  let buffer = decoded.get(key)
  if (!buffer) {
    let hadBytes = false
    // decodeAudioData melepas isi ArrayBuffer-nya, jadi yang didekode salinannya.
    buffer = clipData(key).then((data) => {
      if (!data || epoch !== decodeEpoch) return null
      hadBytes = true
      return context.decodeAudioData(data.slice(0)).catch(() => null)
    })
    decoded.set(key, buffer)
    void buffer.then((result) => {
      if (epoch !== decodeEpoch) return
      if (!result) {
        decoded.delete(key)
        bytes.delete(key)
        const range = index?.clips[key]
        if (range && hadBytes && context.state !== 'closed') {
          deleteCache(...range)
          if (ready.has(range[0])) {
            packs.delete(range[0])
            ready.delete(range[0])
            cachedPacks.delete(range[0])
          }
        }
      }
    })
  }
  return buffer.then((result) => {
    if (!result || epoch !== decodeEpoch) return null
    let clip = playable.get(key)
    if (!clip) {
      clip = { buffer: result, start: speechStart(result.getChannelData(0), result.sampleRate) }
      playable.set(key, clip)
    }
    return clip
  })
}

function pump() {
  while (active < PARALLEL && waiting.length > 0) {
    const key = waiting.shift() as string
    if (bytes.has(key)) {
      const ctx = wantDecode.get(key)
      if (ctx) {
        wantDecode.delete(key)
        if (ctx.state !== 'closed' && !playable.has(key) && !decoded.has(key)) {
          void decodeKey(ctx, key)
        }
      }
      continue
    }
    active += 1
    void clipData(key)
      .then((data) => {
        const ctx = wantDecode.get(key)
        if (!ctx) return
        wantDecode.delete(key)
        if (data && ctx.state !== 'closed' && !playable.has(key) && !decoded.has(key)) {
          void decodeKey(ctx, key)
        }
      })
      .finally(() => {
        active -= 1
        pump()
      })
  }
}

/**
 * Mengunduh lebih awal klip-klip ini, sesuai urutannya dan paling banyak empat sekaligus, supaya klip sudah ada saat
 * diketuk. Hanya klipnya yang diambil, bukan paket utuh, jadi sesi yang katanya tersebar di banyak unit (tab Kata)
 * tidak mengunduh berpuluh megabita yang berebut koneksi dengan klip yang sedang diputar.
 */
export function preloadVoice(clips: Iterable<ClipRef>, prioritize = false) {
  const wanted = new Map<number, number>()
  const keys: string[] = []
  const seen = new Set<string>()
  for (const { text, slow = false, speaker } of clips) {
    const key = voiceKey(text, slow, speaker)
    const range = index?.clips[key]
    if (!range || bytes.has(key) || seen.has(key)) continue
    seen.add(key)
    if (prioritize) {
      const queued = waiting.indexOf(key)
      if (queued >= 0) waiting.splice(queued, 1)
    } else if (waiting.includes(key)) {
      continue
    }
    keys.push(key)
    wanted.set(range[0], (wanted.get(range[0]) ?? 0) + range[2])
  }
  // Kalau yang diminta sebagian besar isi satu paket (misalnya semua huruf di tab Huruf), satu unduhan paket lebih
  // hemat daripada ratusan permintaan kecil. Cek cache paket dulu agar kunjungan ulang tidak mengunduh ulang.
  const wholePacks = new Set<number>()
  for (const [pack, size] of wanted) {
    if (size < packSize(pack) * WHOLE_SHARE) continue
    wholePacks.add(pack)
    if (!ready.has(pack) && !packs.has(pack)) {
      void readCachedPack(pack).then((hit) => hit ?? loadPack(pack))
    }
  }
  const toQueue = keys.filter((key) => {
    const pack = index?.clips[key]?.[0] ?? -1
    return !packs.has(pack) && !wholePacks.has(pack)
  })
  if (prioritize) waiting.unshift(...toQueue)
  else waiting.push(...toQueue)
  pump()
}

const WHOLE_SHARE = 0.4

function packSize(pack: number): number {
  if (sizes.size === 0)
    for (const [at, offset, length] of Object.values(index?.clips ?? {}))
      sizes.set(at, Math.max(sizes.get(at) ?? 0, offset + length))
  return sizes.get(pack) ?? Infinity
}

export interface Clip {
  buffer: AudioBuffer
  /** Detik mulai diputar: hening di awal rekaman dilewati. */
  start: number
}

/** Hapus cache AudioBuffer saat AudioContext dibuat ulang; byte MP3 mentah dan Cache Storage tetap utuh. */
export function resetDecodedVoice() {
  decodeEpoch += 1
  decoded.clear()
  playable.clear()
  wantDecode.clear()
}

/** Klip yang sudah siap diputar tanpa menunggu apa pun, atau undefined kalau belum didekode. */
export function readyClip(text: string, slow = false, speaker?: VoiceSpeaker): Clip | undefined {
  return playable.get(voiceKey(text, slow, speaker))
}

/** Byte MP3 mentah satu klip (untuk cadangan HTMLAudioElement bila AudioContext tertahan di iOS/WebView). */
export function clipRawBytes(
  text: string,
  slow = false,
  speaker?: VoiceSpeaker,
): Promise<ArrayBuffer | null> {
  const key = voiceKey(text, slow, speaker)
  if (!index?.clips[key]) return Promise.resolve(null)
  const queued = waiting.indexOf(key)
  if (queued >= 0) waiting.splice(queued, 1)
  return clipData(key)
}

export function clipBuffer(
  context: AudioContext,
  text: string,
  slow = false,
  speaker?: VoiceSpeaker,
): Promise<Clip | null> {
  const key = voiceKey(text, slow, speaker)
  if (!index?.clips[key]) return Promise.resolve(null)
  // Klip aktif yang diketuk pengguna selalu memotong antrean preload latar.
  const queued = waiting.indexOf(key)
  if (queued >= 0) waiting.splice(queued, 1)
  wantDecode.delete(key)
  return decodeKey(context, key)
}

/**
 * Pra-dekode beberapa klip terdepan ke AudioBuffer sehingga ketukan pertama langsung berbunyi 0 ms
 * tanpa menunggu decodeAudioData di tengah interaksi. Klip yang belum diunduh tetap menunggu giliran
 * antrean preload (maksimal 4 paralel) agar tidak berebut koneksi dengan klip yang diketuk pengguna.
 */
export function predecodeVoice(context: AudioContext, clips: Iterable<ClipRef>, limit = 5) {
  let count = 0
  for (const { text, slow = false, speaker } of clips) {
    if (count >= limit) break
    const key = voiceKey(text, slow, speaker)
    const range = index?.clips[key]
    if (!range) continue
    count += 1
    if (playable.has(key) || decoded.has(key)) continue
    if (bytes.has(key) || packs.has(range[0])) {
      void decodeKey(context, key)
      continue
    }
    wantDecode.set(key, context)
    if (!waiting.includes(key)) waiting.push(key)
  }
  pump()
}
