import { readFileSync } from 'node:fs'
import { expect, test, type Page } from './base.ts'
import { applyPreset, playUntil, summaryNext } from './helpers.ts'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

const savedWear = (page: Page) =>
  page.evaluate(
    () =>
      (
        JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as {
          user?: { closet?: { wear?: string } }
        }
      ).user?.closet?.wear ?? null,
  )

const savedCloset = (page: Page) =>
  page.evaluate(
    () =>
      (
        JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as {
          user?: { closet?: Record<string, unknown> }
        }
      ).user?.closet ?? {},
  )

// Kostum satu set (PRD Kostum Set langkah A4): Lemari, Toko, ikon Toko, dan migrasi.

test('sesi pelajaran tidak lagi memberi keping puzzle dan lembar unit tanpa kartu kostum', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai kanji/)
  // Peta Hiroshima kini peta Paw (mulai Paw 25 sejak perluasan N5 24 Paw per kota).
  await button(page, 'Panduan unit 25').click()
  await expect(page.getByText('Kostum tahap ini')).toHaveCount(0)
  await expect(page.getByText(/keping/)).toHaveCount(0)

  await page.goto('/pelajaran/h-u1-l1')
  await playUntil(page, /Pelajaran selesai|Nilai sempurna/)
  await page.waitForTimeout(3000)
  await expect(page.getByText(/keping puzzle/)).toHaveCount(0)
  await summaryNext(page)
  await expect(page.getByText(/keping puzzle/)).toHaveCount(0)
  await expect(page.getByRole('img', { name: /Puzzle kostum/ })).toHaveCount(0)
})

test('tes lompat yang lulus tidak lagi membuka kostum', async ({ page }) => {
  // Soal ulangan diganti soal satu pilihan supaya tes lompat pasti lulus.
  const unit = JSON.parse(readFileSync('content/units/h-u2.json', 'utf8')) as {
    test: { questions: { id: string; items: string[] }[] }
  }
  unit.test.questions = unit.test.questions.map((question) => ({
    id: question.id,
    items: question.items,
    type: 'L09',
    prompt: { before: 'これは', after: 'です' },
    choices: ['ほん'],
    answer: 'ほん',
  }))
  await page.route('**/content/units/h-u2.json*', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `export default ${JSON.stringify(unit)}`,
    }),
  )
  await applyPreset(page, /^Pelajar aktif/)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
    state.progress.units['h-u1'] = { status: 'completed' }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.goto('/ulangan-unit/h-u2?lompat=1')
  await playUntil(page, /Unit 2 selesai/)
  await expect(page.getByText('Kostum baru!')).toHaveCount(0)
  await expect(button(page, 'Pakai sekarang')).toHaveCount(0)
  expect(await savedWear(page)).toBeNull()
})

const setUser = (page: Page, patch: string) =>
  page.evaluate((code) => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as {
      user: Record<string, unknown>
    }
    new Function('user', code)(state.user)
    localStorage.setItem('atum:v1', JSON.stringify(state))
  }, patch)

const openWardrobe = async (page: Page) => {
  await page.getByRole('navigation').getByRole('link', { name: 'Profil' }).first().click()
  await page.getByRole('button', { name: /Lemari kostum/ }).click()
  await expect(page).toHaveURL(/\/lemari/)
}

const tab = (page: Page, name: string) => page.getByRole('radio', { name, exact: true })

const OWN = `
  const own = (id) => (user.closet.owned[id] = { at: 1, price: 150, from: 'shop' })
  own('ramen'); own('pelaut'); own('kimono')
`

