import { expect, test, type Locator } from './base'
import { applyPreset } from './helpers'

async function expectFlat(button: Locator) {
  await expect(button).toBeVisible()
  await expect(button).toHaveCSS('box-shadow', 'none')
  await expect(button).toHaveCSS('background-image', 'none')
  const target = (await button.boundingBox())!
  expect(target.width).toBeGreaterThanOrEqual(44)
  expect(target.height).toBeGreaterThanOrEqual(44)
}

test('lesson and Review audio controls are flat and remain tappable', async ({ page }, info) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await applyPreset(page, /^Pelajar aktif/)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    state.user.settings.romajiNotice = true
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  const shot = async (name: string) => {
    if (process.env.ATUM_SHOTS && info.project.name === 'webkit')
      await page.screenshot({ path: `${process.env.ATUM_SHOTS}/flat-speaker-${name}.png` })
  }
  await page.goto('/pelajaran/k2-u1-l2')
  const audio = page.getByRole('button', { name: /^Dengarkan / }).first()
  await expectFlat(audio)
  await shot('teach')

  await page.goto('/ulangan/sesi?jenis=listen')
  const speaker = page.getByRole('button', { name: 'Putar suara', exact: true })
  await expectFlat(speaker)
  await expectFlat(page.getByRole('button', { name: 'Putar pelan', exact: true }))
  const choices = page.getByRole('group', { name: 'Jawabanmu', exact: true })
  await choices.getByRole('button').first().click()
  await expect(page.getByRole('button', { name: 'Periksa', exact: true })).not.toHaveCSS(
    'box-shadow',
    'none',
  )
  await shot('listen')
  await page.reload()
  await expectFlat(speaker)
  await shot('review')

  await page.goto('/ulangan')
  await expectFlat(page.getByRole('button', { name: /^Dengar / }).first())

  await page.goto('/kata')
  await page
    .getByRole('button', { name: /Indonesia/ })
    .first()
    .click()
  const wordAudio = page.getByRole('dialog').getByRole('button', { name: 'Dengarkan', exact: true })
  await expectFlat(wordAudio)
  const glyph = (await wordAudio.locator('svg').boundingBox())!
  const labelTop = await wordAudio.evaluate((element) => {
    const range = document.createRange()
    range.selectNode(element.firstElementChild!.lastChild!)
    return range.getBoundingClientRect().top
  })
  expect(labelTop).toBeGreaterThanOrEqual(glyph.y + glyph.height)
})
