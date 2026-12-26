import { N2_RELEASED } from '../../src/domain/city.ts'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { accountState, seedAccount } from './accounts.ts'
import { expect, test } from './base.ts'
import {
  classifyVoiceClip,
  classifyVoicePack,
  VOICE_BUCKET_SET,
  VOICE_BUCKETS,
} from '../../scripts/voice/buckets.mjs'
import { hasLocalOriginSession, stripTrailingDotUrl } from '../../src/domain/canonicalHost.ts'
import {
  flushStaleVoiceReload,
  optionalChunk,
  reloadForMissingChunk,
  scheduleStaleVoiceReload,
} from '../../src/lib/staleVoiceReload.ts'
import { contentTranslator } from '../../src/services/local/contentLocale.ts'
import { newUser } from '../../src/services/local/defaults.ts'
import { initialState } from '../../src/services/local/store.ts'

test('audioService: sfx/haptics default aktif, wake() mengabaikan pointerdown, dan 歯 tidak dipetakan ke kana|わ', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const log = {
      unlockStarts: 0,
      oscStarts: 0,
      vibrations: [] as unknown[],
      sessionChanges: [] as string[],
    }
    ;(window as unknown as { __audioAudit: typeof log }).__audioAudit = log

    let sessionType = 'auto'
    Object.defineProperty(navigator, 'audioSession', {
      configurable: true,
      value: {
        get type() {
          return sessionType
        },
        set type(next: string) {
          sessionType = next
          log.sessionChanges.push(next)
        },
      },
    })
    Object.defineProperty(navigator, 'vibrate', {
      configurable: true,
      value: (pattern: unknown) => {
        log.vibrations.push(pattern)
        return true
      },
    })

    const origBufStart = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      if ((this.buffer?.length ?? 0) === 1) log.unlockStarts += 1
      return origBufStart.apply(this, args)
    }
    const origOscStart = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (...args) {
      log.oscStarts += 1
      return origOscStart.apply(this, args)
    }
  })

  // Simpan pengguna tamu dengan sfx/haptics kosong (tidak disetel) untuk menguji default !== false.
  const state = initialState()
  state.auth = { status: 'guest', provider: null }
  state.user = newUser(Date.now())
  state.user.onboarding = null
  const legacySettings = { autoAudio: false } as unknown as typeof state.user.settings
  state.user.settings = legacySettings
  await page.addInitScript((seeded) => {
    localStorage.setItem('atum:v1', JSON.stringify(seeded))
  }, state)

  const indexFetches: string[] = []
  page.on('request', (request) => {
    const url = request.url()
    if (
      (request.resourceType() === 'fetch' || request.resourceType() === 'script') &&
      (/assets\/voice\/index[^/]*\.json/.test(url) ||
        /voice-index(?:-|\/|%2F)/.test(url) ||
        /virtual:atum-voice-index/.test(url))
    )
      indexFetches.push(url)
  })

  await page.goto('/mulai')
  await expect(page.getByRole('button', { name: 'Mulai belajar', exact: true })).toBeVisible()
  await page.waitForTimeout(150)

  // Mengimpor voicePack tidak boleh langsung memicu unduhan index.json pada halaman /mulai.
  expect(indexFetches).toEqual([])

  // pointerdown bukan user activation yang sah di iOS Safari: tidak boleh mengunci unlock atau mengubah audioSession.
  await page.evaluate(() => {
    window.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
  })
  const afterPointerDown = await page.evaluate(
    () =>
      (window as unknown as { __audioAudit: { unlockStarts: number; sessionChanges: string[] } })
        .__audioAudit,
  )
  expect(afterPointerDown.unlockStarts).toBe(0)
  expect(afterPointerDown.sessionChanges).toEqual([])

  // Klik sah membuka AudioContext dengan buffer 1 sampel, tetapi belum mengubah audioSession.type sebelum play/music.
  await page.mouse.click(5, 5)
  const afterClick = await page.evaluate(
    () =>
      (window as unknown as { __audioAudit: { unlockStarts: number; sessionChanges: string[] } })
        .__audioAudit,
  )
  expect(afterClick.unlockStarts).toBeGreaterThanOrEqual(1)
  expect(afterClick.sessionChanges).toEqual([])

  // Default sfx/haptics yang kosong dianggap aktif (!== false), dan nonaktif bila eksplisit false.
  const result = await page.evaluate(async () => {
    const served = (path: string) => path
    const { audioService, resolveVoiceClip } = await import(
      served('/src/services/local/audioService.ts')
    )
    const { setVoiceIndex } = await import(served('/src/services/local/voicePack.ts'))
    const { itemsById } = await import(served('/src/services/local/contentService.ts'))
    const { kanjiGlyphReading } = await import(served('/src/domain/kanjiGlyph.ts'))
    const { coursePawWordId } = await import(served('/src/domain/pawCourse.ts'))
    const { store } = await import(served('/src/services/local/store.ts'))
    const log = (
      window as unknown as {
        __audioAudit: { oscStarts: number; vibrations: unknown[]; sessionChanges: string[] }
      }
    ).__audioAudit

    audioService.cue('done')
    const onDefault = {
      osc: log.oscStarts,
      vib: log.vibrations.length,
      sessions: [...log.sessionChanges],
    }

    store.setState((cur: { user: { settings: Record<string, unknown> } | null }) => ({
      ...cur,
      user: cur.user
        ? { ...cur.user, settings: { ...cur.user.settings, sfx: false, haptics: false } }
        : null,
    }))
    log.oscStarts = 0
    log.vibrations.length = 0
    audioService.cue('done')
    const onExplicitOff = {
      osc: log.oscStarts,
      vib: log.vibrations.length,
    }

    setVoiceIndex({
      speaker: 'test',
      clips: {
        'kana|は': [300, 0, 100],
        'kana|わ': [300, 100, 100],
        'kana|へ': [300, 200, 100],
        'kana|え': [300, 300, 100],
      },
    })
    const kanjiItem = itemsById['kanji:歯']
    const kanjiHa = kanjiItem?.audioText ?? ''
    const pawHa = itemsById[coursePawWordId('ha')]?.audioText ?? ''
    return {
      onDefault,
      onExplicitOff,
      kanjiHaReading: kanjiItem ? kanjiGlyphReading(kanjiItem) : '',
      clips: {
        toothKanji: resolveVoiceClip('歯'),
        particleHa: resolveVoiceClip('は'),
        kanaHa: resolveVoiceClip('は', false, 'kana'),
        particleHe: resolveVoiceClip('へ'),
        kanjiItem: resolveVoiceClip(kanjiHa),
        pawItem: resolveVoiceClip(pawHa),
      },
    }
  })

  expect(result.onDefault.vib).toBeGreaterThanOrEqual(1)
  expect(result.onDefault.osc).toBeGreaterThanOrEqual(1)
  expect(result.onDefault.sessions).toContain('playback')
  expect(result.onExplicitOff).toEqual({ osc: 0, vib: 0 })
  expect(result.kanjiHaReading).toBe('は')
  expect(result.clips.toothKanji).toEqual({ text: 'は', speaker: 'kana' })
  expect(result.clips.particleHa).toEqual({ text: 'わ', speaker: 'kana' })
  expect(result.clips.kanaHa).toEqual({ text: 'は', speaker: 'kana' })
  expect(result.clips.particleHe).toEqual({ text: 'え', speaker: 'kana' })
  expect(result.clips.kanjiItem).toEqual({ text: 'は', speaker: 'kana' })
  expect(result.clips.pawItem).toEqual({ text: 'は', speaker: 'kana' })
})