test('lemari: satu set dipakai utuh di kucing, diganti, dan dilepas dengan Tanpa kostum', async ({
  page,
}) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await setUser(page, OWN)
  await page.reload()
  await openWardrobe(page)
  const cat = page.locator('main [data-cat]').first()
  await expect(cat.locator('.set-head')).toHaveCount(0)
  await expect(page.getByText('Tanpa kostum').first()).toBeVisible()
  // Tidak ada lagi pilihan tempat Kepala, Badan, dan Tangan.
  await expect(button(page, 'Kepala')).toHaveCount(0)

  await button(page, 'Pakai Koki Ramen').click()
  await expect(button(page, 'Koki Ramen, sedang dipakai')).toHaveAttribute('aria-pressed', 'true')
  expect(await savedWear(page)).toBe('ramen')
  await expect(page.getByText('Dipakai: Koki Ramen')).toBeVisible()
  // Topi dan baju tergambar sebagai satu set.
  await expect(cat.locator('.set-head')).toHaveCount(1)
  await expect(cat.locator('.set-body')).toHaveCount(1)

  // Mengganti set mengganti seluruhnya.
  await button(page, 'Pakai Pelaut').click()
  expect(await savedWear(page)).toBe('pelaut')
  await expect(cat.locator('.set-head')).toHaveCount(1)

  // Petak "Tanpa kostum" melepas set.
  await button(page, 'Lepas kostum').click()
  expect(await savedWear(page)).toBeNull()
  await expect(cat.locator('.set-head')).toHaveCount(0)
})

test('lemari: tanpa set, tab Toko di sampingnya membuka katalog', async ({ page }) => {
  await applyPreset(page, /^Siap ujian tahap/)
  // Hapus badge, progres kana, dan SRS kana supaya hadiah otomatis Kaligrafer Kana (8280671) tidak langsung masuk ulang.
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
    state.user.closet.owned = {}
    delete state.user.closet.wear
    delete state.user.badges['penakluk-kana']
    delete state.progress.kana
    state.srs.items = {}
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.reload()
  await openWardrobe(page)
  await expect(page.getByText('Kamu belum punya set kostum.')).toBeVisible()
  await expect(button(page, 'Lihat Toko')).toHaveCount(0)
  await tab(page, 'Toko').click()
  await expect(button(page, 'Coba Kerja Mungil')).toBeVisible()
})

test('toko: coba set tanpa membeli, beli, saldo berkurang tapi XP tetap, lalu pakai', async ({
  page,
}) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await setUser(
    page,
    "user.closet.owned.pelaut = { at: 1, price: 150, from: 'shop' }; user.closet.spent = 150; user.closet.wear = 'pelaut'",
  )
  await page.reload()
  await openWardrobe(page)
  await expect(page.getByLabel('Saldo 210 koban')).toBeVisible()
  await tab(page, 'Toko').click()
  await button(page, 'Coba Koki Ramen').click()
  await expect(button(page, 'Koki Ramen, sedang dicoba')).toBeVisible()
  // Pratinjau memakaikan set di panggung tanpa mengubah yang dipakai.
  await expect(page.getByText('Mencoba: Koki Ramen')).toBeVisible()
  expect(await savedWear(page)).toBe('pelaut')
  await button(page, 'Beli Koki Ramen, 150 koban').click()
  await expect(page.getByText('Saldo setelah beli: 60 koban')).toBeVisible()
  await button(page, 'Beli').click()
  await expect(page.getByRole('heading', { name: 'Set baru!' })).toBeVisible()
  await button(page, 'Pakai sekarang').click()
  expect(await savedWear(page)).toBe('ramen')
  await expect(page.getByLabel('Saldo 60 koban')).toBeVisible()
  const saved = await page.evaluate(
    () =>
      (
        JSON.parse(localStorage.getItem('atum:v1') ?? '{}') as {
          user: { stats: { xpTotal: number }; closet: { spent: number } }
        }
      ).user,
  )
  expect(saved.stats.xpTotal).toBe(360)
  expect(saved.closet.spent).toBe(300)
  await expect(button(page, 'Beli Koki Ramen, 150 koban')).toHaveCount(0)
})

