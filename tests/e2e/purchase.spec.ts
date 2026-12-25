import { expect, test, type Page } from './base.ts'
import { markPawsCompleted } from '../../src/domain/pawMap.ts'
import { CURRICULUM_VERSION } from '../../src/domain/progressModel.ts'
import { TERMS_VERSION } from '../../src/domain/plans.ts'
import { passedKana } from './accounts.ts'
import { fakeSupabase } from './fakeSupabase.ts'
import { expectNoHorizontalScroll, toMap } from './helpers.ts'

const RINA = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'rina@contoh.com',
  password: 'rahasia123',
  provider: 'email' as const,
  name: 'Rina',
}
const DAY = 86_400_000
const iso = (days: number) => new Date(Date.now() + days * DAY).toISOString()
const INVOICE = 'ATM-261225-0A1B2C3D'
const CHECKOUT = 'https://sandbox.doku.com/checkout-link-v2/abc'
const rights = (extra: Record<string, unknown> = {}) => ({
  lockAt: null,
  shop: true,
  manekiTaken: 12,
  createdAt: iso(-60),
  plans: [],
  ...extra,
})
const purchase = (extra: Record<string, unknown> = {}) => ({
  invoice: INVOICE,
  kind: 'maneki',
  months: null,
  price: 49_000,
  status: 'paid',
  createdAt: iso(0),
  paidAt: iso(0),
  url: null,
  refundUntil: iso(7),
  ...extra,
})

test.use({ baseURL: 'http://localhost:5198' })

async function server(page: Page, access = rights(), { admin = false } = {}) {
  await page.setViewportSize({ width: 375, height: 660 })
  const fake = await fakeSupabase(page, [{ ...RINA }])
  fake.setAccess(access)
  if (admin) fake.seed('admins', { user_id: RINA.id })
  fake.seed('profiles', {
    id: RINA.id,
    display_name: 'Rina',
    provider: 'email',
    content_version: CURRICULUM_VERSION,
    mascot: 'miko',
    costume: null,
    onboarding: {
      reason: 'budaya',
      dailyGoal: 2,
      kana: 'none',
      startUnit: 'u1',
      completedAt: Date.now(),
    },
    settings: { autoAudio: false, sfx: false, haptics: false, music: false, tourSeen: true },
    stats: { xpTotal: 250, lessonsCompleted: 0, streakCurrent: 0, streakLongest: 2 },
    history: {},
    badges: {},
    created_at: iso(-60),
  })
  fake.seed('progress', {
    user_id: RINA.id,
    lessons: markPawsCompleted({}, ['paw-01'], Date.now() - DAY),
    units: {},
    placement: { kana: passedKana() },
    guest_lesson_used: false,
  })
  return fake
}

async function login(page: Page) {
  await page.getByRole('radio', { name: 'Masuk', exact: true }).check({ force: true })
  await page.getByLabel('Email').fill(RINA.email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(RINA.password)
  await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
}

async function signedIn(page: Page, ...rest: [ReturnType<typeof rights>?, { admin?: boolean }?]) {
  const fake = await server(page, ...rest)
  await page.goto('/masuk')
  await login(page)
  await toMap(page)
  return fake
}

const fits = async (page: Page, name: string) => {
  await expectNoHorizontalScroll(page)
  const [height, view] = await page.evaluate(() => [
    document.documentElement.scrollHeight,
    innerHeight,
  ])
  expect(height, name).toBeLessThanOrEqual(view!)
}

test('beli: harus setuju syarat dulu, lalu pesanannya dikirim dan halaman bayar dibuka', async ({
  page,
}) => {
  const fake = await signedIn(page)
  fake.answerPayment(200, { invoice: INVOICE, url: CHECKOUT })
  await page.route('https://sandbox.doku.com/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<h1>DOKU</h1>' }),
  )
  await page.goto('/beli')
  await page.getByRole('radio', { name: /Pass 3 bulan/ }).check()
  await page.getByRole('button', { name: 'Lanjut' }).click()
  await expect(page).toHaveURL(/\/beli\/bayar\?paket=pass-3$/)
  await expect(page.getByText('Pass 3 bulan')).toBeVisible()
  await expect(page.getByText(RINA.email)).toBeVisible()
  const pay = page.getByRole('button', { name: 'Bayar Rp49.000' })
  const agree = page.getByRole('checkbox', { name: /Aku setuju dengan syarat pembelian/ })
  await expect(agree).not.toBeChecked()
  await expect(pay).toBeDisabled()
  await agree.check()
  await pay.click()
  await expect(page.getByRole('heading', { name: 'DOKU' })).toBeVisible()
  expect(fake.payments).toEqual([{ kind: 'pass', months: 3, terms: TERMS_VERSION, locale: 'id' }])
})

