import { expect, test, type Page } from './base.ts'
import { goalDays, parseBoard, rankRows, suggestRankName, weekXp } from '../../src/domain/rank.ts'
import { weekDates } from '../../src/domain/closet.ts'
import { localDate } from '../../src/domain/dates.ts'
import { passedKana } from './accounts.ts'
import { CURRICULUM_VERSION } from '../../src/domain/progressModel.ts'
import { FAKE_SUPABASE, fakeSupabase } from './fakeSupabase.ts'
import { expectNoHorizontalScroll, toMap } from './helpers.ts'
const week = weekDates(localDate())[0]!
const row = (name: string, xp: number, extra: Record<string, unknown> = {}) => ({
  me: false,
  name,
  cat: null,
  mascot: 'atum',
  look: null,
  wear: null,
  level: 'N5',
  xp,
  plan: null,
  champion: false,
  ...extra,
})
const board = (extra: Record<string, unknown> = {}) => ({
  week,
  endsAt: new Date(Date.now() + 2.5 * 86_400_000).toISOString(),
  name: 'Rina',
  hidden: false,
  rows: [row('Dimas', 500, { plan: 'maneki' }), row('Yuki', 300, { champion: true })],
  prizes: [],
  ...extra,
})

test('XP minggu dibatasi per hari, seri bernomor sama, dan XP perangkat dipakai kalau lebih baru', () => {
  const history = {
    [week]: { xp: 9000, lessons: 2 },
    '2020-01-01': { xp: 50, lessons: 5 },
  }
  expect(weekXp(history, week)).toBe(1000)
  expect(goalDays(history, week, 2)).toBe(1)
  const parsed = parseBoard(
    board({ rows: [row('A', 1000), row('B', 1700), row('Rina', 10, { me: true })] }),
  )!
  expect(rankRows(parsed, history).map(({ name, place, xp }) => [name, place, xp])).toEqual([
    ['B', 1, 1700],
    ['A', 2, 1000],
    ['Rina', 2, 1000],
  ])
  expect(parseBoard({ week: null })).toBeNull()
  expect(parseBoard(null)).toBeNull()
  expect(suggestRankName('rina.putri@contoh.com')).toBe('rina')
  expect(suggestRankName(null)).toBe('')
})

const RINA = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'rina@contoh.com',
  password: 'rahasia123',
  provider: 'email' as const,
  name: 'Rina',
}

