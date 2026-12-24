// Tanda tangan dan panggilan DOKU Checkout (API Non-SNAP), dipakai `bayar` dan `bayar-notifikasi`.
// Secret di Supabase, diisi pemilik: DOKU_CLIENT_ID, DOKU_SECRET_KEY, DOKU_ENV (`sandbox` atau `production`), dan
// DOKU_METHODS kalau metode selain QRIS sudah aktif (dipisah koma, urut tampil).

interface DenoRuntime {
  env: { get(key: string): string | undefined }
  serve(handler: (req: Request) => Response | Promise<Response>): void
}

export const Deno = (globalThis as unknown as { Deno: DenoRuntime }).Deno

const TIMEOUT_MS = 10_000
const HOSTS: Record<string, string> = {
  sandbox: 'https://api-sandbox.doku.com',
  production: 'https://api.doku.com',
}

/** Alamat notifikasi yang ikut ditandatangani DOKU. Ditulis tetap: di dalam fungsi, awalan `/functions/v1` hilang. */
export const NOTIFY_PATH = '/functions/v1/bayar-notifikasi'

export interface Config {
  supabaseUrl: string
  serviceKey: string
  clientId: string
  secretKey: string
  host: string
  methods: string[]
}

/** Kosong kalau ada secret yang belum diisi: pembayaran mati, bukan setengah jalan. */
export function readConfig(): Config | null {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.replace(/\/+$/, '')
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  const clientId = Deno.env.get('DOKU_CLIENT_ID')
  const secretKey = Deno.env.get('DOKU_SECRET_KEY')
  const host = HOSTS[Deno.env.get('DOKU_ENV') ?? '']
  if (!supabaseUrl || !serviceKey || !clientId || !secretKey || !host) return null
  const methods = (Deno.env.get('DOKU_METHODS') ?? 'QRIS')
    .split(',')
    .map((method) => method.trim())
    .filter(Boolean)
  return { supabaseUrl, serviceKey, clientId, secretKey, host, methods }
}

const encoder = new TextEncoder()
const base64 = (buffer: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buffer)))

/** `body` kosong untuk GET: baris Digest tidak ikut. */
export async function sign(
  secretKey: string,
  part: { clientId: string; requestId: string; timestamp: string; target: string; body?: string },
): Promise<string> {
  const lines = [
    `Client-Id:${part.clientId}`,
    `Request-Id:${part.requestId}`,
    `Request-Timestamp:${part.timestamp}`,
    `Request-Target:${part.target}`,
  ]
  if (part.body !== undefined)
    lines.push(`Digest:${base64(await crypto.subtle.digest('SHA-256', encoder.encode(part.body)))}`)
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secretKey),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const mac = await crypto.subtle.sign('HMAC', key, encoder.encode(lines.join('\n')))
  return `HMACSHA256=${base64(mac)}`
}

export function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length
  for (let i = 0; i < Math.max(a.length, b.length); i += 1)
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0)
  return diff === 0
}

export async function callDoku(
  config: Config,
  method: 'GET' | 'POST',
  target: string,
  payload?: unknown,
): Promise<unknown> {
  const body = payload === undefined ? undefined : JSON.stringify(payload)
  const requestId = crypto.randomUUID()
  const timestamp = `${new Date().toISOString().slice(0, 19)}Z`
  const signature = await sign(config.secretKey, {
    clientId: config.clientId,
    requestId,
    timestamp,
    target,
    body,
  })
  const res = await fetch(`${config.host}${target}`, {
    method,
    headers: {
      'Client-Id': config.clientId,
      'Request-Id': requestId,
      'Request-Timestamp': timestamp,
      Signature: signature,
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
    },
    body,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!res.ok) throw new Error(`doku ${res.status}`)
  return res.json()
}

/** Pembayaran yang berhasil dari notifikasi atau cek status; selain itu null. */
export function paidOrder(value: unknown): { invoice: string; amount: number } | null {
  const data = value as {
    order?: { invoice_number?: unknown; amount?: unknown }
    transaction?: { status?: unknown }
  } | null
  if (data?.transaction?.status !== 'SUCCESS') return null
  const invoice = data.order?.invoice_number
  const amount = Number(data.order?.amount)
  return typeof invoice === 'string' && Number.isFinite(amount) ? { invoice, amount } : null
}

export class RpcError extends Error {}

/** Fungsi database yang hanya boleh dipanggil service_role. Penolakan (SQLSTATE 22023) menjadi `RpcError`. */
export async function rpc(config: Config, name: string, args: unknown): Promise<unknown> {
  const res = await fetch(`${config.supabaseUrl}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: {
      apikey: config.serviceKey,
      Authorization: `Bearer ${config.serviceKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  const text = await res.text()
  const data = text ? (JSON.parse(text) as unknown) : null
  if (res.ok) return data
  const problem = data as { code?: string; message?: string } | null
  if (problem?.code === '22023') throw new RpcError(problem.message ?? 'refused')
  throw new Error(`rpc ${name} ${res.status}`)
}