test('toko: harga dan tingkat tampil, set eksklusif tidak dijual', async ({ page }) => {
  await applyPreset(page, /^Siap ujian tahap/)
  // Preset Siap ujian tahap menamatkan seluruh Fukuoka sehingga Hiroshima terbuka (b185874); kosongkan unit
  // agar Hiroshima dan Kyoto tetap terkunci dan tampil sebagai etalase (bisa dicoba, tombol beli nonaktif).
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
    state.progress.units = {}
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.reload()
  await openWardrobe(page)
  await tab(page, 'Toko').click()
  await expect(button(page, 'Coba Kerja Mungil')).toBeVisible()
  await expect(button(page, 'Coba Penjaga Yatai Hakata')).toBeVisible()
  await expect(button(page, 'Coba Kimono')).toContainText(/300.*Spesial/)
  await expect(button(page, 'Coba Peri')).toContainText(/600.*Langka/)
  await expect(button(page, 'Coba Penyelam Laut')).toContainText(/600.*Langka/)
  await expect(button(page, 'Coba Malam Kembang Api')).toContainText(/600.*Langka/)
  await expect(button(page, 'Coba Samurai')).toHaveCount(0)
  await expect(button(page, 'Coba Kaligrafer Kana')).toHaveCount(0)
  const lockedMomiji = button(page, 'Gugur Daun Momiji, Buka di Hiroshima, 300 koban')
  await expect(lockedMomiji).toBeVisible()
  await lockedMomiji.click()
  await expect(page.locator('footer button')).toBeDisabled()
  const lockedKitsune = button(page, 'Kitsune Suci, Buka di Kyoto, 1.200 koban')
  await expect(lockedKitsune).toContainText(/1200.*Legendaris/)
  await lockedKitsune.click()
  await expect(
    button(page, 'Kitsune Suci, sedang dicoba, Buka di Kyoto, 1.200 koban'),
  ).toHaveAttribute('aria-pressed', 'true')
  const stageCat = page.locator('main [data-cat]').first()
  await expect(stageCat).toHaveAttribute('data-costume', 'kitsune')
  await expect(stageCat.locator('.set-aura')).toHaveCount(1)
  await expect(page.locator('footer button')).toBeDisabled()
  await expect(page.locator('footer button')).toHaveAccessibleName(
    'Kitsune Suci, Buka di Kyoto, 1.200 koban',
  )

  // Urutan kartu di Toko selalu Biasa -> Spesial -> Langka -> Legendaris (set kota tetap berada di dalam tier-nya).
  const tiles = page.locator('main button[aria-pressed]')
  const labels = await tiles.evaluateAll((nodes) =>
    nodes.map((node) => ({
      aria: node.getAttribute('aria-label') ?? '',
      text: node.textContent ?? '',
    })),
  )
  expect(labels).toHaveLength(34)
  const rankOf = (text: string) =>
    text.includes('Legendaris') ? 3 : text.includes('Langka') ? 2 : text.includes('Spesial') ? 1 : 0
  const ranks = labels.map((entry) => rankOf(entry.text))
  expect(ranks).toEqual([...ranks].sort((a, b) => a - b))
  expect(ranks.filter((rank) => rank === 0)).toHaveLength(13)
  expect(ranks.filter((rank) => rank === 1)).toHaveLength(12)
  expect(ranks.filter((rank) => rank === 2)).toHaveLength(8)
  expect(ranks.filter((rank) => rank === 3)).toHaveLength(1)
  const indexOf = (name: string) => labels.findIndex((entry) => entry.aria.includes(name))
  expect(indexOf('Penjaga Yatai Hakata')).toBeLessThan(indexOf('Kimono'))
  expect(indexOf('Gugur Daun Momiji')).toBeGreaterThan(indexOf('Kimono'))
  expect(indexOf('Kastil Nagoya')).toBeLessThan(indexOf('Peri'))
  expect(indexOf('Penyelam Laut')).toBe(indexOf('Penjelajah Bintang') + 1)
  expect(indexOf('Kitsune Suci')).toBe(labels.length - 1)
})

test('batch 1 kostum 2.5D: seluruh 7 set memuat malas dengan lapisan kepala dan badan valid', async ({
  page,
}) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await setUser(
    page,
    `for (const id of ['yatai', 'tsuyu', 'kissaten', 'matcha', 'momiji', 'hanabi', 'kaligrafer-kana']) {
      user.closet.owned[id] = { at: 1, price: 0, from: id === 'kaligrafer-kana' ? 'achievement' : 'shop' }
    }`,
  )
  await page.reload()
  await openWardrobe(page)
  const cat = page.locator('main [data-cat]').first()
  const entries = [
    ['yatai', 'Penjaga Yatai Hakata'],
    ['tsuyu', 'Hari Hujan Tsuyu'],
    ['kissaten', 'Barista Kissaten Retro'],
    ['matcha', 'Peracik Matcha'],
    ['momiji', 'Gugur Daun Momiji'],
    ['hanabi', 'Malam Kembang Api'],
    ['kaligrafer-kana', 'Kaligrafer Kana'],
  ] as const
  for (const [id, name] of entries) {
    await button(page, `Pakai ${name}`).click()
    await expect(cat).toHaveAttribute('data-costume', id)
    await expect(cat.locator('.set-head')).toHaveCount(1)
    await expect(cat.locator('.set-body')).toHaveCount(1)
    await expect(cat.locator('parsererror')).toHaveCount(0)
    if (id === 'hanabi') await expect(cat.locator('.set-back')).toHaveCount(1)
  }
})

