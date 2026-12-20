import { CapacitorHttp } from '@capacitor/core'

export interface NativeBinaryResponse {
  readonly status: number
  readonly ok: boolean
  readonly headers: { get(name: string): string | null }
  readonly body: null
  arrayBuffer(): Promise<ArrayBuffer>
}

function headerLookup(headers: Record<string, string> | undefined) {
  const lower = new Map<string, string>()
  if (headers) {
    for (const [key, value] of Object.entries(headers)) {
      lower.set(key.toLowerCase(), value)
    }
  }
  return {
    get(name: string): string | null {
      return lower.get(name.toLowerCase()) ?? null
    },
  }
}

function base64ToArrayBuffer(raw: string): ArrayBuffer {
  const cleaned = raw.replace(/\s+/g, '')
  const binary = atob(cleaned)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes.buffer
}

/**
 * Ambil biner jarak jauh lewat HTTP native Capacitor agar aset besar dari `https://atum.pet`
 * (paket suara dan PDF Buku Paw) tetap lancar dari WebView lokal tanpa terganjal CORS.
 */
export async function nativeFetchBytes(
  url: string,
  headers?: Record<string, string>,
): Promise<NativeBinaryResponse> {
  const res = await CapacitorHttp.get({
    url,
    headers,
    responseType: 'arraybuffer',
  })
  const status = res.status
  const ok = status >= 200 && status < 300
  const wrappedHeaders = headerLookup(res.headers)
  let decoded: ArrayBuffer | null = null
  return {
    status,
    ok,
    headers: wrappedHeaders,
    body: null,
    async arrayBuffer() {
      if (decoded) return decoded
      const data: unknown = res.data
      if (data instanceof ArrayBuffer) {
        decoded = data
      } else if (ArrayBuffer.isView(data)) {
        const copy = new Uint8Array(data.byteLength)
        copy.set(new Uint8Array(data.buffer, data.byteOffset, data.byteLength))
        decoded = copy.buffer
      } else if (typeof data === 'string') {
        decoded = base64ToArrayBuffer(data)
      } else {
        decoded = new ArrayBuffer(0)
      }
      return decoded
    },
  }
}

/**
 * Ambil JSON jarak jauh lewat HTTP native Capacitor (`responseType: 'json'`).
 * Menangani respons yang sudah diparse otomatis oleh Capacitor (`application/json`) maupun teks JSON mentah.
 */
export async function nativeFetchJson<T>(
  url: string,
  headers?: Record<string, string>,
): Promise<T | null> {
  const res = await CapacitorHttp.get({
    url,
    headers,
    responseType: 'json',
  })
  if (res.status < 200 || res.status >= 300) return null
  const contentType = (headerLookup(res.headers).get('content-type') ?? '').toLowerCase()
  if (contentType.includes('text/html')) return null
  const data: unknown = res.data
  if (typeof data === 'string') {
    return JSON.parse(data) as T
  }
  if (data !== null && typeof data === 'object') {
    return data as T
  }
  return null
}