test('public/buku dan dist/buku hanya memuat PDF Paw yang sudah rilis; PDF N2 menunggu di tools/buku-paw/unreleased-n2', () => {
  const pdfs = (folder: string) =>
    existsSync(folder) ? readdirSync(folder).filter((name) => name.endsWith('.pdf')) : []
  const released = N2_RELEASED ? 264 : 168
  for (const folder of ['public/buku', 'dist/buku']) {
    expect(pdfs(folder)).toHaveLength(released)
    expect(existsSync(`${folder}/paw-01.pdf`)).toBe(true)
    expect(existsSync(`${folder}/paw-168.pdf`)).toBe(true)
    for (const paw of ['paw-169', 'paw-264'])
      expect(existsSync(`${folder}/${paw}.pdf`)).toBe(N2_RELEASED)
  }
  expect(pdfs('tools/buku-paw/unreleased-n2')).toHaveLength(N2_RELEASED ? 0 : 96)
})

test('worker.mjs: aset hilang di /assets/* dibalas 404 no-store, deep link HTML dapat / tanpa 307', async () => {
  const { default: worker } = (await import('../../worker.mjs' as string)) as {
    default: {
      fetch: (
        request: Request,
        env: { ASSETS: { fetch: (req: Request) => Promise<Response> } },
      ) => Promise<Response>
    }
  }
  let fetchedPath: string | null = null
  const env = {
    ASSETS: {
      async fetch(req: Request) {
        const pathname = new URL(req.url).pathname
        fetchedPath = pathname
        // Tiru html_handling bawaan Cloudflare Workers (auto-trailing-slash): `/index.html` dialihkan 307 ke `/`.
        if (pathname === '/index.html') {
          return new Response(null, { status: 307, headers: { Location: '/' } })
        }
        return new Response('<html>ok</html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
        })
      },
    },
  }
  const missingJs = await worker.fetch(new Request('https://atum.pet/assets/old-chunk.js'), env)
  expect(missingJs.status).toBe(404)
  expect(missingJs.headers.get('cache-control')).toBe('no-store')
  expect(missingJs.headers.get('x-content-type-options')).toBe('nosniff')
  expect(fetchedPath).toBeNull()

  const missingHead = await worker.fetch(
    new Request('https://atum.pet/assets/old-chunk.js', { method: 'HEAD' }),
    env,
  )
  expect(missingHead.status).toBe(404)
  expect(await missingHead.text()).toBe('')
  expect(missingHead.headers.get('cache-control')).toBe('no-store')
  expect(fetchedPath).toBeNull()

  const missingAssetHtml = await worker.fetch(
    new Request('https://atum.pet/assets/old.js', { headers: { Accept: 'text/html' } }),
    env,
  )
  expect(missingAssetHtml.status).toBe(404)
  expect(missingAssetHtml.headers.get('cache-control')).toBe('no-store')

  const spaHtml = await worker.fetch(
    new Request('https://atum.pet/dengar/paw-03?ref=share', {
      headers: { Accept: 'text/html,application/xhtml+xml' },
    }),
    env,
  )
  expect(spaHtml.status).toBe(200)
  expect(spaHtml.headers.get('location')).toBeNull()
  expect(fetchedPath).toBe('/')

  fetchedPath = null
  const spaNonHtml = await worker.fetch(
    new Request('https://atum.pet/belajar', { headers: { Accept: '*/*' } }),
    env,
  )
  expect(spaNonHtml.status).toBe(404)

  const missingDot = await worker.fetch(
    new Request('https://atum.pet/missing.txt', { headers: { Accept: 'text/html' } }),
    env,
  )
  expect(missingDot.status).toBe(404)
  expect(fetchedPath).toBeNull()

  const trailingApex = await worker.fetch(new Request('https://atum.pet./mulai?ref=share'), env)
  expect(trailingApex.status).toBe(301)
  expect(trailingApex.headers.get('location')).toBe('https://atum.pet/mulai?ref=share')
  expect(fetchedPath).toBeNull()

  const trailingDash = await worker.fetch(
    new Request('https://dashboard.atum.pet./progres?hari=90', { method: 'HEAD' }),
    env,
  )
  expect(trailingDash.status).toBe(301)
  expect(trailingDash.headers.get('location')).toBe('https://dashboard.atum.pet/progres?hari=90')

  const trailingPost = await worker.fetch(
    new Request('https://atum.pet./mulai', { method: 'POST' }),
    env,
  )
  expect(trailingPost.status).toBe(308)
  expect(trailingPost.headers.get('location')).toBe('https://atum.pet/mulai')
})

test('canonicalHost: stripTrailingDotUrl membuang titik belakang FQDN dan menahan redirect bila ada progres tamu lokal', () => {
  expect(stripTrailingDotUrl('https://atum.pet./mulai?ref=ig#atas')).toBe(
    'https://atum.pet/mulai?ref=ig#atas',
  )
  expect(stripTrailingDotUrl('https://atum.pet../belajar')).toBe('https://atum.pet/belajar')
  expect(stripTrailingDotUrl('https://dashboard.atum.pet./progres?hari=90')).toBe(
    'https://dashboard.atum.pet/progres?hari=90',
  )
  expect(stripTrailingDotUrl('http://localhost.:5173/belajar')).toBe(
    'http://localhost:5173/belajar',
  )
  expect(stripTrailingDotUrl('https://atum.pet/belajar')).toBeNull()
  expect(stripTrailingDotUrl('https://dashboard.atum.pet/progres')).toBeNull()
  expect(stripTrailingDotUrl('file:///index.html')).toBeNull()
  expect(stripTrailingDotUrl('https://./mulai')).toBeNull()

  expect(hasLocalOriginSession(null)).toBe(false)
  expect(hasLocalOriginSession('{invalid')).toBe(false)
  expect(hasLocalOriginSession(JSON.stringify({ auth: { status: 'signedOut' }, user: null }))).toBe(
    false,
  )
  expect(
    hasLocalOriginSession(
      JSON.stringify({ auth: { status: 'linked' }, user: { displayName: 'A' } }),
    ),
  ).toBe(true)
  expect(
    hasLocalOriginSession(
      JSON.stringify({ auth: { status: 'guest' }, user: { displayName: 'A' } }),
    ),
  ).toBe(true)

  // Uji skrip inline index.html langsung di VM: alihkan pengunjung baru/signed-out, tapi jangan putus sesi lokal (tamu maupun akun yang baru masuk di origin bertitik).
  const html = readFileSync('index.html', 'utf8')
  const inlineScript = /<script>([\s\S]*?)<\/script>/.exec(html)![1]!
  const runInline = (stored: string | null) => {
    let replaced: string | null = null
    runInNewContext(inlineScript, {
      URL,
      localStorage: { getItem: () => stored },
      document: { documentElement: { dataset: {} } },
      location: {
        protocol: 'https:',
        hostname: 'atum.pet.',
        href: 'https://atum.pet./mulai',
        replace: (next: string) => {
          replaced = next
        },
      },
    })
    return replaced
  }
  expect(runInline(null)).toBe('https://atum.pet/mulai')
  expect(runInline(JSON.stringify({ auth: { status: 'signedOut' }, user: null }))).toBe(
    'https://atum.pet/mulai',
  )
  expect(
    runInline(
      JSON.stringify({ auth: { status: 'linked' }, user: { settings: { theme: 'dark' } } }),
    ),
  ).toBeNull()
  expect(
    runInline(JSON.stringify({ auth: { status: 'guest' }, user: { settings: { theme: 'dark' } } })),
  ).toBeNull()
})

