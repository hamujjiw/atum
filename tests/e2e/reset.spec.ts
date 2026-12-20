import { expect, test } from './base.ts'
import { normalizeLook } from '../../src/domain/catLook.ts'
import { CLOSET_VERSION, emptyCloset } from '../../src/domain/closet.ts'
import { CURRICULUM_VERSION } from '../../src/domain/progressModel.ts'
import { newUser } from '../../src/services/local/defaults.ts'
import { migrate } from '../../src/services/local/store.ts'
import { accountState, passedKana } from './accounts.ts'

const now = 1_800_000_000_000

/** Akun lama yang terisi di semua bagian yang harus dikosongkan rilis N5. */
function fullLegacy(version: number) {
  const state = accountState('migrated', now)
  const user = state.user!
  user.contentVersion = version
  user.mascot = 'miko'
  user.displayName = 'Rina'
  user.email = 'rina@contoh.com'
  user.provider = 'email'
  Object.assign(user.settings, {
    theme: 'dark',
    voice: 'recorded',
    look: { coat: 'oren', eyes: 'hijau' },
    catName: 'Kumo',
    city: 'hiroshima',
    arrivals: ['fukuoka', 'hiroshima'],
    ticketFailedAt: { okayama: now - 5 },
  })
  user.stats = { ...user.stats, xpTotal: 4200, lessonsCompleted: 80, streakCurrent: 30 }
  user.history = { '2026-11-01': { xp: 40, lessons: 2 } } as never
  user.badges = { 'langkah-pertama': now - 9 }
  user.closet = {
    ...emptyCloset(CLOSET_VERSION),
    legacy: 75,
    owned: { samurai: { at: now - 3, price: 0, from: 'legacy' } },
    wear: 'samurai',
  } as never
  state.progress.kana = passedKana()
  state.progress.placement = { result: 'h-u3', takenAt: now - 3 }
  state.progress.units['h-u1'] = { status: 'completed' }
  state.progress.lessons['paw-03:one'] = {
    completedAt: now - 1,
    bestAccuracy: 1,
    timesCompleted: 1,
    sessionsDone: 3,
  }
  state.progress.lessons['surat-f1'] = state.progress.lessons['paw-03:one']
  state.srs.items['kanji:日'] = { lvl: 3, due: 1, ok: 3, ng: 0, last: 1 }
  state.srs.words = { 'vocab:ima': { lvl: 1, due: 1, ok: 1, ng: 0, last: 1 } }
  state.srs.kanji = { 'kanjiword:学校': { lvl: 1, due: 1, ok: 1, ng: 0, last: 1 } }
  return state
}

for (const version of [9, 10, 11]) {
  test(`reset rilis N5: data v${version} penuh jadi nol kecuali akun, kucing, dan pengaturan`, () => {
    const before = fullLegacy(version)
    const next = migrate(before, now)
    const user = next.user!
    expect(user.contentVersion).toBe(CURRICULUM_VERSION)
    expect(user).toMatchObject({
      displayName: 'Rina',
      email: 'rina@contoh.com',
      provider: 'email',
      createdAt: before.user!.createdAt,
      mascot: 'miko',
      onboarding: null,
      history: {},
      badges: {},
    })
    expect(user.stats).toMatchObject({ xpTotal: 0, lessonsCompleted: 0, streakCurrent: 0 })
    expect(user.closet).toEqual(emptyCloset(CLOSET_VERSION))
    expect(user.settings).toMatchObject({
      theme: 'dark',
      voice: 'recorded',
      look: normalizeLook(before.user!.settings.look!),
      catName: 'Kumo',
      adopted: true,
      resetNotice: now,
    })
    for (const gone of ['city', 'arrivals', 'ticketFailedAt', 'romajiNotice'])
      expect(user.settings, gone).not.toHaveProperty(gone)
    expect(next.progress).toEqual({
      lessons: {},
      units: {},
      placement: null,
      guestLessonUsed: false,
    })
    expect(next.srs).toEqual({ items: {}, words: {}, kanji: {} })
    expect(next.auth).toEqual(before.auth)
    // Sekali saja: data yang sudah di-reset tidak di-reset lagi.
    expect(migrate(next, now + 1000)).toEqual(next)
  })
}

test('reset rilis N5: akun baru dan data versi sekarang tidak di-reset dan tanpa pemberitahuan', () => {
  const state = accountState('new', now)
  const next = migrate(state, now)
  expect(next.user?.settings.resetNotice).toBeUndefined()
  expect(next.progress.kana).toEqual(state.progress.kana)
  const fresh = migrate({ ...state, user: newUser(now) }, now)
  expect(fresh.user?.settings.resetNotice).toBeUndefined()
})

