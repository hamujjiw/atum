// Supabase Edge Function penerima webhook Saweria.
// Jalankan deploy oleh pemilik: `supabase functions deploy saweria-webhook --no-verify-jwt`
// Secret wajib di Supabase: SAWERIA_STREAM_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.

declare const Deno: {
  env: { get(key: string): string | undefined }
  serve(handler: (req: Request) => Response | Promise<Response>): void
}

interface SaweriaPayload {
  version?: string
  id?: string
  created_at?: string
  amount_raw?: number
  cut?: number
  donator_name?: string
  donator_email?: string
  message?: string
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
  if (!streamKey || !supabaseUrl || !serviceKey) {
    return new Response('Missing server configuration', { status: 500 })
  }

  const rawBody = await req.text()
  let payload: SaweriaPayload
  try {
    payload = JSON.parse(rawBody) as SaweriaPayload
  } catch {
    return new Response('Invalid JSON', { status: 400 })
  }

  const signature = (req.headers.get('saweria-callback-signature') ?? '').trim().toLowerCase()
  const canonical = `${payload.version ?? ''}${payload.id ?? ''}${payload.amount_raw ?? ''}${payload.donator_name ?? ''}${payload.donator_email ?? ''}`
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
  const amountRaw = Math.max(0, Math.round(Number(payload.amount_raw ?? 0)))
  const cut = Math.max(0, Math.round(Number(payload.cut ?? 0)))
  const amountNet = Math.max(0, amountRaw - cut)
  if (!saweriaId || amountRaw <= 0) {
    return new Response('Missing required fields', { status: 400 })
  }

  const donatedAt =
    payload.created_at && !Number.isNaN(Date.parse(payload.created_at))
      ? new Date(payload.created_at).toISOString()
      : new Date().toISOString()

  const row = {
    saweria_id: saweriaId.slice(0, 120),
    supporter_label: maskIfEmail(payload.donator_name ?? ''),
    amount_raw: amountRaw,
    amount_net: amountNet,
    currency: 'IDR',
    message: String(payload.message ?? '')
      .trim()
      .slice(0, 500),
    donated_at: donatedAt,
    source: 'webhook',
  }

  const res = await fetch(`${supabaseUrl}/rest/v1/saweria_donations?on_conflict=saweria_id`, {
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