test('dist/sw.js precache memuat index-*.js dan index-*.css serta menolak TEXT/HTML dan voice-*.bin > 2 MB', async () => {
  const swBuilt = readFileSync('dist/sw.js', 'utf8')
  const swSource = readFileSync('public/sw.js', 'utf8')
  const cacheMatch = /const CACHE = 'atum-v3-([0-9a-f]{8})'/.exec(swBuilt)
  expect(cacheMatch).not.toBeNull()
  const match = /const PRECACHE = (\[[^\n]*\])/.exec(swBuilt)
  expect(match).not.toBeNull()
  const precache = JSON.parse(match![1]!) as string[]

  const html = readFileSync('dist/index.html', 'utf8')
  const expectedHash = createHash('sha256')
    .update(JSON.stringify(precache))
    .update('\0')
    .update(html)
    .update('\0')
    .update(swSource)
    .digest('hex')
    .slice(0, 8)
  expect(cacheMatch![1]).toBe(expectedHash)
  const entryJs = /<script[^>]+src="(\/assets\/index-[^"]+\.js)"/.exec(html)?.[1]
  const entryCss = /<link[^>]+href="(\/assets\/index-[^"]+\.css)"/.exec(html)?.[1]
  expect(entryJs).toBeTruthy()
  expect(entryCss).toBeTruthy()
  expect(precache).toContain(entryJs)
  expect(precache).toContain(entryCss)
  expect(precache.some((entry) => /^\/assets\/en-[^/]+\.js$/.test(entry))).toBe(true)
  expect(precache.some((entry) => entry.endsWith('.bin'))).toBe(false)

  // Uji handler fetch public/sw.js untuk TEXT/HTML huruf besar, paket suara > 2 MB, cache runtime terpisah,
  // dan fallback navigasi yang terkunci ke cache shell versi aktif.
  const stored: { cacheName: string; key: string }[] = []
  const matchCalls: { key: string; options?: { cacheName?: string } }[] = []
  const posted: unknown[] = []
  const pending: Promise<unknown>[] = []
  let fetchImpl: (req: { url: string }) => Promise<Response>
  const listeners = new Map<string, (event: unknown) => void>()
  runInNewContext(swSource, {
    URL,
    Response,
    self: {
      location: { origin: 'https://atum.test' },
      clients: {
        get: async () => ({
          postMessage: (msg: unknown) => posted.push(msg),
        }),
      },
      addEventListener: (type: string, fn: (event: unknown) => void) => listeners.set(type, fn),
    },
    caches: {
      open: async (cacheName: string) => ({
        put: async (key: string | { url: string }) => {
          stored.push({ cacheName, key: typeof key === 'string' ? key : key.url })
        },
        keys: async () => [],
        delete: async () => true,
      }),
      match: async (key: string | { url: string }, options?: { cacheName?: string }) => {
        matchCalls.push({ key: typeof key === 'string' ? key : key.url, options })
        return undefined
      },
    },
    fetch: (req: { url: string }) => fetchImpl(req),
  })
  const dispatchFetch = async (
    path: string,
    responseOrReject: Response | Error,
    mode: 'cors' | 'navigate' = 'cors',
  ) => {
    fetchImpl = async () => {
      if (responseOrReject instanceof Error) throw responseOrReject
      return responseOrReject
    }
    let result!: Promise<Response>
    listeners.get('fetch')!({
      clientId: 'client-1',
      request: {
        method: 'GET',
        headers: new Headers(),
        url: `https://atum.test${path}`,
        mode,
      },
      respondWith: (p: Promise<Response>) => {
        result = p
      },
      waitUntil: (p: Promise<unknown>) => {
        pending.push(p)
      },
    })
    const res = await result
    await Promise.all(pending.splice(0))
    return res
  }

  const htmlRes = await dispatchFetch(
    '/assets/chunk-abc.js',
    new Response('<html>stale</html>', { status: 200, headers: { 'Content-Type': 'TEXT/HTML' } }),
  )
  expect(htmlRes.type).toBe('error')
  expect(posted).toEqual([])

  // Aset suara (voice-*.bin / index-*.json) yang dibalas HTML tetap mengembalikan error tanpa dicache,
  // sekaligus memberi tahu tab lewat postMessage agar reload pemulihan tetap terpicu di balik SW.
  const staleVoiceRes = await dispatchFetch(
    '/assets/voice-0-abc.bin',
    new Response('<html>stale</html>', { status: 200, headers: { 'Content-Type': 'text/html' } }),
  )
  expect(staleVoiceRes.type).toBe('error')
  const staleIndexRes = await dispatchFetch(
    '/assets/index-abc.json',
    new Response('<html>stale</html>', { status: 200, headers: { 'Content-Type': 'text/html' } }),
  )
  expect(staleIndexRes.type).toBe('error')
  const staleSplitIndexRes = await dispatchFetch(
    '/assets/voice-index-core-abc.js',
    new Response('<html>stale</html>', { status: 200, headers: { 'Content-Type': 'text/html' } }),
  )
  expect(staleSplitIndexRes.type).toBe('error')
  const stale404VoiceRes = await dispatchFetch(
    '/assets/voice-0-old.bin',
    new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain' } }),
  )
  expect(stale404VoiceRes.status).toBe(404)
  expect(posted).toEqual([
    { type: 'atum:stale-voice-asset' },
    { type: 'atum:stale-voice-asset' },
    { type: 'atum:stale-voice-asset' },
    { type: 'atum:stale-voice-asset' },
  ])

  const bigVoice = await dispatchFetch(
    '/assets/voice-1-abc.bin',
    new Response(new Uint8Array(16), {
      status: 200,
      headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': '3000000' },
    }),
  )
  expect(bigVoice.status).toBe(200)
  expect(stored).toEqual([])

  const lazyChunk = await dispatchFetch(
    '/assets/chat-lazy-xyz.js',
    new Response('export default 1', {
      status: 200,
      headers: { 'Content-Type': 'application/javascript' },
    }),
  )
  expect(lazyChunk.status).toBe(200)
  expect(matchCalls.at(-1)).toEqual({
    key: 'https://atum.test/assets/chat-lazy-xyz.js',
    options: undefined,
  })
  expect(stored).toEqual([
    { cacheName: 'atum-runtime-v1', key: 'https://atum.test/assets/chat-lazy-xyz.js' },
  ])

  const offlineNav = await dispatchFetch('/belajar', new Error('offline'), 'navigate')
  expect(offlineNav.type).toBe('error')
  expect(matchCalls.at(-1)).toEqual({ key: '/', options: { cacheName: 'atum-v3' } })

  // Navigasi ke berkas .html statis tidak boleh menimpa salinan shell '/'.
  const storedBeforeHtml = stored.length
  const staticHtml = await dispatchFetch(
    '/licenses.html',
    new Response('<html>license</html>', {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
    }),
    'navigate',
  )
  expect(staticHtml.status).toBe(200)
  expect(stored.length).toBe(storedBeforeHtml)

  // Pembaruan yang gagal mengunduh aset wajib harus menolak install tanpa memanggil skipWaiting().
  const runInstall = async (responder: (path: string) => Promise<Response>) => {
    let skipped = false
    const swListeners = new Map<string, (event: unknown) => void>()
    const src = swSource.replace(
      'const PRECACHE = []',
      'const PRECACHE = ["/assets/app.js", "/assets/en-abc.js", "/assets/font.woff2"]',
    )
    runInNewContext(src, {
      URL,
      Response,
      self: {
        location: { origin: 'https://atum.test' },
        skipWaiting: () => {
          skipped = true
        },
        addEventListener: (type: string, fn: (event: unknown) => void) => swListeners.set(type, fn),
      },
      caches: {
        open: async () => ({ put: async () => undefined }),
      },
      fetch: (path: string) => responder(path),
    })
    let done!: Promise<unknown>
    swListeners.get('install')!({ waitUntil: (p: Promise<unknown>) => (done = p) })
    await done
    return skipped
  }

  await expect(
    runInstall(async (path) =>
      path === '/assets/app.js'
        ? new Response('<html>bad</html>', {
            status: 200,
            headers: { 'Content-Type': 'text/html' },
          })
        : path === '/'
          ? new Response('<html>ok</html>', {
              status: 200,
              headers: { 'Content-Type': 'text/html' },
            })
          : new Response('ok', {
              status: 200,
              headers: { 'Content-Type': 'application/javascript' },
            }),
    ),
  ).rejects.toThrow()

  await expect(
    runInstall(async (path) =>
      path === '/assets/en-abc.js'
        ? Promise.reject(new Error('offline'))
        : path === '/'
          ? new Response('<html>ok</html>', {
              status: 200,
              headers: { 'Content-Type': 'text/html' },
            })
          : new Response('ok', {
              status: 200,
              headers: { 'Content-Type': 'application/javascript' },
            }),
    ),
  ).rejects.toThrow()

  const skippedWhenOptionalFails = await runInstall(async (path) =>
    path === '/assets/font.woff2' || path.startsWith('/icons/')
      ? Promise.reject(new Error('offline'))
      : path === '/'
        ? new Response('<html>ok</html>', { status: 200, headers: { 'Content-Type': 'text/html' } })
        : new Response('ok', {
            status: 200,
            headers: { 'Content-Type': 'application/javascript' },
          }),
  )
  expect(skippedWhenOptionalFails).toBe(true)

  // Jika aset wajib gagal, '/' tidak boleh ikut tersimpan, dan activate menghapus cache versi/hash lama.
  const putKeys: string[] = []
  const deletedCaches: string[] = []
  const swEvents = new Map<string, (event: unknown) => void>()
  const versionedSrc = readFileSync('public/sw.js', 'utf8')
    .replace("const CACHE = 'atum-v3'", "const CACHE = 'atum-v3-cafebabe'")
    .replace('const PRECACHE = []', 'const PRECACHE = ["/assets/app.js", "/assets/en-abc.js"]')
  runInNewContext(versionedSrc, {
    URL,
    Response,
    self: {
      location: { origin: 'https://atum.test' },
      skipWaiting: () => undefined,
      clients: { claim: async () => undefined },
      addEventListener: (type: string, fn: (event: unknown) => void) => swEvents.set(type, fn),
    },
    caches: {
      open: async () => ({
        put: async (key: string) => {
          putKeys.push(key)
        },
      }),
      keys: async () => [
        'atum-v2',
        'atum-v3',
        'atum-v3-deadbeef',
        'atum-v3-cafebabe',
        'atum-runtime-v1',
        'atum-voice-clips-v1',
      ],
      delete: async (key: string) => {
        deletedCaches.push(key)
        return true
      },
    },
    fetch: async (path: string) =>
      path === '/assets/app.js'
        ? Promise.reject(new Error('offline'))
        : new Response('<html>ok</html>', {
            status: 200,
            headers: { 'Content-Type': 'text/html' },
          }),
  })
  let installDone!: Promise<unknown>
  swEvents.get('install')!({ waitUntil: (p: Promise<unknown>) => (installDone = p) })
  await expect(installDone).rejects.toThrow()
  expect(putKeys).not.toContain('/')
  expect(deletedCaches).toContain('atum-v3-cafebabe')
  deletedCaches.length = 0
  let activateDone!: Promise<unknown>
  swEvents.get('activate')!({ waitUntil: (p: Promise<unknown>) => (activateDone = p) })
  await activateDone
  expect(deletedCaches.sort()).toEqual(['atum-v2', 'atum-v3', 'atum-v3-deadbeef'])
})

