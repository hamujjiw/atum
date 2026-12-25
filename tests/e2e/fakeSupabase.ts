import { createHash } from 'node:crypto'
import type { Page, Route } from '@playwright/test'

/** Alamat Supabase palsu untuk server uji di port 5198 (lihat playwright.config.ts). */
export const FAKE_SUPABASE = 'https://atum-uji.supabase.test'
export const FAKE_GOOGLE_CLIENT = 'klien-uji.apps.googleusercontent.com'

type Row = Record<string, unknown>

interface FakeUser {
  id: string
  email: string
  password?: string
  provider: 'google' | 'email'
  name: string
}

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  'access-control-expose-headers': '*',
}

/** Turnstile tiruan: token baru tiap render dan reset. `window.__centang` menahan token sampai kotaknya diklik. */
const FAKE_TURNSTILE = `
  let n = 0
  const widgets = {}
  const run = (id) => {
    const { box, options } = widgets[id]
    box.replaceChildren()
    const done = () => options.callback('token-' + ++n)
    if (!window.__centang) return void setTimeout(done, 30)
    options['before-interactive-callback']()
    const tick = document.createElement('button')
    tick.type = 'button'
    tick.textContent = 'Centang uji'
    tick.style.cssText = 'width:100%;min-width:300px;height:65px'
    tick.onclick = done
    box.append(tick)
  }
  window.turnstile = {
    render(box, options) {
      const id = 'w' + Object.keys(widgets).length
      widgets[id] = { box, options }
      run(id)
      return id
    },
    reset: run,
    remove(id) {
      widgets[id].box.replaceChildren()
    },
  }
`

const base64url = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')

function session(user: FakeUser) {
  const exp = Math.floor(Date.now() / 1000) + 3600
  return {
    access_token: `${base64url({ alg: 'HS256', typ: 'JWT' })}.${base64url({ sub: user.id, email: user.email, role: 'authenticated', aud: 'authenticated', exp })}.sig`,
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: exp,
    refresh_token: `refresh-${user.id}`,
    user: account(user),
  }
}

function account(user: FakeUser) {
  return {
    id: user.id,
    aud: 'authenticated',
    role: 'authenticated',
    email: user.email,
    email_confirmed_at: new Date().toISOString(),
    app_metadata: { provider: user.provider, providers: [user.provider] },
    user_metadata: { full_name: user.name },
    identities: [{ id: user.id, provider: user.provider }],
    created_at: new Date().toISOString(),
  }
}

/**
 * Server Supabase tiruan lewat page.route: auth (password, PKCE, id_token Google, logout), tabel profiles,
 * progress, srs, dan admins, serta rpc delete_account, ditambah halaman login Google. Setiap tulisan dicatat
 * supaya tes bisa memeriksa isi yang terkirim.
 */
