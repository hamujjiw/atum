import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { orderAnswerText } from '../../src/domain/answers.ts'
import { gradeClosest } from '../../src/domain/chatTyping.ts'
import { emptyCloset } from '../../src/domain/closet.ts'
import type { CitySign, Item, OrderQuestion } from '../../src/domain/content.ts'
import { visibleCitySigns } from '../../src/domain/kanjiAvailability.ts'
import { letterAddressee } from '../../src/domain/letters.ts'
import { migrateN524Paw, type V13MigrationTable } from '../../src/domain/migrateV13.ts'
import { gradePaw02Write, paw02, type Paw02Write } from '../../src/domain/paw02.ts'
import {
  gradeCoursePawWrite,
  type CoursePaw,
  type CoursePawWrite,
} from '../../src/domain/pawCourse.ts'
import { kanjiMeaningPrompt } from '../../src/domain/kanjiMeaningAudio.ts'
import { CURRICULUM_VERSION } from '../../src/domain/progressModel.ts'
import { kanjiReadingMap } from '../../src/domain/readingLetters.ts'
import { scopeSvgIds } from '../../src/components/ui/costumes25d/helpers.ts'
import { clampDisplayName, sanitizeAppState } from '../../src/domain/stateSafety.ts'
import { mergeAccountState, mergeAttempts } from '../../src/domain/syncMerge.ts'
import {
  isAdminCheckSettled,
  markAdminCheckSettled,
  resetAdminCheck,
} from '../../src/services/local/adminCheck.ts'
import { newUser } from '../../src/services/local/defaults.ts'
import { initialState, migrate } from '../../src/services/local/store.ts'
import type { AppState } from '../../src/services/types.ts'
import itemsJson from '../../content/items.json' with { type: 'json' }
import paw52Json from '../../content/paw-52.json' with { type: 'json' }
import signsJson from '../../content/signs.json' with { type: 'json' }
import v13Json from '../../content/migrations/n5-24paw-v13.json' with { type: 'json' }
import { t as enStrings } from '../../src/strings/en.ts'

const makeAccount = (change: (state: AppState) => void): AppState => {
  const state = initialState()
  state.user = newUser(1000)
  state.user.closet = emptyCloset(4)
  change(state)
  return state
}

test('domain: paw write grading handles trailing n/nn and Latin tokens when accepted', () => {
  const synthetic: CoursePawWrite = {
    key: 't-nomimasen',
    kind: 'write',
    target: 'neg',
    words: [],
    prompt: { id: 'tidak minum', en: 'do not drink' },
    example: 'のみません',
    accept: ['^(?:のみ|飲)ません$'],
  }
  expect(gradeCoursePawWrite(synthetic, 'nomimasen')).toBe('correct')
  expect(gradeCoursePawWrite(synthetic, 'nomimasenn')).toBe('correct')
  expect(gradeCoursePawWrite(synthetic, 'のみませn')).toBe('correct')
  expect(gradeCoursePawWrite(synthetic, 'のみませnn')).toBe('correct')

  const paw52 = paw52Json as unknown as CoursePaw
  const wifi = paw52.steps
    .flatMap((step) => step.exercises)
    .find(
      (ex): ex is CoursePawWrite =>
        ex.kind === 'write' && ex.accept.some((pattern) => pattern.includes('Wi-Fi')),
    )
  expect(wifi).toBeDefined()
  expect(gradeCoursePawWrite(wifi!, 'このカフェは静かだしWi-Fiもあるし便利です')).toBe('correct')

  const usj: CoursePawWrite = {
    key: 't-usj',
    kind: 'write',
    target: 'place',
    words: [],
    prompt: { id: 'pergi ke USJ', en: 'go to USJ' },
    example: 'USJにいきます',
    accept: ['^(?:USJ|ゆーえすじぇー)に(?:いき|行)ます$'],
  }
  expect(gradeCoursePawWrite(usj, 'USJにいきます')).toBe('correct')

  const ask = paw02.steps
    .flatMap((step) => step.exercises)
    .find((ex): ex is Paw02Write => ex.kind === 'write' && ex.target === 'ask')
  expect(ask).toBeDefined()
  expect(ask!.predicate).toBe('teacher')
  expect(gradePaw02Write(ask!, 'せんせいですか')).toBe('correct')
  expect(gradePaw02Write(ask!, 'senseidesuka')).toBe('correct')
})

