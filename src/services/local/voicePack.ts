import { voiceKey } from '@/domain/voice'

/** Indeks klip: kunci teks → [posisi byte, panjang byte] di dalam berkas paket. */
export interface VoiceIndex {
  speaker: string
  clips: Record<string, [number, number]>
}

// Paket suara bersifat opsional: kalau belum dibuat, semua suara memakai mesin suara perangkat.
const indexes = import.meta.glob<VoiceIndex>('../../assets/voice/index.json', {
  eager: true,
  import: 'default',
})
const packs = import.meta.glob<string>('../../assets/voice/voice.bin', {
  eager: true,
  query: '?url',
  import: 'default',
})

const index = Object.values(indexes)[0]
const packUrl: string | undefined =
  (import.meta.env.VITE_VOICE_URL as string | undefined) ?? Object.values(packs)[0]

let pack: Promise<ArrayBuffer | null> | null = null
const decoded = new Map<string, Promise<AudioBuffer | null>>()

export const voiceSpeaker = index?.speaker ?? null

export function hasClip(text: string, slow = false): boolean {
  return Boolean(index?.clips[voiceKey(text, slow)])
}

function loadPack() {
  pack ??= packUrl
    ? fetch(packUrl)
        .then((response) => (response.ok ? response.arrayBuffer() : null))
        .catch(() => null)
    : Promise.resolve(null)
  return pack
}

/** Mengunduh paket lebih awal supaya klip pertama tidak menunggu. */
export function preloadVoice() {
  if (packUrl) void loadPack()
}

export function clipBuffer(
  context: AudioContext,
  text: string,
  slow = false,
): Promise<AudioBuffer | null> {
  const key = voiceKey(text, slow)
  const range = index?.clips[key]
  if (!range) return Promise.resolve(null)
  let buffer = decoded.get(key)
  if (!buffer) {
    buffer = loadPack().then((data) =>
      data
        ? context.decodeAudioData(data.slice(range[0], range[0] + range[1])).catch(() => null)
        : null,
    )
    decoded.set(key, buffer)
  }
  return buffer
}