test('vercel.json, public/_headers, dan public/manifest.webmanifest aman dan CSP selaras dengan index.html', () => {
  const vercel = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
    redirects: {
      source: string
      destination: string
      has?: { type: string; value: string }[]
      missing?: { type: string; value: string }[]
    }[]
    headers: { source: string; headers: { key: string; value: string }[] }[]
  }
  const toApex = vercel.redirects.find((r) => r.destination.includes('https://atum.pet'))
  expect(toApex).toBeTruthy()
  const guardedByHas = toApex?.has?.some((c) => c.type === 'host' && c.value !== 'atum.pet')
  const guardedByMissing = toApex?.missing?.some((c) => c.type === 'host' && c.value === 'atum.pet')
  expect(Boolean(guardedByHas || guardedByMissing)).toBe(true)

  const headersFile = readFileSync('public/_headers', 'utf8')
  const cspMatch = /Content-Security-Policy:\s*(.+)/.exec(headersFile)
  expect(cspMatch).not.toBeNull()
  const cfCsp = cspMatch![1]!.trim()

  const html = readFileSync('index.html', 'utf8')
  expect(html).toMatch(/<html\b[^>]*\btranslate="no"/)
  expect(html).toMatch(/<html\b[^>]*\bclass="[^"]*\bnotranslate\b/)
  expect(html).toContain('<meta name="google" content="notranslate" />')
  const inlineScript = /<script>([\s\S]*?)<\/script>/.exec(html)?.[1]
  expect(inlineScript).toBeTruthy()
  const digest = createHash('sha256').update(inlineScript!, 'utf8').digest('base64')
  expect(cfCsp).toContain(`'sha256-${digest}'`)

  const vercelAll = vercel.headers.find((h) => h.source === '/(.*)')?.headers ?? []
  const byKey = new Map(vercelAll.map((h) => [h.key, h.value]))
  expect(byKey.get('Content-Security-Policy')).toBe(cfCsp)
  for (const key of [
    'Strict-Transport-Security',
    'X-Content-Type-Options',
    'X-Frame-Options',
    'Referrer-Policy',
    'Permissions-Policy',
  ]) {
    expect(byKey.has(key), `vercel.json harus menyertakan ${key}`).toBe(true)
  }

  expect(headersFile).toMatch(/\/build-info\.json\s+Cache-Control:\s*no-cache/)
  expect(headersFile).toMatch(/\/assets\/\*\s+Cache-Control:\s*public, max-age=31536000, immutable/)

  const manifest = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8')) as {
    description: string
  }
  expect(manifest.description).toContain('JLPT N3')
  expect(manifest.description).not.toContain('JLPT N4')
})

