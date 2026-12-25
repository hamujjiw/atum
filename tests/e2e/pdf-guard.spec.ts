import { readFileSync } from 'node:fs'
import { expect, test } from './base'
import { type Access, canOpenPath, canOpenPaw } from '../../src/domain/access.ts'
import type { Course } from '../../src/domain/content.ts'
import { emptyProgress, type ProgressDoc } from '../../src/domain/progressModel.ts'

// PDF Buku Paw dan Buku JFT dijaga di server (pdfGuard.mjs, dipanggil worker.mjs), bukan hanya di aplikasi.

const DAY = 86_400_000
const now = Date.parse('2027-02-01T00:00:00Z')
const lockAt = now - 10 * DAY
const iso = (at: number) => new Date(at).toISOString()
const pawId = (number: number) => `paw-${String(number).padStart(2, '0')}`
const course = JSON.parse(readFileSync('content/stages.json', 'utf8')) as Course

type Book = { kind: 'paw' | 'jft'; number: number }
interface Guard {
  bookOf: (pathname: string) => Book | null
  mayDownload: (
    book: Book,
    access: unknown,
    now: number,
    lessons: () => Promise<unknown>,
  ) => Promise<boolean>
}
interface Worker {
  default: { fetch: (request: Request, env: unknown) => Promise<Response> }
}
const guard = () => import('../../pdfGuard.mjs' as string) as Promise<Guard>

const skipped = { completedAt: 1, bestAccuracy: 1, timesCompleted: 1, sessionsDone: 0 }
const played = { ...skipped, xpEarned: 20 }

const accounts = {
  'kunci mati': { lockAt: null, createdAt: now - 5 * DAY, plans: [] },
  'kunci belum mulai': { lockAt: now + DAY, createdAt: now - 5 * DAY, plans: [] },
  tamu: { lockAt, createdAt: null, plans: [] },
  'akun baru': { lockAt, createdAt: now - 5 * DAY, plans: [] },
  'akun lama': { lockAt, createdAt: lockAt - DAY, plans: [] },
  'Pass aktif': {
    lockAt,
    createdAt: now - 5 * DAY,
    plans: [{ kind: 'pass', startsAt: now - DAY, endsAt: now + DAY }],
  },
  'Pass habis': {
    lockAt,
    createdAt: now - 5 * DAY,
    plans: [{ kind: 'pass', startsAt: now - 9 * DAY, endsAt: now - DAY }],
  },
  'Pass belum mulai': {
    lockAt,
    createdAt: now - 5 * DAY,
    plans: [{ kind: 'pass', startsAt: now + DAY, endsAt: now + 9 * DAY }],
  },
  Maneki: {
    lockAt,
    createdAt: now - 5 * DAY,
    plans: [{ kind: 'maneki', startsAt: now - DAY, endsAt: null }],
  },
} satisfies Record<string, Pick<Access, 'lockAt' | 'createdAt' | 'plans'>>

const progresses: Record<string, ProgressDoc['lessons']> = {
  kosong: {},
  // 60 dikerjakan sendiri, 61 hanya ditandai selesai oleh tes, 62 ditandai lalu dikerjakan ulang.
  campur: {
    'paw-60:palm': played,
    'paw-61:palm': skipped,
    'paw-62:palm': { ...skipped, timesCompleted: 2 },
  },
  'N4 tamat': Object.fromEntries(
    Array.from({ length: 48 }, (_, index) => [`${pawId(index + 49)}:palm`, played]),
  ),
  'N4 dilompati': Object.fromEntries(
    Array.from({ length: 48 }, (_, index) => [`${pawId(index + 49)}:palm`, skipped]),
  ),
}

test('aturan: hak unduh PDF di server sama dengan kunci di aplikasi untuk semua Paw dan bab JFT', async () => {
  const { bookOf, mayDownload } = await guard()
  for (const [account, access] of Object.entries(accounts)) {
    const wire = {
      lockAt: access.lockAt === null ? null : iso(access.lockAt),
      createdAt: access.createdAt === null ? undefined : iso(access.createdAt),
      plans: access.plans.map((plan) => ({
        ...plan,
        startsAt: iso(plan.startsAt),
        endsAt: plan.endsAt === null ? null : iso(plan.endsAt),
      })),
    }
    for (const [name, lessons] of Object.entries(progresses)) {
      // Mengunduh butuh akun, jadi server tidak punya progres tamu; di aplikasi pun tamu diminta masuk dulu.
      if (account === 'tamu' && name !== 'kosong') continue
      const check = {
        access: { shop: true, manekiTaken: 0, ...access },
        progress: { ...emptyProgress(), lessons },
        now,
        admin: false,
      }
      for (let number = 1; number <= 168; number += 1) {
        const id = pawId(number)
        const book = bookOf(`/buku/${id}.pdf`)!
        expect(
          await mayDownload(book, wire, now, async () => lessons),
          `${account}, ${name}, ${id}`,
        ).toBe(canOpenPaw(id, check))
      }
      for (let number = 1; number <= 16; number += 1) {
        const id = `jft-${String(number).padStart(2, '0')}`
        const book = bookOf(`/buku-jft/${id}.pdf`)!
        expect(
          await mayDownload(book, wire, now, async () => lessons),
          `${account}, ${name}, ${id}`,
        ).toBe(canOpenPath(course, `/dengar/${id}`, check))
      }
    }
  }
})

