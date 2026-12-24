import { createHash, createHmac, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { expect, test } from './base.ts'
import {
  addMonths,
  MANEKI_PRICE,
  PASS_OPTIONS,
  planChoice,
  TERMS_VERSION,
} from '../../src/domain/plans.ts'
import { nextPassStart, parseAccess } from '../../src/domain/access.ts'

/** Edge Function pembayaran dijalankan di Node dengan Deno, database, dan DOKU tiruan. */

const SECRET = 'SK-uji'
const CLIENT = 'BRN-uji'
const BASE = 'https://proyek.supabase.co'
const INVOICE = 'ATM-261225-0A1B2C3D'
type Handler = (req: Request) => Promise<Response>
interface Call {
  url: string
  headers: Headers
  body: string
  method: string
}

const handlers: Handler[] = []
const env: Record<string, string> = {
  SUPABASE_URL: BASE,
  SUPABASE_SERVICE_ROLE_KEY: 'kunci-server',
  DOKU_CLIENT_ID: CLIENT,
  DOKU_SECRET_KEY: SECRET,
  DOKU_ENV: 'sandbox',
}
let calls: Call[] = []
let answers: Record<string, (call: Call) => { status?: number; body: unknown }> = {}
let pay: Handler
let notify: Handler
const realFetch = globalThis.fetch

test.beforeAll(async () => {
  ;(globalThis as Record<string, unknown>).Deno = {
    env: { get: (key: string) => env[key] },
    serve: (handler: Handler) => handlers.push(handler),
  }
  await import('../../supabase/functions/bayar/index.ts')
  await import('../../supabase/functions/bayar-notifikasi/index.ts')
  ;[pay, notify] = handlers as [Handler, Handler]
  globalThis.fetch = async (input, init) => {
    const call = {
      url: String(input),
      headers: new Headers(init?.headers),
      body: String(init?.body ?? ''),
      method: init?.method ?? 'GET',
    }
    calls.push(call)
    const key = Object.keys(answers).find((part) => call.url.includes(part))
    if (!key) throw new Error(`tidak ada jawaban untuk ${call.url}`)
    const { status = 200, body } = answers[key]!(call)
    return new Response(body === undefined ? null : JSON.stringify(body), { status })
  }
})
test.afterAll(() => {
  globalThis.fetch = realFetch
  delete (globalThis as Record<string, unknown>).Deno
})
test.beforeEach(() => {
  calls = []
  answers = { '/auth/v1/user': () => ({ body: { id: 'akun-1' } }) }
})

/** Ditulis ulang dari dokumentasi DOKU, terpisah dari kode yang diuji. */
function dokuSignature(part: {
  id: string
  request: string
  time: string
  target: string
  body?: string
}) {
  const digest =
    part.body === undefined
      ? ''
      : `\nDigest:${createHash('sha256').update(part.body).digest('base64')}`
  const text = `Client-Id:${part.id}\nRequest-Id:${part.request}\nRequest-Timestamp:${part.time}\nRequest-Target:${part.target}${digest}`
  return `HMACSHA256=${createHmac('sha256', SECRET).update(text).digest('base64')}`
}

const buy = (body: unknown, authorization = 'Bearer token-akun') =>
  pay(
    new Request(`${BASE}/functions/v1/bayar`, {
      method: 'POST',
      headers: { authorization },
      body: JSON.stringify(body),
    }),
  )
const ORDER = { kind: 'maneki', months: null, terms: TERMS_VERSION, locale: 'id' }

function notification(data: unknown, change: Record<string, string> = {}, sent?: string) {
  const body = JSON.stringify(data)
  const request = randomUUID()
  const time = '2026-12-25T03:00:00Z'
  return new Request('http://localhost/bayar-notifikasi', {
    method: 'POST',
    headers: {
      'Client-Id': CLIENT,
      'Request-Id': request,
      'Request-Timestamp': time,
      Signature: dokuSignature({
        id: CLIENT,
        request,
        time,
        target: '/functions/v1/bayar-notifikasi',
        body,
      }),
      ...change,
    },
    body: sent ?? body,
  })
}
const SUCCESS = {
  order: { invoice_number: INVOICE, amount: 49000 },
  transaction: { status: 'SUCCESS' },
}
const rpcs = () => calls.filter((call) => call.url.includes('/rest/v1/rpc/'))

test('beli: harga dari server, tanda tangan cocok, dan alamat bayar disimpan', async () => {
  const url = 'https://sandbox.doku.com/checkout-link-v2/abc'
  answers._purchase_open = () => ({ body: { invoice: INVOICE, price: 49000, url: null } })
  answers._purchase_url = () => ({ status: 204, body: undefined })
  answers['/checkout/v1/payment'] = () => ({ body: { response: { payment: { url } } } })
  const res = await buy({ ...ORDER, price: 1 })
  expect(res.status).toBe(200)
  expect(await res.json()).toEqual({ invoice: INVOICE, url })

  expect(JSON.parse(rpcs()[0]!.body)).toEqual({
    p_user: 'akun-1',
    p_kind: 'maneki',
    p_months: null,
    p_terms: TERMS_VERSION,
    p_locale: 'id',
  })
  const doku = calls.find((call) => call.url.includes('doku.com'))!
  expect(doku.url).toBe('https://api-sandbox.doku.com/checkout/v1/payment')
  const sent = JSON.parse(doku.body)
  expect(sent.order.amount).toBe(49000)
  expect(sent.order.callback_url).toBe(`https://atum.pet/beli/selesai?nomor=${INVOICE}`)
  expect(sent.payment.payment_method_types).toEqual(['QRIS'])
  expect(sent.additional_info.override_notification_url).toBe(
    `${BASE}/functions/v1/bayar-notifikasi`,
  )
  // Data pembeli tidak dikirim ke penyedia.
  expect(sent.customer).toBeUndefined()
  expect(doku.headers.get('signature')).toBe(
    dokuSignature({
      id: CLIENT,
      request: doku.headers.get('request-id')!,
      time: doku.headers.get('request-timestamp')!,
      target: '/checkout/v1/payment',
      body: doku.body,
    }),
  )
  expect(JSON.parse(rpcs()[1]!.body)).toEqual({ p_invoice: INVOICE, p_url: url })
})

test('beli: tagihan yang masih berlaku dipakai lagi tanpa memanggil penyedia', async () => {
  const url = 'https://sandbox.doku.com/lama'
  answers._purchase_open = () => ({ body: { invoice: INVOICE, price: 49000, url } })
  expect(await (await buy(ORDER)).json()).toEqual({ invoice: INVOICE, url })
  expect(calls.some((call) => call.url.includes('doku.com'))).toBe(false)
})

test('beli: penolakan server diteruskan, tamu dan token palsu ditolak', async () => {
  answers._purchase_open = () => ({
    status: 400,
    body: { code: '22023', message: 'slots full' },
  })
  const res = await buy(ORDER)
  expect(res.status).toBe(409)
  expect(await res.json()).toEqual({ error: 'slots full' })
  answers['/auth/v1/user'] = () => ({ status: 401, body: {} })
  expect((await buy(ORDER, '')).status).toBe(401)
  answers['/auth/v1/user'] = () => ({ body: { id: 'x', is_anonymous: true } })
  expect((await buy(ORDER)).status).toBe(401)
})

test('beli: penyedia gagal atau alamatnya bukan DOKU melepas tagihannya', async () => {
  for (const answer of [
    { status: 500, body: {} },
    { body: { response: { payment: { url: 'https://doku.com.jahat.id/x' } } } },
    { body: { response: { payment: { url: 'http://sandbox.doku.com/x' } } } },
  ]) {
    calls = []
    answers._purchase_open = () => ({ body: { invoice: INVOICE, price: 49000, url: null } })
    answers._purchase_url = () => ({ status: 204, body: undefined })
    answers['/checkout/v1/payment'] = () => answer
    const res = await buy(ORDER)
    expect(res.status).toBe(502)
    expect(JSON.parse(rpcs().at(-1)!.body)).toEqual({ p_invoice: INVOICE, p_url: null })
  }
})

test('beli: tanpa kunci DOKU pembayaran mati', async () => {
  for (const key of ['DOKU_CLIENT_ID', 'DOKU_SECRET_KEY', 'DOKU_ENV']) {
    const saved = env[key]!
    delete env[key]
    expect((await buy(ORDER)).status, key).toBe(503)
    expect((await notify(notification(SUCCESS))).status, key).toBe(503)
    env[key] = saved
  }
  expect(calls).toEqual([])
})

test('cek status: hanya tagihan milik akun itu, dan hanya SUCCESS yang mengaktifkan', async () => {
  answers._purchase_unpaid = () => ({ body: [] })
  const check = () => buy({ action: 'check', invoice: INVOICE })
  expect(await (await check()).json()).toEqual({ status: null })
  expect(calls.some((call) => call.url.includes('doku.com'))).toBe(false)

  answers._purchase_unpaid = () => ({ body: [INVOICE] })
  answers['/orders/v1/status/'] = () => ({ status: 404, body: {} })
  expect(await (await check()).json()).toEqual({ status: 'pending' })
  answers['/orders/v1/status/'] = () => ({
    body: { ...SUCCESS, transaction: { status: 'PENDING' } },
  })
  expect(await (await check()).json()).toEqual({ status: 'pending' })

  answers['/orders/v1/status/'] = () => ({ body: SUCCESS })
  answers._purchase_paid = () => ({ body: 'paid' })
  expect(await (await check()).json()).toEqual({ status: 'paid' })
  expect(JSON.parse(rpcs().at(-1)!.body)).toEqual({ p_invoice: INVOICE, p_amount: 49000 })
  const doku = calls.filter((call) => call.url.includes('doku.com')).at(-1)!
  expect(doku.headers.get('signature')).toBe(
    dokuSignature({
      id: CLIENT,
      request: doku.headers.get('request-id')!,
      time: doku.headers.get('request-timestamp')!,
      target: `/orders/v1/status/${INVOICE}`,
    }),
  )
})

test('cek status: tanpa nomor semua tagihan yang menunggu diperiksa', async () => {
  const other = 'ATM-261225-FFFFFFFF'
  answers._purchase_unpaid = () => ({ body: [other, INVOICE] })
  answers[`/orders/v1/status/${other}`] = () => ({ status: 404, body: {} })
  answers[`/orders/v1/status/${INVOICE}`] = () => ({ body: SUCCESS })
  answers._purchase_paid = () => ({ body: 'paid' })
  expect(await (await buy({ action: 'check' })).json()).toEqual({ status: 'paid' })
  expect(JSON.parse(rpcs()[0]!.body)).toEqual({ p_user: 'akun-1', p_invoice: null })
  const paid = rpcs().filter((call) => call.url.includes('_purchase_paid'))
  expect(paid.map((call) => JSON.parse(call.body).p_invoice)).toEqual([INVOICE])
})

test('notifikasi: yang asli mengaktifkan paket, yang palsu atau diubah ditolak', async () => {
  answers._purchase_paid = () => ({ body: 'paid' })
  expect((await notify(notification(SUCCESS))).status).toBe(200)
  expect(JSON.parse(rpcs()[0]!.body)).toEqual({ p_invoice: INVOICE, p_amount: 49000 })

  calls = []
  const fakes = [
    notification(SUCCESS, { Signature: 'HMACSHA256=palsu' }),
    notification(SUCCESS, { Signature: '' }),
    notification(SUCCESS, { 'Client-Id': 'BRN-lain' }),
    notification(SUCCESS, { 'Request-Timestamp': '2026-12-26T00:00:00Z' }),
    notification(SUCCESS, {}, JSON.stringify({ ...SUCCESS, order: { amount: 1 } })),
  ]
  for (const fake of fakes) expect((await notify(fake)).status).toBe(401)
  expect(calls).toEqual([])
})

test('notifikasi: gagal bayar tidak mengubah apa pun, database mati membuat DOKU mengirim ulang', async () => {
  const failed = notification({ ...SUCCESS, transaction: { status: 'FAILED' } })
  expect((await notify(failed)).status).toBe(200)
  expect(calls).toEqual([])
  answers._purchase_paid = () => ({ status: 500, body: {} })
  expect((await notify(notification(SUCCESS))).status).toBe(500)
})

test('harga di server sama dengan harga di aplikasi, dan pilihan paket dari alamat', () => {
  const sql = readFileSync('supabase/migrations/20261225090000_pembayaran.sql', 'utf8')
  expect(sql).toContain(`p_kind = 'maneki' and p_months is null then ${MANEKI_PRICE}`)
  for (const { months, price } of PASS_OPTIONS)
    expect(sql).toContain(`p_kind = 'pass' and p_months = ${months} then ${price}`)
  expect(planChoice('pass-3')).toEqual({ kind: 'pass', months: 3, price: 49_000 })
  for (const wrong of [null, '', 'pass', 'pass-2', 'pass-03', 'Maneki'])
    expect(planChoice(wrong)).toBeNull()
})

test('masa aktif: akhir bulan dan Pass yang menyambung', () => {
  const at = (text: string) => new Date(`${text}T10:00:00`).getTime()
  expect(addMonths(at('2027-01-31'), 1)).toBe(at('2027-02-28'))
  expect(addMonths(at('2026-12-25'), 12)).toBe(at('2027-12-25'))
  const now = at('2027-01-10')
  const plan = (kind: string, ends: string | null) => ({
    kind,
    startsAt: at('2027-01-01'),
    endsAt: ends && at(ends),
  })
  expect(nextPassStart(null, now)).toBe(now)
  expect(nextPassStart(parseAccess({ plans: [plan('pass', '2027-02-01')] }), now)).toBe(
    at('2027-02-01'),
  )
  expect(nextPassStart(parseAccess({ plans: [plan('maneki', null)] }), now)).toBe(now)
})
