import { expect, test, type Page } from './base.ts'
import { accountState, passedKana, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll } from './helpers.ts'

const ID_STEPS = [
  { target: 'map', title: 'Jejak Paw' },
  { target: 'city', title: 'Papan Kota' },
  { target: 'buku-paw', title: 'Buku Paw' },
  { target: 'shop', title: 'Toko Koban' },
  { target: 'tab-review', title: 'Ulangan & JLPT' },
  { target: 'tab-kana', title: 'Huruf & Kanji' },
  { target: 'tab-words', title: 'Koleksi Kata' },
  { target: 'tab-profile', title: 'Profil & Lemari' },
] as const

const KANA_STEPS = [
  { target: 'kana-start', title: 'Gerbang Kana' },
  { target: 'shop', title: 'Toko Koban' },
  { target: 'tab-learn', title: 'Peta Kota' },
  { target: 'tab-review', title: 'Ulangan & JLPT' },
  { target: 'tab-words', title: 'Koleksi Kata' },
  { target: 'tab-profile', title: 'Profil & Lemari' },
] as const

function firstTimeState(withArrival = true, withKana = true) {
  const state = accountState('new')
  delete state.user!.settings.tourSeen
  if (!withArrival) delete state.user!.settings.arrivals
  if (!withKana) delete state.progress.kana
  return state
}

async function tourSeen(page: Page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!).user.settings.tourSeen)
}

async function expectCardFitsViewport(page: Page, width: number, height: number) {
  const card = page.locator('[data-tour-card]')
  await expect(card).toBeVisible()
  await expect
    .poll(async () => {
      const box = await card.boundingBox()
      if (!box) return false
      return (
        box.x >= 0 &&
        box.y >= 0 &&
        box.x + box.width <= width + 1 &&
        box.y + box.height <= height + 1
      )
    })
    .toBe(true)
  await expectNoHorizontalScroll(page)
}

for (const [label, width, height] of [
  ['HP 375x660', 375, 660],
  ['HP 360x640', 360, 640],
  ['Desktop 1280x800', 1280, 800],
] as const) {
  test(`tur pengenalan: ${ID_STEPS.length + 1} langkah pengguna baru di ${label} lalu tidak muncul lagi`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await seedAccount(page, firstTimeState(false))
    await page.goto('/belajar')
    // Pengguna pertama melewati sambutan kota Fukuoka lalu langsung mendapat tur sorotan.
    await expect(page).toHaveURL(/\/tiba$/)
    await page.getByRole('button', { name: 'Jelajahi Fukuoka', exact: true }).click()
    await expect(page).toHaveURL(/\/belajar$/)

    const total = ID_STEPS.length + 1
    const dialog = page.getByRole('dialog', { name: ID_STEPS[0].title })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Kembali', exact: true })).toHaveCount(0)

    for (let index = 0; index < ID_STEPS.length; index += 1) {
      const step = ID_STEPS[index]!
      const card = page.getByRole('dialog', { name: step.title })
      await expect(card).toBeVisible()
      await expect(card.getByText(`${index + 1} / ${total}`, { exact: true })).toBeVisible()
      const spotlight = page.locator(`[data-tour-spotlight="${step.target}"]`)
      await expect(spotlight).toBeVisible()
      if (step.target === 'map' && width < 1024) {
        // Pastikan jari Paw yang disorot sudah digulir naik di atas bar tab bawah.
        await expect
          .poll(async () => {
            const box = await spotlight.boundingBox()
            return box ? box.y + box.height : height
          })
          .toBeLessThan(height - 76)
      }
      await expectCardFitsViewport(page, width, height)

      // Pastikan tombol Kembali bekerja di langkah ke-2.
      if (index === 1) {
        await card.getByRole('button', { name: 'Kembali', exact: true }).click()
        await expect(page.getByRole('dialog', { name: ID_STEPS[0].title })).toBeVisible()
        await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
        await expect(card).toBeVisible()
      }

      await card.getByRole('button', { name: 'Lanjut', exact: true }).click()
    }

    // Langkah terakhir: ajakan pasang PWA tampil untuk semua browser yang belum terpasang.
    const installCard = page.getByRole('dialog', { name: 'Pasang di layar utama' })
    await expect(installCard).toBeVisible()
    await expect(installCard.getByText(`${total} / ${total}`, { exact: true })).toBeVisible()
    await expect(
      installCard.getByRole('button', { name: 'Lihat cara pasang', exact: true }),
    ).toBeVisible()
    await expectCardFitsViewport(page, width, height)
    await installCard.getByRole('button', { name: 'Mulai belajar', exact: true }).click()

    await expect(page.locator('[data-tour-card]')).toHaveCount(0)
    expect(await tourSeen(page)).toBe(true)

    // Muat ulang: tur tidak tampil lagi.
    await page.reload()
    await expect(page.getByRole('button', { name: 'Ganti kota', exact: true })).toBeVisible()
    await page.waitForTimeout(300)
    await expect(page.locator('[data-tour-card]')).toHaveCount(0)
  })
}

