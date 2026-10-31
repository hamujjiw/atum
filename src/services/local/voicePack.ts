import { voiceKey, type VoiceSpeaker } from '@/domain/voice'

/** Indeks klip: kunci teks → [nomor paket, posisi byte, panjang byte]. Satu paket per tahap. */
export interface VoiceIndex {
  speaker: string
  clips: Record<string, [number, number, number]>
}

// Paket suara bersifat opsional: kalau belum dibuat, semua suara memakai mesin suara perangkat.
const indexes = import.meta.glob<VoiceIndex>('../../assets/voice/index.json', {
  eager: true,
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

const index = Object.values(indexes)[0]
const packUrls = new Map<number, string>(
  template
    ? [...new Set(Object.values(index?.clips ?? {}).map(([pack]) => pack))].map(
        (pack): [number, string] => [pack, template.replace('{pack}', String(pack))],
      )
    : Object.entries(bundled).flatMap(([path, url]): [number, string][] => {
        const pack = Number(/voice-(\d+)\.bin$/.exec(path)?.[1])
        return Number.isInteger(pack) ? [[pack, url]] : []
      }),
)

const packs = new Map<number, Promise<ArrayBuffer | null>>()
const ready = new Set<number>()
const decoded = new Map<string, Promise<AudioBuffer | null>>()
// Klip yang paketnya belum selesai diunduh diambil sendiri lewat HTTP Range, selama server mendukungnya.
let ranges = true

export const voiceSpeaker = index?.speaker ?? null

export function hasClip(text: string, slow = false, speaker?: VoiceSpeaker): boolean {
  return Boolean(index?.clips[voiceKey(text, slow, speaker)])
}

function loadPack(pack: number): Promise<ArrayBuffer | null> {
  let data = packs.get(pack)
  if (!data) {
    const url = packUrls.get(pack)
    data = url
      ? fetch(url)
          .then((response) => (response.ok ? response.arrayBuffer() : null))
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
    if (buffer) ready.add(pack)
    else packs.delete(pack)
  })
}

/** Isi satu klip: dipotong dari paket yang sudah ada, atau diambil sendiri supaya tidak menunggu paketnya. */
async function clipBytes(
  pack: number,
  offset: number,
  length: number,
): Promise<ArrayBuffer | null> {
  const url = packUrls.get(pack)
  if (ready.has(pack) || !ranges || !url || url.startsWith('data:')) {
    return (await loadPack(pack))?.slice(offset, offset + length) ?? null
  }
  try {
    const response = await fetch(url, {
      headers: { Range: `bytes=${offset}-${offset + length - 1}` },
    })
    if (response.status === 206) return await response.arrayBuffer()
    if (!response.ok) return null
    // Server mengabaikan Range dan mengirim seluruh paket: simpan supaya tidak diunduh ulang.
    ranges = false
    const data = response.arrayBuffer().catch(() => null)
    if (!ready.has(pack)) remember(pack, data)
    return (await data)?.slice(offset, offset + length) ?? null
  } catch {
    return (await loadPack(pack))?.slice(offset, offset + length) ?? null
  }
}

const queue: number[] = []
let draining = false

async function drain() {
  if (draining) return
  draining = true
  for (let pack = queue.shift(); pack !== undefined; pack = queue.shift()) await loadPack(pack)
  draining = false
}

/**
 * Mengunduh lebih awal paket yang memuat teks-teks ini, satu per satu sesuai urutan teksnya, supaya paket untuk
 * soal pertama tidak berebut koneksi dengan paket lain. Klip yang diputar sebelum paketnya giliran langsung
 * diunduh sendiri.
 */
export function preloadVoice(texts: Iterable<string>) {
  for (const text of texts) {
    const pack = index?.clips[voiceKey(text, false)]?.[0]
    if (pack !== undefined && !packs.has(pack) && !queue.includes(pack)) queue.push(pack)
  }
  void drain()
}

export function clipBuffer(
  context: AudioContext,
  text: string,
  slow = false,
  speaker?: VoiceSpeaker,
): Promise<AudioBuffer | null> {
  const key = voiceKey(text, slow, speaker)
  const range = index?.clips[key]
  if (!range) return Promise.resolve(null)
  let buffer = decoded.get(key)
  if (!buffer) {
    const [pack, offset, length] = range
    buffer = clipBytes(pack, offset, length).then((data) =>
      data ? context.decodeAudioData(data).catch(() => null) : null,
    )
    decoded.set(key, buffer)
    void buffer.then((result) => {
      if (!result) decoded.delete(key)
    })
  }
  return buffer
}
