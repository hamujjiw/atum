import { readFileSync } from 'node:fs'
import { expect, test, type Page } from './base.ts'
import { ticketId } from '../../src/domain/city.ts'
import {
  coursePawReady,
  kyotoPawUnlocked,
  nextPaw,
  osakaPawCourse,
  pawCourse,
} from '../../src/domain/pawCourse.ts'
import { emptyProgress } from '../../src/domain/progressModel.ts'
import { applyPreset, expectNoHorizontalScroll } from './helpers.ts'

const SHOTS = process.env.OSAKA_SHOTS
const PALM_DONE = { completedAt: 1, bestAccuracy: 1, timesCompleted: 1, sessionsDone: 1 }
let patchSeq = 0

/**
 * Tulis perubahan `atum:v1` tepat sebelum dokumen baru memuat `store`, agar timer latar di `/belajar`
 * (seperti `ShopButton` 900 ms `markShopNudged`) tidak menimpa `localStorage` dengan state memori lama.
 */
async function patchStoredState(page: Page, raw: string) {
  const id = `osaka-patch-${++patchSeq}`
  await page.addInitScript(
    ({ id, raw }) => {
      if (!location.origin.startsWith('http') || sessionStorage.getItem(id)) return
      sessionStorage.setItem(id, '1')
      localStorage.setItem('atum:v1', raw)
    },
    { id, raw },
  )
}

/** Tamat Okayama ditambah telapak Paw 96 (akhir Kobe), jadi Paw 97 siap dibuka kalau Osaka sudah rilis. */
async function kobeDone(page: Page, admin: boolean) {
  await applyPreset(page, /^Tamat Okayama/)
  const raw = await page.evaluate(
    ({ admin, done }) => {
      const state = JSON.parse(localStorage.getItem('atum:v1')!)
      state.progress.lessons['paw-96:palm'] = {
        ...(state.progress.lessons['paw-72:palm'] ?? done),
      }
      if (admin) state.demo.admin = true
      const serialized = JSON.stringify(state)
      localStorage.setItem('atum:v1', serialized)
      return serialized
    },
    { admin, done: PALM_DONE },
  )
  await patchStoredState(page, raw)
}