test('domain: orderAnswerText, kanjiReadingMap, migrateN524Paw, chatTyping, letters, signs, syncMerge', () => {
  const q = (tokens: string[]): OrderQuestion => ({
    id: 'o1',
    type: 'L06',
    items: [],
    prompt: { id: '' },
    tokens,
  })
  expect(orderAnswerText(q(['学生', 'ですか？']))).toBe('学生ですか？')
  expect(orderAnswerText(q(['学生', 'ですか']))).toBe('学生ですか？')
  expect(orderAnswerText(q(['学生', 'です。']))).toBe('学生です。')
  expect(orderAnswerText(q(['すごい！']))).toBe('すごい！')
  expect(orderAnswerText(q(['これ', 'は', '本', 'です']))).toBe('これは本です。')
  expect(
    orderAnswerText(q(['息子', 'が', '合格', 'したときは、どんなに', 'うれしかった', 'ことか'])),
  ).toBe('息子が合格したときは、どんなにうれしかったことか。')
  expect(orderAnswerText(q(['命', 'は、なんと', '大切', 'なことか']))).toBe(
    '命は、なんと大切なことか。',
  )
  expect(orderAnswerText(q(['明日', 'は', '資料室', 'が', '休み', 'だとか']))).toBe(
    '明日は資料室が休みだとか。',
  )

  const readings = kanjiReadingMap([
    { type: 'kanji', jp: '込', kun: '-こ.む' },
    { type: 'kanji', jp: '仮', on: '-' },
  ])
  expect(readings.get('込')).toEqual(['こ'])
  expect(readings.get('仮')).toEqual([])

  const table = v13Json as V13MigrationTable
  const v12 = makeAccount((state) => {
    state.user!.contentVersion = 12
    const entry = { completedAt: 500, bestAccuracy: 0.9, timesCompleted: 1, sessionsDone: 1 }
    state.progress.lessons['ngobrol-paw-40'] = entry
    state.progress.lessons['cerita-paw-40'] = entry
    state.progress.units['rumah:paw-40'] = { status: 'completed', testScore: 1 }
    state.srs.words = { 'vocab:paw-40:testword': { lvl: 2, due: 900, ok: 2, ng: 0, last: 500 } }
  })
  const migrated = migrateN524Paw(v12, table)
  const mappedPaw = table.oldToNew['paw-40']?.[0] ?? 'paw-40'
  expect(mappedPaw).not.toBe('paw-40')
  expect(migrated.progress.lessons[`ngobrol-${mappedPaw}`]?.completedAt).toBe(500)
  expect(migrated.progress.lessons[`cerita-${mappedPaw}`]?.completedAt).toBe(500)
  expect(migrated.progress.units[`rumah:${mappedPaw}`]?.status).toBe('completed')
  expect(migrated.srs.words?.[`vocab:${mappedPaw}:testword`]?.lvl).toBe(2)

  expect(
    gradeClosest('ありがとうございます', [
      { text: 'ありがとうございます', reading: 'ありがとうございます' },
    ]).level,
  ).toBe('exact')
  expect(
    gradeClosest('毎日勉強します', [
      { text: '毎日勉強します', reading: 'まいにちべんきょうします' },
    ]).level,
  ).toBe('exact')

  expect(letterAddressee('Atum')).toBe('アトム')
  expect(letterAddressee('Atum', 'atum', 'Rina')).toBe('リナ')
  expect(letterAddressee('Atum', 'atum')).toBe('あなた')
  expect(letterAddressee('constructor')).toBe('あなた')

  const dict = Object.fromEntries((itemsJson as unknown as Item[]).map((item) => [item.id, item]))
  const allSigns = (signsJson as unknown as { signs: CitySign[] }).signs
  const publicSigns = visibleCitySigns(allSigns, dict, false)
  const adminSigns = visibleCitySigns(allSigns, dict, true)
  expect(adminSigns.length).toBeGreaterThan(publicSigns.length)
  for (const hidden of ['静岡駅', '東京駅', '青葉城']) {
    expect(publicSigns.some((sign) => sign.jp === hidden)).toBe(false)
  }

  const item = { at: 1000, from: 'shop' as const, price: 150 }
  const mine = makeAccount((state) => {
    state.user!.closet = { ...emptyCloset(4), owned: { ramen: item }, spent: 150 }
    delete state.user!.settings.catName
    delete state.user!.settings.resetNotice
  })
  const theirs = makeAccount((state) => {
    state.user!.closet = { ...emptyCloset(4), owned: { ramen: item }, spent: 150 }
    state.user!.settings.catName = 'Tama'
    state.user!.settings.resetNotice = 999
  })
  const merged = mergeAccountState(mine, theirs, {
    preferMine: true,
    base: { xp: 0, lessons: 0, earned: 0, spent: 0 },
  })
  expect(merged.user?.closet?.spent).toBe(150)
  // Perangkat lama yang belum pernah menerima catName (undefined) tidak menghapus nama tersimpan.
  expect(merged.user?.settings.catName).toBe('Tama')
  expect(merged.user?.settings.resetNotice).toBeUndefined()

  const cleared = makeAccount((state) => {
    state.user!.settings.catName = ''
  })
  expect(mergeAccountState(cleared, theirs, { preferMine: true }).user?.settings.catName).toBe('')

  expect(enStrings.paw01.identity('Indonesian person')).toBe('I am an Indonesian person.')
  expect(enStrings.paw01.deny('Indonesian person')).toBe('I am not an Indonesian person.')
  expect(enStrings.paw01.identity('student')).toBe('I am a student.')
})