export async function fakeSupabase(
  page: Page,
  users: FakeUser[],
  /** Server yang sama untuk perangkat kedua (halaman di konteks browser lain): tabel dan catatan tulisannya dipakai bersama. */
  shared?: { tables: Record<string, Map<string, Row>>; writes: { table: string; row: Row }[] },
) {
  const tables: Record<string, Map<string, Row>> = shared?.tables ?? {
    profiles: new Map(),
    progress: new Map(),
    srs: new Map(),
    admins: new Map(),
  }
  const writes: { table: string; row: Row }[] = shared?.writes ?? []
  const reports: Row[] = []
  const feedbacks: Row[] = []
  const recoveries: string[] = []
  /** Token pengecekan bot di tiap permintaan form email; null kalau tidak ada. */
  const captchas: (string | null)[] = []
  let captchaRequired = false
  const emailChanges: string[] = []
  let nextEmailError: { status: number; code: string; msg: string } | null = null
  const rejectOnce = new Set<string>()
  const failWriteOnce = new Set<string>()
  /** Tabel yang dibaca, berurutan, untuk menghitung tarikan sinkron (`sync_pull` mencatat ketiga tabelnya). */
  const reads: string[] = []
  /** Semua permintaan data (`/rest/v1/...`), untuk menghitung jumlah permintaan yang tercatat di log. */
  const requests: string[] = []
  /** Server tanpa `sync_pull` dan `sync_push` (migrasinya belum dijalankan). */
  let noSyncFunctions = false
  /** Pengumuman admin yang sedang tayang, dan catatan popup yang sudah ditutup. */
  let announcement: Row | null = null
  const announcementsDone: Row[] = []
  let votes: Row | null = null
  /** Hak akses paket di jawaban `sync_pull`; undefined berarti migrasinya belum dijalankan. */
  let access: Row | undefined
  /** Tombol darurat event; undefined berarti migrasinya belum dijalankan. */
  let eventPaused: boolean | undefined
  /** Pembelian akun yang sedang masuk (`purchase_mine`), dan jawaban fungsi `bayar`. */
  let purchases: Row[] = []
  let payAnswer: { status: number; body: Row } = { status: 503, body: { error: 'unavailable' } }
  const payments: Row[] = []
  let current: FakeUser | null = null
  let googleAs: string | null = null
  let latency = 0
  /** Tulisan yang ditolak RLS: baris milik akun lain dari token yang sedang dipakai. */
  const denied: { table: string; owner: string; token: string | null }[] = []
  /** Pemilik token di header Authorization (kunci publik tanpa sesi: null). */
  const tokenUser = (request: { headers(): Record<string, string> }) => {
    const bearer = request.headers().authorization?.replace(/^Bearer /, '') ?? ''
    try {
      const claims = JSON.parse(
        Buffer.from(bearer.split('.')[1] ?? '', 'base64url').toString(),
      ) as {
        sub?: string
      }
      return claims.sub ?? null
    } catch {
      return null
    }
  }
  const keyOf = (table: string) => (table === 'profiles' ? 'id' : 'user_id')
  const json = (route: Route, status: number, body?: unknown) =>
    route.fulfill({
      status,
      headers: CORS,
      contentType: 'application/json',
      body: body === undefined ? '' : JSON.stringify(body),
    })

  await page.route('https://challenges.cloudflare.com/**', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: FAKE_TURNSTILE }),
  )
  await page.route(`${FAKE_SUPABASE}/**`, async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const path = url.pathname
    if (path.startsWith('/auth/v1/') && request.method() === 'POST') {
      const grant = url.searchParams.get('grant_type')
      const checked =
        path === '/auth/v1/signup' || path === '/auth/v1/recover' || grant === 'password'
      const sent = checked
        ? (request.postDataJSON() as { gotrue_meta_security?: { captcha_token?: string } })
            .gotrue_meta_security?.captcha_token
        : undefined
      if (checked) captchas.push(sent ?? null)
      if (checked && captchaRequired && (!sent || captchas.indexOf(sent) < captchas.length - 1))
        return json(route, 400, {
          code: 'captcha_failed',
          error_code: 'captcha_failed',
          msg: 'captcha protection: request disallowed',
        })
    }
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS })

    if (path === '/auth/v1/authorize') {
      current = users.find((user) => user.provider === 'google') ?? null
      const back = new URL(url.searchParams.get('redirect_to') ?? '')
      back.searchParams.set('code', 'kode-google')
      return route.fulfill({ status: 302, headers: { location: back.toString() } })
    }
    if (path === '/auth/v1/token') {
      const grant = url.searchParams.get('grant_type')
      if (grant === 'id_token') {
        const body = request.postDataJSON() as {
          provider: string
          id_token: string
          nonce?: string
        }
        const claims = JSON.parse(
          Buffer.from(body.id_token.split('.')[1] ?? '', 'base64url').toString(),
        ) as { sub?: string; nonce?: string }
        const user = users.find((entry) => entry.id === claims.sub && entry.provider === 'google')
        const hashed = createHash('sha256')
          .update(body.nonce ?? '')
          .digest('hex')
        if (body.provider !== 'google' || !user || claims.nonce !== hashed)
          return json(route, 400, {
            code: 'bad_jwt',
            error_code: 'bad_jwt',
            msg: 'Nonces mismatch',
          })
        current = user
        return json(route, 200, session(user))
      }
      if (grant === 'password') {
        const body = request.postDataJSON() as { email: string; password: string }
        const user = users.find((entry) => entry.email === body.email)
        if (!user || user.password !== body.password)
          return json(route, 400, {
            code: 'invalid_credentials',
            error_code: 'invalid_credentials',
            msg: 'Invalid login credentials',
          })
        current = user
        return json(route, 200, session(user))
      }
      if (grant === 'pkce' && current) return json(route, 200, session(current))
      if (grant === 'refresh_token' && current) return json(route, 200, session(current))
      return json(route, 400, { code: 'bad_code_verifier', error_code: 'bad_code_verifier' })
    }
    if (path === '/auth/v1/recover') {
      const body = request.postDataJSON() as { email: string }
      recoveries.push(body.email)
      return json(route, 200, {})
    }
    if (path === '/auth/v1/user' && request.method() === 'PUT') {
      if (!current) return json(route, 401, {})
      const body = request.postDataJSON() as { password?: string; email?: string }
      if (body.password) current.password = body.password
      if (body.email) {
        if (nextEmailError) {
          const err = nextEmailError
          nextEmailError = null
          return json(route, err.status, { code: err.code, error_code: err.code, msg: err.msg })
        }
        if (users.some((u) => u.id !== current?.id && u.email === body.email))
          return json(route, 422, {
            code: 'email_exists',
            error_code: 'email_exists',
            msg: 'A user with this email address has already been registered',
          })
        emailChanges.push(body.email)
        return json(route, 200, { ...account(current), new_email: body.email })
      }
      return json(route, 200, account(current))
    }
    if (path === '/auth/v1/user')
      return current ? json(route, 200, account(current)) : json(route, 401, {})
    if (path === '/auth/v1/logout') {
      current = null
      return route.fulfill({ status: 204, headers: CORS })
    }

    if (path === '/rest/v1/rpc/admin_retention') {
      // Seperti fungsi di server: hanya admin yang dijawab, dan isinya angka agregat tanpa data pribadi.
      if (!current || !tables.admins.has(current.id))
        return json(route, 403, { code: '42501', message: 'not authorized' })
      return json(route, 200, {
        generated: '2026-10-29T00:00:00Z',
        accounts: 50,
        signups: [{ day: '2026-10-28', count: 5 }],
        retention: {
          d1: { eligible: 49, returned: 16 },
          d7: { eligible: 11, returned: 0 },
          d30: { eligible: 0, returned: 0 },
        },
        dau: 12,
        wau: 39,
        mau: 45,
        stopped: 3,
        stoppedAt: [{ lesson: 'u1-l2', count: 2 }],
      })
    }
    if (path === '/rest/v1/rpc/delete_account') {
      if (current) for (const table of Object.values(tables)) table.delete(current.id)
      return route.fulfill({ status: 204, headers: CORS })
    }
    if (path === '/rest/v1/rpc/announcement_done') {
      if (failWriteOnce.delete('announcement_done'))
        return json(route, 503, { code: 'PGRST000', message: 'Service unavailable' })
      announcementsDone.push(request.postDataJSON() as Row)
      return route.fulfill({ status: 204, headers: CORS })
    }
    if (path === '/rest/v1/rpc/announcement_votes')
      return votes
        ? json(route, 200, votes)
        : json(route, 404, { code: 'PGRST202', message: 'Could not find the function' })
    if (path === '/rest/v1/rpc/access_public') {
      requests.push('rpc/access_public')
      return access
        ? json(route, 200, { lockAt: access.lockAt, shop: access.shop })
        : json(route, 404, { code: 'PGRST202', message: 'Could not find the function' })
    }
    if (path === '/rest/v1/rpc/access_mine') return json(route, 200, access ?? null)
    if (path === '/rest/v1/rpc/purchase_mine') return json(route, 200, purchases)
    if (path === '/functions/v1/bayar') {
      payments.push(request.postDataJSON() as Row)
      return json(route, payAnswer.status, payAnswer.body)
    }
    if (path === '/rest/v1/rpc/email_signup_open') {
      return json(route, 200, true)
    }
    if (path === '/rest/v1/content_reports' && request.method() === 'POST') {
      // Seperti RLS di server: hanya pengguna yang masuk, dan user_id diisi dari sesinya.
      if (!current) return json(route, 401, { code: '42501', message: 'not authorized' })
      reports.push({ ...(request.postDataJSON() as Row), user_id: current.id })
      return route.fulfill({ status: 201, headers: CORS })
    }
    if (path === '/rest/v1/feedback' && request.method() === 'POST') {
      const body = request.postDataJSON() as Row
      feedbacks.push({
        id: `fb-${feedbacks.length + 1}`,
        created_at: new Date().toISOString(),
        user_id: current?.id ?? null,
        ...body,
      })
      return route.fulfill({ status: 201, headers: CORS })
    }
    if (path === '/rest/v1/feedback' && request.method() === 'GET') {
      const uid = tokenUser(request)
      if (!uid || !tables.admins.has(uid)) return json(route, 200, [])
      const sorted = [...feedbacks].sort((a, b) =>
        String(b.created_at ?? '').localeCompare(String(a.created_at ?? '')),
      )
      const range = request.headers().range ?? ''
      const match = /^(\d+)-(\d+)$/.exec(range)
      const offsetParam = url.searchParams.get('offset')
      const limitParam = url.searchParams.get('limit')
      const sliced =
        offsetParam !== null || limitParam !== null
          ? sorted.slice(
              Number(offsetParam ?? 0),
              limitParam !== null ? Number(offsetParam ?? 0) + Number(limitParam) : undefined,
            )
          : match
            ? sorted.slice(Number(match[1]), Number(match[2]) + 1)
            : sorted
      return json(route, 200, sliced)
    }
    if (path.startsWith('/rest/v1/')) requests.push(path.replace('/rest/v1/', ''))
    if (path === '/rest/v1/rpc/sync_pull' || path === '/rest/v1/rpc/sync_push') {
      if (noSyncFunctions)
        return json(route, 404, { code: 'PGRST202', message: 'Could not find the function' })
      if (latency) await new Promise((resolve) => setTimeout(resolve, latency))
      const owner = tokenUser(request)
      if (path.endsWith('sync_pull')) {
        const { p_uid: uid } = request.postDataJSON() as { p_uid: string }
        reads.push('profiles', 'progress', 'srs')
        if (
          ['admins', 'profiles', 'progress', 'srs'].filter((name) => rejectOnce.delete(name)).length
        )
          return json(route, 401, { code: 'PGRST303', message: 'JWT issued at future' })
        const own = (name: string) => (uid === owner ? (tables[name].get(uid) ?? null) : null)
        const profile = own('profiles')
        return json(route, 200, {
          admin: own('admins') !== null,
          profile: profile && { closet: {}, ...profile },
          progress: own('progress'),
          srs: own('srs'),
          announcement:
            announcement && !announcementsDone.some((row) => row.p_id === announcement?.id)
              ? announcement
              : null,
          ...(access && { access }),
          ...(eventPaused !== undefined && { eventPaused }),
        })
      }
      const body = request.postDataJSON() as { p_profile: Row; p_progress: Row; p_srs: Row }
      const parts = [
        ['profiles', body.p_profile],
        ['progress', body.p_progress],
        ['srs', body.p_srs],
      ] as const
      if (parts.filter(([name]) => failWriteOnce.delete(name)).length)
        return json(route, 503, { code: 'PGRST000', message: 'Service unavailable' })
      for (const [name, row] of parts) {
        const id = row[keyOf(name)] as string
        if (!owner || id !== owner) {
          denied.push({ table: name, owner: id, token: owner })
          return json(route, 403, { code: '42501', message: 'new row violates row-level security' })
        }
      }
      for (const [name, row] of parts) {
        const id = row[keyOf(name)] as string
        const existing = tables[name].get(id)
        tables[name].set(id, {
          ...existing,
          ...row,
          ...(name === 'profiles'
            ? { created_at: existing?.created_at ?? new Date().toISOString() }
            : {}),
        })
        writes.push({ table: name, row })
      }
      return route.fulfill({ status: 204, headers: CORS })
    }
    const table = path.replace('/rest/v1/', '')
    const rows = tables[table]
    if (!rows) return json(route, 404, {})
    if (latency) await new Promise((resolve) => setTimeout(resolve, latency))
    if (request.method() === 'GET') {
      reads.push(table)
      // Penolakan sesaat seperti PGRST303 dari server data tepat setelah token dibuat.
      if (rejectOnce.delete(table))
        return json(route, 401, { code: 'PGRST303', message: 'JWT issued at future' })
      const id = url.searchParams.get(keyOf(table))?.replace('eq.', '')
      // Seperti RLS di server: baris akun lain tidak terlihat (hasil kosong, bukan galat).
      const row = id && id === tokenUser(request) ? rows.get(id) : undefined
      // Kolom closet NOT NULL default '{}' di server: baris lama tanpa kolom itu terbaca kosong.
      return json(route, 200, row ? [table === 'profiles' ? { closet: {}, ...row } : row] : [])
    }
    if (request.method() === 'POST') {
      // Gangguan server sesaat: tulisan ini gagal dan tidak disimpan.
      if (failWriteOnce.delete(table))
        return json(route, 503, { code: 'PGRST000', message: 'Service unavailable' })
      const body = request.postDataJSON() as Row | Row[]
      const owner = tokenUser(request)
      for (const row of Array.isArray(body) ? body : [body]) {
        const id = row[keyOf(table)] as string
        // Seperti RLS di server: baris hanya boleh ditulis oleh pemiliknya.
        if (id !== owner) {
          denied.push({ table, owner: id, token: owner })
          return json(route, 403, { code: '42501', message: 'new row violates row-level security' })
        }
      }
      for (const row of Array.isArray(body) ? body : [body]) {
        const id = row[keyOf(table)] as string
        const existing = rows.get(id)
        rows.set(
          id,
          table === 'profiles'
            ? { ...existing, ...row, created_at: existing?.created_at ?? new Date().toISOString() }
            : { ...existing, ...row },
        )
        writes.push({ table, row })
      }
      return route.fulfill({ status: 201, headers: CORS })
    }
    return json(route, 405, {})
  })

  // Halaman login Google tiruan: langsung kembali dengan id_token berisi nonce dari permintaan.
  const google: URL[] = []
  await page.route('https://accounts.google.com/**', (route) => {
    const url = new URL(route.request().url())
    google.push(url)
    const user =
      users.find((entry) => entry.id === googleAs) ??
      users.find((entry) => entry.provider === 'google')
    const back = new URL(url.searchParams.get('redirect_uri') ?? '')
    const token = [
      base64url({ alg: 'RS256', typ: 'JWT' }),
      base64url({
        iss: 'https://accounts.google.com',
        aud: url.searchParams.get('client_id'),
        sub: user?.id,
        email: user?.email,
        name: user?.name,
        nonce: url.searchParams.get('nonce'),
      }),
      'sig',
    ].join('.')
    back.hash = new URLSearchParams({
      state: url.searchParams.get('state') ?? '',
      id_token: token,
      authuser: '0',
      prompt: 'consent',
    }).toString()
    return route.fulfill({ status: 302, headers: { location: back.toString() } })
  })

  return {
    tables,
    writes,
    reports,
    feedbacks,
    /** Email yang meminta tautan atur ulang kata sandi. */
    recoveries,
    captchas,
    /** Server menolak form email tanpa token baru, seperti captcha Supabase yang menyala. */
    requireCaptcha() {
      captchaRequired = true
    },
    /** Email baru yang diminta lewat updateUser({ email }). */
    emailChanges,
    google,
    denied,
    /** Permintaan ganti email berikutnya gagal sekali dengan kode galat Supabase tertentu. */
    failNextEmailChange(code: string, status = 422, msg = code) {
      nextEmailError = { status, code, msg }
    },
    /** Jeda jawaban tabel (ms), seperti jaringan lambat, supaya sinkron yang berjalan bisa tumpang-tindih. */
    setLatency(ms: number) {
      latency = ms
    },
    /** Akun Google yang dipilih di halaman Google tiruan berikutnya (bawaan: akun Google pertama). */
    chooseGoogle(id: string) {
      googleAs = id
    },
    reads,
    requests,
    announcementsDone,
    setAccess(row: Row | undefined) {
      access = row
    },
    pauseEvent(paused: boolean) {
      eventPaused = paused
    },
    setPurchases(rows: Row[]) {
      purchases = rows
    },
    /** Jawaban fungsi `bayar` berikutnya dan seterusnya. */
    answerPayment(status: number, body: Row) {
      payAnswer = { status, body }
    },
    payments,
    announce(row: Row | null) {
      announcement = row
    },
    /** Jumlah jawaban polling tanggal; tanpa ini server dianggap belum punya fungsinya. */
    setVotes(row: Row | null) {
      votes = row
    },
    /** Server belum punya fungsi sinkron: aplikasi harus kembali memakai tabelnya langsung. */
    withoutSyncFunctions() {
      noSyncFunctions = true
    },
    /** Tulisan berikutnya ke tabel ini gagal sekali (503). */
    failNextWrite(table: string) {
      failWriteOnce.add(table)
    },
    /** Permintaan baca berikutnya ke tabel ini ditolak sekali. */
    rejectNextRead(table: string) {
      rejectOnce.add(table)
    },
    seed(table: 'profiles' | 'progress' | 'srs' | 'admins', row: Row) {
      tables[table].set(row[keyOf(table)] as string, row)
    },
    seedFeedback(row: Row) {
      feedbacks.push(row)
    },
  }
}
