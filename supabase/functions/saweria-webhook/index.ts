// Supabase Edge Function penerima webhook Saweria.
// Jalankan deploy oleh pemilik: `supabase functions deploy saweria-webhook --no-verify-jwt`
// Secret wajib di Supabase: SAWERIA_STREAM_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.

declare const Deno: {
  env: { get(key: string): string | undefined }
  serve(handler: (req: Request) => Response | Promise<Response>): void
}

const MAX_BODY_BYTES = 64 * 1024
const MAX_INT4 = 2_147_483_647
const MIN_DONATION_MS = Date.UTC(2020, 0, 1)
const MAX_FUTURE_MS = 5 * 60 * 1000
const FETCH_TIMEOUT_MS = 10_000

interface SaweriaPayload {
  type?: unknown
  version?: unknown
  id?: unknown
  created_at?: unknown
  amount_raw?: unknown
  cut?: unknown
  donator_name?: unknown
  donator_email?: unknown
  message?: unknown
}

const json = (body: Record<string, unknown>, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

function isValidHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' && parsed.hostname.length > 0
  } catch {
    return false
  }
}

type BodyResult = { ok: true; bytes: Uint8Array<ArrayBuffer> } | { ok: false; status: 400 | 413 }

async function readBodyLimited(req: Request, maxBytes: number): Promise<BodyResult> {
  const contentLength = req.headers.get('content-length')
  if (contentLength !== null) {
    const declared = Number(contentLength)
    if (!Number.isFinite(declared) || declared < 0 || declared > maxBytes) {
      return { ok: false, status: 413 }
    }
  }
  if (!req.body) return { ok: true, bytes: new Uint8Array(new ArrayBuffer(0)) }
  const reader = req.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  try {
    for (let next = await reader.read(); !next.done; next = await reader.read()) {
      const value = next.value
      total += value.byteLength
      if (total > maxBytes) {
        await reader.cancel().catch(() => {})
        return { ok: false, status: 413 }
      }
      chunks.push(value)
    }
  } catch {
    await reader.cancel().catch(() => {})
    return { ok: false, status: 400 }
  } finally {
    reader.releaseLock()
  }
  const merged = new Uint8Array(new ArrayBuffer(total))
  let offset = 0
  for (const chunk of chunks) {
    merged.set(chunk, offset)
    offset += chunk.byteLength
  }
  return { ok: true, bytes: merged }
}

function toHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function safeEqual(a: string, b: string): boolean {
  const len = Math.max(a.length, b.length)
  let diff = a.length ^ b.length
  for (let i = 0; i < len; i += 1) {
    diff |= (i < a.length ? a.charCodeAt(i) : 0) ^ (i < b.length ? b.charCodeAt(i) : 0)
  }
  return diff === 0
}

async function hmacSha256(
  secret: string,
  message: string | Uint8Array<ArrayBuffer>,
): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const data = typeof message === 'string' ? enc.encode(message) : message
  const sig = await crypto.subtle.sign('HMAC', key, data)
  return toHex(sig)
}

function scalarField(value: unknown): string | null {
  if (value === undefined || value === null) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return null
}

function parseAmount(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return null
    const parsed = Number(trimmed)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

function maskIfEmail(value: string): string {
  const clean = value.trim()
  if (!clean) return 'Anonim'
  const at = clean.indexOf('@')
  if (at > 0) {
    const local = clean.slice(0, at)
    const domain = clean.slice(at + 1)
    const prefix = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2)
    return `${prefix}***@${domain}`.slice(0, 80)
  }
  return clean.slice(0, 80)
}