test('routes: direct URL bypasses blocked for non-admin on locked and N2 routes', async ({
  page,
}) => {
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  await seedAccount(page, state)

  for (const url of [
    '/ujian-tahap/10012',
    '/lompat-tahap/10002',
    '/ulangan-unit/paw-169?lompat=1',
    '/ujian-tahap/1012',
  ]) {
    await page.goto(url)
    await expect(page.getByRole('button', { name: 'Kembali ke peta' }), url).toBeVisible()
    await expect(page.getByRole('button', { name: /Mulai bagian|Periksa/ }), url).toHaveCount(0)
  }
})

test('runtime: RouteError renders cleanly when a lazy route fails to load', async ({ page }) => {
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  await seedAccount(page, state)
  await page.addInitScript(() => {
    sessionStorage.setItem('atum:reload-after-deploy', String(Date.now()))
  })
  await page.route(/LatsolRoute/, (route) => route.abort())

  await page.goto('/ujian/latsol/n5/kosakata')
  await expect(page.getByText('Unexpected Application Error!')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Muat ulang|Reload/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Kembali ke beranda|Back to home/ })).toBeVisible()
})

test('runtime: boot retry shows Indonesian copy, error code, and clears app caches on reload', async ({
  page,
}) => {
  let block = true
  await page.route(/NormalApp/, (route) => (block ? route.abort() : route.continue()))
  await page.addInitScript(() => {
    localStorage.setItem('atum:v1', JSON.stringify({ user: { name: 'Rina' } }))
    sessionStorage.setItem('atum:reload-after-deploy', String(Date.now()))
  })

  await page.goto('/mulai')
  await expect(page.getByText('Gagal memuat halaman atum.')).toBeVisible()
  await expect(page.locator('[data-boot-error-code]')).toHaveAttribute(
    'data-boot-error-code',
    /^(chunk|TypeError|unknown)$/,
  )

  await page.evaluate(async () => {
    await caches.open('atum-v3-deadbeef')
    await caches.open('atum-runtime-v1')
    await caches.open('atum-voice-clips-v1')
  })

  block = false
  await page.getByRole('button', { name: 'Muat ulang', exact: true }).click()
  await expect(page.getByText('Gagal memuat halaman atum.')).toHaveCount(0)
  await expect(page.locator('button, a').first()).toBeVisible()
  await expect.poll(() => new URL(page.url()).searchParams.has('_r')).toBe(false)

  const state = await page.evaluate(async () => ({
    caches: (await caches.keys()).sort(),
    hasProgress: localStorage.getItem('atum:v1') !== null,
  }))
  expect(state.caches).not.toContain('atum-v3-deadbeef')
  expect(state.caches).not.toContain('atum-runtime-v1')
  expect(state.caches).toContain('atum-voice-clips-v1')
  expect(state.hasProgress).toBe(true)
})