test('beli: alasan penolakan terbaca, dan alamat di luar DOKU tidak dibuka', async ({ page }) => {
  const fake = await signedIn(page)
  await page.goto('/beli/bayar?paket=maneki')
  await page.getByRole('checkbox').check()
  const pay = page.getByRole('button', { name: 'Bayar Rp49.000' })
  for (const [status, body, text] of [
    [409, { error: 'slots held' }, /Slot terakhir lagi dibayar orang lain/],
    [409, { error: 'slots full' }, 'Slot Maneki udah habis.'],
    [502, { error: 'provider' }, /Uangmu belum terpotong/],
    [200, { url: 'https://doku.com.jahat.id/x' }, /Uangmu belum terpotong/],
  ] as const) {
    fake.answerPayment(status, body)
    await pay.click()
    await expect(page.getByRole('alert')).toHaveText(text)
    await expect(pay).toBeEnabled()
  }
  await expect(page).toHaveURL(/\/beli\/bayar/)
  await fits(page, 'pesan galat')
})

test('beli: slot yang habis terlihat tanpa memuat ulang halaman', async ({ page }) => {
  await page.clock.install()
  const fake = await signedIn(page, rights({ manekiTaken: 98 }))
  await page.goto('/beli')
  const maneki = page.getByRole('radio', { name: /Maneki/ })
  await expect(page.getByText('Sisa 2 dari 100 slot')).toBeVisible()
  await expect(maneki).toBeChecked()
  fake.setAccess(rights({ manekiTaken: 99 }))
  await page.clock.fastForward(31_000)
  await expect(page.getByText('Sisa 1 dari 100 slot')).toBeVisible()
  fake.setAccess(rights({ manekiTaken: 100 }))
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(page.getByText('Slot habis')).toBeVisible()
  await expect(maneki).toBeDisabled()
})

test('beli: ditolak karena slot habis, pilihan paketnya ikut diperbarui', async ({ page }) => {
  const fake = await signedIn(page, rights({ manekiTaken: 99 }))
  await page.goto('/beli/bayar?paket=maneki')
  await page.getByRole('checkbox').check()
  fake.setAccess(rights({ manekiTaken: 100 }))
  fake.answerPayment(409, { error: 'slots full' })
  await page.getByRole('button', { name: 'Bayar Rp49.000' }).click()
  await expect(page.getByRole('alert')).toHaveText('Slot Maneki udah habis.')
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('atum:akses')))
    .toContain('"manekiTaken":100')
  await page.getByRole('button', { name: 'Kembali' }).click()
  await expect(page.getByText('Slot habis')).toBeVisible()
})

test('beli: tamu masuk dulu lalu kembali ke pesanannya', async ({ page }) => {
  await server(page)
  await page.goto('/beli')
  await page.getByRole('radio', { name: /Pass 1 bulan/ }).check()
  await page.getByRole('button', { name: 'Lanjut' }).click()
  await expect(page).toHaveURL(/\/masuk\?dari=/)
  await login(page)
  await expect(page).toHaveURL(/\/beli\/bayar\?paket=pass-1$/)
  await expect(page.getByRole('button', { name: 'Bayar Rp19.000' })).toBeVisible()
})

test('beli: belum dijual hanya admin yang bisa mencoba; pemilik Maneki tidak ditawari lagi', async ({
  page,
}) => {
  const fake = await signedIn(page, rights({ shop: false }))
  await page.goto('/beli')
  await expect(page.getByText('Paket belum dijual')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Lanjut' })).toHaveCount(0)
  await page.goto('/beli/bayar?paket=maneki')
  await expect(page).toHaveURL(/\/beli$/)

  const forever = { kind: 'maneki', startsAt: iso(-1), endsAt: null }
  fake.setAccess(rights({ plans: [forever] }))
  await page.goto('/beli')
  await expect(page.getByText('Paket kamu aktif selamanya.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Lanjut' })).toHaveCount(0)
})

