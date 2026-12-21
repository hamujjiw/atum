import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll } from './helpers.ts'
import { canAccessKotobaN3 } from '../../src/domain/kotobaN3Gate.ts'
import { ticketId } from '../../src/domain/city.ts'
import latsolN3Json from '../../content/latsol-n3.json' with { type: 'json' }
import { applyAnswers, newSrsItem } from '../../src/domain/srs.ts'

const SHOTS = process.env.KOTOBA_N3_SHOTS
const VIEWPORT = { width: 375, height: 660 }

function makeAccount(options: { unlocked: boolean; learnedIds?: string[] }) {
  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email' }
  state.user!.settings.feedPrompt = { handled: ['first-lesson'], lastShownAt: Date.now() }
  if (options.unlocked) {
    // Tiket Osaka atau Paw 96 selesai membuka kota N3 pertama (Osaka).
    state.progress.lessons['paw-96:palm'] = {
      completedAt: 1,
      bestAccuracy: 1,
      timesCompleted: 1,
      sessionsDone: 1,
    }
    state.progress.units[ticketId('osaka')] = {
      status: 'completed',
      testScore: 1,
    }
  }
  for (const id of options.learnedIds ?? []) {
    state.srs.items[id] = { lvl: 1, due: Date.now() - 1000, ok: 1, ng: 0, last: Date.now() - 1000 }
  }
  return state
}

async function seedWithLang(
  page: Page,
  options: { unlocked: boolean; lang: 'id' | 'en'; learnedIds?: string[] },
) {
  const state = makeAccount(options)
  await page.addInitScript((lang) => {
    localStorage.setItem('atum:lang', lang)
  }, options.lang)
  await seedAccount(page, state)
}

async function maybeShot(page: Page, name: string) {
  if (!SHOTS) return
  mkdirSync(SHOTS, { recursive: true })
  await page.screenshot({ path: join(SHOTS, `${name}.png`), fullPage: false })
}

test('gerbang tunggal canAccessKotobaN3 terbuka mulai Osaka ke atas', () => {
  expect(canAccessKotobaN3(new Set(['fukuoka']))).toBe(false)
  expect(canAccessKotobaN3(new Set(['fukuoka', 'hiroshima', 'okayama', 'kobe']))).toBe(false)
  expect(canAccessKotobaN3(new Set(['fukuoka', 'osaka']))).toBe(true)
  expect(canAccessKotobaN3(new Set(['kyoto']))).toBe(true)
  expect(canAccessKotobaN3(new Set(['nagoya']))).toBe(true)
})

test('regresi review: Latsol N3 Kotoba N3 bebas pengecoh ambigu dan SRS kata baru mencatat salah pertama', () => {
  const kosakata = latsolN3Json.pools.kosakata
  const omakeni = kosakata.find((q) => q.id === 'n3-kn3-pilih-omakeni')
  expect(omakeni).toBeTruthy()
  expect(omakeni!.choices).not.toContain('その上')
  expect(omakeni!.choices).not.toContain('しかも')

  const fairu = kosakata.find((q) => q.id === 'n3-kn3-pilih-fairu')
  expect(fairu).toBeTruthy()
  expect(fairu!.choices).not.toContain('データ')

  const sonoue = kosakata.find((q) => q.id === 'n3-kn3-pilih-sonoue')
  expect(sonoue).toBeTruthy()
  expect(sonoue!.choices).not.toContain('おまけに')

  // Soal tulis 最小 tidak boleh menawarkan homofon sah 最少 sebagai pengecoh.
  const saishou = kosakata.find((q) => q.id === 'n3-kn3-tulis-saishou')
  expect(saishou?.choices ?? []).not.toContain('最少')

  // Soal baca/tulis G1 tetap dipertahankan meski kartu memakai kanji G45 di luar carrier.
  expect(kosakata.find((q) => q.id === 'n3-kn3-baca-tadachini')).toBeTruthy()
  expect(kosakata.find((q) => q.id === 'n3-kn3-baca-izen')).toBeTruthy()

  // Soal pilih kosakata membawa bacaan kana ber-rumpang akurat (mis. 職場 -> しょくば).
  const comm = kosakata.find((q) => q.id === 'n3-kn3-pilih-komyunikeeshon') as
    { kana?: string } | undefined
  expect(comm?.kana).toContain('しょくばでは')
  expect(comm?.kana).toContain('かせません')

  // Kata baru yang diinisialisasi sebelum applyAnswers mulai di level 1 sambil mencatat ng=1 bila salah.
  const now = 1_000_000
  const seeded = { 'kn3-awateru': newSrsItem(now) }
  const afterMiss = applyAnswers(seeded, [{ itemIds: ['kn3-awateru'], correct: false }], now).items
  expect(afterMiss['kn3-awateru']).toMatchObject({ lvl: 1, ok: 0, ng: 1 })
  const afterHit = applyAnswers(seeded, [{ itemIds: ['kn3-awateru'], correct: true }], now).items
  expect(afterHit['kn3-awateru']).toMatchObject({ lvl: 1, ok: 1, ng: 0 })
})

test('keadaan terkunci sebelum Osaka tampil ringkas di ID dan EN tanpa luapan horizontal', async ({
  page,
}) => {
  await page.setViewportSize(VIEWPORT)

  // Indonesia
  await seedWithLang(page, { unlocked: false, lang: 'id' })
  await page.goto('/kata')
  await expect(page.getByText('Kotoba N3')).toBeVisible()
  await expect(page.getByText('Terbuka saat tiba di Osaka.')).toBeVisible()
  await expectNoHorizontalScroll(page)
  await maybeShot(page, 'kotoba-n3-locked-id')

  // Akses langsung /kata/n3 tetap terkunci ringkas.
  await page.goto('/kata/n3')
  await expect(page.getByText('Terbuka saat tiba di Osaka.')).toBeVisible()
  await expectNoHorizontalScroll(page)

  // English
  await seedWithLang(page, { unlocked: false, lang: 'en' })
  await page.goto('/kata')
  await expect(page.getByText('N3 Vocabulary')).toBeVisible()
  await expect(page.getByText('Unlocks when you reach Osaka.')).toBeVisible()
  await expectNoHorizontalScroll(page)
  await maybeShot(page, 'kotoba-n3-locked-en')
})

