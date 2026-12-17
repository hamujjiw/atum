import { speechStart, voiceKey, type VoiceSpeaker } from '@/domain/voice'

/** Indeks klip: kunci teks → [nomor paket, posisi byte, panjang byte]. Satu paket per tahap. */
interface VoiceIndex {
  speaker: string
  clips: Record<string, [number, number, number]>
}

// Paket suara bersifat opsional: kalau belum dibuat, semua suara memakai mesin suara perangkat. Indeksnya (sekitar
// 1,7 MB) diambil sebagai berkas data terpisah, bukan dibundel ke kode awal, supaya HP tidak perlu memproses kode
// sebesar itu sebelum layar pertama. Layar pertama tidak menunggunya: rute sesi menunggu `voiceReady` lewat `voiceGate` di
// router, dan useDueReview menunggunya sebelum menyusun ulangan.
const indexUrls = import.meta.glob<string>('../../assets/voice/index.json', {
  eager: true,
  query: '?url',
  import: 'default',
})
// Pratinjau artifact menerbitkan paket di sebelah halaman dengan nama dari pola ini, misalnya voice-{pack}.mp3,
// jadi berkas paketnya tidak ikut dibundel.
const template = import.meta.env.VITE_VOICE_URL as string | undefined
const bundled = template
  ? {}
  : import.meta.glob<string>('../../assets/voice/voice-*.bin', {
      eager: true,
      query: '?url',
      import: 'default',
    })

let index: VoiceIndex | undefined
const packUrls = new Map<number, string>()
export let voiceSpeaker: string | null = null

/** Pasang indeks suara. Dipakai `voiceReady` dan pemeriksa suara di Node (scripts/voice/check-played.mjs). */
export function setVoiceIndex(data: VoiceIndex) {
  index = data
  voiceSpeaker = data.speaker ?? null
  const entries: [number, string][] = template
    ? [...new Set(Object.values(data.clips).map(([pack]) => pack))].map((pack) => [
        pack,
        template.replace('{pack}', String(pack)),
      ])
    : Object.entries(bundled).flatMap(([path, url]): [number, string][] => {
        const pack = Number(/voice-(\d+)\.bin$/.exec(path)?.[1])
        return Number.isInteger(pack) ? [[pack, url]] : []
      })
  for (const [pack, packUrl] of entries) packUrls.set(pack, packUrl)
}

const isHtml = (response: Response) =>
  (response.headers.get('content-type') ?? '').toLowerCase().includes('text/html')

let indexPromise: Promise<void> | null = null

/** Dipicu saat berkas suara berhash (index.json / voice-*.bin) dibalas HTML fallback SPA setelah deploy baru. */
export const STALE_VOICE_ASSET_EVENT = 'atum:stale-voice-asset'

function notifyStaleAsset() {
  if (typeof window === 'undefined' || navigator.onLine === false) return
  window.dispatchEvent(new Event(STALE_VOICE_ASSET_EVENT))
}

/** Muat indeks suara sekali; bila sempat gagal (jaringan putus atau HTML fallback), coba ulang saat diminta lagi. */
export function ensureVoiceIndex(): Promise<void> {
  if (index) return Promise.resolve()
  const url = Object.values(indexUrls)[0]
  if (!url || typeof window === 'undefined') return Promise.resolve()
  indexPromise ??= fetch(url)
    .then(async (response) => {
      if (isHtml(response)) {
        notifyStaleAsset()
        return
      }
      if (response.ok) setVoiceIndex((await response.json()) as VoiceIndex)
    })
    .catch(() => {
      // Tanpa indeks semua suara memakai mesin suara perangkat.
    })
    .finally(() => {
      if (!index) indexPromise = null
    })
  return indexPromise
}

/**
 * Thenable malas yang baru memuat indeks suara saat ditunggu (dan mencoba ulang bila sebelumnya gagal),
 * sehingga mengimpor modul ini tidak langsung memicu unduhan index.json sebelum render pertama.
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

/** Indeks suara sudah selesai dimuat dan siap dipakai untuk preload. */
export function isVoiceIndexReady(): boolean {
  return index !== undefined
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
      ? fetch(url)
          .then(async (response) => {
            if (isHtml(response)) {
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
      const response = await fetch(url, {
        headers: { Range: `bytes=${offset}-${offset + length - 1}` },
      })
      // Fallback SPA (text/html) setelah deploy baru tidak boleh mematikan Range atau meracuni cache klip.
      if (isHtml(response)) {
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
const sizes = new Map<number, number>()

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