test('admin mencoba membeli sebelum dijual', async ({ page }) => {
  await signedIn(page, rights({ shop: false }), { admin: true })
  await page.goto('/beli')
  await page.getByRole('button', { name: 'Lanjut' }).click()
  await expect(page.getByRole('button', { name: 'Bayar Rp49.000' })).toBeVisible()
})

test('selesai: menunggu kabar, lalu paketnya langsung aktif', async ({ page }) => {
  const fake = await signedIn(page)
  await page.goto(`/beli/selesai?nomor=${INVOICE}`)
  await expect(page.getByRole('heading', { name: 'Pembayaran sedang diproses' })).toBeVisible()
  await fits(page, 'menunggu')
  fake.setPurchases([purchase()])
  fake.setAccess(rights({ plans: [{ kind: 'maneki', startsAt: iso(-1), endsAt: null }] }))
  await expect(page.getByRole('heading', { name: 'Pembayaran berhasil!' })).toBeVisible()
  await page.getByRole('button', { name: 'Mulai belajar' }).click()
  await toMap(page)
  await page.goto('/beli')
  await expect(page.getByText('Paket kamu aktif selamanya.')).toBeVisible()
})

test('selesai: kabar telat bisa dicek ulang, uang yang harus dikembalikan diberi tahu', async ({
  page,
}) => {
  const fake = await signedIn(page)
  fake.answerPayment(200, { status: 'pending' })
  await page.goto(`/beli/selesai?nomor=${INVOICE}`)
  await expect(page.getByRole('heading', { name: 'Pembayaranmu belum masuk' })).toBeVisible({
    timeout: 90_000,
  })
  expect(fake.payments).toEqual([{ action: 'check', invoice: INVOICE }])
  fake.setPurchases([purchase({ status: 'attention', refundUntil: null })])
  await page.getByRole('button', { name: 'Cek lagi' }).click()
  await expect(page.getByRole('heading', { name: 'Uangmu kami kembalikan' })).toBeVisible()
  await expect(page.getByText(INVOICE)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Kirim email' })).toBeVisible()
  await fits(page, 'dikembalikan')
})

test('riwayat: status berganti sendiri, dan kabar yang hilang dicari ke penyedia', async ({
  page,
}) => {
  const unpaid = { status: 'pending', paidAt: null, refundUntil: null }
  const fake = await signedIn(page)
  fake.answerPayment(200, { status: 'pending' })
  // Lewat waktu dan tidak dibayar: tidak ditampilkan, tetapi tetap ditanyakan.
  fake.setPurchases([purchase(unpaid)])
  await page.goto('/beli/riwayat')
  await expect(page.getByText('Belum ada pembelian.')).toBeVisible()
  await expect.poll(() => fake.payments).toContainEqual({ action: 'check' })

  fake.setPurchases([purchase({ ...unpaid, url: CHECKOUT })])
  await page.reload()
  await expect(page.getByText('Belum dibayar')).toBeVisible()
  fake.setPurchases([purchase()])
  await expect(page.getByText('Berhasil', { exact: true })).toBeVisible({ timeout: 15_000 })

  const asked = fake.payments.length
  await page.reload()
  await expect(page.getByText('Berhasil', { exact: true })).toBeVisible()
  expect(fake.payments).toHaveLength(asked)
})

test('riwayat: baru kembali dari halaman bayar disebut sedang diproses', async ({ page }) => {
  const fake = await signedIn(page)
  fake.answerPayment(200, { status: 'pending' })
  const unpaid = { status: 'pending', paidAt: null, refundUntil: null, url: CHECKOUT }
  fake.setPurchases([purchase(unpaid)])
  await page.goto(`/beli/selesai?nomor=${INVOICE}`)
  await expect(page.getByRole('heading', { name: 'Pembayaran sedang diproses' })).toBeVisible()
  // Pindah layar tanpa memuat ulang, seperti ketukan di dalam aplikasi.
  await page.evaluate(() => {
    history.pushState(null, '', '/beli/riwayat')
    dispatchEvent(new PopStateEvent('popstate'))
  })
  await expect(page.getByText('Sedang diproses', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Lanjut bayar' })).toHaveCount(0)
  fake.setPurchases([purchase()])
  await expect(page.getByText('Berhasil', { exact: true })).toBeVisible({ timeout: 15_000 })
})

test('selesai di jendela yang belum masuk akun mengarahkan kembali ke aplikasi', async ({
  page,
}) => {
  await server(page)
  await page.goto(`/beli/selesai?nomor=${INVOICE}`)
  await expect(page.getByRole('heading', { name: 'Pembayaranmu lagi diproses' })).toBeVisible()
})

for (const lang of ['id', 'en'] as const)
  test(`layar pembelian rapi di semua ukuran (${lang})`, async ({ page }, testInfo) => {
    const fake = await signedIn(page)
    if (lang === 'en') await page.evaluate(() => localStorage.setItem('atum:lang', 'en'))
    fake.setPurchases([
      purchase({ status: 'pending', paidAt: null, url: CHECKOUT, refundUntil: null }),
      purchase({ invoice: 'ATM-261224-00000001' }),
      purchase({
        invoice: 'ATM-261223-00000002',
        kind: 'pass',
        months: 12,
        price: 99_000,
        status: 'refunded',
        refundUntil: null,
      }),
    ])
    const sizes = [
      [375, 660],
      [360, 640],
      [390, 844],
      [1280, 800],
    ] as const
    const shot = (name: string, width: number) =>
      page.screenshot({ path: testInfo.outputPath(`${name}-${lang}-${width}.png`) })
    await page.goto('/beli/bayar?paket=pass-12')
    await expect(page.getByRole('checkbox')).toBeVisible()
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height })
      await page.waitForTimeout(300)
      await fits(page, `pesanan ${width}`)
      if (width >= 1024) {
        // Layar satu langkah di desktop: satu blok di tengah, sisa atas dan bawahnya seimbang.
        const [top, bottom] = await page.evaluate(() => [
          document.querySelector('header')!.getBoundingClientRect().top,
          innerHeight - document.querySelector('main')!.getBoundingClientRect().bottom,
        ])
        expect(Math.abs(top! - bottom!)).toBeLessThanOrEqual(60)
      }
      await shot('pesanan', width)
    }
    await page.goto('/beli/riwayat')
    await expect(page.getByText(INVOICE)).toBeVisible()
    await expect(
      page.getByRole('link', { name: lang === 'id' ? /^Minta uang kembali/ : /^Ask for a refund/ }),
    ).toHaveCount(1)
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height })
      await page.waitForTimeout(200)
      await expectNoHorizontalScroll(page)
      await shot('riwayat', width)
    }
    await page.goto(`/beli/selesai?nomor=ATM-261224-00000001`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      lang === 'id' ? 'Pembayaran berhasil!' : 'Payment successful!',
    )
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height })
      await page.waitForTimeout(300)
      await fits(page, `selesai ${width}`)
      await shot('selesai', width)
    }
    await page.goto('/beli')
    await page.setViewportSize({ width: 375, height: 660 })
    await expect(page.getByRole('group')).toBeVisible()
    await page.screenshot({ path: testInfo.outputPath(`beli-${lang}.png`), fullPage: true })
    await page.goto('/tentang/syarat')
    await expect(page.getByText('halo@atum.pet').first()).toBeVisible()
    await expectNoHorizontalScroll(page)
    await page.screenshot({ path: testInfo.outputPath(`syarat-${lang}.png`), fullPage: true })
  })

test('dashboard Paket: pembelian yang harus dikembalikan dan pencatatan dana kembali', async ({
  page,
  baseURL,
}, testInfo) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto(`${baseURL!.replace('5198', '5199')}/admin/dashboard/paket`)
  await expect(page.getByText('Harus dikembalikan, slot habis').first()).toBeVisible()
  await expect(page.getByText('Rp167.000').first()).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('pembelian.png'), fullPage: true })
  const refund = page.getByRole('button', { name: 'Catat dana ATM-270110-00000002 sudah' }).first()
  await refund.click()
  await refund.click()
  await expect(page.getByText('Rp118.000').first()).toBeVisible()
  await page.getByLabel('Nomor pembelian').fill('atm-270110-00000003')
  await page.getByRole('button', { name: 'Cari', exact: true }).click()
  await expect(page.getByText('ATM-270110-00000004')).toHaveCount(0)
  await expect(page.getByText('ATM-270110-00000003').first()).toBeVisible()
  await page.setViewportSize({ width: 375, height: 660 })
  await expectNoHorizontalScroll(page)
})
