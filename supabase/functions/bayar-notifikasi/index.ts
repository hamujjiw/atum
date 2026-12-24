// Supabase Edge Function penerima notifikasi pembayaran DOKU. Tanpa verifikasi JWT: keasliannya dibuktikan tanda tangan
// HMAC DOKU atas isi mentahnya. Selain 200, DOKU mengirim ulang; `_purchase_paid` aman dipanggil berkali-kali.

import { Deno, NOTIFY_PATH, paidOrder, readConfig, rpc, safeEqual, sign } from '../_shared/doku.ts'

const MAX_BODY_BYTES = 64 * 1024
const reply = (text: string, status: number) => new Response(text, { status })

async function handle(req: Request): Promise<Response> {
  if (req.method !== 'POST') return reply('method', 405)
  const config = readConfig()
  if (!config) return reply('unavailable', 503)
  if (Number(req.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) return reply('size', 413)
  const body = await req.text()
  if (body.length > MAX_BODY_BYTES) return reply('size', 413)

  const clientId = req.headers.get('client-id') ?? ''
  const expected = await sign(config.secretKey, {
    clientId,
    requestId: req.headers.get('request-id') ?? '',
    timestamp: req.headers.get('request-timestamp') ?? '',
    target: NOTIFY_PATH,
    body,
  })
  if (clientId !== config.clientId || !safeEqual(req.headers.get('signature') ?? '', expected))
    return reply('signature', 401)

  let data: unknown
  try {
    data = JSON.parse(body)
  } catch {
    return reply('json', 400)
  }
  // Gagal, kedaluwarsa, dan menunggu tidak mengubah apa pun: tagihannya habis sendiri.
  const paid = paidOrder(data)
  if (paid) {
    const status = await rpc(config, '_purchase_paid', {
      p_invoice: paid.invoice,
      p_amount: paid.amount,
    })
    if (status !== 'paid') console.warn('bayar-notifikasi', paid.invoice, status ?? 'tidak dikenal')
  }
  return reply('ok', 200)
}

Deno.serve(async (req) => {
  try {
    return await handle(req)
  } catch (error) {
    console.error('bayar-notifikasi', error instanceof Error ? error.message : 'gagal')
    return reply('server', 500)
  }
})
