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

const filePath = process.argv[2]
const supabaseUrl = process.env.SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!filePath || !supabaseUrl || !serviceKey) {
  console.error(
    'Pemakaian: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/import-saweria-csv.mjs <berkas.csv>',
  )
  process.exit(1)
}

function parseCsvLine(line) {
  const cells = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"'
        i += 1
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(cur.trim())
      cur = ''
    } else {
      cur += ch
    }
  }
  cells.push(cur.trim())
  return cells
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
const lines = raw.split(/\r?\n/).filter((line) => line.trim().length > 0)
if (lines.length < 2) {
  console.error('Berkas CSV kosong atau hanya berisi header.')
  process.exit(1)
}

const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase())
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
for (let i = 1; i < lines.length; i += 1) {
  const cells = parseCsvLine(lines[i])
  const parsedDate = Date.parse(cells[dateIdx] ?? '')
  const amountRaw = Math.max(
    0,
    Math.round(Number(String(cells[grossIdx] ?? '').replace(/[^\d.-]/g, ''))),
  )
  if (Number.isNaN(parsedDate) || amountRaw <= 0) continue

  const amountNet =
    netIdx >= 0
      ? Math.max(0, Math.round(Number(String(cells[netIdx] ?? '').replace(/[^\d.-]/g, ''))))
      : amountRaw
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
    amount_net: amountNet || amountRaw,
    currency: 'IDR',
    message,
    donated_at: iso,
    source: 'csv',
  })
}

const res = await fetch(`${supabaseUrl}/rest/v1/saweria_donations?on_conflict=saweria_id`, {
  method: 'POST',
  headers: {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'Content-Type': 'application/json',
    Prefer: 'resolution=ignore-duplicates',
  },
  body: JSON.stringify(rows),
})

if (!res.ok) {
  console.error('Gagal mengimpor:', res.status, await res.text())
  process.exit(1)
}

console.log(`Selesai mengimpor ${rows.length} baris dukungan Saweria (duplikat dilewati otomatis).`)
