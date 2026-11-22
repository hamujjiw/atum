import { expect, test } from './base.ts'
import { accountState, seedAccount, type Account } from './accounts.ts'
import { expectNoHorizontalScroll } from './helpers.ts'

const meanings = [
  'Bank buka dari jam sembilan sampai jam tiga.',
  'Toko ini buka dari jam sepuluh sampai jam delapan.',
]

for (const account of ['new', 'migrated'] as const) {
  for (const romaji of ['always', 'never'] as const) {
    for (const viewport of [
      { width: 360, height: 640 },
      { width: 375, height: 660 },
    ]) {
      test(`Pola baru: satu contoh, detail saat diketuk — ${account}, ${romaji}, ${viewport.width}`, async ({
        page,
        browserName,
        isMobile,
        hasTouch,
      }) => {
        await page.setViewportSize(viewport)
        await seedAccount(page, hiroshimaAccount(account, romaji))
        await page.goto('/pelajaran/h-u1-l3')
        const title = page.getByRole('heading', { name: 'N1からN2まで', exact: true })
        await expect(title).toBeVisible()
        await expect(page.getByText('Pola baru · 1 / 2', { exact: true })).toBeVisible()
        await page.evaluate(() => document.fonts.ready)
        if (browserName === 'webkit') {
          expect(isMobile).toBe(true)
          expect(hasTouch).toBe(true)
          expect(await page.evaluate(() => navigator.userAgent)).toMatch(/iPhone.*Mobile/)
        }
        expect(await page.evaluate(() => innerWidth)).toBe(viewport.width)
        await expect(page.getByText('dari … sampai …', { exact: true })).toBeVisible()
        const pattern = title.getByRole('button')
        const patternBox = (await pattern.boundingBox())!
        expect(patternBox.width).toBeGreaterThanOrEqual(44)
        expect(patternBox.height).toBeGreaterThanOrEqual(44)
        if (browserName === 'webkit') await pattern.tap()
        else await pattern.click()
        const explanation = page.getByRole('dialog', { name: 'N1からN2まで', exact: true })
        await expect(explanation.getByRole('heading').locator('[lang="ja"]')).toHaveText(
          'N1からN2まで',
        )
        await expect(explanation).toContainText('から artinya')
        await explanation.getByRole('button', { name: 'Tutup', exact: true }).click()
        await expect(explanation).not.toBeVisible()
        await expectNoHorizontalScroll(page)
        await expect
          .poll(() => page.evaluate(() => document.documentElement.scrollHeight - innerHeight))
          .toBeLessThanOrEqual(1)

        for (const meaning of meanings) {
          await expect(page.locator('p[lang="ja-Latn"]:visible')).toHaveCount(0)
          const translation = page.getByText(meaning, { exact: true })
          const row = translation.locator('..')
          const audio = row.getByRole('button', { name: /^Dengarkan / })
          await expect(translation).toBeVisible()
          await expect(audio).toBeVisible()
          // Posisi akhir, bukan bingkai tengah animasi masuk kartu/contoh berikutnya.
          await page.evaluate(async () => {
            await Promise.all(
              document
                .getAnimations()
                .filter((animation) => animation.effect?.getTiming().iterations !== Infinity)
                .map((animation) => animation.finished.catch(() => undefined)),
            )
          })
          // Suara memakai kedalaman, kilau, dan sudut Button bersama, bukan tombol datar.
          const nextStyle = page.getByRole('button', { name: 'Lanjut', exact: true })
          for (const property of ['box-shadow', 'border-radius', 'background-color']) {
            const shared = await nextStyle.evaluate(
              (element, property) => getComputedStyle(element).getPropertyValue(property),
              property,
            )
            await expect(audio).toHaveCSS(property, shared)
          }
          const rowBox = (await row.boundingBox())!
          const meaningBox = (await translation.boundingBox())!
          const audioBox = (await audio.boundingBox())!
          const sentence = row.locator('[lang="ja"][data-lines]')
          const sentenceBox = (await sentence.boundingBox())!
          const group = (await audio.locator('..').boundingBox())!
          // Kalimat dan suara satu kelompok rapat pada sumbu tengah, bukan dua ujung baris.
          expect(Math.abs(group.x + group.width / 2 - viewport.width / 2)).toBeLessThanOrEqual(1)
          expect(audioBox.x - sentenceBox.x - sentenceBox.width).toBeGreaterThanOrEqual(7)
          expect(audioBox.x - sentenceBox.x - sentenceBox.width).toBeLessThanOrEqual(9)
          const wordHeight = await sentence
            .locator('[data-word]')
            .evaluateAll((words) =>
              Math.max(...words.map((word) => word.getBoundingClientRect().height)),
            )
          // Dua contoh pendek ini harus utuh satu baris, termasuk dengan furigana.
          expect(sentenceBox.height).toBeLessThanOrEqual(wordHeight + 1)
          expect(
            Math.abs(sentenceBox.y + sentenceBox.height / 2 - audioBox.y - audioBox.height / 2),
          ).toBeLessThanOrEqual(1)
          await expect(sentence.locator('rt[lang="ja-Latn"]')).toHaveCount(0)
          await expect(sentence.locator('rt')).toHaveText(
            meaning === meanings[0] ? ['く', 'じ', 'さん', 'じ'] : ['じゅう', 'じ', 'はち', 'じ'],
          )
          const readingOffsets = await sentence.locator('ruby').evaluateAll((rubies) =>
            rubies.map((ruby) => {
              const base = document.createRange()
              base.selectNode(ruby.firstChild!)
              const rt = ruby.querySelector('rt')!
              return rt.getBoundingClientRect().bottom - base.getBoundingClientRect().top
            }),
          )
          expect(Math.max(...readingOffsets)).toBeLessThanOrEqual(1)
          await expect(sentence.getByRole('button')).toHaveCount(0)
          for (const button of await row.getByRole('button').all()) {
            const target = (await button.boundingBox())!
            expect(target.width).toBeGreaterThanOrEqual(44)
            expect(target.height).toBeGreaterThanOrEqual(44)
            expect(
              await button.evaluate((element) => getComputedStyle(element).backgroundImage),
            ).toBe('none')
          }
          // Terjemahan tidak ikut menyempit oleh kolom tombol suara.
          expect(meaningBox.width).toBeGreaterThanOrEqual(rowBox.width - 1)
          expect(meaningBox.y).toBeGreaterThanOrEqual(audioBox.y + audioBox.height)
          expect(audioBox.width).toBeGreaterThanOrEqual(44)
          expect(audioBox.height).toBeGreaterThanOrEqual(44)
          expect(meaningBox.y + meaningBox.height).toBeLessThan(viewport.height)
          if (browserName === 'webkit') {
            await audio.evaluate((element) =>
              element.addEventListener(
                'touchend',
                () => element.setAttribute('data-touched', 'true'),
                {
                  once: true,
                },
              ),
            )
            await audio.tap()
            await expect(audio).toHaveAttribute('data-touched', 'true')
          }
          if (meaning === meanings[0]) {
            const hint = row.getByRole('button', { name: /^Petunjuk:/ })
            await expect(hint).toHaveCount(1)
            if (browserName === 'webkit') await hint.tap()
            else await hint.click()
            const sheet = page.getByRole('dialog', { name: 'Petunjuk', exact: true })
            await expect(sheet.locator('p[lang="ja-Latn"]')).toHaveCount(
              romaji === 'always' ? 1 : 0,
            )
            if (romaji === 'always') await expect(sheet.locator('p[lang="ja-Latn"]')).toBeVisible()
            await expect(sheet.getByText('bank', { exact: true })).toBeVisible()
            await expect(sheet.locator('dt', { hasText: 'ぎんこう' })).toBeVisible()
            const close = sheet.getByRole('button', { name: 'Tutup', exact: true })
            if (browserName === 'webkit') await close.tap()
            else await close.click()
            await expect(sheet).not.toBeVisible()
          }
          const next = page.getByRole('button', { name: 'Lanjut', exact: true })
          await expect(next).toBeInViewport({ ratio: 1 })
          await next.click()
          await expect(translation).toHaveCount(0)
        }

        await expect(title).toHaveCount(0)
        await expect(page.getByRole('button', { name: 'Keluar dari pelajaran' })).toBeVisible()
      })
    }
  }
}

function hiroshimaAccount(account: Account, romaji: 'always' | 'never') {
  const now = 1_800_000_000_000
  const state = accountState(account, now)
  const start = account === 'migrated' ? 'u3' : 'h-u1'
  state.user!.onboarding!.startUnit = start
  state.user!.settings.arrivals = ['fukuoka', 'hiroshima']
  state.user!.settings.romaji = romaji
  state.progress.placement = { result: start, takenAt: now - 1 }
  state.progress.units['tiket-hiroshima'] = { status: 'completed' }
  const lesson = { completedAt: now - 1, bestAccuracy: 0.9, timesCompleted: 1, sessionsDone: 3 }
  if (account === 'migrated') state.progress.lessons['u3-l2'] = lesson
  else {
    state.progress.lessons['h-u1-l1'] = lesson
    state.progress.lessons['h-u1-l2'] = lesson
  }
  return state
}
