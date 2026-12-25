/**
 * Penjaga PDF Buku Paw dan Buku JFT, dipanggil `worker.mjs` untuk `/buku/*` dan `/buku-jft/*` (`run_worker_first` di
 * wrangler.jsonc). Aturannya sama dengan `canOpenPaw` di src/domain/access.ts; tests/e2e/pdf-guard.spec.ts
 * membandingkan keduanya untuk semua Paw.
 */
const FREE_PAWS = 24
const EARLY_FREE_PAWS = 48
const CITY_PAWS = 24
const N4 = { first: 49, last: 96 }
const SETTINGS_TTL_MS = 60_000

/** Buku yang diminta, atau null kalau alamatnya bukan salah satu berkas buku. */
export function bookOf(pathname) {
  const paw = /^\/buku\/paw-(\d{2,3})\.pdf$/.exec(pathname)
  if (paw) return { kind: 'paw', number: Number(paw[1]) }
  const jft = /^\/buku-jft\/jft-(\d{2})\.pdf$/.exec(pathname)
  return jft ? { kind: 'jft', number: Number(jft[1]) } : null
}

const isSample = (number) => (number - 1) % CITY_PAWS === 0

/** Bisa diunduh siapa saja: Fukuoka, Paw contoh tiap kota, dan bab JFT pertama. */
export const isFreeBook = ({ kind, number }) =>
  kind === 'paw' ? number <= FREE_PAWS || isSample(number) : number === 1

const time = (value) => {
  const parsed = typeof value === 'string' ? Date.parse(value) : Number.NaN
  return Number.isFinite(parsed) ? parsed : null
}

const lockedAt = (access, now) => {
  const lockAt = time(access?.lockAt)
  return lockAt !== null && now >= lockAt ? lockAt : null
}

const learned = (lessons, number) => {
  const palm = lessons?.[`paw-${String(number).padStart(2, '0')}:palm`]
  return palm?.completedAt != null && (palm.xpEarned !== undefined || palm.timesCompleted > 1)
}

/** `lessons` hanya dibaca kalau hak akses saja belum cukup, jadi diberikan sebagai fungsi. */
export async function mayDownload(book, access, now, lessons) {
  if (isFreeBook(book)) return true
  const lockAt = lockedAt(access, now)
  if (lockAt === null) return true
  const active = (access.plans ?? []).some((plan) => {
    const [startsAt, endsAt] = [time(plan.startsAt), time(plan.endsAt)]
    return startsAt !== null && startsAt <= now && (plan.endsAt == null || endsAt > now)
  })
  if (active) return true
  const createdAt = time(access.createdAt)
  if (createdAt === null) return false
  const limit = createdAt < lockAt ? EARLY_FREE_PAWS : FREE_PAWS
  if (book.kind === 'paw' && book.number <= limit) return true
  const done = await lessons()
  if (book.kind === 'paw') return learned(done, book.number)
  for (let number = N4.first; number <= N4.last; number += 1)
    if (!isSample(number) && !learned(done, number)) return false
  return true
}

let settings = null

async function ask(server, path, token, init = {}) {
  const response = await fetch(`${server.url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: server.key,
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  })
  if (response.status === 401) return { denied: true }
  if (!response.ok) throw new Error(`server ${response.status}`)
  return { data: await response.json() }
}

const rpc = (server, name, token) =>
  ask(server, `rpc/${name}`, token, { method: 'POST', body: '{}' })

/** Pengaturan kunci untuk permintaan tanpa akun, disimpan sebentar supaya tidak ditanya tiap unduhan. */
async function publicSettings(server, now) {
  if (settings && now - settings.at < SETTINGS_TTL_MS) return settings.value
  const { data } = await rpc(server, 'access_public', null)
  settings = { at: now, value: data }
  return data
}

/** Boleh, ditolak, atau server akun tidak menjawab. */
export async function checkBook(request, book, server, now = Date.now()) {
  if (isFreeBook(book) || !server) return 'ok'
  try {
    const token = /^Bearer (.+)$/.exec(request.headers.get('authorization') ?? '')?.[1]
    const mine = token ? await rpc(server, 'access_mine', token) : { denied: true }
    const access = mine.data ?? (await publicSettings(server, now))
    const allowed = await mayDownload(book, access, now, async () => {
      const { data } = await ask(server, 'progress?select=lessons&limit=1', token)
      return data?.[0]?.lessons
    })
    if (allowed) return 'ok'
    if (!mine.data) return 'locked'
    const { data: admins } = await ask(server, 'admins?select=user_id&limit=1', token)
    return admins?.length ? 'ok' : 'locked'
  } catch {
    return 'unavailable'
  }
}