test('worker: PDF berbayar diperiksa ke server, yang gratis langsung diberikan', async () => {
  const { default: worker } = (await import('../../worker.mjs' as string)) as Worker
  const asked: string[] = []
  let mode: 'biasa' | 'putus' = 'biasa'
  const env = {
    ASSETS: {
      async fetch(request: Request) {
        const { pathname } = new URL(request.url)
        if (pathname === '/akses.json')
          return Response.json({ url: 'https://akun.test', key: 'kunci-publik' })
        if (/paw-(169|170)\.pdf$/.test(pathname))
          return new Response('<html></html>', { headers: { 'Content-Type': 'text/html' } })
        return new Response('%PDF', { headers: { 'Content-Type': 'application/pdf' } })
      },
    },
  }
  const plans = {
    pass: [{ kind: 'pass', startsAt: iso(Date.now() - DAY), endsAt: iso(Date.now() + DAY) }],
  }
  const setting = { lockAt: iso(Date.now() - 10 * DAY), createdAt: iso(Date.now() - DAY) }
  const realFetch = globalThis.fetch
  globalThis.fetch = async (input, init) => {
    const url = String(input)
    const token = new Headers(init?.headers).get('authorization')?.replace('Bearer ', '')
    asked.push(url.replace('https://akun.test/rest/v1/', ''))
    if (mode === 'putus') throw new Error('putus')
    if (token === 'basi') return new Response('{}', { status: 401 })
    if (url.endsWith('rpc/access_public')) return Response.json({ lockAt: setting.lockAt })
    if (url.endsWith('rpc/access_mine'))
      return Response.json({ ...setting, plans: token === 'pass' ? plans.pass : [] })
    if (url.includes('progress?')) return Response.json([{ lessons: { 'paw-60:palm': played } }])
    if (url.includes('admins?')) return Response.json(token === 'admin' ? [{ user_id: 'a' }] : [])
    return new Response('{}', { status: 500 })
  }
  const get = (path: string, token?: string, method = 'GET') =>
    worker.fetch(
      new Request(`https://atum.pet${path}`, {
        method,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }),
      env,
    )
  try {
    for (const path of ['/buku/paw-01.pdf', '/buku/paw-97.pdf', '/buku-jft/jft-01.pdf'])
      expect((await get(path)).status, path).toBe(200)
    expect(asked).toEqual([])

    const refused = await get('/buku/paw-98.pdf')
    expect(refused.status).toBe(403)
    expect(refused.headers.get('cache-control')).toBe('no-store')
    expect(await refused.text()).not.toContain('PDF')
    for (const path of ['/buku/paw-98.pdf', '/buku-jft/jft-02.pdf']) {
      expect((await get(path, undefined, 'HEAD')).status, path).toBe(403)
      expect((await get(path, 'biasa')).status, path).toBe(403)
      expect((await get(path, 'basi')).status, path).toBe(403)
      const paid = await get(path, 'pass')
      expect(paid.status, path).toBe(200)
      expect(paid.headers.get('cache-control')).toBe('private, no-store')
      expect((await get(path, 'admin')).status, path).toBe(200)
    }
    expect((await get('/buku/paw-60.pdf', 'biasa')).status).toBe(200)

    // Alamat yang ditulis lain, buku yang belum terbit, dan cara minta lain tidak memberi isinya.
    for (const path of [
      '/buku/PAW-98.pdf',
      '/buku/paw-098.pdf',
      '/buku/%70aw-98.pdf',
      '/buku//paw-98.pdf',
      '/buku/paw-98',
      '/buku/paw-169.pdf',
      '/buku/paw-170.pdf',
    ])
      expect([403, 404], path).toContain((await get(path)).status)
    expect((await get('/buku/paw-98.pdf', 'pass', 'POST')).status).toBe(404)

    mode = 'putus'
    expect((await get('/buku/paw-98.pdf', 'pass')).status).toBe(503)
    expect((await get('/buku/paw-01.pdf')).status).toBe(200)
  } finally {
    globalThis.fetch = realFetch
  }
})

test('hosting menjalankan penjaga untuk kedua folder PDF', () => {
  const config = readFileSync('wrangler.jsonc', 'utf8')
  expect(config).toContain('"run_worker_first": ["/buku/*", "/buku-jft/*"]')
})