test('batch 2 kostum 2.5D: seluruh 13 set (termasuk penyelam dan kitsune 9 ekor) valid', async ({
  page,
}) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await setUser(
    page,
    `for (const id of ['roti', 'pos', 'taiyaki', 'bento', 'persik', 'pelabuhan', 'takoyaki', 'shachihoko', 'astronot', 'penyelam', 'sakura', 'awan', 'kitsune']) {
      user.closet.owned[id] = { at: 1, price: 0, from: 'shop' }
    }`,
  )
  await page.reload()
  await openWardrobe(page)
  const cat = page.locator('main [data-cat]').first()
  const backIds = new Set([
    'roti',
    'taiyaki',
    'persik',
    'pelabuhan',
    'takoyaki',
    'shachihoko',
    'astronot',
    'penyelam',
    'sakura',
    'awan',
    'kitsune',
  ])
  const frontIds = new Set(['astronot', 'penyelam', 'sakura', 'awan'])
  const entries = [
    ['roti', 'Pembuat Roti'],
    ['pos', 'Kurir Surat'],
    ['taiyaki', 'Kedai Taiyaki'],
    ['bento', 'Koki Bento'],
    ['persik', 'Ksatria Persik'],
    ['pelabuhan', 'Pelancong Kobe'],
    ['takoyaki', 'Koki Takoyaki'],
    ['shachihoko', 'Kastil Nagoya'],
    ['astronot', 'Penjelajah Bintang'],
    ['penyelam', 'Penyelam Laut'],
    ['sakura', 'Putri Sakura'],
    ['awan', 'Penjaga Awan'],
    ['kitsune', 'Kitsune Suci'],
  ] as const
  for (const [id, name] of entries) {
    await button(page, `Pakai ${name}`).click()
    await expect(cat).toHaveAttribute('data-costume', id)
    await expect(cat.locator('.set-head')).toHaveCount(1)
    await expect(cat.locator('.set-body')).toHaveCount(1)
    await expect(cat.locator('parsererror')).toHaveCount(0)
    await expect(cat.locator('.set-back')).toHaveCount(backIds.has(id) ? 1 : 0)
    await expect(cat.locator('.set-front')).toHaveCount(frontIds.has(id) ? 1 : 0)
    await expect(cat.locator('.set-aura')).toHaveCount(1)
  }
  // Kitsune Suci 2.5D (set terakhir di loop) memiliki 9 ekor rubah yang digerakkan CatRig2D.
  const tails = cat.locator('[data-kit-tail]')
  await expect(tails).toHaveCount(9)
})

test('toko: saldo kurang mematikan tombol beli', async ({ page }) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await setUser(
    page,
    'user.closet.legacy = 100; user.closet.earned = 0; user.closet.bonus = 0; user.closet.spent = 0',
  )
  await page.reload()
  await openWardrobe(page)
  await tab(page, 'Toko').click()
  await button(page, 'Coba Kerja Mungil').click()
  await expect(button(page, 'Beli Kerja Mungil, 150 koban')).toBeDisabled()
  await expect(page.getByText('Kurang 50 koban', { exact: true })).toBeVisible()
})

test('lemari: lemari lama dimigrasi sekali, aksesori dikembalikan, dan kartu bisa ditutup', async ({
  page,
}) => {
  await applyPreset(page, /^Siap ujian tahap/)
  // Lemari versi 2 (aksesori tiga tempat): dikembalikan penuh dan wear dikosongkan.
  await setUser(
    page,
    "user.closet = { owned: { 'topi-koki': { at: 1, price: 150, from: 'shop' } }, wear: { head: 'topi-koki' }, spent: 150, bonus: 0, migrated: 2, seen: 1 }",
  )
  await page.reload()
  await openWardrobe(page)
  // Lemari versi 2 naik sampai versi 4: kartu pemberitahuan koban baru tampil sekali.
  await expect(page.getByText(/Koban didapat dari pelajaran/)).toBeVisible()
  await expect(page.getByText('Tanpa kostum').first()).toBeVisible()
  await button(page, 'Oke').click()
  expect(await savedWear(page)).toBeNull()
  expect((await savedCloset(page)).migrated).toBe(4)
  await expect(page.getByText(/Koban didapat dari pelajaran/)).toHaveCount(0)
  await page.reload()
  await expect(page.getByText(/Koban didapat dari pelajaran/)).toHaveCount(0)
})