test('Osaka: admin yang tamat Kobe bisa membuka Paw 97', async ({ page }) => {
  await kobeDone(page, true)
  await page.goto('/pelajaran/paw-97?langkah=one')
  await expect(page.getByText('Paw ini belum rilis.')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toBeVisible()
  await expectNoHorizontalScroll(page)
  if (SHOTS) {
    await page.waitForTimeout(600)
    await page.screenshot({ path: `${SHOTS}/osaka-paw-97.png` })
  }
  await page.goto('/pelajaran/paw-120?langkah=one')
  await expect(page.getByText('Paw ini belum rilis.')).toHaveCount(0)
})

test('Osaka: pengguna biasa yang tamat Kobe bisa membuka Paw 97 dan Paw 98 masih terkunci', async ({
  page,
}) => {
  await kobeDone(page, false)
  await page.goto('/pelajaran/paw-97?langkah=one')
  await expect(page.getByText('Paw ini belum rilis.')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toBeVisible()
  await expectNoHorizontalScroll(page)

  // Paw 98 belum terbuka sebelum Paw 97 lulus.
  await page.goto('/pelajaran/paw-98?langkah=one')
  await expect(page.getByText('Paw ini belum rilis.')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toHaveCount(0)
})

test('Osaka: papan kota tampil untuk pengguna biasa dan admin tanpa label belum rilis', async ({
  page,
}) => {
  await kobeDone(page, false)
  await page.goto('/kota')
  await page.getByRole('radio', { name: 'N3', exact: true }).click()
  await expect(page.getByText('Belum rilis')).toHaveCount(0)
  await expect(page.getByText('Segera hadir')).toHaveCount(0)
  const osakaBoard = page.getByRole('button', { name: /Papan stasiun Osaka/ })
  await expect(osakaBoard).toBeVisible()
  if ((await osakaBoard.getAttribute('aria-expanded')) !== 'true') await osakaBoard.click()
  await expect(page.getByRole('button', { name: 'Masuk ke Osaka' })).toBeVisible()
  await kobeDone(page, true)
  await page.goto('/kota')
  await page.getByRole('radio', { name: 'N3', exact: true }).click()
  await expect(page.getByText('Belum rilis')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Papan stasiun Osaka/ })).toBeVisible()
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/osaka-kota.png`, fullPage: true })
})

test('Osaka: obrolan, cerita, surat, dan tiket yang tersambung ke tahap Paw terbuka untuk admin', async ({
  page,
}) => {
  await kobeDone(page, true)
  await page.goto('/ngobrol?unit=paw-99')
  await expect(page.getByText('Kamu baru saja pindah minggu lalu.')).toBeVisible()
  await page.goto('/cerita/paw-100')
  await expect(page).toHaveURL(/\/cerita\/paw-100$/)
  await expect(page.getByText(/Atum menjemputmu di Stasiun Umeda/)).toBeVisible()
  await expectNoHorizontalScroll(page)
  await page.goto('/surat/surat-os1')
  await expect(page).toHaveURL(/\/surat\/surat-os1$/)
  await page.goto('/tiket/osaka')
  await expect(page.getByText('Tes tiket ke Osaka')).toBeVisible()
  await expect(page.getByText('Konten pelajaran ini sedang disiapkan')).toHaveCount(0)
})

test('Osaka: cerita tetap terkunci sebelum Paw pemicunya lulus dan tiket terbuka sebelum Kobe tamat', async ({
  page,
}) => {
  await kobeDone(page, false)
  await page.goto('/cerita/paw-100')
  await expect(page).toHaveURL(/\/belajar$/)
  await applyPreset(page, /^Tamat Okayama/)
  await page.goto('/tiket/osaka')
  await expect(page.getByText('Tes tiket ke Osaka')).toBeVisible()
})

test('Osaka: cerita Paw terbuka begitu telapak Paw pemicunya lulus', async ({ page }) => {
  await kobeDone(page, false)
  await page.goto('/cerita/paw-100')
  await expect(page).toHaveURL(/\/belajar$/)
  const raw = await page.evaluate((done) => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    state.progress.lessons['paw-96:palm'] = state.progress.lessons['paw-96:palm']?.completedAt
      ? state.progress.lessons['paw-96:palm']
      : { ...done }
    state.progress.lessons['paw-100:palm'] = { ...done }
    const serialized = JSON.stringify(state)
    localStorage.setItem('atum:v1', serialized)
    return serialized
  }, PALM_DONE)
  await patchStoredState(page, raw)
  await page.goto('/cerita/paw-100')
  await expect(page.getByText(/Atum menjemputmu di Stasiun Umeda/)).toBeVisible()
  await expect(page).toHaveURL(/\/cerita\/paw-100$/)
})

// Surat Osaka dulu memakai id surat-o1..o8 yang sama dengan Okayama, jadi /surat/surat-o1 selalu membuka surat Okayama
// dan surat Osaka tidak pernah terbuka. Tiap surat dikenali dari kota pengirim di kertasnya.
test('Osaka: surat Osaka dan surat Okayama masing-masing terbuka dengan id sendiri', async ({
  page,
}) => {
  await kobeDone(page, true)
  const letters = [
    ['surat-o1', 'Fukuoka'],
    ['surat-o8', 'Fukuoka'],
    ['surat-os1', 'Kobe'],
    ['surat-os3', 'Hiroshima'],
    ['surat-os4', 'Okayama'],
    ['surat-os8', 'Kobe'],
  ]
  for (const [id, place] of letters) {
    await page.goto(`/surat/${id}`)
    await expect(page).toHaveURL(new RegExp(`/surat/${id}$`))
    await expect(
      page.locator('[data-letter-paper]').getByText(place, { exact: true }),
    ).toBeVisible()
  }
})

test('Osaka: urutan Paw dan paw-index.json terurut numerik sehingga tiket dan gerbang Kyoto akurat', () => {
  const rawIndex = JSON.parse(
    readFileSync(new URL('../../content/paw-index.json', import.meta.url), 'utf8'),
  ) as { paws: { id: string }[] }
  const rawNums = rawIndex.paws.map((paw) => Number(paw.id.slice('paw-'.length)))
  for (let i = 1; i < rawNums.length; i += 1) {
    expect(rawNums[i]!).toBeGreaterThan(rawNums[i - 1]!)
  }
  const nums = pawCourse.map((paw) => Number(paw.id.slice('paw-'.length)))
  for (let i = 1; i < nums.length; i += 1) {
    expect(nums[i]!).toBeGreaterThan(nums[i - 1]!)
  }
  expect(osakaPawCourse.map((paw) => paw.id)).toEqual(
    Array.from({ length: 24 }, (_, i) => `paw-${97 + i}`),
  )
  expect(nextPaw('paw-96')?.id).toBe('paw-97')
  expect(nextPaw('paw-99')?.id).toBe('paw-100')
  expect(nextPaw('paw-120')?.id).toBe('paw-121')

  // Lulus tiket Osaka harus membuka paw-97, bukan paw-100.
  const viaTicket = emptyProgress()
  viaTicket.units[ticketId('osaka')] = { status: 'completed' }
  expect(
    coursePawReady(
      osakaPawCourse.find((p) => p.id === 'paw-97')!,
      viaTicket,
    ),
  ).toBe(true)
  expect(
    coursePawReady(
      osakaPawCourse.find((p) => p.id === 'paw-100')!,
      viaTicket,
    ),
  ).toBe(false)

  // Kyoto baru terbuka setelah paw-120 lulus, bukan paw-99.
  const at99 = emptyProgress()
  at99.lessons['paw-99:palm'] = { ...PALM_DONE }
  expect(kyotoPawUnlocked(at99)).toBe(false)
  at99.lessons['paw-120:palm'] = { ...PALM_DONE }
  expect(kyotoPawUnlocked(at99)).toBe(true)
})