test('tur pengenalan: tombol Lewati langsung menutup dan menyimpan tourSeen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await seedAccount(page, firstTimeState(true))
  await page.goto('/belajar')

  const dialog = page.getByRole('dialog', { name: ID_STEPS[0].title })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Lewati', exact: true }).click()

  await expect(page.locator('[data-tour-card]')).toHaveCount(0)
  expect(await tourSeen(page)).toBe(true)

  await page.reload()
  await expect(page.getByRole('button', { name: 'Ganti kota', exact: true })).toBeVisible()
  await page.waitForTimeout(300)
  await expect(page.locator('[data-tour-card]')).toHaveCount(0)
})

test('tur pengenalan: papan ketik ArrowRight maju dan Escape menutup', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await seedAccount(page, firstTimeState(true))
  await page.goto('/belajar')

  await expect(page.getByRole('dialog', { name: ID_STEPS[0].title })).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('dialog', { name: ID_STEPS[1].title })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-tour-card]')).toHaveCount(0)
  expect(await tourSeen(page)).toBe(true)
})

test('tur pengenalan: bisa diputar ulang dari Pengaturan dan mendukung bahasa Inggris', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await seedAccount(page, accountState('new'))
  await page.goto('/pengaturan')

  // Bahasa Indonesia: klik "Tur pengenalan aplikasi" membuka tur di /belajar walau tourSeen sudah true.
  await page.getByRole('button', { name: 'Tur pengenalan aplikasi', exact: true }).click()
  await expect(page).toHaveURL(/\/belajar$/)
  await expect(page.getByRole('dialog', { name: ID_STEPS[0].title })).toBeVisible()
  await page.getByRole('button', { name: 'Lewati', exact: true }).click()
  await expect(page.locator('[data-tour-card]')).toHaveCount(0)

  // Muat ulang tidak membuka tur lagi setelah putar ulang ditutup.
  await page.reload()
  await expect(page.getByRole('button', { name: 'Ganti kota', exact: true })).toBeVisible()
  await page.waitForTimeout(300)
  await expect(page.locator('[data-tour-card]')).toHaveCount(0)

  // Bahasa Inggris: putar ulang dari Settings.
  await page.goto('/pengaturan')
  await page.getByRole('radio', { name: 'English', exact: true }).click()
  await page.getByRole('button', { name: 'App guided tour', exact: true }).click()
  await expect(page).toHaveURL(/\/belajar$/)
  const enCard = page.getByRole('dialog', { name: 'Paw Trail' })
  await expect(enCard).toBeVisible()
  await enCard.getByRole('button', { name: 'Skip', exact: true }).click()
  await expect(page.locator('[data-tour-card]')).toHaveCount(0)
})