test('ikon toko: titik merah, pantulan sekali, dan hilang setelah Toko dibuka', async ({
  page,
}) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await setUser(
    page,
    'user.closet.legacy = 100; user.closet.earned = 0; user.closet.owned = {}; user.closet.spent = 0; user.closet.bonus = 0; delete user.closet.shopSeen; delete user.closet.shopNudged',
  )
  await page.reload()
  await page.goto('/belajar')
  const shop = page.getByRole('link', { name: /^Toko, 100 koban/ })
  await expect(shop).toBeVisible()
  await expect(shop).not.toContainText('ada set baru')
  // Saldo pertama kali cukup untuk set termurah (150): titik merah dan satu pantulan.
  await setUser(page, 'user.closet.legacy = 150')
  await page.reload()
  const ready = page.getByRole('link', { name: /^Toko, 150 koban, ada set baru yang bisa dibeli/ })
  await expect(ready).toBeVisible()
  await expect.poll(async () => (await savedCloset(page)).shopNudged).toBe(1)
  await expect(ready).toHaveAttribute('href', '/lemari?tab=toko')
  await page.goto('/lemari?tab=toko')
  await expect(page.getByText('Mencoba:')).toHaveCount(0)
  await expect(button(page, 'Coba Kerja Mungil')).toBeVisible()
  await expect.poll(async () => (await savedCloset(page)).shopSeen).toBe(1)
  await page.goto('/belajar')
  await expect(page.getByRole('link', { name: /^Toko, 150 koban$/ })).toBeVisible()
})

test('pop kombo tampil sebentar lalu tertutup sendiri atau dengan ketukan', async ({ page }) => {
  await applyPreset(page, /Mulai kanji/)
  await page.goto('/gerak-kucing')
  await page.getByRole('radio', { name: 'Koki Ramen', exact: true }).click()
  await page.getByRole('button', { name: 'Putar kombo x10' }).click()
  // Teks status ComboPop memakai t.comboPop.inARow ("10 beruntun!") sejak redesain kombo (8b0ac86, 1133631).
  const pop = page.getByRole('status').filter({ hasText: '10 beruntun!' })
  await expect(pop).toBeAttached()
  await expect(pop).toHaveCount(0, { timeout: 4000 })
  await page.getByRole('button', { name: 'Putar kombo x5' }).click()
  await expect(page.getByRole('status').filter({ hasText: '5 beruntun!' })).toBeAttached()
  await page.mouse.click(200, 400)
  await expect(page.getByRole('status').filter({ hasText: '5 beruntun!' })).toHaveCount(0)
})

test('penyelam: tampil di kucing berbulu panjang (coba dan pakai) serta avatar wajah', async ({
  page,
}) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await setUser(
    page,
    "user.settings.look = { ...(user.settings.look ?? {}), coat: 'panjang' }; user.closet.legacy = 800; user.closet.earned = 0; user.closet.bonus = 0; user.closet.spent = 0; user.closet.owned = {}; delete user.closet.wear",
  )
  await page.reload()
  await openWardrobe(page)
  await expect(page.getByRole('group', { name: 'Kontrol panggung kucing' })).toHaveCount(0)
  await tab(page, 'Toko').click()
  await button(page, 'Coba Penyelam Laut').click()
  const stageCat = page.locator('main [data-cat]').first()
  await expect(stageCat).not.toHaveAttribute('data-engine', '2d')
  await expect(stageCat.locator('.set-head')).toHaveCount(1)
  await expect(stageCat.locator('.set-body')).toHaveCount(1)
  await expect(stageCat.locator('.set-back')).toHaveCount(1)
  await expect(stageCat.locator('.set-front')).toHaveCount(1)
  await expect(stageCat.locator('parsererror')).toHaveCount(0)
  const svgBox = (await stageCat.locator('svg').boundingBox())!
  const chipBox = (await page.getByText('Mencoba: Penyelam Laut').boundingBox())!
  expect(svgBox.y + svgBox.height).toBeLessThanOrEqual(chipBox.y)

  await button(page, 'Beli Penyelam Laut, 600 koban').click()
  await button(page, 'Beli').click()
  await button(page, 'Pakai sekarang').click()
  expect(await savedWear(page)).toBe('penyelam')
  await page.reload()
  const equippedCat = page.locator('main [data-cat]').first()
  await expect(equippedCat.locator('.set-head')).toHaveCount(1)
  await expect(equippedCat.locator('.set-body')).toHaveCount(1)
  await expect(equippedCat.locator('parsererror')).toHaveCount(0)

  await page.setViewportSize({ width: 375, height: 660 })
  await page.goto('/belajar')
  const faceAvatar = page.locator('header [data-cat][data-face]').first()
  await expect(faceAvatar.locator('.set-head')).toHaveCount(1)
  await expect(faceAvatar.locator('parsererror')).toHaveCount(0)
})