/** Masuk ke akun lalu membuka Peringkat; `answer` menjawab RPC peringkat. */
async function open(
  page: Page,
  answer: (rpc: string, body: Record<string, unknown>) => { status?: number; body: unknown },
  lang: 'id' | 'en' = 'id',
  todayXp = 0,
  todayRepeat = 0,
) {
  await page.setViewportSize({ width: 375, height: 660 })
  const server = await fakeSupabase(page, [{ ...RINA }])
  server.seed('profiles', {
    id: RINA.id,
    display_name: 'Rina Nama Asli',
    provider: 'email',
    content_version: CURRICULUM_VERSION,
    mascot: 'miko',
    costume: null,
    onboarding: { reason: 'budaya', dailyGoal: 2, kana: 'none', startUnit: 'u1', completedAt: 1 },
    settings: { autoAudio: true, sfx: true, haptics: true, arrivals: ['fukuoka'] },
    stats: { xpTotal: 250, lessonsCompleted: 3, streakCurrent: 0, streakLongest: 2 },
    history: {
      [week]: { xp: 120, lessons: 2, reviews: 0 },
      ...(todayXp > 0 && {
        [localDate()]: {
          xp: todayXp,
          lessons: 80,
          reviews: 0,
          ...(todayRepeat > 0 && { repeat: todayRepeat }),
        },
      }),
    },
    badges: {},
    created_at: '2026-12-01T00:00:00Z',
  })
  server.seed('progress', {
    user_id: RINA.id,
    lessons: {},
    units: {},
    placement: { kana: passedKana() },
    guest_lesson_used: false,
  })
  const calls: { rpc: string; body: Record<string, unknown> }[] = []
  await page.route(`${FAKE_SUPABASE}/rest/v1/rpc/rank_*`, async (route) => {
    const request = route.request()
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    const rpc = new URL(request.url()).pathname.split('/').at(-1)!
    const body = (request.postDataJSON() ?? {}) as Record<string, unknown>
    calls.push({ rpc, body })
    const reply = answer(rpc, body)
    return route.fulfill({
      status: reply.status ?? 200,
      headers,
      contentType: 'application/json',
      body: JSON.stringify(reply.body),
    })
  })
  await page.goto('/mulai')
  await page.getByRole('button', { name: 'Aku sudah punya akun', exact: true }).click()
  await page.getByLabel('Email').fill(RINA.email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(RINA.password)
  await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
  await toMap(page)
  await page.evaluate((locale) => {
    localStorage.setItem(
      'atum:prefs',
      JSON.stringify({ shareIntroSeen: true, toursSeen: 'home,rank,words' }),
    )
    localStorage.setItem('atum:lang', locale)
  }, lang)
  await page.goto('/peringkat')
  return { server, calls }
}

const closet = (page: Page) =>
  page.evaluate(() => {
    const { closet: saved } = JSON.parse(localStorage.getItem('atum:v1')!).user
    return { bonus: saved.bonus + saved.earned, claims: Object.keys(saved.claims) }
  })

test.describe('dengan akun', () => {
  test.use({ baseURL: 'http://localhost:5198' })

  for (const lang of ['id', 'en'] as const)
    test(`pilih nama dulu, nama ditolak bisa diganti, lalu papan tampil (${lang})`, async ({
      page,
    }, testInfo) => {
      const copy =
        lang === 'id'
          ? {
              label: 'Nama pembalap',
              join: 'Ikut balapan',
              how: 'Mulai dari nol tiap Senin',
              first: 'Juara 1',
              bad: /nggak bisa dipakai/,
            }
          : {
              label: 'Your racer name',
              join: 'Join the race',
              how: 'Resets every Monday',
              first: '1st',
              bad: /can't be used/,
            }
      const { calls } = await open(
        page,
        (rpc, body) => {
          if (rpc === 'rank_state') return { body: board({ name: null, rows: [] }) }
          if (body.p_name === 'kasar')
            return { status: 400, body: { code: '22023', message: 'invalid name' } }
          const rows = [...board().rows, row(String(body.p_name), 0, { me: true, mascot: 'miko' })]
          return { body: board({ name: body.p_name, rows }) }
        },
        lang,
      )
      const input = page.getByLabel(copy.label)
      await expect(input).toHaveValue('Rina')
      await expect(page.getByText('Rina Nama Asli')).toHaveCount(0)
      const fits = () =>
        page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1)
      await page.screenshot({ path: testInfo.outputPath(`nama-${lang}.png`) })
      expect(await fits()).toBe(true)
      // Cara main dan hadiah juara terbaca sebelum ikut, juga di HP terkecil.
      await expect(page.getByText(copy.how)).toBeVisible()
      await expect(page.getByText(copy.first, { exact: true })).toBeVisible()
      await page.setViewportSize({ width: 360, height: 640 })
      expect(await fits()).toBe(true)
      await expectNoHorizontalScroll(page)
      await page.screenshot({ path: testInfo.outputPath(`nama-kecil-${lang}.png`) })
      await page.setViewportSize({ width: 375, height: 660 })
      await input.fill('kasar')
      await page.getByRole('button', { name: copy.join }).click()
      await expect(page.getByText(copy.bad)).toBeVisible()
      await input.fill(' rina  c ')
      await page.getByRole('button', { name: copy.join }).click()
      await expect(page.getByText('Dimas')).toBeVisible()
      expect(calls.at(-1)).toEqual({
        rpc: 'rank_join',
        body: { p_name: 'rina c', p_level: 'N5' },
      })
      // XP hari ini di perangkat (120) tampil walau server masih 0.
      await expect(page.locator('li[data-place="3"]')).toContainText('120 XP')
      await expectNoHorizontalScroll(page)
      // Judul dan bar statistik di posisi yang sama dengan tab lain.
      const titleTop = () =>
        page
          .locator('h1')
          .last()
          .evaluate((node) => Math.round(node.getBoundingClientRect().top))
      const top = await titleTop()
      await expect(page.getByText(/ini penuh|is full for today/)).toHaveCount(0)
      await page.waitForTimeout(400)
      await page.screenshot({ path: testInfo.outputPath(`papan-${lang}.png`) })
      await page.locator('nav [data-tab="review"]:visible').click()
      await expect(page).toHaveURL(/ulangan/)
      expect(await titleTop()).toBe(top)
    })

  for (const [lang, full] of [
    ['id', 'XP hari ini penuh, lanjut besok!'],
    ['en', 'Race XP is full for today!'],
  ] as const)
    test(`batas XP harian dijelaskan, dan penandanya hanya saat penuh (${lang})`, async ({
      page,
    }, testInfo) => {
      const rows = [...board().rows, row('Rina', 0, { me: true, mascot: 'miko' })]
      await open(page, () => ({ body: board({ rows }) }), lang, 1200)
      await expect(page.getByText(full)).toBeVisible()
      await expect(page.locator('li[data-place="1"]')).toContainText(/1[.,]\d{3} XP/)
      await expectNoHorizontalScroll(page)
      await page.waitForTimeout(400)
      await page.screenshot({ path: testInfo.outputPath(`penuh-${lang}.png`) })
      await page.getByRole('button', { name: lang === 'id' ? 'Hadiah' : 'Rewards' }).click()
      await expect(page.locator('dialog[open]')).toContainText(/1[.,]000 XP/)
      await page.waitForTimeout(400)
      await page.screenshot({ path: testInfo.outputPath(`aturan-${lang}.png`) })
    })

  for (const [lang, soon, now, full] of [
    [
      'id',
      'Mulai Senin, ngulang maks. 100 XP',
      'Ngulang maks. 100 XP',
      'XP ngulang penuh, coba yang baru!',
    ],
    [
      'en',
      'From Monday, repeats max 100 XP',
      'Repeats max 100 XP',
      'Repeat XP is full, try something new!',
    ],
  ] as const)
    test(`batas mengulang: diumumkan minggu ini, berlaku balapan 28 Desember (${lang})`, async ({
      page,
    }, testInfo) => {
      let shown = '2026-12-21'
      const rows = [...board().rows, row('Rina', 0, { me: true, mascot: 'miko' })]
      await open(page, () => ({ body: board({ rows, week: shown }) }), lang, 400, 300)
      const rules = page.locator('dialog[open]')
      const openRules = () =>
        page.getByRole('button', { name: lang === 'id' ? 'Hadiah' : 'Rewards' }).click()
      await expect(page.getByText('Dimas')).toBeVisible()
      await expect(page.getByText(full)).toHaveCount(0)
      await openRules()
      await expect(rules.getByText(soon, { exact: true })).toBeVisible()
      await page.waitForTimeout(400)
      await page.screenshot({ path: testInfo.outputPath(`ulang-segera-${lang}.png`) })
      shown = '2026-12-28'
      await page.reload()
      await expect(page.getByText(full)).toBeVisible()
      await expectNoHorizontalScroll(page)
      await page.waitForTimeout(400)
      await page.screenshot({ path: testInfo.outputPath(`ulang-penuh-${lang}.png`) })
      await openRules()
      await expect(rules.getByText(now, { exact: true })).toBeVisible()
    })

  test('hadiah minggu lalu masuk sekali, dan berhenti ikut mengosongkan papan', async ({
    page,
  }) => {
    const prizes = [{ week: '2026-01-05', place: 2, koban: 25 }]
    const { calls } = await open(page, () => ({ body: board({ prizes }) }))
    const popup = page.locator('dialog[open]')
    await expect(popup).toContainText('Juara 2')
    await popup.getByRole('button', { name: 'Asyik!' }).click()
    await expect(popup).toHaveCount(0)
    const before = await closet(page)
    expect(before.claims).toContain('peringkat:2026-01-05')
    await page.reload()
    await expect(page.getByText('Dimas')).toBeVisible()
    await expect(popup).toHaveCount(0)
    expect(await closet(page)).toEqual(before)

    await page.getByRole('button', { name: 'Ubah nama' }).click()
    await popup.getByRole('button', { name: 'Berhenti ikut' }).click()
    await expect(page.getByRole('button', { name: 'Ikut balapan' })).toBeVisible()
    await expect(page.getByText('Dimas')).toHaveCount(0)
    expect(calls.at(-1)?.rpc).toBe('rank_leave')
  })

  test('nama terpanjang tetap utuh di podium dan daftar 360 px', async ({ page }, testInfo) => {
    const names = [
      ['Kucingimut', 'Mochimochiku'],
      ['Bangbedjo1', 'Garong Oren'],
      ['さくらんぼだいすき', 'Cimolcimol'],
      ['Putriayuu', 'Pisang Bolen'],
      ['WmWmWmWmWm', 'MwMwMwMwMwMw'],
    ] as const
    const rows = names.map(([name, cat], index) =>
      row(name, 1240 - index * 100, { cat, plan: 'maneki', champion: true }),
    )
    await open(page, () => ({ body: board({ rows }) }))
    await page.setViewportSize({ width: 360, height: 640 })
    await expect(page.locator('ol > li')).toHaveCount(5)
    await expectNoHorizontalScroll(page)
    const cut = await page
      .locator('ol > li, ol > li span:not(.sr-only):not([aria-hidden]):not(:has([aria-hidden]))')
      .evaluateAll(
        (nodes) =>
          nodes.filter((node) => node.scrollWidth > node.clientWidth + 1 && node.clientWidth > 0)
            .length,
      )
    await page.screenshot({ path: testInfo.outputPath('panjang.png'), fullPage: true })
    expect(cut).toBe(0)
    const sizes = await page
      .locator('ol > li span:not(.sr-only)')
      .evaluateAll((nodes) => [
        ...new Set(
          nodes
            .filter((node) =>
              /^(Kucingimut|Putriayuu|WmWm|&)/.test(node.firstChild?.nodeValue ?? ''),
            )
            .map((node) => getComputedStyle(node).fontSize),
        ),
      ])
    expect(sizes).toEqual(['14px'])
  })

  test('dibuka lagi: papan terakhir tampil dulu selagi yang terbaru dimuat', async ({ page }) => {
    let rows = [row('Dimas', 500)]
    let slow = false
    let release = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    await open(page, () => ({ body: board({ rows }) }))
    await expect(page.getByText('Dimas')).toBeVisible()
    await page.route(`${FAKE_SUPABASE}/rest/v1/rpc/rank_*`, async (route) => {
      if (slow) await held
      await route.fallback()
    })
    await page.getByRole('link', { name: 'Kata', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Koleksi kata' })).toBeVisible()
    rows = [row('Sari', 900)]
    slow = true
    await page.getByRole('link', { name: 'Balap Kucing', exact: true }).click()
    await expect(page.getByText('Dimas')).toBeVisible()
    await expect(page.getByText('Memuat balapan')).toHaveCount(0)
    release()
    await expect(page.getByText('Sari')).toBeVisible()
    await expect(page.getByText('Dimas')).toHaveCount(0)
  })

  test('server gagal: bisa dicoba lagi', async ({ page }) => {
    let down = true
    await open(page, () =>
      down ? { status: 404, body: { code: 'PGRST202', message: 'x' } } : { body: board() },
    )
    await expect(page.getByText('Balapan belum bisa dimuat.')).toBeVisible()
    down = false
    await page.getByRole('button', { name: 'Coba lagi' }).click()
    await expect(page.getByText('Dimas')).toBeVisible()
  })
})