test('contentLocale fallback string kosong dan batas lazy loading bukuPaw/voicePack/Admin', () => {
  const tr = contentTranslator({ Kosong: '', Ada: 'Present' })
  expect(tr.gloss({ meaning: 'Kosong' }).meaning).toBe('Kosong')
  expect(tr.gloss({ meaning: 'Ada' }).meaning).toBe('Present')

  const bukuPawSrc = readFileSync('src/domain/bukuPaw.ts', 'utf8')
  expect(bukuPawSrc).not.toMatch(/^import\s+.*bukuPawManifest\.json/m)

  const voicePackSrc = readFileSync('src/services/local/voicePack.ts', 'utf8')
  expect(voicePackSrc).not.toMatch(/export\s+const\s+voiceReady[^=]*=\s*ensureVoiceIndex\s*\(/)

  const graph = JSON.parse(readFileSync('node_modules/.cache/atum/chunk-graph.json', 'utf8')) as {
    chunks: { file: string; entry: boolean; facade: string | null; imports: string[] }[]
  }
  const byFile = new Map(graph.chunks.map((c) => [c.file, c]))
  const adminFiles = new Set<string>()
  const visit = (file: string) => {
    if (adminFiles.has(file)) return
    adminFiles.add(file)
    for (const next of byFile.get(file)?.imports ?? []) visit(next)
  }
  for (const chunk of graph.chunks) {
    if (
      chunk.entry ||
      /AdminDashboardApp\.tsx$|src[\\/]app[\\/]NormalApp\.tsx$/.test(chunk.facade ?? '')
    )
      visit(chunk.file)
  }
  expect([...adminFiles].some((file) => /voicePack/.test(file))).toBe(false)
  const entryFiles = new Set(graph.chunks.filter((c) => c.entry).map((c) => c.file))
  for (const file of adminFiles) {
    const code = readFileSync(`dist/${file}`, 'utf8')
    // Bahasa boot (PR #372, localeService) sengaja membaca localStorage.getItem('atum:v1') !== null;
    // pastikan store penuh (atum:sync) tetap tidak terbawa ke entri maupun potongan admin/NormalApp.
    if (!entryFiles.has(file) && !/localeService/.test(file)) {
      expect(code, `${file} tidak boleh memuat atum:v1`).not.toContain('atum:v1')
    }
    expect(code, `${file} tidak boleh memuat atum:sync`).not.toContain('atum:sync')
    expect(code, `${file} tidak boleh memuat bukuPawManifest`).not.toContain('bukuPawManifest')
  }
})

test('kamus EN lazy tetap bisa memuat latsol saat ember gagal luring lalu pulih saat daring', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem('atum:lang', 'en')
  })
  let block = true
  let hits = 0
  await page.route(/en-dict(?:-|\/|%2F)latsol-n5/, (route) => {
    hits += 1
    if (block) return route.abort('internetdisconnected')
    return route.continue()
  })
  await page.goto('/')
  const offline = await page.evaluate(async () => {
    const path = '/src/services/local/contentService.ts'
    const { contentService } = await import(/* @vite-ignore */ path)
    const data = await contentService.getLatsol('N5')
    const sample = data.pools.tatabahasa?.[0]
    return {
      count: data.pools.tatabahasa?.length ?? 0,
      hasWhy: Boolean(sample?.why),
      whyEn: sample?.whyEn,
    }
  })
  expect(hits).toBeGreaterThanOrEqual(1)
  expect(offline.count).toBeGreaterThan(0)
  expect(offline.hasWhy).toBe(true)
  expect(offline.whyEn).toBeUndefined()

  block = false
  const online = await page.evaluate(async () => {
    const path = '/src/services/local/contentService.ts'
    const { contentService } = await import(/* @vite-ignore */ path)
    const data = await contentService.getLatsol('N5')
    const sample = data.pools.tatabahasa?.[0]
    return { count: data.pools.tatabahasa?.length ?? 0, whyEn: sample?.whyEn }
  })
  expect(online.count).toBeGreaterThan(0)
  expect(Boolean(online.whyEn)).toBe(true)
})

test('audioService: mem-prime HTMLAudioElement blob, fallback saat AudioContext tertahan, dan event stale asset', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const plays: string[] = []
    let staleEvents = 0
    ;(window as unknown as { __mediaPlays: string[]; __staleVoiceEvents: number }).__mediaPlays =
      plays
    ;(
      window as unknown as { __mediaPlays: string[]; __staleVoiceEvents: number }
    ).__staleVoiceEvents = 0
    window.addEventListener('atum:stale-voice-asset', () => {
      staleEvents += 1
      ;(window as unknown as { __staleVoiceEvents: number }).__staleVoiceEvents = staleEvents
    })
    HTMLMediaElement.prototype.play = function () {
      plays.push(this.src)
      return Promise.resolve()
    }
    // Simulasikan AudioContext yang selalu tertahan di 'suspended' (seperti iOS WKWebView setelah async).
    Object.defineProperty(AudioContext.prototype, 'state', {
      configurable: true,
      get: () => 'suspended',
    })
    AudioContext.prototype.resume = () => new Promise<void>(() => {})
  })

  await page.goto('/mulai')
  await expect(page.getByRole('button', { name: 'Mulai belajar', exact: true })).toBeVisible()
  await page.mouse.click(5, 5)
  expect(
    await page.evaluate(() => (window as unknown as { __mediaPlays: string[] }).__mediaPlays),
  ).toEqual([])

  await page.evaluate(async () => {
    const served = (p: string) => p
    const { audioService } = await import(served('/src/services/local/audioService.ts'))
    const { ensureVoiceIndex } = await import(served('/src/services/local/voicePack.ts'))
    await ensureVoiceIndex()
    audioService.play('い', { speaker: 'kana' })
  })

  await expect
    .poll(() =>
      page.evaluate(() => (window as unknown as { __mediaPlays: string[] }).__mediaPlays.length),
    )
    .toBeGreaterThanOrEqual(2)
  const plays = await page.evaluate(
    () => (window as unknown as { __mediaPlays: string[] }).__mediaPlays,
  )
  expect(plays.every((src) => src.startsWith('blob:'))).toBe(true)

  // Respons text/html pada voice-*.bin saat online memicu event atum:stale-voice-asset.
  await page.route('**/voice-*.bin*', (route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html>' }),
  )
  await page.evaluate(async () => {
    await caches.delete('atum-voice-clips-v1')
    const served = (p: string) => p
    const { clipRawBytes } = await import(served('/src/services/local/voicePack.ts'))
    await clipRawBytes('かさ', false)
  })
  expect(
    await page.evaluate(
      () => (window as unknown as { __staleVoiceEvents: number }).__staleVoiceEvents,
    ),
  ).toBeGreaterThanOrEqual(1)

  // Respons 404 pada voice-*.bin (dari worker.mjs untuk aset hilang) juga memicu atum:stale-voice-asset.
  const before404 = await page.evaluate(
    () => (window as unknown as { __staleVoiceEvents: number }).__staleVoiceEvents,
  )
  await page.unroute('**/voice-*.bin*')
  await page.route('**/voice-*.bin*', (route) =>
    route.fulfill({ status: 404, contentType: 'text/plain', body: 'Not found' }),
  )
  await page.evaluate(async () => {
    await caches.delete('atum-voice-clips-v1')
    const served = (p: string) => p
    const { clipRawBytes } = await import(served('/src/services/local/voicePack.ts'))
    await clipRawBytes('かさ', false)
  })
  expect(
    await page.evaluate(
      () => (window as unknown as { __staleVoiceEvents: number }).__staleVoiceEvents,
    ),
  ).toBeGreaterThan(before404)
})