test('lemari: kontrol keyboard memutar, mengelus, dan menghormati reduced motion', async ({
  page,
}) => {
  await applyPreset(page, /^Siap ujian tahap/)
  await openWardrobe(page)
  const cat = page.locator('main [data-cat][data-engine="2d"]').first()
  await expect(cat).toBeVisible()

  const headCenterX = () =>
    cat.locator('[data-s="head-clip-path"]').evaluate((el) => {
      const d = el.getAttribute('d') ?? ''
      const nums = d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? []
      return nums.length >= 13 ? (nums[0]! + nums[12]!) / 2 : Number.NaN
    })

  const turnLeft = button(page, 'Putar kiri')
  const turnRight = button(page, 'Putar kanan')
  const pet = page.getByRole('button', { name: /^Elus / })

  await turnLeft.focus()
  await expect(turnLeft).toBeVisible()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Enter')
  let leftCx = Number.NaN
  await expect
    .poll(async () => {
      leftCx = await headCenterX()
      return leftCx
    })
    .toBeLessThan(119.3)

  await turnRight.focus()
  for (let i = 0; i < 4; i++) await page.keyboard.press('Enter')
  let rightCx = Number.NaN
  await expect
    .poll(async () => {
      rightCx = await headCenterX()
      return rightCx
    })
    .toBeGreaterThan(120.7)

  // Melampaui batas +18° tetap tertahan.
  await page.keyboard.press('Enter')
  await expect.poll(async () => Math.abs((await headCenterX()) - rightCx)).toBeLessThan(0.25)

  // Home mengembalikan ke posisi tengah.
  await page.keyboard.press('Home')
  await expect.poll(async () => Math.abs((await headCenterX()) - 120)).toBeLessThan(1.0)
  expect(rightCx - leftCx).toBeGreaterThan(1.5)

  // Elus memicu partikel hati/kilau saat gerak normal aktif.
  await pet.focus()
  await page.keyboard.press('Enter')
  await expect.poll(() => cat.locator('[data-s="fx-pat"] path').count()).toBeGreaterThan(0)

  // Saat reduced motion aktif, elus tetap memberi respons statis tanpa partikel animasi, dan putar statis tetap bekerja.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  const calmCat = page.locator('main [data-cat][data-engine="2d"]').first()
  await expect(calmCat).toBeVisible()
  await page.getByRole('button', { name: /^Elus / }).focus()
  await page.keyboard.press('Enter')
  await expect(calmCat).toHaveAttribute('data-expression', 'happy')
  await expect(
    page.locator('[aria-live="polite"]').filter({ hasText: /senang dielus/ }),
  ).toBeAttached()
  await page.waitForTimeout(200)
  await expect(calmCat.locator('[data-s="fx-pat"] path')).toHaveCount(0)
  await button(page, 'Putar kiri').focus()
  await page.keyboard.press('Enter')
  await expect
    .poll(() =>
      calmCat.locator('[data-s="head-clip-path"]').evaluate((el) => {
        const nums = (el.getAttribute('d') ?? '').match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? []
        return nums.length >= 13 ? (nums[0]! + nums[12]!) / 2 : Number.NaN
      }),
    )
    .toBeLessThan(119.7)
})
