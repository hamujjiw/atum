import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll, settled } from './helpers.ts'
import { canOpenPaw } from '../../src/domain/access.ts'
import { N2_RELEASED } from '../../src/domain/city.ts'
import { allMapPaws } from '../../src/domain/pawMap.ts'
import { pawStepId } from '../../src/domain/paw01.ts'

// Setelah saklar `N2_RELEASED` menyala: semua pintu N2 terbuka untuk akun yang sudah menyelesaikan N3.
test.skip(!N2_RELEASED, 'N2 belum dirilis')

const CITIES = ['fukuoka', 'hiroshima', 'okayama', 'kobe', 'osaka', 'kyoto', 'nagoya']

function finished(paws: number) {
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email', uid: 'user-n2' }
  state.user!.settings.city = 'shizuoka'
  state.user!.settings.arrivals = [...CITIES, 'shizuoka', 'yokohama', 'tokyo', 'sendai']
  for (const paw of allMapPaws.slice(0, paws))
    state.progress.lessons[pawStepId('palm', paw.id)] = {
      completedAt: 1,
      bestAccuracy: 1,
      timesCompleted: 1,
      sessionsDone: 1,
    }
  return state
}

test('N2 rilis: kunci paket ikut menutup N2, Pass membukanya', () => {
  const now = Date.now()
  const lock = { shop: true, manekiTaken: 0, createdAt: now - 9, lockAt: now - 5, plans: [] }
  const check = { progress: finished(168).progress, now, admin: false }
  const pass = { kind: 'pass' as const, startsAt: now - 1, endsAt: now + 1000 }
  for (const id of ['paw-169', 'paw-264']) {
    expect(canOpenPaw(id, { ...check, access: lock })).toBe(false)
    expect(canOpenPaw(id, { ...check, access: { ...lock, plans: [pass] } })).toBe(true)
  }
})

/** Layar, alamat, tulisan yang harus ada di isinya (Indonesia dan Inggris), dan ketukan pembukanya. */
const SCREENS: [string, string, RegExp, ((page: Page) => Promise<void>)?][] = [
  ['belajar', '/belajar', /Shizuoka|Paw 169/i],
  ['kota', '/kota', /Yokohama/i],
  ['kata', '/kata', /Shizuoka/i],
  [
    'kanji',
    '/kana',
    /Shizuoka/i,
    async (page) => page.getByRole('radio', { name: 'Kanji' }).click(),
  ],
  [
    'pola',
    '/ulangan',
    /N2/,
    async (page) => page.getByRole('radio', { name: /^(Pola|Patterns)$/ }).click(),
  ],
  [
    'ujian',
    '/ulangan',
    /(Simulasi|Mock|Simulation).*N2|N2 (mock|simulation)/i,
    async (page) => {
      await page.getByRole('radio', { name: /^(Ujian|Exam)$/ }).click()
      await page.getByRole('radio', { name: 'N2', exact: true }).click()
    },
  ],
  ['jlpt', '/ujian/jlpt?level=N2', /N2/],
  ['latsol', '/ujian/latsol/n2/kosakata', /[぀-ヿ一-鿿]/],
  ['simulasi', '/ujian/simulasi-n2', /N2/],
  ['buku', '/buku-paw', /Paw 169/],
  ['dengar', '/dengar/paw-169', /Paw 169/],
  ['paw', '/pelajaran/paw-169', /[぀-ヿ一-鿿]/],
  ['tiket', '/tiket/yokohama', /Yokohama/i],
  ['profil', '/profil', /N2/],
]

for (const [lang, width, height] of [
  ['id', 375, 660],
  ['en', 360, 640],
  ['id', 1280, 800],
] as const)
  for (const [name, path, content, act] of SCREENS)
    test(`N2 rilis: ${name}, ${lang}, ${width}`, async ({ page }, info) => {
      await page.setViewportSize({ width, height })
      await page.addInitScript((value) => {
        localStorage.setItem('atum:lang', value)
        localStorage.setItem(
          'atum:prefs',
          JSON.stringify({
            shareIntroSeen: true,
            toursSeen: 'home,kana,letters,review,words,rank,profile',
          }),
        )
      }, lang)
      // Simulasi N2 baru terbuka setelah semua Paw N2 selesai.
      await seedAccount(page, finished(name === 'simulasi' ? 264 : 168))
      await page.goto(path)
      await act?.(page)
      await expect(page.locator('body')).toContainText(content, { timeout: 15_000 })
      await expect(page).toHaveURL((url) => url.pathname === path.split('?')[0])
      await settled(page)
      await expect(page.getByText(/segera hadir|coming soon/i)).toHaveCount(0)
      await expectNoHorizontalScroll(page)
      await page.screenshot({ path: info.outputPath(`${name}-${lang}-${width}.png`) })
    })