test('audioService: membuat ulang AudioContext dan mengklaim ulang audioSession setelah kembali dari aplikasi lain', async ({
  page,
}) => {
  await page.addInitScript(() => {
    type FakeCtx = {
      id: number
      state: string
      closed: boolean
      resumeCalls: number
      setState: (next: string) => void
    }
    const instances: FakeCtx[] = []
    const sessionChanges: string[] = []
    let interruptedEvents = 0
    let sessionType = 'auto'
    let visibility: DocumentVisibilityState = 'visible'

    window.addEventListener('atum:audio-interrupted', () => {
      interruptedEvents += 1
    })

    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => visibility,
    })
    Object.defineProperty(navigator, 'audioSession', {
      configurable: true,
      value: {
        get type() {
          return sessionType
        },
        set type(next: string) {
          sessionType = next
          sessionChanges.push(next)
        },
      },
    })
    Object.defineProperty(navigator, 'userAgent', {
      configurable: true,
      get: () =>
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
    })
    HTMLMediaElement.prototype.play = function () {
      return Promise.resolve()
    }

    const RealAudioContext = window.AudioContext
    window.AudioContext = new Proxy(RealAudioContext, {
      construct(target, args) {
        const ctx = Reflect.construct(target, args) as AudioContext
        const listeners = new Set<EventListener>()
        const record: FakeCtx = {
          id: instances.length,
          state: 'running',
          closed: false,
          resumeCalls: 0,
          setState: (next: string) => {
            record.state = next
            for (const fn of listeners) fn.call(ctx, new Event('statechange'))
          },
        }
        instances.push(record)
        Object.defineProperty(ctx, 'state', {
          configurable: true,
          get: () => record.state,
        })
        const origAdd = ctx.addEventListener.bind(ctx)
        ctx.addEventListener = ((type: string, listener: EventListenerOrEventListenerObject) => {
          if (type === 'statechange' && typeof listener === 'function') listeners.add(listener)
          return origAdd(type, listener)
        }) as AudioContext['addEventListener']
        ctx.resume = () => {
          record.resumeCalls += 1
          if (record.state === 'suspended') record.state = 'running'
          return Promise.resolve()
        }
        const origClose = ctx.close.bind(ctx)
        ctx.close = () => {
          record.closed = true
          record.state = 'closed'
          return origClose()
        }
        return ctx
      },
    })
    ;(
      window as unknown as {
        __switchAudit: {
          instances: FakeCtx[]
          sessionChanges: string[]
          readonly interruptedEvents: number
          setVisibility: (next: DocumentVisibilityState) => void
        }
      }
    ).__switchAudit = {
      instances,
      sessionChanges,
      get interruptedEvents() {
        return interruptedEvents
      },
      setVisibility: (next) => {
        visibility = next
        document.dispatchEvent(new Event('visibilitychange'))
      },
    }
  })

  await page.goto('/mulai')
  await expect(page.getByRole('button', { name: 'Mulai belajar', exact: true })).toBeVisible()
  await page.mouse.click(5, 5)
  const initial = await page.evaluate(
    () =>
      (window as unknown as { __switchAudit: { instances: unknown[] } }).__switchAudit.instances
        .length,
  )
  expect(initial).toBe(1)

  // Putar satu klip dulu supaya audioSession berada di 'playback' sebelum keluar aplikasi.
  await page.evaluate(async () => {
    const served = (p: string) => p
    const { audioService } = await import(served('/src/services/local/audioService.ts'))
    const { ensureVoiceIndex } = await import(served('/src/services/local/voicePack.ts'))
    await ensureVoiceIndex()
    audioService.play('い', { speaker: 'kana' })
  })

  // Skenario 1: pindah ke aplikasi lain + statechange 'interrupted'. Kembali ke tab tidak boleh resume() di luar gestur.
  // Saat disembunyikan sesi dilepas ke 'auto' supaya iOS tidak menampilkan atum di Dynamic Island.
  const released = await page.evaluate(() => {
    const audit = (
      window as unknown as {
        __switchAudit: {
          instances: { setState: (s: string) => void }[]
          sessionChanges: string[]
          setVisibility: (v: DocumentVisibilityState) => void
        }
      }
    ).__switchAudit
    audit.sessionChanges.length = 0
    audit.setVisibility('hidden')
    const changes = [...audit.sessionChanges]
    audit.instances[0]!.setState('interrupted')
    audit.setVisibility('visible')
    // iOS kadang tetap melaporkan 'playback' setelah kembali walau sesinya sudah turun.
    ;(navigator as unknown as { audioSession: { type: string } }).audioSession.type = 'playback'
    audit.sessionChanges.length = 0
    return changes
  })
  expect(released).toContain('auto')

  const beforeTap = await page.evaluate(() => {
    const audit = (
      window as unknown as {
        __switchAudit: { instances: { closed: boolean; resumeCalls: number }[] }
      }
    ).__switchAudit
    return {
      count: audit.instances.length,
      firstClosed: audit.instances[0]!.closed,
    }
  })
  expect(beforeTap).toEqual({ count: 1, firstClosed: false })

  // Ketukan pertama setelah kembali menutup konteks lama yang terganggu dan membuat AudioContext baru.
  await page.mouse.click(5, 5)
  const afterTap1 = await page.evaluate(() => {
    const audit = (
      window as unknown as {
        __switchAudit: { instances: { closed: boolean }[] }
      }
    ).__switchAudit
    return {
      count: audit.instances.length,
      firstClosed: audit.instances[0]!.closed,
    }
  })
  expect(afterTap1).toEqual({ count: 2, firstClosed: true })

  // play() berikutnya harus mengklaim ulang audioSession ('auto' -> 'playback') meski properti sempat terbaca 'playback'.
  await page.evaluate(async () => {
    const served = (p: string) => p
    const { audioService } = await import(served('/src/services/local/audioService.ts'))
    audioService.play('い', { speaker: 'kana' })
  })
  const reclaimed = await page.evaluate(
    () =>
      (window as unknown as { __switchAudit: { sessionChanges: string[] } }).__switchAudit
        .sessionChanges,
  )
  expect(reclaimed.slice(0, 2)).toEqual(['auto', 'playback'])

  // Skenario 2: iOS zombi — tab kembali dari latar belakang sambil melaporkan state tetap 'running'.
  await page.evaluate(() => {
    const audit = (
      window as unknown as {
        __switchAudit: { setVisibility: (v: DocumentVisibilityState) => void }
      }
    ).__switchAudit
    audit.setVisibility('hidden')
    audit.setVisibility('visible')
  })
  await page.mouse.click(5, 5)
  const afterTap2 = await page.evaluate(() => {
    const audit = (
      window as unknown as {
        __switchAudit: { instances: { closed: boolean }[]; interruptedEvents: number }
      }
    ).__switchAudit
    return {
      count: audit.instances.length,
      secondClosed: audit.instances[1]!.closed,
      interrupted: audit.interruptedEvents,
    }
  })
  expect(afterTap2.count).toBe(3)
  expect(afterTap2.secondClosed).toBe(true)
  expect(afterTap2.interrupted).toBeGreaterThanOrEqual(2)
})

test('staleVoiceReload: menunda muat ulang di tengah sesi aktif dan menyalakannya saat keluar ke rute aman', () => {
  let reloads = 0
  const reload = () => {
    reloads += 1
  }
  expect(scheduleStaleVoiceReload('/pelajaran/paw-01', reload)).toBe(false)
  expect(reloads).toBe(0)
  expect(flushStaleVoiceReload('/ujian/simulasi-n5')).toBe(false)
  expect(reloads).toBe(0)
  expect(flushStaleVoiceReload('/belajar')).toBe(true)
  expect(reloads).toBe(1)
  expect(flushStaleVoiceReload('/belajar')).toBe(false)
  expect(reloads).toBe(1)
  expect(scheduleStaleVoiceReload('/ujian/jlpt', reload)).toBe(true)
  expect(reloads).toBe(2)
})

test('potongan kode hilang: pelengkap menunggu sesi selesai, potongan wajib memuat ulang langsung', async () => {
  let reloads = 0
  let path = '/pelajaran/paw-08'
  // Meniru Vite: event terkirim dulu, baru errornya sampai ke pemanggil.
  const missing = () => {
    const error = new Error('Failed to fetch dynamically imported module')
    reloadForMissingChunk(
      error,
      () => path,
      () => (reloads += 1),
    )
    return Promise.reject(error)
  }
  const settle = () => new Promise((resolve) => setTimeout(resolve, 10))

  await expect(optionalChunk(missing)).rejects.toThrow('Failed to fetch')
  await settle()
  expect(reloads).toBe(0)
  expect(flushStaleVoiceReload('/belajar')).toBe(true)
  expect(reloads).toBe(1)

  await expect(missing()).rejects.toThrow('Failed to fetch')
  await settle()
  expect(reloads).toBe(2)

  path = '/belajar'
  await expect(optionalChunk(missing)).rejects.toThrow('Failed to fetch')
  await settle()
  expect(reloads).toBe(3)
})

