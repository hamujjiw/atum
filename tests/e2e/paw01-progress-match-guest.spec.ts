import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { pawWords } from '../../src/domain/paw01.ts'
import { play01, session01, step01, teach01 } from './paw01Play.ts'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

test.describe('Perbaikan Paw 1 pola, progres bar, banner kuning L05, dan kunci 1 pelajaran tamu', () => {
  test('Paw 1 Sesi 1 (tanpa ?langkah=): progres bar penuh 0–100%, banner kuning L05, kartu pola 〜は〜です, lalu tamu terkunci', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const state = accountState('new')
    state.auth = { status: 'guest', provider: null }
    state.progress.guestLessonUsed = false
    await seedAccount(page, state)

    await page.goto('/pelajaran/paw-01')
    await teach01(page, 'one', 0)

    const bar = page.getByRole('progressbar', { name: 'Progres pelajaran' })
    await expect(bar).toHaveAttribute('aria-valuenow', '0')

    // Jawab 2 soal awal: progres bar harus naik sesuai sesi (bukan 0–6% lintas seluruh Paw).
    await play01(page, 'one', 0, 0, 2)
    const afterTwo = Number(await bar.getAttribute('aria-valuenow'))
    expect(afterTwo).toBeGreaterThanOrEqual(12)

    // Lewati kartu kata ke-3 dan soal pengenalan hingga soal Pasangkan (L05).
    const matchIdx = session01('one', 0).exercises.findIndex(
      (key) => step01('one').exercises.find((entry) => entry.key === key)?.kind === 'match',
    )
    expect(matchIdx).toBeGreaterThan(1)
    await play01(page, 'one', 0, 2, matchIdx)

    // Di soal Pasangkan (L05), sengaja salah pilih 1 kali lalu cocokkan semua pasangan -> banner KUNING "Masih ada yang keliru."
    await expect(
      page.getByRole('heading', { name: 'Pasangkan yang cocok', exact: true }),
    ).toBeVisible()
    const matchQ = step01('one').exercises.find(
      (entry) => entry.key === session01('one', 0).exercises[matchIdx],
    )!
    if (matchQ.kind !== 'match') throw new Error('Expected match question')
    const words = matchQ.words.map((key) => pawWords[key]!)
    // Klik pasangan keliru dulu (kata 0 + arti 1)
    await page
      .getByRole('button', { name: new RegExp(`^${[...words[0]!.jp].join('\\s*')}$`, 'u') })
      .click()
    await button(page, words[1]!.meaning.id).click()
    await page.waitForTimeout(500)
    // Lalu cocokkan semua pasangan
    for (const word of words) {
      await page
        .getByRole('button', { name: new RegExp(`^${[...word.jp].join('\\s*')}$`, 'u') })
        .click()
      await button(page, word.meaning.id).click()
    }

    await expect(
      page.getByRole('status').filter({ hasText: 'Masih ada yang keliru.' }),
    ).toBeVisible()
    await expect(page.getByText('Belum tepat.', { exact: true })).toHaveCount(0)
    const banner = page.locator('section').filter({ has: page.getByText('Masih ada yang keliru.') })
    await expect(banner).toHaveAttribute('class', /warn/)
    await button(page, 'Lanjut').click()

    // Tepat sesudah pemanasan kata, kartu pola 〜は〜です wajib tampil di Sesi 1 sebelum soal kalimat/ketik!
    await expect(page.getByRole('heading', { name: '〜は〜です', exact: true })).toBeVisible()
    await expect(page.getByText('は dibaca わ', { exact: true })).toBeVisible()
    await button(page, 'Lanjut').click()

    // Selesaikan sisa Sesi 1 sampai layar ringkasan -> progres mencapai 100% di akhir sesi.
    await play01(page, 'one', 0, matchIdx + 1)
    await expect(
      page.getByRole('heading', { name: /^(?:Pelajaran selesai!|Nilai sempurna!)$/ }),
    ).toBeVisible()
    // Klik Lanjut melewati layar ringkasan/target/streak/lencana/koban: tamu langsung diminta buat akun!
    const lockMsg = page.getByText('Buat akun dulu untuk lanjut ke pelajaran berikutnya.')
    for (let i = 0; i < 8; i++) {
      if (await lockMsg.isVisible()) break
      await button(page, 'Lanjut').click()
      await page.waitForTimeout(300)
    }
    await expect(lockMsg).toBeVisible()

    // Menutup modal dan mencoba membuka rute pelajaran/latihan lain secara langsung tetap terkunci untuk tamu.
    for (const lockedUrl of [
      '/pelajaran/paw-01?langkah=one',
      '/latihan-kata',
      '/ulangan/sesi',
      '/ujian/latsol/n5/kosakata',
      '/pelajari-kana/hira',
    ]) {
      await page.goto(lockedUrl)
      await expect(
        page.getByText('Buat akun dulu untuk lanjut ke pelajaran berikutnya.'),
      ).toBeVisible()
    }
  })

  test('Tamu di tab Huruf (Kana) terkunci setelah menyelesaikan 1 pelajaran Kana pertama', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const state = accountState('new')
    state.auth = { status: 'guest', provider: null }
    state.progress.kana = undefined
    state.progress.guestLessonUsed = true
    await seedAccount(page, state)

    await page.goto('/kana')
    await page.getByRole('button', { name: /Pelajari huruf/ }).click()
    await expect(
      page.getByText('Buat akun dulu untuk lanjut ke pelajaran berikutnya.'),
    ).toBeVisible()
    await button(page, 'Kembali ke beranda').click()
    await page.getByRole('button', { name: 'Sudah hafal? Tes lewati kana', exact: true }).click()
    await expect(
      page.getByText('Buat akun dulu untuk lanjut ke pelajaran berikutnya.'),
    ).toBeVisible()

    // Setelah tamu membuat akun, niat pintasan (?lewati=1) harus bertahan agar langsung masuk pengantar tes,
    // bukan dialihkan ke pelajaran "Huruf bertitik".
    await page.getByRole('button', { name: /Google/ }).click()
    await expect(page).toHaveURL(/\/masuk\?mode=daftar&dari=%2Fpersiapan-kana%2Ftes%3Flewati%3D1$/)
    await page.getByRole('button', { name: /Google/ }).click()
    await expect(page).toHaveURL(/\/persiapan-kana\/tes\?lewati=1$/)
    await expect(button(page, 'Mulai tes kana')).toBeVisible()
    await expect(page.getByText('Huruf bertitik')).toHaveCount(0)

    // Jalur KanaLock melewati GuestQuotaGate: ?lewati=1 tetap diteruskan melalui /masuk setelah daftar.
    await page.evaluate((data) => localStorage.setItem('atum:v1', JSON.stringify(data)), state)
    await page.goto('/persiapan-kana/tes?lewati=1')
    await expect(
      page.getByText('Buat akun dulu untuk lanjut ke pelajaran berikutnya.'),
    ).toBeVisible()
    await page.getByRole('button', { name: /Google/ }).click()
    await expect(page).toHaveURL(/\/masuk\?mode=daftar&dari=%2Fpersiapan-kana%2Ftes%3Flewati%3D1$/)
    await page.getByRole('button', { name: /Google/ }).click()
    await expect(page).toHaveURL(/\/persiapan-kana\/tes\?lewati=1$/)
    await expect(button(page, 'Mulai tes kana')).toBeVisible()
  })
})