test('runtime: manual boot retry with two tabs keeps active SW offline startup working', async ({
  browser,
}) => {
  const { createServer } = await import('node:http')
  const { existsSync, readFileSync } = await import('node:fs')
  const { extname, join, resolve } = await import('node:path')
  const distDir = resolve('dist')
  expect(existsSync(join(distDir, 'sw.js'))).toBe(true)
  const mime: Record<string, string> = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.webmanifest': 'application/manifest+json',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.woff2': 'font/woff2',
  }
  let blockNormalApp = false
  const server = createServer((req, res) => {
    const pathname = new URL(req.url ?? '/', 'http://127.0.0.1').pathname
    if (blockNormalApp && /\/assets\/NormalApp-/.test(pathname)) {
      res.writeHead(503, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' })
      res.end('unavailable')
      return
    }
    const candidate = resolve(distDir, pathname.replace(/^\/+/, ''))
    const hasExt = Boolean(extname(pathname))
    const target =
      candidate.startsWith(distDir) && existsSync(candidate) && hasExt
        ? candidate
        : join(distDir, 'index.html')
    res.writeHead(200, {
      'Content-Type': mime[extname(target)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
    })
    res.end(readFileSync(target))
  })
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('Failed to bind static server')
  const origin = `http://127.0.0.1:${address.port}`
  const context = await browser.newContext({ serviceWorkers: 'allow' })
  try {
    const tab1 = await context.newPage()
    await tab1.addInitScript(() => {
      localStorage.setItem('atum:v1', JSON.stringify({ user: { name: 'Rina' } }))
    })
    await tab1.goto(`${origin}/mulai`)
    await tab1.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    await tab1.reload()
    await expect
      .poll(() => tab1.evaluate(() => Boolean(navigator.serviceWorker.controller)))
      .toBe(true)

    const beforeCaches = await tab1.evaluate(async () => {
      await caches.open('atum-v3-stale000')
      const runtime = await caches.open('atum-runtime-v1')
      await runtime.put('/assets/__stale-sentinel__.js', new Response('old'))
      await caches.open('atum-voice-clips-v1')
      return (await caches.keys()).sort()
    })
    const activeCache = beforeCaches.find((k) => /^atum-v\d+-/.test(k) && k !== 'atum-v3-stale000')
    expect(activeCache).toBeTruthy()

    const tab2 = await context.newPage()
    // Hapus NormalApp dari cache aktif lalu blokir jaringan agar tab 2 memicu layar gagal muat dan repair SW teruji.
    const removedKey = await tab1.evaluate(async (name) => {
      const cache = await caches.open(name)
      const hit = (await cache.keys()).find((req) => /\/assets\/NormalApp-/.test(req.url))
      if (hit) await cache.delete(hit)
      return hit?.url ?? null
    }, activeCache!)
    expect(removedKey).toBeTruthy()
    blockNormalApp = true
    await tab2.addInitScript(() => {
      sessionStorage.setItem('atum:reload-after-deploy', String(Date.now()))
    })
    await tab2.goto(`${origin}/mulai`)
    await expect(tab2.getByText('Gagal memuat halaman atum.')).toBeVisible()

    blockNormalApp = false
    await tab2.getByRole('button', { name: 'Muat ulang', exact: true }).click()
    await expect(tab2.getByText('Gagal memuat halaman atum.')).toHaveCount(0)
    await expect(tab2.locator('button, a').first()).toBeVisible()

    const after = await tab1.evaluate(async () => {
      const keys = (await caches.keys()).sort()
      const hasSentinel = keys.includes('atum-runtime-v1')
        ? Boolean(
            await (await caches.open('atum-runtime-v1')).match('/assets/__stale-sentinel__.js'),
          )
        : false
      return { keys, hasSentinel }
    })
    expect(after.keys).toContain(activeCache!)
    expect(after.keys).toContain('atum-voice-clips-v1')
    expect(after.keys).not.toContain('atum-v3-stale000')
    expect(after.hasSentinel).toBe(false)

    await context.setOffline(true)
    const tab3 = await context.newPage()
    await tab3.goto(`${origin}/mulai`)
    await expect(tab3.getByText(/Gagal memuat halaman atum|Could not finish loading/)).toHaveCount(
      0,
    )
    await expect(tab3.locator('button, a').first()).toBeVisible()
  } finally {
    await context.close()
    await new Promise<void>((r) => server.close(() => r()))
  }
})

test('guest quota: KanaStage retry blocked after first lesson', async ({ page }) => {
  const state = accountState('new')
  delete state.progress.kana
  state.progress.guestLessonUsed = false
  await seedAccount(page, state)

  await page.goto('/persiapan-kana/belajar/hira-basic')
  await page.getByRole('button', { name: 'Cek bagian ini' }).click()
  await page.getByRole('button', { name: 'Lanjut' }).click()
  for (let i = 0; i < 20; i += 1) {
    const retry = page.getByRole('button', { name: 'Tes ulang bagian ini' })
    if (await retry.isVisible()) break
    await page.getByRole('button', { name: 'Aku belum tahu' }).click()
  }
  await page.getByRole('button', { name: 'Tes ulang bagian ini' }).click()
  await expect(page.getByRole('dialog', { name: 'Simpan progresmu' })).toBeVisible()
})

test('guest quota: LetterOffer prompts login for guest after first lesson', async ({ page }) => {
  const now = Date.now()
  const state = accountState('new', now)
  state.progress.guestLessonUsed = true
  state.progress.units['tahap-4-ujian'] = { status: 'completed', testScore: 1 }
  state.progress.lessons['paw-08:palm'] = {
    completedAt: now,
    bestAccuracy: 1,
    timesCompleted: 1,
    sessionsDone: 1,
  }
  await seedAccount(page, state)

  await page.goto('/belajar')
  await page.getByRole('button', { name: 'Buka surat' }).click()
  await expect(page.getByRole('dialog', { name: 'Simpan progresmu' })).toBeVisible()
})

test('storage: corrupt atum:prefs and atum:v1 recover without crash', async ({ page }) => {
  const errors: Error[] = []
  page.on('pageerror', (err) => errors.push(err))

  for (const [key, value] of [
    ['atum:prefs', 'null'],
    ['atum:prefs', '{"adminAllLearned":{}}'],
    ['atum:v1', '{"auth":null}'],
  ] as const) {
    await page.goto('/')
    await page.evaluate(
      ({ key, value }) => {
        localStorage.clear()
        localStorage.setItem('atum:lang', 'id')
        localStorage.setItem(key, value)
      },
      { key, value },
    )
    await page.goto('/mulai')
    await expect(page.locator('#root')).not.toBeEmpty()
    await expect(page.getByText('Unexpected Application Error!')).toHaveCount(0)
  }
  expect(errors).toEqual([])
})

test('splash: plays on / and /mulai for signed-in users, skips for signed-out, and does not block AppTour', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false })
  })

  await page.goto('/')
  await expect(page).toHaveURL(/\/mulai$/)
  await expect(page.locator('[data-splash]')).toHaveCount(0)

  await page.goto('/mulai')
  await expect(page.locator('[data-splash]')).toHaveCount(0)

  const state = accountState('new')
  delete state.user!.settings.tourSeen
  await seedAccount(page, state)

  await page.goto('/')
  await expect(page.locator('[data-splash]')).toBeVisible({ timeout: 2000 })
  await expect(page.locator('[data-tour-overlay]')).toBeVisible({ timeout: 6000 })

  // Akun yang sudah masuk dan membuka /mulai langsung dialihkan ke /belajar, jadi Splash tetap diputar.
  await page.goto('/mulai')
  await expect(page.locator('[data-splash]')).toBeVisible({ timeout: 2000 })
  await expect(page).toHaveURL(/\/belajar$/)
})