async function handleRequest(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return json({ error: 'Method Not Allowed' }, 405)
  }

  const streamKey = Deno.env.get('SAWERIA_STREAM_KEY')
  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!streamKey || !supabaseUrl || !serviceKey || !isValidHttpsUrl(supabaseUrl)) {
    return json({ error: 'Missing server configuration' }, 500)
  }
  const baseUrl = supabaseUrl.replace(/\/+$/, '')

  const body = await readBodyLimited(req, MAX_BODY_BYTES)
  if (!body.ok) {
    return json(
      { error: body.status === 413 ? 'Payload Too Large' : 'Invalid request body' },
      body.status,
    )
  }

  let rawText: string
  try {
    rawText = new TextDecoder('utf-8', { fatal: true }).decode(body.bytes)
  } catch {
    return json({ error: 'Invalid UTF-8' }, 400)
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(rawText)
  } catch {
    return json({ error: 'Invalid JSON' }, 400)
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return json({ error: 'Invalid JSON' }, 400)
  }
  const payload = parsed as SaweriaPayload

  const version = scalarField(payload.version)
  const idField = scalarField(payload.id)
  const amountField = scalarField(payload.amount_raw)
  const donatorName = scalarField(payload.donator_name)
  const donatorEmail = scalarField(payload.donator_email)
  if (
    version === null ||
    idField === null ||
    amountField === null ||
    donatorName === null ||
    donatorEmail === null
  ) {
    return json({ error: 'Invalid field type' }, 400)
  }
  if (
    payload.message !== undefined &&
    payload.message !== null &&
    typeof payload.message !== 'string'
  ) {
    return json({ error: 'Invalid field type' }, 400)
  }

  const signature = (req.headers.get('saweria-callback-signature') ?? '').trim().toLowerCase()
  const canonical = `${version}${idField}${amountField}${donatorName}${donatorEmail}`
  const [expectedCanonical, expectedRaw] = await Promise.all([
    hmacSha256(streamKey, canonical),
    hmacSha256(streamKey, body.bytes),
  ])

  const matchCanonical = safeEqual(signature, expectedCanonical)
  const matchRaw = safeEqual(signature, expectedRaw)
  if (!signature || (!matchCanonical && !matchRaw)) {
    return json({ error: 'Invalid signature' }, 401)
  }

  if (payload.type !== undefined && payload.type !== null) {
    if (typeof payload.type !== 'string') {
      return json({ error: 'Invalid field type' }, 400)
    }
    if (payload.type.trim().toLowerCase() !== 'donation') {
      return json({ ok: true, ignored: true }, 200)
    }
  }

  const saweriaId = idField.trim()
  if (saweriaId === '00000000-0000-0000-0000-000000000000') {
    return json({ ok: true, ignored: true }, 200)
  }

  let donatedAt = new Date().toISOString()
  if (payload.created_at !== undefined && payload.created_at !== null) {
    if (typeof payload.created_at !== 'string') {
      return json({ error: 'Invalid timestamp' }, 400)
    }
    const ts = Date.parse(payload.created_at)
    const now = Date.now()
    // Pertahankan tanggal asli donasi saat pengiriman webhook tertunda agar laporan bulanan tetap akurat;
    // perlindungan replay sudah dijamin oleh kunci unik `saweria_id` + verifikasi HMAC.
    if (Number.isFinite(ts) && ts >= MIN_DONATION_MS && ts - now <= MAX_FUTURE_MS) {
      donatedAt = new Date(ts).toISOString()
    }
  }
  const rawAmount = parseAmount(payload.amount_raw)
  const rawCut = payload.cut === undefined || payload.cut === null ? 0 : parseAmount(payload.cut)
  if (
    !saweriaId ||
    saweriaId.length > 120 ||
    rawAmount === null ||
    rawAmount <= 0 ||
    rawAmount > MAX_INT4 ||
    rawCut === null ||
    rawCut < 0 ||
    rawCut > MAX_INT4
  ) {
    return json({ error: 'Missing or invalid required fields' }, 400)
  }
  const amountRaw = Math.round(rawAmount)
  const cut = Math.round(rawCut)
  if (amountRaw <= 0 || amountRaw > MAX_INT4) {
    return json({ error: 'Missing or invalid required fields' }, 400)
  }
  const amountNet = Math.max(0, amountRaw - cut)

  const row = {
    saweria_id: saweriaId,
    supporter_label: maskIfEmail(donatorName),
    amount_raw: amountRaw,
    amount_net: amountNet,
    currency: 'IDR',
    message: typeof payload.message === 'string' ? payload.message.trim().slice(0, 500) : '',
    donated_at: donatedAt,
    source: 'webhook',
  }

  let res: Response
  try {
    res = await fetch(`${baseUrl}/rest/v1/saweria_donations?on_conflict=saweria_id`, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=ignore-duplicates',
      },
      body: JSON.stringify([row]),
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    })
  } catch (error) {
    const name = error instanceof Error ? error.name : ''
    if (name === 'TimeoutError' || name === 'AbortError') {
      return json({ error: 'Upstream timeout' }, 504)
    }
    return json({ error: 'Failed to record donation' }, 502)
  }

  if (!res.ok) {
    return json({ error: 'Failed to record donation' }, 502)
  }
  return json({ ok: true }, 200)
}

Deno.serve(async (req: Request) => {
  try {
    return await handleRequest(req)
  } catch {
    return json({ error: 'Internal server error' }, 500)
  }
})
