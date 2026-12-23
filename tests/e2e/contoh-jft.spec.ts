import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll } from './helpers.ts'
import sampleJson from '../../content/contoh-jft.json' with { type: 'json' }

const LONGEST_TITLE = 'Ceritakan waktu kejadian dan sebab-akibat mesin/jalan'

// Contoh soal JFT-Basic (docs/Rancangan_JFT_atum.md): sebelas soal di empat bagian, rekaman paling banyak dua kali, dan
// semua layarnya muat tanpa gulir.
const TEXT = {
  id: {
    start: 'Mulai',
    next: 'Berikutnya',
    check: 'Cek bagian',
    go: 'Lanjut',
    finishPart: 'Selesaikan bagian',
    finish: 'Selesai',
    result: 'Hasil contoh soal',
    show: 'Lihat soal',
    twice: 'Putar rekaman (2x)',
    once: 'Putar rekaman (1x)',
    over: 'Rekaman selesai',
  },
  en: {
    start: 'Start',
    next: 'Next',
    check: 'Check part',
    go: 'Continue',
    finishPart: 'Finish part',
    finish: 'Done',
    result: 'Sample result',
    show: 'See questions',
    twice: 'Play recording (2x)',
    once: 'Play recording (1x)',
    over: 'Recording finished',
  },
}

async function fits(page: Page, where: string) {
  const extra = await page.evaluate(
    () => document.documentElement.scrollHeight - document.documentElement.clientHeight,
  )
  expect(extra, `${where} harus muat tanpa gulir`).toBeLessThanOrEqual(1)
  await expectNoHorizontalScroll(page)
}

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

for (const lang of ['id', 'en'] as const)
  for (const viewport of [
    { width: 360, height: 640 },
    { width: 375, height: 660 },
    { width: 1280, height: 800 },
  ])
    test(`contoh JFT: sebelas soal sampai hasil tanpa gulir — ${lang} ${viewport.width}`, async ({
      page,
    }) => {
      const text = TEXT[lang]
      await page.setViewportSize(viewport)
      await page.addInitScript((value) => localStorage.setItem('atum:lang', value), lang)
      await seedAccount(page, accountState('new'))
      await page.goto('/ujian/contoh-jft')
      await expect(page.getByText('JFT-Basic', { exact: true })).toBeVisible()
      await fits(page, 'pembuka')
      await button(page, text.start).click()

      for (const [part, section] of sampleJson.sections.entries()) {
        for (const [index, question] of section.questions.entries()) {
          if ('ask' in question && question.ask)
            await expect(page.getByRole('heading', { name: question.ask[lang] })).toBeVisible()
          await expect(page.locator('main rt')).toHaveCount(0)
          await fits(page, question.kind)
          await page
            .getByRole('group')
            .getByRole('button', {
              name:
                'labels' in question && question.labels
                  ? question.labels[question.answer]![lang]
                  : question.choices[question.answer]!,
              exact: true,
            })
            .click()
          await fits(page, `${question.kind} terjawab`)
          const last = index === section.questions.length - 1
          if (section.id === 'mendengar')
            await button(page, last ? text.finishPart : text.next).click()
          else {
            await button(page, last ? text.check : text.next)
              .first()
              .click()
            if (last) {
              await fits(page, 'cek bagian')
              await button(page, text.finish).click()
            }
          }
        }
        if (part < sampleJson.sections.length - 1) {
          await fits(page, 'jeda')
          await button(page, text.go).click()
        }
      }
      await expect(page.getByRole('heading', { name: text.result })).toBeVisible()
      await expect(page.getByText('100%')).toBeVisible()
      await fits(page, 'hasil')
      await button(page, text.show).first().click()
      await expect(page.getByText(sampleJson.sections[0]!.questions[0]!.why[lang])).toBeVisible()
    })

test('contoh JFT: kartu di segmen Ujian, rekaman dua kali, dan hasil yang banyak salah tetap muat', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await seedAccount(page, accountState('new'))
  await page.goto('/ulangan')
  await page.getByRole('radio', { name: 'Ujian' }).click()
  await page
    .getByRole('region', { name: 'JFT-Basic' })
    .getByRole('button', { name: 'Coba contoh soal' })
    .click()
  await expect(page).toHaveURL(/\/ujian\/contoh-jft$/)
  await button(page, TEXT.id.start).click()
  for (const count of [4, 2]) {
    for (let index = 1; index < count; index += 1) await button(page, TEXT.id.next).click()
    await button(page, TEXT.id.check).click()
    await button(page, TEXT.id.finish).click()
    await button(page, TEXT.id.go).click()
  }

  // Tidak ada yang berbunyi sebelum tombolnya ditekan.
  await expect(button(page, TEXT.id.twice)).toBeEnabled()
  await button(page, TEXT.id.twice).click()
  await expect(page.locator('[data-listen="playing"]')).toBeDisabled()
  await expect(button(page, TEXT.id.once)).toBeEnabled({ timeout: 40_000 })
  await button(page, TEXT.id.once).click()
  await expect(button(page, TEXT.id.over)).toBeDisabled({ timeout: 40_000 })
  await button(page, 'Nggak tahu, lanjut').click()
  await expect(button(page, TEXT.id.twice)).toBeEnabled()

  // Sisanya dilewati: hasilnya memuat jenis yang salah dan Paw sumbernya.
  await button(page, 'Nggak tahu, lanjut').click()
  await button(page, 'Nggak tahu, lanjut').click()
  await button(page, TEXT.id.go).click()
  await button(page, TEXT.id.next).click()
  await button(page, TEXT.id.check).click()
  await button(page, TEXT.id.finish).click()
  await expect(page.getByText('0%')).toBeVisible()
  await fits(page, 'hasil dengan jenis yang salah')

  // Judul Paw tampil utuh, dan judul terpanjang pun tidak membuat layarnya bergulir.
  const title = page
    .getByRole('button', { name: /Buka Paw/ })
    .first()
    .locator('span')
    .first()
  await expect(title).toHaveCSS('text-overflow', 'clip')
  await title.evaluate((node, longest) => {
    node.textContent = `Paw 96: ${longest}`
  }, LONGEST_TITLE)
  await fits(page, 'hasil dengan judul Paw terpanjang')
})