test('sanitizeAppState preserves flash high scores and unverified linked hidden city', () => {
  const validUnits = new Set(['f-u1'])
  const input = makeAccount((state) => {
    state.auth = { status: 'linked', provider: 'google', uid: 'admin-1' }
    state.user!.onboarding = {
      reason: 'kerja',
      dailyGoal: 2,
      kana: 'both',
      startUnit: 'paw-169',
      completedAt: 1000,
    }
    state.user!.settings.city = 'shizuoka'
    state.user!.settings.arrivals = ['fukuoka', 'shizuoka']
    state.progress.placement = { result: 'paw-169', takenAt: 1000 }
    state.progress.lessons = {
      kilat: { completedAt: 1000, bestAccuracy: 18, timesCompleted: 2, sessionsDone: 1 },
      'kilat-hira': { completedAt: 1000, bestAccuracy: 42.9, timesCompleted: 1, sessionsDone: 1 },
      'kilat-kata': { completedAt: 1000, bestAccuracy: -3, timesCompleted: 1, sessionsDone: 1 },
      'kilat-kanji': { completedAt: 1000, bestAccuracy: 27, timesCompleted: 3, sessionsDone: 1 },
      'paw-01:one': { completedAt: 1000, bestAccuracy: 5, timesCompleted: 1, sessionsDone: 1 },
    }
  })

  const unverified = sanitizeAppState(input, validUnits, 2000)
  expect(unverified.progress.lessons.kilat?.bestAccuracy).toBe(18)
  expect(unverified.progress.lessons['kilat-hira']?.bestAccuracy).toBe(42)
  expect(unverified.progress.lessons['kilat-kata']?.bestAccuracy).toBe(0)
  expect(unverified.progress.lessons['kilat-kanji']?.bestAccuracy).toBe(27)
  expect(unverified.progress.lessons['paw-01:one']?.bestAccuracy).toBe(1)
  expect(unverified.user!.settings.city).toBe('shizuoka')
  expect(unverified.user!.settings.arrivals).toEqual(['fukuoka', 'shizuoka'])
  expect(unverified.user!.onboarding?.startUnit).toBe('paw-169')
  expect(unverified.progress.placement?.result).toBe('paw-169')

  const nonAdmin = sanitizeAppState(
    { ...input, auth: { status: 'linked', provider: 'google', uid: 'user-1', admin: false } },
    validUnits,
    2000,
  )
  expect(nonAdmin.user!.settings.city).toBe('fukuoka')
  expect(nonAdmin.user!.settings.arrivals).toEqual(['fukuoka'])
  expect(nonAdmin.user!.onboarding?.startUnit).not.toBe('paw-169')
  expect(nonAdmin.progress.placement?.result).not.toBe('paw-169')
  expect(nonAdmin.progress.lessons.kilat?.bestAccuracy).toBe(18)

  const guest = sanitizeAppState(
    { ...input, auth: { status: 'guest', provider: null } },
    validUnits,
    2000,
  )
  expect(guest.user!.settings.city).toBe('fukuoka')
  expect(guest.progress.lessons.kilat?.bestAccuracy).toBe(18)
})