test('reset rilis N5: pemberitahuan tampil sekali lalu hilang', async ({ page }) => {
  await page.addInitScript((state) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('atum:v1', JSON.stringify(state))
      sessionStorage.setItem('seeded', '1')
    }
  }, fullLegacy(11))
  await page.goto('/')
  const notice = page.getByRole('dialog', { name: 'Kurikulum atum diperbarui' })
  await expect(notice).toBeVisible()
  await expect(page).toHaveURL(/\/onboarding/)
  await notice.getByRole('button', { name: 'Mulai lagi' }).click()
  await expect(notice).toBeHidden()
  await page.reload()
  await expect(page).toHaveURL(/\/onboarding/)
  await expect(page.getByRole('dialog', { name: 'Kurikulum atum diperbarui' })).toHaveCount(0)
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(saved.user.settings.resetNotice).toBeUndefined()
  expect(saved.user.mascot).toBe('miko')
})

test('reset rilis N5: sesudah klik Mulai lagi, streak, XP, koban, SRS, dan ulangan semua 0 sementara kucing dan pengaturan tetap', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await page.addInitScript((state) => {
    if (!sessionStorage.getItem('seeded-after-reset')) {
      localStorage.setItem('atum:v1', JSON.stringify(state))
      sessionStorage.setItem('seeded-after-reset', '1')
    }
  }, fullLegacy(11))
  await page.goto('/belajar')
  // Sebelum klik Mulai lagi pun migrasi sudah mengosongkan progres dan membawa ke /onboarding.
  const notice = page.getByRole('dialog', { name: 'Kurikulum atum diperbarui' })
  await expect(notice).toBeVisible()
  await expect(page).toHaveURL(/\/onboarding/)
  await notice.getByRole('button', { name: 'Mulai lagi' }).click()
  await expect(notice).toBeHidden()

  // Selesaikan onboarding tanpa mengklaim sudah bisa kana (supaya SRS tidak diisi benih kana).
  await page.getByRole('radio', { name: 'Budaya dan hiburan' }).click()
  await page.getByRole('button', { name: 'Lanjut' }).click()
  await page.getByRole('button', { name: 'Lanjut' }).click()
  await page.getByRole('radio', { name: 'Belum sama sekali' }).click()
  await page.getByRole('button', { name: 'Lanjut' }).click()
  await page.getByRole('button', { name: 'Lanjut' }).click()
  await expect(page).toHaveURL(/\/(persiapan-kana|kana)/)

  // Buka tab Huruf (/kana): 0 huruf menuju Paw (bilahnya mengikuti gerbang Paw sejak 2813a871, bukan 104 huruf dasar),
  // tab Ulangan tanpa lencana angka (seperti 99+), dan Miko tetap tampil.
  await page.goto('/kana')
  await expect(page.getByText(/^Menuju Paw \(0\/\d+\)$/)).toBeVisible()
  await expect(page.getByRole('status').getByText('Miko', { exact: true })).toBeVisible()
  const reviewTab = page.getByRole('navigation').getByRole('link', { name: /Ulangan/ })
  await expect(reviewTab).toBeVisible()
  await expect(reviewTab).not.toContainText(/\d/)

  // Buka tab Ulangan: tidak ada soal jatuh tempo.
  await page.goto('/ulangan')
  await expect(page.getByText(/99\+/)).toHaveCount(0)

  // Buka Profil: streak 0, XP 0, koban 0, N5 0%, nama kucing Kumo & tema gelap tetap.
  await page.goto('/profil')
  await expect(page.getByRole('heading', { name: 'Kumo' })).toBeVisible()
  await expect(page.getByText('0 koban')).toBeVisible()
  await expect(page.getByRole('button', { name: '0 Hari beruntun' })).toBeVisible()
  await expect(page.getByRole('img', { name: '0 Total XP' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'N5', exact: true })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  // Cek data tersimpan: semua statistik, koban, & SRS 0, kucing & pengaturan tetap.
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1')!))
  expect(saved.user.stats).toMatchObject({ xpTotal: 0, lessonsCompleted: 0, streakCurrent: 0 })
  expect(saved.user.closet).toEqual(emptyCloset(CLOSET_VERSION))
  expect(saved.srs).toEqual({ items: {}, words: {}, kanji: {} })
  expect(saved.user.mascot).toBe('miko')
  expect(saved.user.settings).toMatchObject({
    theme: 'dark',
    voice: 'recorded',
    catName: 'Kumo',
    adopted: true,
  })
  expect(saved.user.settings.resetNotice).toBeUndefined()
})