for (const [label, width, height] of [
  ['HP 375x660', 375, 660],
  ['Desktop 1280x800', 1280, 800],
] as const) {
  test(`tur gerbang kana: ${KANA_STEPS.length + 1} langkah di /kana (${label}) lalu tidak muncul lagi di /belajar`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await seedAccount(page, firstTimeState(true, false))
    await page.goto('/kana')

    const total = KANA_STEPS.length + 1
    for (let index = 0; index < KANA_STEPS.length; index += 1) {
      const step = KANA_STEPS[index]!
      const card = page.getByRole('dialog', { name: step.title })
      await expect(card).toBeVisible()
      await expect(card.getByText(`${index + 1} / ${total}`, { exact: true })).toBeVisible()
      await expect(page.locator(`[data-tour-spotlight="${step.target}"]`)).toBeVisible()
      await expectCardFitsViewport(page, width, height)
      await card.getByRole('button', { name: 'Lanjut', exact: true }).click()
    }

    const installCard = page.getByRole('dialog', { name: 'Pasang di layar utama' })
    await expect(installCard).toBeVisible()
    await expect(installCard.getByText(`${total} / ${total}`, { exact: true })).toBeVisible()
    await expectCardFitsViewport(page, width, height)
    await installCard.getByRole('button', { name: 'Mulai belajar', exact: true }).click()

    await expect(page.locator('[data-tour-card]')).toHaveCount(0)
    expect(await tourSeen(page)).toBe(true)

    // Muat ulang /kana: tur tidak tampil lagi.
    await page.reload()
    await expect(
      page.getByRole('button', { name: 'Sudah hafal? Tes lewati kana', exact: true }),
    ).toBeVisible()
    await page.waitForTimeout(250)
    await expect(page.locator('[data-tour-card]')).toHaveCount(0)

    // Setelah lulus kana dan masuk /belajar: tidak tampil tur kedua kalinya karena tourSeen sudah true.
    await page.evaluate((kana) => {
      const state = JSON.parse(localStorage.getItem('atum:v1')!)
      state.progress.kana = kana
      localStorage.setItem('atum:v1', JSON.stringify(state))
    }, passedKana())
    await page.goto('/belajar')
    await expect(page.getByRole('button', { name: 'Ganti kota', exact: true })).toBeVisible()
    await page.waitForTimeout(300)
    await expect(page.locator('[data-tour-card]')).toHaveCount(0)
  })
}

test('tur gerbang kana: pengguna belum buka Paw tetap bisa putar ulang dari Pengaturan', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  const state = accountState('new')
  delete state.progress.kana
  await seedAccount(page, state)
  await page.goto('/pengaturan')

  await page.getByRole('button', { name: 'Tur pengenalan aplikasi', exact: true }).click()
  await expect(page).toHaveURL(/\/kana$/)
  await expect(page.getByRole('dialog', { name: 'Gerbang Kana' })).toBeVisible()
  await page.getByRole('button', { name: 'Lewati', exact: true }).click()
  await expect(page.locator('[data-tour-card]')).toHaveCount(0)
})

test('rute belajarmu: muat tanpa gulir di 360x640 & 375x660 dengan kota dan Atum utuh', async ({
  page,
}) => {
  for (const [width, height] of [
    [360, 640],
    [375, 660],
  ] as const) {
    await page.setViewportSize({ width, height })
    await seedAccount(page, accountState('new'))
    await page.goto('/onboarding')
    await page.getByRole('radio', { name: /Budaya/ }).click()
    const next = page.getByRole('button', { name: 'Lanjut', exact: true })
    await next.click()
    await next.click()
    await page.getByRole('radio', { name: /Belum sama sekali/ }).click()
    await next.click()

    const route = page.getByRole('list', { name: 'Rute belajarmu' })
    await expect(route.getByRole('listitem')).toHaveText([
      /Kana.*Dasar/,
      /JLPT N5.*Fukuoka · Hiroshima/,
      /JLPT N4.*Okayama · Kobe/,
      /JLPT N3.*Osaka · Kyoto · Nagoya/,
      /Segera hadir.*N2/,
    ])
    await expect(next).toBeInViewport({ ratio: 1 })
    const fits = await page.evaluate(() => ({
      widthOk: document.documentElement.scrollWidth <= window.innerWidth,
      heightOk: document.documentElement.scrollHeight <= window.innerHeight,
    }))
    expect(fits).toEqual({ widthOk: true, heightOk: true })
  }
})