test('adminCheck tracks settled state once per uid and resets cleanly', () => {
  resetAdminCheck()
  expect(isAdminCheckSettled('u1')).toBe(false)
  expect(isAdminCheckSettled('')).toBe(false)
  markAdminCheckSettled('u1')
  expect(isAdminCheckSettled('u1')).toBe(true)
  expect(isAdminCheckSettled('u2')).toBe(false)
  markAdminCheckSettled(null)
  expect(isAdminCheckSettled('u2')).toBe(true)
  markAdminCheckSettled('u3')
  expect(isAdminCheckSettled('u3')).toBe(true)
  expect(isAdminCheckSettled('u2')).toBe(false)
  resetAdminCheck()
  expect(isAdminCheckSettled('u1')).toBe(false)
  expect(isAdminCheckSettled('u3')).toBe(false)
})

test('chatTyping, migrateV13 null version, mergeAttempts, and kanjiMeaningPrompt regressions', () => {
  // Ketikan kana murni tidak boleh dibandingkan ke teks kanji (mencegah far naik jadi almost).
  expect(
    gradeClosest('がえます', [{ text: '港が見えます。', reading: 'みなとがみえます' }]).level,
  ).toBe('far')
  expect(
    gradeClosest('いまはひまです', [{ text: '来週はひまです。', reading: 'らいしゅうはひまです' }])
      .level,
  ).toBe('far')

  // contentVersion === null tidak boleh di-remap ulang sebagai v12, dan dinormalisasi ke versi aktif.
  const table = v13Json as V13MigrationTable
  const nullVer = makeAccount((state) => {
    ;(state.user as unknown as { contentVersion: number | null }).contentVersion = null
    state.progress.lessons['paw-25:one'] = {
      completedAt: 1000,
      bestAccuracy: 1,
      timesCompleted: 1,
      sessionsDone: 1,
    }
  })
  const skipped = migrateN524Paw(nullVer, table)
  expect(skipped.progress.lessons['paw-25:one']).toBeDefined()
  expect(skipped.progress.lessons['paw-34:one']).toBeUndefined()
  const migratedNull = migrate(nullVer, 2000)
  expect(migratedNull.user?.contentVersion).toBe(CURRICULUM_VERSION)
  expect(migratedNull.progress.lessons['paw-25:one']).toBeDefined()

  // mergeAttempts tahan terhadap nilai korup non-array.
  expect(mergeAttempts({} as never, 'bad' as never)).toBeUndefined()

  // kanji:歯 tetap mempertahankan bacaan kana `は` alih-alih `歯` saat tidak ada rekaman `歯`.
  const tooth = (itemsJson as Item[]).find((item) => item.id === 'kanji:歯')
  if (tooth) {
    const prompt = kanjiMeaningPrompt({ ...tooth, audioText: '歯', kana: 'は' }, 'は', () => false)
    expect(prompt.kana).toBe('は')
  }
})

test.describe('paw-01 EN copy', () => {
  test.use({ defaultLang: 'en' })

  test('displays "an Indonesian person"', async ({ page }) => {
    const state = accountState('new')
    state.auth = { status: 'linked', provider: 'email' }
    await seedAccount(page, state)

    await page.goto('/pelajaran/paw-01?langkah=one&sesi=1')
    await expect(page.locator('#root')).not.toBeEmpty()
    const rendered = await page.evaluate(async () => {
      const served = (path: string) => path
      const { t } = await import(served('/src/strings/index.ts'))
      return [t.paw01.identity('Indonesian person'), t.paw01.deny('Indonesian person')]
    })
    expect(rendered).toEqual(['I am an Indonesian person.', 'I am not an Indonesian person.'])
  })
})