test('voicePack: tetap menyimpan potongan klip paket > 2 MB ke Cache Storage saat origin mengabaikan Range', async ({
  page,
}) => {
  await page.goto('/mulai')
  await expect(page.getByRole('button', { name: 'Mulai belajar', exact: true })).toBeVisible()

  const syntheticSize = 2_200_000
  const pack0Ranges: (string | undefined)[] = []
  await page.route('**/voice-*.bin*', async (route) => {
    const req = route.request()
    const url = req.url()
    if (url.includes('?import')) return route.continue()
    const headers = { ...req.headers() }
    const isPack0 = /\/voice-0(?:-[^/?]+)?\.bin(?:\?|$)/.test(url)
    if (isPack0) pack0Ranges.push(headers.range ?? headers.Range)
    delete headers.range
    delete headers.Range
    if (isPack0) {
      await route.fulfill({
        status: 200,
        contentType: 'application/octet-stream',
        body: Buffer.alloc(syntheticSize),
      })
      return
    }
    await route.continue({ headers })
  })
  const beforeKeys = await page.evaluate(async () => {
    await caches.delete('atum-voice-clips-v1')
    const served = (p: string) => p
    const { ensureVoiceBuckets, setVoiceIndex, clipRawBytes } = await import(
      served('/src/services/local/voicePack.ts')
    )
    await ensureVoiceBuckets(['core'])
    // Paket 300 (<= 512 KB) membalas 200 utuh untuk permintaan Range -> menandai originIgnoresRange.
    await clipRawBytes('い', false, 'kana')
    const cache = await caches.open('atum-voice-clips-v1')
    const before = (await cache.keys()).length
    // Semua paket asli kini <= 512 KB, jadi uji jalur paket > 2 MB memakai indeks sintetis pada URL paket 0.
    setVoiceIndex({
      speaker: 'test',
      clips: {
        テストおおきい: [0, 0, 128],
        テスト末尾: [0, 2_199_900, 100],
      },
    })
    await clipRawBytes('テストおおきい', false)
    return before
  })
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const cache = await caches.open('atum-voice-clips-v1')
        return (await cache.keys()).length
      }),
    )
    .toBeGreaterThan(beforeKeys)
  expect(pack0Ranges).toEqual([undefined])
})

test('audioService: statechange interrupted di tengah decode jatuh ke HTMLAudioElement blob tanpa menjatuhkan pemutaran', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const mediaPlays: string[] = []
    let triggerEnded: (() => void) | null = null
    let webAudioStarts = 0
    let decodeStarted = 0
    let finishDecode: (() => void) | null = null
    const instances: { state: string; setState: (next: string) => void }[] = []

    HTMLMediaElement.prototype.play = function () {
      triggerEnded = () => this.onended?.(new Event('ended'))
      mediaPlays.push(this.src)
      return Promise.resolve()
    }
    const origStart = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      if ((this.buffer?.length ?? 0) > 1) webAudioStarts += 1
      return origStart.apply(this, args)
    }

    const RealAudioContext = window.AudioContext
    window.AudioContext = new Proxy(RealAudioContext, {
      construct(target, args) {
        const ctx = Reflect.construct(target, args) as AudioContext
        const listeners = new Set<EventListener>()
        const record = {
          state: 'running',
          setState(next: string) {
            record.state = next
            for (const fn of listeners) fn.call(ctx, new Event('statechange'))
          },
        }
        instances.push(record)
        Object.defineProperty(ctx, 'state', {
          configurable: true,
          get: () => record.state,
        })
        const origAdd = ctx.addEventListener.bind(ctx)
        ctx.addEventListener = ((type: string, listener: EventListenerOrEventListenerObject) => {
          if (type === 'statechange' && typeof listener === 'function') listeners.add(listener)
          return origAdd(type, listener)
        }) as AudioContext['addEventListener']
        ctx.decodeAudioData = () => {
          decodeStarted += 1
          return new Promise<AudioBuffer>((resolve) => {
            finishDecode = () => resolve(ctx.createBuffer(1, 240, 24000))
          })
        }
        return ctx
      },
    })
    ;(
      window as unknown as {
        __midDecode: {
          mediaPlays: string[]
          instances: typeof instances
          readonly webAudioStarts: number
          readonly decodeStarted: number
          resolveDecode: () => void
          endLastAudio: () => void
        }
      }
    ).__midDecode = {
      mediaPlays,
      instances,
      get webAudioStarts() {
        return webAudioStarts
      },
      get decodeStarted() {
        return decodeStarted
      },
      resolveDecode() {
        finishDecode?.()
      },
      endLastAudio() {
        triggerEnded?.()
      },
    }
  })

  await page.goto('/mulai')
  await expect(page.getByRole('button', { name: 'Mulai belajar', exact: true })).toBeVisible()
  await page.mouse.click(5, 5)

  await page.evaluate(async () => {
    const served = (p: string) => p
    const { ensureVoiceBuckets } = await import(served('/src/services/local/voicePack.ts'))
    await ensureVoiceBuckets(['core'])
    const { audioService } = await import(served('/src/services/local/audioService.ts'))
    audioService.play('あ', { speaker: 'kana' })
  })

  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as unknown as { __midDecode: { decodeStarted: number } }).__midDecode
            .decodeStarted,
      ),
    )
    .toBeGreaterThanOrEqual(1)

  const playsBefore = await page.evaluate(() => {
    const audit = (
      window as unknown as {
        __midDecode: {
          mediaPlays: string[]
          instances: { setState: (next: string) => void }[]
          resolveDecode: () => void
        }
      }
    ).__midDecode
    const count = audit.mediaPlays.length
    // Interupsi di dalam halaman (tab tetap visible): sessionEpoch naik tanpa memicu silence().
    audit.instances[0]!.setState('interrupted')
    audit.resolveDecode()
    return count
  })

  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as unknown as { __midDecode: { mediaPlays: string[] } }).__midDecode.mediaPlays
            .length,
      ),
    )
    .toBeGreaterThan(playsBefore)

  const after = await page.evaluate(async () => {
    const audit = (
      window as unknown as {
        __midDecode: {
          mediaPlays: string[]
          webAudioStarts: number
          endLastAudio: () => void
        }
      }
    ).__midDecode
    const served = (p: string) => p
    const { audioService } = await import(served('/src/services/local/audioService.ts'))
    await new Promise((resolve) => setTimeout(resolve, 0))
    const speakingBeforeEnd = audioService.isSpeaking()
    audit.endLastAudio()
    return {
      plays: [...audit.mediaPlays],
      webAudioStarts: audit.webAudioStarts,
      speakingBeforeEnd,
      speakingAfterEnd: audioService.isSpeaking(),
    }
  })
  expect(after.webAudioStarts).toBe(0)
  expect(after.plays.at(-1)?.startsWith('blob:')).toBe(true)
  expect(after.plays.at(-1)).not.toBe(after.plays[0])
  expect(after.speakingBeforeEnd).toBe(true)
  expect(after.speakingAfterEnd).toBe(false)
})

test('voicePack: seluruh voice-*.bin <= 520 KB (<= 2 MB SW) dan semua klip index.json masuk ember valid', () => {
  const voiceDir = 'src/assets/voice'
  const index = JSON.parse(readFileSync(`${voiceDir}/index.json`, 'utf8')) as {
    clips: Record<string, [number, number, number]>
  }
  const packSizes = new Map<number, number>()
  for (const name of readdirSync(voiceDir)) {
    const match = /^voice-(\d+)\.bin$/.exec(name)
    if (!match) continue
    packSizes.set(Number(match[1]), statSync(`${voiceDir}/${name}`).size)
  }
  const maxClipByPack = new Map<number, number>()
  const entries = Object.entries(index.clips)
  expect(entries.length).toBeGreaterThan(0)
  // Kumpulkan temuan ke array lalu panggil expect() sekali agar tidak memicu ratusan ribu step IPC Playwright.
  const problems: string[] = []
  for (const [key, [pack, offset, length]] of entries) {
    const size = packSizes.get(pack)
    if (size === undefined) {
      problems.push(`paket voice-${pack}.bin hilang untuk ${key}`)
      continue
    }
    if (offset < 0 || length <= 0 || offset + length > size) {
      problems.push(`rentang tidak valid [${offset}, ${length}] (ukuran ${size}) untuk ${key}`)
    }
    if (!VOICE_BUCKET_SET.has(classifyVoicePack(pack))) {
      problems.push(`ember tidak valid untuk paket ${pack}`)
    }
    maxClipByPack.set(pack, Math.max(maxClipByPack.get(pack) ?? 0, length))
  }
  for (const [pack, size] of packSizes) {
    if (size > 2 * 1024 * 1024) problems.push(`voice-${pack}.bin melebihi batas SW 2 MB (${size})`)
    const ceiling = Math.max(520 * 1024, maxClipByPack.get(pack) ?? 0)
    if (size > ceiling) problems.push(`voice-${pack}.bin melebihi batas ${ceiling} B (${size})`)
  }
  expect(problems.slice(0, 20)).toEqual([])
  expect(VOICE_BUCKET_SET.has(classifyVoiceClip('me|おだいじに', 40))).toBe(true)
  expect(classifyVoiceClip('me|おだいじに', 40)).toBe('hiroshima')
})