test('tur pengenalan: langkah terakhir Pasang di layar utama muncul saat beforeinstallprompt dan memicu pasang', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await seedAccount(page, firstTimeState(true))
  await page.goto('/belajar')

  await expect(page.getByRole('dialog', { name: ID_STEPS[0].title })).toBeVisible()

  await page.evaluate(() => {
    const win = window as Window & { __tourInstallPrompts?: number }
    win.__tourInstallPrompts = 0
    const event = new Event('beforeinstallprompt', { cancelable: true }) as Event & {
      prompt: () => Promise<void>
      userChoice: Promise<{ outcome: 'accepted'; platform: string }>
    }
    event.prompt = async () => {
      win.__tourInstallPrompts = (win.__tourInstallPrompts ?? 0) + 1
    }
    event.userChoice = Promise.resolve({ outcome: 'accepted', platform: 'web' })
    window.dispatchEvent(event)
  })

  for (let index = 0; index < ID_STEPS.length; index += 1) {
    const step = ID_STEPS[index]!
    const card = page.getByRole('dialog', { name: step.title })
    await expect(card).toBeVisible()
    await expect(
      card.getByText(`${index + 1} / ${ID_STEPS.length + 1}`, { exact: true }),
    ).toBeVisible()
    await card.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }

  const installCard = page.getByRole('dialog', { name: 'Pasang di layar utama' })
  await expect(installCard).toBeVisible()
  await expect(
    installCard.getByText(`${ID_STEPS.length + 1} / ${ID_STEPS.length + 1}`, { exact: true }),
  ).toBeVisible()
  await expect(page.locator('[data-tour-spotlight]')).toHaveCount(0)
  await expectCardFitsViewport(page, 375, 660)
  await expect(
    installCard.getByRole('button', { name: 'Mulai belajar', exact: true }),
  ).toBeVisible()

  await installCard.getByRole('button', { name: 'Pasang sekarang', exact: true }).click()
  expect(
    await page.evaluate(
      () => (window as Window & { __tourInstallPrompts?: number }).__tourInstallPrompts,
    ),
  ).toBe(1)
  await expect(page.locator('[data-tour-card]')).toHaveCount(0)
  expect(await tourSeen(page)).toBe(true)
})

test('tur pengenalan: Safari iOS menampilkan langkah Pasang di layar utama di /belajar & /kana dan membuka InstallSheet', async ({
  browser,
}) => {
  const iosUA =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'

  // 1. Tur /belajar (8 langkah) -> klik Pasang sekarang membuka InstallSheet lalu menutup tur.
  const homeContext = await browser.newContext({
    viewport: { width: 375, height: 660 },
    userAgent: iosUA,
  })
  const homePage = await homeContext.newPage()
  await homePage.addInitScript(() => localStorage.setItem('atum:lang', 'id'))
  await seedAccount(homePage, firstTimeState(true))
  await homePage.goto('/belajar')

  for (let index = 0; index < ID_STEPS.length; index += 1) {
    const card = homePage.getByRole('dialog', { name: ID_STEPS[index]!.title })
    await expect(card).toBeVisible()
    await expect(
      card.getByText(`${index + 1} / ${ID_STEPS.length + 1}`, { exact: true }),
    ).toBeVisible()
    await card.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }

  const installCard = homePage.getByRole('dialog', { name: 'Pasang di layar utama' })
  await expect(installCard).toBeVisible()
  await expect(
    installCard.getByText(`${ID_STEPS.length + 1} / ${ID_STEPS.length + 1}`, { exact: true }),
  ).toBeVisible()
  await expect(homePage.locator('[data-tour-spotlight]')).toHaveCount(0)
  await expectCardFitsViewport(homePage, 375, 660)

  await installCard.getByRole('button', { name: 'Lihat cara pasang', exact: true }).click()
  const sheet = homePage.getByRole('dialog', { name: 'Pasang atum di iPhone' })
  await expect(sheet).toBeVisible()
  await expect(sheet).toContainText('Tambah ke Layar Utama')
  await sheet.getByRole('button', { name: 'Mengerti', exact: true }).click()
  await expect(sheet).toBeHidden()
  await expect(homePage.locator('[data-tour-card]')).toHaveCount(0)
  expect(await tourSeen(homePage)).toBe(true)
  await homeContext.close()

  // 2. Tur /kana (7 langkah) -> Mulai belajar langsung selesai tanpa wajib pasang.
  const kanaContext = await browser.newContext({
    viewport: { width: 375, height: 660 },
    userAgent: iosUA,
  })
  const kanaPage = await kanaContext.newPage()
  await kanaPage.addInitScript(() => localStorage.setItem('atum:lang', 'id'))
  await seedAccount(kanaPage, firstTimeState(true, false))
  await kanaPage.goto('/kana')

  for (let index = 0; index < KANA_STEPS.length; index += 1) {
    const card = kanaPage.getByRole('dialog', { name: KANA_STEPS[index]!.title })
    await expect(card).toBeVisible()
    await expect(
      card.getByText(`${index + 1} / ${KANA_STEPS.length + 1}`, { exact: true }),
    ).toBeVisible()
    await card.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }

  const kanaInstall = kanaPage.getByRole('dialog', { name: 'Pasang di layar utama' })
  await expect(kanaInstall).toBeVisible()
  await expect(
    kanaInstall.getByText(`${KANA_STEPS.length + 1} / ${KANA_STEPS.length + 1}`, { exact: true }),
  ).toBeVisible()
  await expectCardFitsViewport(kanaPage, 375, 660)
  await kanaInstall.getByRole('button', { name: 'Mulai belajar', exact: true }).click()
  await expect(kanaPage.locator('[data-tour-card]')).toHaveCount(0)
  expect(await tourSeen(kanaPage)).toBe(true)
  await kanaContext.close()
})