test('errorReport sanitizes event source and preserves tag within 300 chars; ResetNotice stays unmounted when inactive', async ({
  page,
}) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/belajar')
  await expect(page.locator('#root')).not.toBeEmpty()

  await expect(
    page.getByRole('dialog', { name: 'Kurikulum atum diperbarui', includeHidden: true }),
  ).toHaveCount(0)

  const results = await page.evaluate(async () => {
    const served = (path: string) => path
    const { formatClientErrorMessage, formatErrorSource } = await import(
      served('/src/services/supabase/errorReport.ts')
    )
    const origin = 'https://atum.pet'
    const longMsg = formatClientErrorMessage(
      'RangeError: '.concat('x'.repeat(400)),
      'same-origin:App-123.js:12:34',
    )
    return {
      same: formatErrorSource(
        'https://atum.pet/assets/App-abc.js?token=secret#frag',
        12,
        34,
        origin,
      ),
      sameRoot: formatErrorSource('https://atum.pet/', 5, 0, origin),
      third: formatErrorSource(
        'https://static.cloudflareinsights.com/beacon.min.js/vcd?x=1',
        1,
        99,
        origin,
      ),
      ext: formatErrorSource('safari-web-extension://1111-2222/content.js', 7, 8, origin),
      masked: formatErrorSource('webkit-masked-url://hidden/', 3, 4, origin),
      blob: formatErrorSource('blob:https://atum.pet/9999-8888', 2, 1, origin),
      file: formatErrorSource('file:///Users/secret/app.js', 1, 1, origin),
      empty: formatErrorSource('', 0, 0, origin),
      longLen: longMsg.length,
      longEnds: longMsg.endsWith(' [same-origin:App-123.js:12:34]'),
    }
  })

  expect(results).toEqual({
    same: 'same-origin:App-abc.js:12:34',
    sameRoot: 'same-origin:index:5',
    third: 'third-party:static.cloudflareinsights.com:1:99',
    ext: 'extension',
    masked: 'masked',
    blob: 'blob',
    file: 'unknown',
    empty: 'unknown',
    longLen: 300,
    longEnds: true,
  })
})

test('kanaItemsById excludes N4/N3/N2 vocab while keeping N5 and all kana items, and kana titles stay concise', async ({
  page,
}) => {
  await seedAccount(page, accountState('new'))
  await page.goto('/belajar')
  await expect(page.locator('#root')).not.toBeEmpty()

  const summary = await page.evaluate(async () => {
    const served = (path: string) => path
    const { itemsById, kanaItemsById, kanaTable } = await import(
      served('/src/services/local/contentService.ts')
    )
    const { buildKanaFlashDeck, kanaOrder, planKanaSession } = await import(
      served('/src/domain/kanaSession.ts')
    )
    const { coursePawWordId } = await import(served('/src/domain/pawCourse.ts'))
    const { t: id } = await import(served('/src/strings/id.ts'))
    const { t: en } = await import(served('/src/strings/en.ts'))
    const kanaCount = (dict: Record<string, { type: string }>) =>
      Object.values(dict).filter((item) => item.type === 'kana').length
    const hasKasai = Object.values(kanaItemsById).some(
      (item) =>
        (item as { type: string; jp: string }).type === 'vocab' &&
        (item as { jp: string }).jp === 'かさい',
    )
    const kataCells = kanaOrder(kanaTable, 'kata') as { id: string; kana: string }[]
    const srsBefore = (firstChar: string) => {
      const stop = kataCells.findIndex((cell) => cell.kana === firstChar)
      return Object.fromEntries(
        kataCells
          .slice(0, stop)
          .map((cell) => [cell.id, { lvl: 1, due: 0, last: 1, ok: 1, ng: 0 }]),
      )
    }
    const hasWordBuild = (
      plan: { questions: { type: string; tokens?: string[] }[] },
      chars: string,
    ) =>
      plan.questions.some(
        (q) => q.type === 'L06' && (q.tokens ?? []).some((token) => chars.includes(token)),
      )
    const emittedWords = (
      questions: { type: string; prompt?: { jp?: string }; tokens?: string[]; accept?: string[] }[],
    ) =>
      questions.flatMap((q) => {
        if (q.type === 'L01' && q.prompt?.jp && [...q.prompt.jp].length >= 2) return [q.prompt.jp]
        if (q.type === 'L06' && q.tokens) return [q.tokens.join('')]
        if (q.type === 'L07' && q.accept?.[0]) return [q.accept[0]]
        return []
      })
    const haPlan = planKanaSession('learn', kanaTable, 'kata', srsBefore('ハ'), kanaItemsById)
    const waPlan = planKanaSession('learn', kanaTable, 'kata', srsBefore('ワ'), kanaItemsById)
    const allKataSrs = Object.fromEntries(
      kataCells.map((cell) => [cell.id, { lvl: 1, due: 0, last: 1, ok: 1, ng: 0 }]),
    )
    const hiraCells = kanaOrder(kanaTable, 'hira') as { id: string; kana: string }[]
    const allHiraSrs = Object.fromEntries(
      hiraCells.map((cell) => [cell.id, { lvl: 1, due: 0, last: 1, ok: 1, ng: 0 }]),
    )
    const kataFlash = buildKanaFlashDeck(kanaTable, 'kata', allKataSrs, kanaItemsById)
    const hiraFlash = buildKanaFlashDeck(kanaTable, 'hira', allHiraSrs, kanaItemsById)
    const haWords = emittedWords(haPlan.questions)
    const waWords = emittedWords(waPlan.questions)
    const forbidden = new Set(['かさい', 'シフト', 'エアコン', 'イヤホン', 'フロント', 'すく'])
    const allEmitted = [
      ...haWords,
      ...waWords,
      ...emittedWords(kataFlash),
      ...emittedWords(hiraFlash),
    ]
    return {
      sameKanaCount: kanaCount(kanaItemsById) === kanaCount(itemsById),
      hasN5Start: Boolean(kanaItemsById[coursePawWordId('this')]),
      hasN5End: Boolean(kanaItemsById[coursePawWordId('fire-n')]),
      hasN4First: Boolean(kanaItemsById[coursePawWordId('suku-v')]),
      hasN2Kasai: Boolean(kanaItemsById[coursePawWordId('kasai')]),
      hasLegacyNonN5: Boolean(kanaItemsById['vocab:wakaremasu']),
      hasKasai,
      haHasWordBuild: hasWordBuild(haPlan, 'ハヒフヘホ'),
      waHasWordBuild: hasWordBuild(waPlan, 'ワヲン'),
      haUsesCurated: haWords.length > 0 && haWords.every((w) => w === 'ナイフ' || w === 'ホチキス'),
      waUsesCurated:
        waWords.length > 0 &&
        waWords.every((w) => w === 'レモン' || w === 'メロン' || w === 'コイン'),
      leakedForbidden: allEmitted.filter((w) => forbidden.has(w)),
      idTitles: [
        id.questions.L06Kana,
        id.questions.L06Kata,
        id.questions.L07Kana,
        id.questions.L07Kata,
      ],
      enTitles: [
        en.questions.L06Kana,
        en.questions.L06Kata,
        en.questions.L07Kana,
        en.questions.L07Kata,
      ],
    }
  })

  expect(summary).toEqual({
    sameKanaCount: true,
    hasN5Start: true,
    hasN5End: true,
    hasN4First: false,
    hasN2Kasai: false,
    hasLegacyNonN5: false,
    hasKasai: false,
    haHasWordBuild: true,
    waHasWordBuild: true,
    haUsesCurated: true,
    waUsesCurated: true,
    leakedForbidden: [],
    idTitles: ['Susun ke hiragana', 'Susun ke katakana', 'Ubah ke hiragana', 'Ubah ke katakana'],
    enTitles: [
      'Build in hiragana',
      'Build in katakana',
      'Turn into hiragana',
      'Turn into katakana',
    ],
  })
})

