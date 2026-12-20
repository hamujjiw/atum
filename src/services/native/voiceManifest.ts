import type { VoiceBucketModule } from 'virtual:atum-voice-loader'
import type { VoiceBucket } from '@/domain/voiceBuckets'
import { remoteAssetUrl } from '../platform'
import { nativeFetchBytes } from './http'

interface VoiceManifest {
  version: number
  buckets: Partial<Record<VoiceBucket, string>>
}

const VOICE_INDEX_CACHE = 'atum-voice-index-v1'
const REFRESH_COOLDOWN_MS = 30_000
let manifestPromise: Promise<VoiceManifest | null> | null = null
let lastRefreshAt = 0

async function openIndexCache(): Promise<Cache | null> {
  if (typeof window === 'undefined' || !('caches' in window)) return null
  try {
    return await window.caches.open(VOICE_INDEX_CACHE)
  } catch {
    return null
  }
}

function isVoiceBucketModule(value: unknown): value is VoiceBucketModule {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return (
    typeof record.clips === 'object' &&
    record.clips !== null &&
    typeof record.urls === 'object' &&
    record.urls !== null
  )
}

async function fetchManifest(forceRefresh = false): Promise<VoiceManifest | null> {
  if (forceRefresh) manifestPromise = null
  if (!manifestPromise) {
    manifestPromise = (async () => {
      try {
        const base = remoteAssetUrl('/voice-manifest.json', 'voice')
        if (!/^https?:\/\//i.test(base)) return null
        const url = forceRefresh ? `${base}?_=${Date.now()}` : base
        const res = await nativeFetchBytes(url, { 'Cache-Control': 'no-cache' })
        const contentType = (res.headers.get('content-type') ?? '').toLowerCase()
        if (!res.ok || contentType.includes('text/html')) return null
        const text = new TextDecoder().decode(await res.arrayBuffer())
        const parsed = JSON.parse(text) as VoiceManifest
        if (
          parsed &&
          parsed.version === 1 &&
          parsed.buckets &&
          typeof parsed.buckets === 'object'
        ) {
          return parsed
        }
        return null
      } catch {
        return null
      }
    })()
  }
  return manifestPromise
}

/**
 * Muat indeks ember suara terbaru dari `https://atum.pet/voice-manifest.json` agar app mobile
 * versi lama tetap memakai pasangan offset + nama paket `.bin` terbaru meski web sudah di-deploy ulang.
 * Mengembalikan `null` saat luring atau sebelum manifest diterbitkan, sehingga app jatuh mulus ke indeks bawaan.
 */
export async function loadRemoteVoiceBucket(
  bucket: VoiceBucket,
  forceRefresh = false,
): Promise<VoiceBucketModule | null> {
  const manifest = await fetchManifest(forceRefresh)
  const relPath = manifest?.buckets?.[bucket]
  if (!relPath || !relPath.startsWith('/')) return null
  const fullUrl = remoteAssetUrl(relPath, 'voice')
  if (!/^https?:\/\//i.test(fullUrl)) return null

  const cache = await openIndexCache()
  if (cache && !forceRefresh) {
    try {
      const hit = await cache.match(fullUrl)
      if (hit?.ok) {
        const parsed: unknown = await hit.json()
        if (isVoiceBucketModule(parsed)) return parsed
      }
    } catch {
      // Lanjut ambil dari jaringan bila cache rusak.
    }
  }

  try {
    const res = await nativeFetchBytes(fullUrl)
    const contentType = (res.headers.get('content-type') ?? '').toLowerCase()
    if (!res.ok || contentType.includes('text/html')) return null
    const text = new TextDecoder().decode(await res.arrayBuffer())
    const parsed: unknown = JSON.parse(text)
    if (!isVoiceBucketModule(parsed)) return null
    if (cache) {
      void cache
        .put(fullUrl, new Response(text, { headers: { 'Content-Type': 'application/json' } }))
        .catch(() => undefined)
    }
    return parsed
  } catch {
    return null
  }
}

/**
 * Paksa muat ulang manifest dan semua ember aktif saat berkas `.bin` yang sebelumnya dipegang
 * app versi lama mengembalikan 404/HTML sesudah deploy baru `atum.pet`.
 */
export async function refreshRemoteVoiceBuckets(
  buckets: readonly VoiceBucket[],
): Promise<Map<VoiceBucket, VoiceBucketModule> | null> {
  const now = Date.now()
  if (buckets.length === 0 || now - lastRefreshAt < REFRESH_COOLDOWN_MS) return null
  lastRefreshAt = now
  const manifest = await fetchManifest(true)
  if (!manifest) return null
  const refreshed = new Map<VoiceBucket, VoiceBucketModule>()
  await Promise.all(
    buckets.map(async (bucket) => {
      const mod = await loadRemoteVoiceBucket(bucket, false)
      if (mod) refreshed.set(bucket, mod)
    }),
  )
  return refreshed.size > 0 ? refreshed : null
}