test('paw-05..07: drill L06 "Temannya tiga orang." memakai token "三人" utuh di ember fukuoka', () => {
  type Drill = { key: string; meaning?: { id?: string }; tokens?: string[] }
  type PawFile = { steps: { exercises: Drill[] }[] }
  // Pasca penyeimbangan sesi PR #376 (OLD_CAP = 2) dan regenerasi klip suara (tahap 2 Hiroshima),
  // kunci urut drill dan jumlah kemunculan L06 dapat bergeser (3 -> 2 -> 1); pastikan kalimat ini tetap
  // muncul minimal sekali di paw-05..07 dan setiap kemunculannya menjaga token "三人" utuh.
  let matched = 0
  for (const file of ['content/paw-05.json', 'content/paw-06.json', 'content/paw-07.json']) {
    const paw = JSON.parse(readFileSync(file, 'utf8')) as PawFile
    const drills = paw.steps
      .flatMap((step) => step.exercises)
      .filter((exercise) => exercise.meaning?.id === 'Temannya tiga orang.' && exercise.tokens)
    matched += drills.length
    for (const drill of drills) {
      const tokens = drill.tokens!
      expect(tokens, `${file}:${drill.key}`).toContain('三人')
      const hasSplit = tokens.some((token, index) => token === '三' && tokens[index + 1] === '人')
      expect(hasSplit, `${file}:${drill.key}`).toBe(false)
    }
  }
  expect(matched).toBeGreaterThanOrEqual(1)
  const index = JSON.parse(readFileSync('src/assets/voice/index.json', 'utf8')) as {
    clips: Record<string, [number, number, number]>
  }
  const clip = index.clips['三人']
  expect(clip).toBeTruthy()
  expect(classifyVoiceClip('三人', clip![0])).toBe('fukuoka')
})

test('voicePack: build produksi memuat voice-index-*.js langsung tanpa pembungkus vite:preloadError', () => {
  const assetsDir = 'dist/assets'
  if (!existsSync(assetsDir)) return
  const files = readdirSync(assetsDir)
  const indexChunks = files.filter((name) => /^voice-index-[a-z0-9]+-[^.]+\.js$/.test(name))
  expect(indexChunks.length).toBe(VOICE_BUCKETS.length)
  const loaderChunk = files.find((name) => {
    if (!name.endsWith('.js') || name.startsWith('voice-index-')) return false
    const text = readFileSync(`${assetsDir}/${name}`, 'utf8')
    return text.includes('voice-index-core-') && text.includes('voice-index-fukuoka-')
  })
  expect(loaderChunk).toBeTruthy()
  const code = readFileSync(`${assetsDir}/${loaderChunk}`, 'utf8')
  expect(code).not.toMatch(/=>\s*import\([^)]*voice-index-/)
  const coreChunk = indexChunks.find((name) => name.startsWith('voice-index-core-'))!
  const coreCode = readFileSync(`${assetsDir}/${coreChunk}`, 'utf8')
  expect(coreCode).toMatch(/export\s*\{[^}]*\bclips\b[^}]*\}/)
  expect(coreCode).toMatch(/export\s*\{[^}]*\burls\b[^}]*\}/)
  expect(coreCode).toMatch(/export\s*\{[^}]*\bspeaker\b[^}]*\}/)
})

test('useDueReview: pengguna baru di /kana tanpa ulangan jatuh tempo tidak mengunduh ember voice-index', async ({
  page,
}) => {
  const fetched: string[] = []
  page.on('request', (request) => {
    const url = request.url()
    if (/voice-index(?:-|\/|%2F)|virtual:atum-voice-index/.test(url)) fetched.push(url)
  })
  const state = accountState('new')
  delete state.progress.kana
  state.srs.items = {}
  await seedAccount(page, state)
  await page.goto('/kana')
  await expect(
    page.getByRole('button', { name: 'Sudah hafal? Tes lewati kana', exact: true }),
  ).toBeVisible()
  await page.waitForTimeout(500)
  expect(fetched).toEqual([])
})

test('useDueReview: /kana dengan ulangan kana jatuh tempo hanya memuat ember core', async ({
  page,
}) => {
  const fetched: string[] = []
  page.on('request', (request) => {
    const url = request.url()
    if (/voice-index(?:-|\/|%2F)|virtual:atum-voice-index/.test(url)) fetched.push(url)
  })
  const state = accountState('new')
  delete state.progress.kana
  state.srs.items = { 'kana:hira:a': { lvl: 1, due: Date.now() - 60_000, ok: 1, ng: 0, last: 0 } }
  await seedAccount(page, state)
  await page.goto('/kana')
  await expect(
    page.getByRole('button', { name: 'Sudah hafal? Tes lewati kana', exact: true }),
  ).toBeVisible()
  await expect.poll(() => fetched.some((url) => url.includes('core'))).toBe(true)
  await page.waitForTimeout(300)
  expect(fetched.some((url) => !url.includes('core'))).toBe(false)
})

test('adminDashboard: onSessionChange membuang hasil resolveSession lama yang datang terlambat', async ({
  page,
}) => {
  await page.goto('/mulai')
  const seen = await page.evaluate(async () => {
    const served = (p: string) => p
    const { createCloudAdminDashboard } = (await import(
      served('/src/services/supabase/adminDashboard.ts')
    )) as typeof import('../../src/services/supabase/adminDashboard.ts')
    let emit: ((event: string, session: unknown) => void) | null = null
    let resolveAdmin: ((value: unknown) => void) | null = null
    const fakeSupabase = {
      auth: {
        onAuthStateChange(cb: (event: string, session: unknown) => void) {
          emit = cb
          return { data: { subscription: { unsubscribe() {} } } }
        },
        async getSession() {
          return { data: { session: null } }
        },
      },
      from() {
        return {
          select() {
            return {
              eq() {
                return {
                  maybeSingle() {
                    return new Promise((resolve) => {
                      resolveAdmin = resolve
                    })
                  },
                }
              },
            }
          },
        }
      },
    }
    const service = createCloudAdminDashboard(fakeSupabase as never)
    const states: string[] = []
    const unsub = service.onSessionChange((s) => states.push(s.status))
    emit!('SIGNED_IN', { user: { id: 'u1', email: 'a@atum.pet' } })
    await new Promise((r) => setTimeout(r, 20))
    // Sign out datang sebelum query admins pertama selesai.
    emit!('SIGNED_OUT', null)
    await new Promise((r) => setTimeout(r, 20))
    resolveAdmin!({ data: { user_id: 'u1' }, error: null })
    await new Promise((r) => setTimeout(r, 20))
    unsub()
    return states
  })
  expect(seen).toEqual(['signedOut'])
})
