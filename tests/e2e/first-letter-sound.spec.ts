import type { Page } from '@playwright/test'
import { newSrsItem } from '../../src/domain/srs.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expect, test } from './base.ts'

const HINT = { id: /^Nggak kedengeran\?/, en: /^Can't hear it\?/ }

function firstLetterGuest(known = false) {
  const state = accountState('new')
  state.progress.kana = { version: 1, passed: {} }
  state.user!.settings.autoAudio = true
  if (known) state.srs.items['kana:hira:a'] = newSrsItem(Date.now())
  return state
}

for (const lang of ['id', 'en'] as const)
  test(`petunjuk volume muncul di huruf pertama saja dan muat di layar kecil (${lang})`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: 360, height: 640 })
    if (lang === 'en') await page.addInitScript(() => localStorage.setItem('atum:lang', 'en'))
    await seedAccount(page, firstLetterGuest())
    await page.goto('/pelajari-kana/hira')
    await expect(page.getByText(HINT[lang])).toBeVisible()
    for (const [width, height] of [
      [360, 640],
      [375, 660],
    ] as const) {
      await page.setViewportSize({ width, height })
      expect(
        await page.evaluate(
          () => document.documentElement.scrollHeight - document.documentElement.clientHeight,
        ),
      ).toBeLessThanOrEqual(0)
    }
    await page.waitForTimeout(400)
    await testInfo.attach(`huruf-pertama-${lang}`, {
      body: await page.screenshot({ path: testInfo.outputPath(`huruf-pertama-${lang}.png`) }),
      contentType: 'image/png',
    })
    await page.getByRole('button', { name: /^(Oke, sudah kenal|Got it)$/ }).click()
    await expect(page.getByText(HINT[lang])).toHaveCount(0)
  })

test('pengguna yang sudah punya huruf tidak melihat petunjuk volume', async ({ page }) => {
  await seedAccount(page, firstLetterGuest(true))
  await page.goto('/pelajari-kana/hira')
  await expect(page.getByRole('button', { name: 'Oke, sudah kenal' })).toBeVisible()
  await expect(page.getByText(HINT.id)).toHaveCount(0)
})

async function fakeIphone(page: Page, modern: boolean) {
  await page.addInitScript((modern) => {
    Object.defineProperty(navigator, 'userAgent', {
      configurable: true,
      get: () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_1 like Mac OS X) AppleWebKit/605.1.15',
    })
    if (modern)
      Object.defineProperty(navigator, 'audioSession', {
        configurable: true,
        value: { type: 'auto' },
      })
    let visibility: DocumentVisibilityState = 'visible'
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => visibility,
    })
    const played: { player: HTMLMediaElement; src: string }[] = []
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      played.push({ player: this, src: this.src })
      return play.call(this)
    }
    Object.assign(window, {
      played,
      hidePage: () => {
        visibility = 'hidden'
        document.dispatchEvent(new Event('visibilitychange'))
      },
      failDecode: () => {
        BaseAudioContext.prototype.decodeAudioData = () => Promise.reject(new Error('gagal'))
      },
    })
  }, modern)
  await seedAccount(page, firstLetterGuest())
  await page.goto('/kana')
}

type Probe = {
  played: { player: HTMLMediaElement; src: string }[]
  hidePage: () => void
  failDecode: () => void
}
const held = (page: Page) =>
  page.evaluate(() =>
    Boolean((window as unknown as Probe).played.at(-1)?.player.hasAttribute('src')),
  )
const playedCount = (page: Page) => page.evaluate(() => (window as unknown as Probe).played.length)

const sources = (page: Page) =>
  page.evaluate(() => (window as unknown as Probe).played.map((entry) => entry.src))

test('iPhone lama menahan klip hening selama terlihat dan melepasnya saat ditinggal', async ({
  page,
}) => {
  await fakeIphone(page, false)
  await page.getByRole('button', { name: /^Pelajari huruf/ }).click()
  await expect.poll(() => playedCount(page)).toBeGreaterThan(0)
  await page.waitForTimeout(600)
  expect(await held(page)).toBe(true)
  await page.evaluate(() => (window as unknown as Probe).hidePage())
  expect(await held(page)).toBe(false)
})

test('iPhone baru tetap mengosongkan elemen audio setelah klip hening selesai', async ({
  page,
}) => {
  await fakeIphone(page, true)
  await page.getByRole('button', { name: /^Pelajari huruf/ }).click()
  await expect.poll(() => playedCount(page)).toBeGreaterThan(0)
  await expect.poll(() => held(page)).toBe(false)
})

test('iPhone lama memasang klip hening lagi setelah klip cadangan selesai', async ({ page }) => {
  await fakeIphone(page, false)
  await page.evaluate(() => (window as unknown as Probe).failDecode())
  await page.getByRole('button', { name: /^Pelajari huruf/ }).click()
  // Klip hening, lalu rekaman hurufnya lewat elemen audio.
  await expect.poll(async () => new Set(await sources(page)).size).toBe(2)
  await expect.poll(() => held(page)).toBe(false)
  const before = await sources(page)
  await page.getByRole('button', { name: 'Dengarkan', exact: true }).click()
  await expect.poll(() => playedCount(page)).toBe(before.length + 2)
  expect((await sources(page))[before.length]).toBe(before[0])
})
