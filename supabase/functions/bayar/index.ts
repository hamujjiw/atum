// Supabase Edge Function untuk akun yang membeli paket: membuka halaman bayar DOKU, atau mengecek satu tagihan yang
// notifikasinya belum datang. Dijalankan dengan verifikasi JWT bawaan; akunnya tetap dibaca ulang dari Auth.

import {
  callDoku,
  type Config,
  Deno,
  NOTIFY_PATH,
  paidOrder,
  readConfig,
  rpc,
  RpcError,
} from '../_shared/doku.ts'

const SITE = 'https://atum.pet'
const MAX_BODY_BYTES = 2048
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  })

/** Halaman bayar hanya boleh di domain DOKU. */
function checkoutUrl(value: unknown): string | null {
  const url = (value as { response?: { payment?: { url?: unknown } } } | null)?.response?.payment
    ?.url
  if (typeof url !== 'string' || !URL.canParse(url)) return null
  const { protocol, hostname } = new URL(url)
  return protocol === 'https:' && hostname.endsWith('.doku.com') ? url : null
}

/** Tanya penyedia tentang satu tagihan, dan aktifkan paketnya kalau ternyata sudah dibayar. */
async function settle(config: Config, invoice: string): Promise<unknown> {
  // Tagihan yang belum pernah dibayar juga dijawab galat oleh penyedia.
  const answer = await callDoku(
    config,
    'GET',
    `/orders/v1/status/${encodeURIComponent(invoice)}`,
  ).catch(() => null)
  const paid = paidOrder(answer)
  if (paid?.invoice !== invoice) return 'pending'
  return rpc(config, '_purchase_paid', { p_invoice: invoice, p_amount: paid.amount })
}

async function handle(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
  if (req.method !== 'POST') return json({ error: 'method' }, 405)
  const config = readConfig()
  if (!config) return json({ error: 'unavailable' }, 503)

  const text = await req.text()
  if (text.length > MAX_BODY_BYTES) return json({ error: 'request' }, 413)
  let input: Record<string, unknown>
  try {
    input = JSON.parse(text) as Record<string, unknown>
  } catch {
    return json({ error: 'request' }, 400)
  }

  const who = await fetch(`${config.supabaseUrl}/auth/v1/user`, {
    headers: { apikey: config.serviceKey, Authorization: req.headers.get('authorization') ?? '' },
    signal: AbortSignal.timeout(10_000),
  })
  const user = who.ok ? ((await who.json()) as { id?: string; is_anonymous?: boolean }) : null
  if (!user?.id || user.is_anonymous) return json({ error: 'signed out' }, 401)

  if (input?.action === 'check') {
    const invoice = typeof input.invoice === 'string' ? input.invoice : null
    const unpaid = (await rpc(config, '_purchase_unpaid', {
      p_user: user.id,
      p_invoice: invoice,
    })) as string[]
    const found = await Promise.all(unpaid.map((number) => settle(config, number)))
    return json({ status: found.find((status) => status !== 'pending') ?? found[0] ?? null })
  }

  const locale = input?.locale === 'en' ? 'en' : 'id'
  const months = typeof input?.months === 'number' ? input.months : null
  let order: { invoice: string; price: number; url: string | null }
  try {
    order = (await rpc(config, '_purchase_open', {
      p_user: user.id,
      p_kind: String(input?.kind ?? ''),
      p_months: months,
      p_terms: String(input?.terms ?? ''),
      p_locale: locale,
    })) as typeof order
  } catch (error) {
    if (error instanceof RpcError) return json({ error: error.message }, 409)
    throw error
  }
  if (order.url) return json({ invoice: order.invoice, url: order.url })

  const back = `${SITE}/beli/selesai?nomor=${order.invoice}`
  let url: string | null = null
  try {
    url = checkoutUrl(
      await callDoku(config, 'POST', '/checkout/v1/payment', {
        order: {
          amount: order.price,
          invoice_number: order.invoice,
          currency: 'IDR',
          callback_url: back,
          callback_url_result: back,
          language: locale.toUpperCase(),
          auto_redirect: true,
        },
        payment: { payment_due_date: 60, payment_method_types: config.methods },
        additional_info: { override_notification_url: `${config.supabaseUrl}${NOTIFY_PATH}` },
      }),
    )
  } catch (error) {
    console.error('checkout', error instanceof Error ? error.message : 'gagal')
  }
  // Tanpa alamat, tagihannya dihapus supaya slotnya tidak tertahan.
  await rpc(config, '_purchase_url', { p_invoice: order.invoice, p_url: url })
  return url ? json({ invoice: order.invoice, url }) : json({ error: 'provider' }, 502)
}

Deno.serve(async (req) => {
  try {
    return await handle(req)
  } catch (error) {
    console.error('bayar', error instanceof Error ? error.message : 'gagal')
    return json({ error: 'server' }, 500)
  }
})