test('compat: lookbehind-free helpers preserve exact behavior for Safari < 16.4', async ({
  page,
}) => {
  const scoped = scopeSvgIds(
    'id="a"id="b" data-id="keep" fill="url(#a)" href="#b" xlink:href="#a" my-xlink:href="#keep" custom-href="#keep"',
    'p1',
  )
  expect(scoped).toBe(
    'id="p1-a"id="p1-b" data-id="keep" fill="url(#p1-a)" href="#p1-b" xlink:href="#p1-a" my-xlink:href="#keep" custom-href="#keep"',
  )
  expect(scopeSvgIds(scoped, 'p1')).toBe(scoped)

  expect(clampDisplayName('  🐱  ')).toBe('🐱')
  expect(clampDisplayName('\uD83Da')).toBe('a')
  expect(clampDisplayName('\uDC31a')).toBe('a')
  expect(clampDisplayName('\uD800🐱')).toBe('🐱')
  expect(clampDisplayName('🐱\uDFFF')).toBe('🐱')
  expect(clampDisplayName('\uDC31\uD83D')).toBe('')

  const multi: CoursePawWrite = {
    key: 't-multi-n',
    kind: 'write',
    target: 'neg',
    words: [],
    prompt: { id: 'uji', en: 'test' },
    example: 'あん。いん',
    accept: ['^あんいん$'],
  }
  expect(gradeCoursePawWrite(multi, 'あn。いnn')).toBe('correct')
  expect(gradeCoursePawWrite(multi, 'あn。いn。')).toBe('correct')

  await page.goto('/')
  const splits = await page.evaluate(async () => {
    const audioPath = '/src/services/local/audioService.ts'
    const { splitSentences } = (await import(/* @vite-ignore */ audioPath)) as {
      splitSentences: (text: string) => string[]
    }
    return {
      pair: splitSentences('こんにちは。げんきですか？'),
      spaced: splitSentences('はい。  いいえ。'),
      punct: splitSentences('え？！'),
      plain: splitSentences('テスト'),
      empty: splitSentences(''),
      onlyDot: splitSentences('。'),
      spaces: splitSentences('   '),
      emoji: splitSentences('ねこ🐱。いぬ！'),
    }
  })
  expect(splits).toEqual({
    pair: ['こんにちは', 'げんきですか？'],
    spaced: ['はい', 'いいえ'],
    punct: ['え？', '！'],
    plain: ['テスト'],
    empty: [],
    onlyDot: [],
    spaces: [],
    emoji: ['ねこ🐱', 'いぬ！'],
  })
})
