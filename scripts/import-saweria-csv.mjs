#!/usr/bin/env node
/**
 * Skrip lokal pemilik untuk mengimpor riwayat CSV ekspor Saweria ke tabel `public.saweria_donations`.
 * Dashboard tetap baca saja; skrip ini dijalankan manual dari komputer pemilik bila ingin memasukkan
 * data dukungan lama sebelum webhook aktif.
 *
 * Pemakaian:
 *   SUPABASE_URL=https://<ref>.supabase.co SUPABASE_SERVICE_ROLE_KEY=<key> \
 *     node scripts/import-saweria-csv.mjs path/ke/saweria-export.csv
 */
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const MAX_INT4 = 2_147_483_647
const BATCH_SIZE = 500

const filePath = process.argv[2]
const supabaseUrl = process.env.SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!filePath || !supabaseUrl || !serviceKey) {
  console.error(
    'Pemakaian: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/import-saweria-csv.mjs <berkas.csv>',
  )
  process.exit(1)
}

let baseUrl
try {
  const parsed = new URL(supabaseUrl)
  if (parsed.protocol !== 'https:' || !parsed.hostname) throw new Error('invalid')
  baseUrl = parsed.origin + parsed.pathname.replace(/\/+$/, '')
} catch {
  console.error('SUPABASE_URL harus berupa URL https:// yang valid.')
  process.exit(1)
}

function parseCsv(text) {
  const records = []
  let row = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cur += '"'
          i += 1
        } else {
          inQuotes = false
        }
      } else {
        cur += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(cur.trim())
      cur = ''
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1
      row.push(cur.trim())
      if (row.some((cell) => cell.length > 0)) records.push(row)
      row = []
      cur = ''
    } else {
      cur += ch
    }
  }
  if (inQuotes) {
    throw new Error('Berkas CSV memiliki tanda kutip yang tidak ditutup.')
  }
  row.push(cur.trim())
  if (row.some((cell) => cell.length > 0)) records.push(row)
  return records
}

function parseAmount(value) {
  const cleaned = String(value ?? '').replace(/[^\d.,-]/g, '')
  if (!cleaned || cleaned.startsWith('-')) return null
  let normalized
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(cleaned)) {
    normalized = cleaned.replace(/\./g, '').replace(',', '.')
  } else if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(cleaned)) {
    normalized = cleaned.replace(/,/g, '')
  } else if (/^\d+(,\d+)?$/.test(cleaned)) {
    normalized = cleaned.replace(',', '.')
  } else if (/^\d+(\.\d+)?$/.test(cleaned)) {
    normalized = cleaned
  } else {
    return null
  }
  const num = Number(normalized)
  if (!Number.isFinite(num) || num < 0 || num > MAX_INT4) return null
  const rounded = Math.round(num)
  return rounded > MAX_INT4 ? null : rounded
}

function maskIfEmail(value) {
  const clean = String(value ?? '').trim()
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

const raw = readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '')
let records
try {
  records = parseCsv(raw)
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
}
if (records.length < 2) {
  console.error('Berkas CSV kosong atau hanya berisi header.')
  process.exit(1)
}

const headers = records[0].map((h) => h.toLowerCase())
const col = (...names) => headers.findIndex((h) => names.some((n) => h.includes(n)))

const idIdx = col('id', 'reference', 'order')
const dateIdx = col('date', 'tanggal', 'created')
const nameIdx = col('donator', 'supporter', 'nama', 'from', 'sender')
const grossIdx = col('amount', 'nominal', 'gross', 'jumlah')
const netIdx = col('net', 'bersih', 'received')
const msgIdx = col('message', 'pesan', 'note')

if (dateIdx < 0 || grossIdx < 0) {
  console.error(`Kolom tanggal atau nominal tidak ditemukan. Header: ${headers.join(', ')}`)
  process.exit(1)
}

const rows = []
for (let i = 1; i < records.length; i += 1) {
  const cells = records[i]
  const parsedDate = Date.parse(cells[dateIdx] ?? '')
  const amountRaw = parseAmount(cells[grossIdx])
  if (Number.isNaN(parsedDate) || amountRaw === null || amountRaw <= 0) continue

  const parsedNet = netIdx >= 0 ? parseAmount(cells[netIdx]) : null
  const amountNet = parsedNet !== null && parsedNet > 0 ? parsedNet : amountRaw
  const supporter = maskIfEmail(nameIdx >= 0 ? cells[nameIdx] : '')
  const message = msgIdx >= 0 ? String(cells[msgIdx] ?? '').slice(0, 500) : ''
  const iso = new Date(parsedDate).toISOString()
  const rawId = idIdx >= 0 && cells[idIdx] ? cells[idIdx] : ''
  const saweriaId =
    rawId ||
    `csv-${createHash('sha256').update(`${iso}|${supporter}|${amountRaw}|${message}`).digest('hex').slice(0, 24)}`

  rows.push({
    saweria_id: saweriaId.slice(0, 120),
    supporter_label: supporter,
    amount_raw: amountRaw,
    amount_net: amountNet,
    currency: 'IDR',
    message,
    donated_at: iso,
    source: 'csv',
  })
}

if (rows.length === 0) {
  console.log('Tidak ada baris dukungan Saweria yang valid untuk diimpor.')
  process.exit(0)
}

for (let i = 0; i < rows.length; i += BATCH_SIZE) {
  const batch = rows.slice(i, i + BATCH_SIZE)
  const res = await fetch(`${baseUrl}/rest/v1/saweria_donations?on_conflict=saweria_id`, {
    method: 'POST',
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=ignore-duplicates',
    },
    body: JSON.stringify(batch),
  })

  if (!res.ok) {
    console.error(
      `Gagal mengimpor batch ${Math.floor(i / BATCH_SIZE) + 1}:`,
      res.status,
      await res.text(),
    )
    process.exit(1)
  }
}

console.log(`Selesai mengimpor ${rows.length} baris dukungan Saweria (duplikat dilewati otomatis).`)