test('terbuka di Osaka: daftar tema, isi tema, kartu kata bercontoh + furigana, dan masuk SRS Ulangan', async ({
  page,
}) => {
  await page.setViewportSize(VIEWPORT)
  await seedWithLang(page, {
    unlocked: true,
    lang: 'id',
    learnedIds: ['kn3-shikamo', 'kn3-tokoroga', 'kn3-shitagatte', 'kn3-tsumari'],
  })

  // 1. Kartu masuk di Tab Kata menunjukkan jumlah dipelajari
  await page.goto('/kata')
  const entry = page.getByRole('button', { name: /Kotoba N3/ })
  await expect(entry).toBeVisible()
  await expect(entry).toContainText('4/800')
  await entry.click()

  // 2. Daftar tema (/kata/n3)
  await expect(page).toHaveURL(/\/kata\/n3$/)
  await expect(page.getByRole('heading', { name: 'Kotoba N3' })).toBeVisible()
  await expect(page.getByText('4 dari 800 kata dipelajari')).toBeVisible()
  await expect(page.getByRole('tab', { name: 'Kata benda' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Penghubung Wacana/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Masyarakat & Berita/ })).toBeVisible()
  await expect(
    page.getByRole('button', { name: /Pasangan Transitif & Intransitif 1/ }),
  ).toBeVisible()
  await expectNoHorizontalScroll(page)
  await maybeShot(page, 'kotoba-n3-hub-id')

  // 3. Isi tema pasangan transitif/intransitif (/kata/n3/kerja-pasangan-1)
  await page.getByRole('button', { name: /Pasangan Transitif & Intransitif 1/ }).click()
  await expect(page).toHaveURL(/\/kata\/n3\/kerja-pasangan-1$/)
  await expect(
    page.getByRole('heading', { name: 'Pasangan Transitif & Intransitif 1' }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'Pelajari 3 kata baru' })).toBeVisible()
  await expectNoHorizontalScroll(page)
  await maybeShot(page, 'kotoba-n3-theme-id')

  // 4. Kartu kata BottomSheet dengan pasangan, furigana, contoh kalimat, dan tombol suara
  await page.getByRole('button', { name: /^深まる, / }).click()
  const sheet = page.getByRole('dialog')
  await expect(sheet).toBeVisible()
  await expect(sheet.getByText('Intransitif')).toBeVisible()
  await expect(sheet.getByText('Contoh kalimat')).toBeVisible()
  await expect(sheet.locator('[data-ruby-part]').first()).toBeVisible()
  await expect(
    sheet.getByText('Sambil berbincang, pemahaman satu sama lain menjadi semakin dalam.'),
  ).toBeVisible()
  await expectNoHorizontalScroll(page)
  await maybeShot(page, 'kotoba-n3-card-id')

  // Ketuk pasangan transitifnya berpindah ke 深める
  await sheet.getByRole('button', { name: /Pasangan:/ }).click()
  await expect(sheet.getByText('Transitif')).toBeVisible()
  await expect(sheet.getByText('memperdalam', { exact: true })).toBeVisible()

  // 5. Kata Kotoba N3 yang dipelajari otomatis masuk Tab Ulangan (jatuh tempo & Daftar Kosakatamu)
  await page.goto('/ulangan')
  await expect(page.getByText('4 item', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Mulai ulangan', exact: true })).toBeVisible()
  await expect(page.getByText('しかも')).toBeVisible()
  await expect(page.getByText('apalagi; selain itu')).toBeVisible()
})

test('tampilan EN: daftar tema, isi tema, dan kartu kata terjemahan Inggris penuh', async ({
  page,
}) => {
  await page.setViewportSize(VIEWPORT)
  await seedWithLang(page, { unlocked: true, lang: 'en', learnedIds: ['kn3-shikamo'] })

  await page.goto('/kata/n3')
  await expect(page.getByRole('heading', { name: 'N3 Vocabulary' })).toBeVisible()
  await expect(page.getByText('1 of 800 words learned')).toBeVisible()
  await expect(page.getByRole('tab', { name: 'Nouns' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Discourse Connectors/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Society & News/ })).toBeVisible()
  await expectNoHorizontalScroll(page)
  await maybeShot(page, 'kotoba-n3-hub-en')

  await page.getByRole('button', { name: /Transitive & Intransitive Pairs 1/ }).click()
  await expect(page).toHaveURL(/\/kata\/n3\/kerja-pasangan-1$/)
  await expect(page.getByRole('button', { name: 'Learn 3 new words' })).toBeVisible()
  await expectNoHorizontalScroll(page)
  await maybeShot(page, 'kotoba-n3-theme-en')

  await page.getByRole('button', { name: /^深まる, / }).click()
  const sheet = page.getByRole('dialog')
  await expect(sheet).toBeVisible()
  await expect(sheet.getByText('Intransitive')).toBeVisible()
  await expect(sheet.getByText('Example sentence')).toBeVisible()
  await expect(sheet.getByText('As we talked, our mutual understanding deepened.')).toBeVisible()
  await expectNoHorizontalScroll(page)
  await maybeShot(page, 'kotoba-n3-card-en')
})
