// Supabase Edge Function penerima webhook Saweria.
// Jalankan deploy oleh pemilik: `supabase functions deploy saweria-webhook --no-verify-jwt`
// Secret wajib di Supabase: SAWERIA_STREAM_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.

declare const Deno: {
  env: { get(key: string): string | undefined }
  serve(handler: (req: Request) => Response | Promise<Response>): void
}

const MAX_BODY_BYTES = 64 * 1024
const MAX_INT4 = 2_147_483_647

interface SaweriaPayload {
  version?: unknown
  id?: unknown
  created_at?: unknown
  amount_raw?: unknown
  cut?: unknown
  donator_name?: unknown
  donator_email?: unknown
  message?: unknown
}

function isValidHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' && parsed.hostname.length > 0
  } catch {
    return false
  }
}

async function readBodyLimited(req: Request, maxBytes: number): Promise<string | null> {
  const contentLength = req.headers.get('content-length')
  if (contentLength !== null) {
    const declared = Number(contentLength)
    if (!Number.isFinite(declared) || declared < 0 || declared > maxBytes) {
      return null
    }
  }
  if (!req.body) return ''
  const reader = req.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  try {
    for (let next = await reader.read(); !next.done; next = await reader.read()) {
      const value = next.value
      total += value.byteLength
      if (total > maxBytes) {
        await reader.cancel().catch(() => {})
        return null
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }
  const merged = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    merged.set(chunk, offset)
    offset += chunk.byteLength
  }
  return new TextDecoder().decode(merged)
}

function toHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

async function hmacSha256(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message))
  return toHex(sig)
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

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 })
  }

  const streamKey = Deno.env.get('SAWERIA_STREAM_KEY')
  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!streamKey || !supabaseUrl || !serviceKey || !isValidHttpsUrl(supabaseUrl)) {
    return new Response('Missing server configuration', { status: 500 })
  }
  const baseUrl = supabaseUrl.replace(/\/+$/, '')

  const rawBody = await readBodyLimited(req, MAX_BODY_BYTES)
  if (rawBody === null) {
    return new Response('Payload Too Large', { status: 413 })
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(rawBody)
  } catch {
    return new Response('Invalid JSON', { status: 400 })
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return new Response('Invalid JSON', { status: 400 })
  }
  const payload = parsed as SaweriaPayload

  const signature = (req.headers.get('saweria-callback-signature') ?? '').trim().toLowerCase()
  const canonical = `${String(payload.version ?? '')}${String(payload.id ?? '')}${String(payload.amount_raw ?? '')}${String(payload.donator_name ?? '')}${String(payload.donator_email ?? '')}`
  const [expectedCanonical, expectedRaw] = await Promise.all([
    hmacSha256(streamKey, canonical),
    hmacSha256(streamKey, rawBody),
  ])

  if (
    !signature ||
    (!safeEqual(signature, expectedCanonical) && !safeEqual(signature, expectedRaw))
  ) {
    return new Response('Invalid signature', { status: 401 })
  }

  const saweriaId = String(payload.id ?? '').trim()
  const rawAmount = Number(payload.amount_raw)
  const rawCut = payload.cut === undefined || payload.cut === null ? 0 : Number(payload.cut)
  if (
    !saweriaId ||
    !Number.isFinite(rawAmount) ||
    rawAmount <= 0 ||
    rawAmount > MAX_INT4 ||
    !Number.isFinite(rawCut) ||
    rawCut < 0 ||
    rawCut > MAX_INT4
  ) {
    return new Response('Missing required fields', { status: 400 })
  }
  const amountRaw = Math.round(rawAmount)
  const cut = Math.round(rawCut)
  if (amountRaw <= 0 || amountRaw > MAX_INT4) {
    return new Response('Missing required fields', { status: 400 })
  }
  const amountNet = Math.max(0, amountRaw - cut)

  const donatedAt =
    typeof payload.created_at === 'string' && !Number.isNaN(Date.parse(payload.created_at))
      ? new Date(payload.created_at).toISOString()
      : new Date().toISOString()

  const row = {
    saweria_id: saweriaId.slice(0, 120),
    supporter_label: maskIfEmail(String(payload.donator_name ?? '')),
    amount_raw: amountRaw,
    amount_net: amountNet,
    currency: 'IDR',
    message: String(payload.message ?? '')
      .trim()
      .slice(0, 500),
    donated_at: donatedAt,
    source: 'webhook',
  }

  const res = await fetch(`${baseUrl}/rest/v1/saweria_donations?on_conflict=saweria_id`, {
    method: 'POST',
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=ignore-duplicates',
    },
    body: JSON.stringify([row]),
  })

  if (!res.ok) {
    return new Response('Failed to record donation', { status: 502 })
  }
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
})