test('tur pengenalan: menyembunyikan langkah pasang saat sudah berjalan sebagai PWA standalone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.addInitScript(() => {
    const original = window.matchMedia.bind(window)
    window.matchMedia = (query: string) =>
      query === '(display-mode: standalone)'
        ? ({
            matches: true,
            media: query,
            onchange: null,
            addListener: () => {},
            removeListener: () => {},
            addEventListener: () => {},
            removeEventListener: () => {},
            dispatchEvent: () => false,
          } as MediaQueryList)
        : original(query)
  })
  await seedAccount(page, firstTimeState(true))
  await page.goto('/belajar')

  for (let index = 0; index < ID_STEPS.length; index += 1) {
    const card = page.getByRole('dialog', { name: ID_STEPS[index]!.title })
    await expect(card).toBeVisible()
    await expect(card.getByText(`${index + 1} / ${ID_STEPS.length}`, { exact: true })).toBeVisible()
    const nextName = index === ID_STEPS.length - 1 ? 'Mulai belajar' : 'Lanjut'
    await card.getByRole('button', { name: nextName, exact: true }).click()
  }

  await expect(page.getByRole('dialog', { name: 'Pasang di layar utama' })).toHaveCount(0)
  await expect(page.locator('[data-tour-card]')).toHaveCount(0)
  expect(await tourSeen(page)).toBe(true)
})

test('tur pengenalan: browser dalam aplikasi (TikTok/IG) dan browser biasa menampilkan panduan pasang yang sesuai', async ({
  browser,
}) => {
  const cases = [
    {
      label: 'TikTok iOS',
      ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 musical_ly_36.0.0',
      sheetTitle: 'Buka di Safari untuk memasang',
      expectedText: 'Buka di Safari',
    },
    {
      label: 'Instagram Android',
      ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36 Instagram 345.0.0',
      sheetTitle: 'Buka di Chrome untuk memasang',
      expectedText: 'Buka di Chrome',
    },
    {
      label: 'Safari Mac',
      ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_6_1) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Safari/605.1.15',
      sheetTitle: 'Pasang atum di Mac',
      expectedText: 'Tambahkan ke Dock',
    },
    {
      label: 'Browser biasa',
      ua: undefined,
      sheetTitle: 'Pasang atum dari browser',
      expectedText: 'Instal aplikasi',
    },
  ] as const

  for (const item of cases) {
    const context = await browser.newContext({
      viewport: { width: 375, height: 660 },
      ...(item.ua ? { userAgent: item.ua } : {}),
    })
    const page = await context.newPage()
    await page.addInitScript(() => localStorage.setItem('atum:lang', 'id'))
    await seedAccount(page, firstTimeState(true))
    await page.goto('/belajar')

    for (let index = 0; index < ID_STEPS.length; index += 1) {
      await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    }

    const installCard = page.getByRole('dialog', { name: 'Pasang di layar utama' })
    await expect(installCard, item.label).toBeVisible()
    await installCard.getByRole('button', { name: 'Lihat cara pasang', exact: true }).click()
    const sheet = page.getByRole('dialog', { name: item.sheetTitle })
    await expect(sheet, item.label).toBeVisible()
    await expect(sheet).toContainText(item.expectedText)
    await expectNoHorizontalScroll(page)
    await sheet.getByRole('button', { name: 'Mengerti', exact: true }).click()
    await expect(sheet).toBeHidden()
    await expect(page.locator('[data-tour-card]')).toHaveCount(0)
    await context.close()
  }
})
