import { expect, test, type Page } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll } from './helpers.ts'
import simulation from '../../content/simulasi-jft.json' with { type: 'json' }

// Simulasi JFT-Basic (docs/Rancangan_JFT_atum.md bagian 4): tiga set berisi 48 soal, satu waktu untuk empat bagian, dan
// semua layarnya muat tanpa gulir.
const TEXT = {
  id: {
    start: 'Mulai',
    next: 'Berikutnya',
    check: 'Cek bagian',
    go: 'Lanjut',
    finishPart: 'Selesaikan bagian',
    finish: 'Selesaikan bagian',
    result: 'Hasil simulasi JFT-Basic',
    skip: 'Nggak tahu, lanjut',
  },
  en: {
    start: 'Start',
    next: 'Next',
    check: 'Check part',
    go: 'Continue',
    finishPart: 'Finish part',
    finish: 'Finish part',
    result: 'JFT-Basic mock test result',
    skip: "Don't know, skip",
  },
}
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

async function fits(page: Page, where: string) {
  const extra = await page.evaluate(
    () => document.documentElement.scrollHeight - document.documentElement.clientHeight,
  )
  expect.soft(extra, `${where} harus muat tanpa gulir`).toBeLessThanOrEqual(1)
  await expectNoHorizontalScroll(page)
}

async function open(page: Page, lang: string, size: { width: number; height: number }, set = 0) {
  await page.setViewportSize(size)
  await page.addInitScript((value) => localStorage.setItem('atum:lang', value), lang)
  const state = accountState('new')
  // Percobaan sebelumnya memakai set sebelum ini, jadi yang keluar sekarang set berikutnya.
  if (set > 0)
    state.progress.units['jft-simulasi'] = {
      status: 'inProgress',
      attempts: simulation.sets
        .slice(0, set)
        .map(({ id }, at) => ({
          at,
          set: id,
          official: false,
          ratio: 0.5,
          passed: false,
          sections: {},
        })),
    }
  await seedAccount(page, state)
  await page.goto('/ujian/simulasi-jft')
}

for (const [setIndex, { id: setId, sections }] of simulation.sets.entries())
  for (const lang of ['id', 'en'] as const)
    for (const size of [
      { width: 360, height: 640 },
      { width: 375, height: 660 },
      { width: 1280, height: 800 },
    ])
      test(`simulasi JFT set ${setId}: 48 soal sampai hasil tanpa gulir — ${lang} ${size.width}`, async ({
        page,
      }) => {
        test.setTimeout(100_000)
        const text = TEXT[lang]
        await open(page, lang, size, setIndex)
        await expect(button(page, text.start)).toBeVisible()
        await fits(page, 'pembuka')
        await button(page, text.start).click()
        for (const [part, section] of sections.entries()) {
          for (const [index, question] of section.questions.entries()) {
            if ('ask' in question && question.ask)
              await expect(page.getByRole('heading', { name: question.ask[lang] })).toBeVisible()
            await expect(page.locator('main rt')).toHaveCount(0)
            await fits(page, question.id)
            const right =
              'labels' in question && question.labels
                ? question.labels[question.answer]![lang]
                : question.choices[question.answer]!
            await page.getByRole('group').getByRole('button', { name: right, exact: true }).click()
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
          if (part < sections.length - 1) {
            await fits(page, 'jeda')
            await button(page, text.go).click()
          }
        }
        await expect(page.getByRole('heading', { name: text.result })).toBeVisible()
        await expect(page.getByText('100%').first()).toBeVisible()
        await fits(page, 'hasil')
        const saved = await page.evaluate(
          () => JSON.parse(localStorage.getItem('atum:v1')!).progress.units['jft-simulasi'],
        )
        expect(saved.attempts).toHaveLength(setIndex + 1)
        expect(saved.attempts.at(-1)).toMatchObject({ set: setId, official: false, passed: false })
      })

test('simulasi JFT: satu waktu terus jalan antarbagian, dan saat habis ujiannya ditutup', async ({
  page,
}) => {
  await page.clock.install()
  await open(page, 'id', { width: 375, height: 660 })
  const timer = page.getByRole('timer')
  await button(page, TEXT.id.start).click()
  await expect(timer).toHaveText(/60:00|59:5\d/)
  await page.clock.runFor(10 * 60_000)
  await expect(timer).toHaveText(/(50:00|49:5\d)/)
  for (let index = 1; index < 12; index += 1) await button(page, TEXT.id.next).first().click()
  await button(page, TEXT.id.check).click()
  await button(page, TEXT.id.finish).click()
  await page.clock.runFor(5 * 60_000)
  await button(page, TEXT.id.go).click()
  await expect(timer).toHaveText(/(45:00|44:5\d)/)
  await page.clock.runFor(46 * 60_000)
  await expect(page.getByRole('heading', { name: TEXT.id.result })).toBeVisible()
})

for (const lang of ['id', 'en'] as const)
  test(`simulasi JFT terbuka untuk semua akun, dengan catatan halus soal paket — ${lang}`, async ({
    page,
  }) => {
    const copy = {
      id: { exam: 'Ujian', sim: 'Simulasi JFT-Basic', note: /lagi gratis, yuk cobain/i },
      en: { exam: 'Exam', sim: 'JFT-Basic mock test', note: /free for now, try it out/i },
    }[lang]
    await page.setViewportSize({ width: 360, height: 640 })
    await page.addInitScript((value) => localStorage.setItem('atum:lang', value), lang)
    await seedAccount(page, accountState('new'))
    await page.goto('/ulangan')
    await page.getByRole('radio', { name: copy.exam }).click()
    const jft = page.getByRole('region', { name: 'JFT-Basic' })
    await expect(jft.getByText(copy.note)).toBeVisible()
    // Dua kalimat, dua baris: tidak ada kalimat yang terpotong di tengah.
    const lines = await jft
      .getByText(copy.note)
      .evaluate(
        (node) =>
          node.getBoundingClientRect().height / parseFloat(getComputedStyle(node).lineHeight),
      )
    expect(Math.round(lines)).toBe(2)

    // Latihan soal: N5 tetap gratis jadi tanpa catatan, N4 dan N3 memakai catatan yang sama.
    const drills = page.locator('section[aria-labelledby="jlpt-title"]')
    await expect(drills.getByText(copy.note)).toHaveCount(0)
    for (const level of ['N4', 'N3']) {
      await drills.getByRole('radio', { name: level }).click()
      await expect(drills.getByText(copy.note)).toContainText(level)
    }
    await expectNoHorizontalScroll(page)

    await jft.getByRole('button', { name: copy.sim }).click()
    await expect(page).toHaveURL(/\/ujian\/simulasi-jft$/)
    await expect(button(page, TEXT[lang].start)).toBeVisible()
  })
