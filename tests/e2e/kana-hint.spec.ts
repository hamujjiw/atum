import { readFileSync } from 'node:fs'
import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { settled } from './helpers.ts'

test.use({ viewport: { width: 375, height: 660 } })

const kana = JSON.parse(readFileSync('content/kana.json', 'utf8')) as Record<
  'hira' | 'kata',
  { gojuon: ({ id: string; kana: string } | null)[][] }
>
const hints = JSON.parse(readFileSync('content/kana-hints.json', 'utf8')) as Record<
  string,
  { id: string[]; en: string[]; art?: string; ghost?: string }
>
const strokes = JSON.parse(readFileSync('content/strokes.json', 'utf8')) as {
  strokes: Record<string, string[]>
}

test('cara ingat: semua huruf dasar punya gambar dan teks dua bahasa yang singkat', () => {
  const letters = (['hira', 'kata'] as const).flatMap((script) =>
    kana[script].gojuon.flat().flatMap((cell) => (cell ? [cell.kana] : [])),
  )
  expect(Object.keys(hints).sort()).toEqual([...letters].sort())
  for (const [letter, hint] of Object.entries(hints)) {
    expect(strokes.strokes[letter], letter).toBeTruthy()
    if (hint.ghost) expect(strokes.strokes[hint.ghost], letter).toBeTruthy()
    for (const [title = '', note = ''] of [hint.id, hint.en]) {
      expect(title.split('*').length % 2, `${letter}: tanda * berpasangan`).toBe(1)
      expect(title.length, title).toBeLessThanOrEqual(24)
      expect(note.length, note).toBeLessThanOrEqual(44)
    }
  }
})

for (const locale of ['id', 'en'] as const) {
  test(`cara ingat: tampil di kartu huruf baru dan lembar huruf (${locale})`, async ({
    page,
  }, info) => {
    await page.addInitScript((value) => localStorage.setItem('atum:lang', value), locale)
    const label = locale === 'id' ? 'Cara ingat' : 'How to remember'
    for (const script of ['hira', 'kata'] as const) {
      const state = accountState('new')
      const order = kana[script].gojuon.flat().flatMap((cell) => (cell ? [cell.id] : []))
      if (script === 'kata')
        for (const cell of kana.hira.gojuon.flat())
          if (cell) state.srs.items[cell.id] = { lvl: 3, due: 9e12, ok: 1, ng: 0, last: 1 }
      for (const id of order.slice(0, 5))
        state.srs.items[id] = { lvl: 2, due: 9e12, ok: 1, ng: 0, last: 1 }
      await seedAccount(page, state)
      await page.goto(`/pelajari-kana/${script}`)
      await settled(page)
      await page
        .getByRole('button', { name: locale === 'id' ? 'Oke, sudah kenal' : 'Got it' })
        .click()
      await expect(page.getByRole('heading', { name: label })).toBeVisible()
      await settled(page)
      await page.screenshot({
        animations: 'disabled',
        path: info.outputPath(`kartu-${script}.png`),
      })
      const next = page.getByRole('button', { name: locale === 'id' ? 'Lanjut' : 'Continue' })
      await expect(next).toBeInViewport({ ratio: 1 })
      for (const size of [
        { width: 375, height: 660 },
        { width: 360, height: 640 },
      ]) {
        await page.setViewportSize(size)
        const overflow = await page.evaluate(
          () => document.documentElement.scrollHeight - window.innerHeight,
        )
        expect(overflow, `${script} ${size.height}: muat tanpa gulir`).toBeLessThanOrEqual(0)
      }
      await page.setViewportSize({ width: 375, height: 660 })
    }
    await page.goto('/kana')
    await page.getByRole('button', { name: /^あ/ }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByText(label)).toBeVisible()
    await settled(page)
    await page.screenshot({ animations: 'disabled', path: info.outputPath('lembar.png') })
    await page.keyboard.press('Escape')
    // Huruf bertitik dan gabungan memakai penjelasan bentuknya sendiri, tanpa gambar.
    await page.getByRole('button', { name: /^が/ }).click()
    await expect(
      dialog.getByRole('button', { name: locale === 'id' ? 'Coba tulis' : 'Try writing' }),
    ).toBeVisible()
    await expect(dialog.getByText(label)).toHaveCount(0)
    await dialog
      .getByRole('button', { name: locale === 'id' ? 'Coba tulis' : 'Try writing' })
      .click()
    await expect(
      dialog.getByRole('list', { name: locale === 'id' ? 'Urutan goresan' : 'Stroke order' }),
    ).toBeVisible()
  })
}

for (const [width, height, script] of [
  [360, 640, 'hira'],
  [360, 640, 'kata'],
  [375, 660, 'hira'],
  [375, 660, 'kata'],
] as const) {
  test(`sesi ${script} baru: kartu, menulis, dan soal muat tanpa gulir di ${width} x ${height}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height })
    await seedAccount(page, accountState('new'))
    await page.goto(`/pelajari-kana/${script}`)
    const seen = new Set<string>()
    const kind = async () => {
      for (const [name, selector] of [
        ['menulis', 'svg[aria-label] path'],
        ['cara ingat', 'h1:text("Cara ingat")'],
        ['kartu', ':text("Huruf baru")'],
        ['soal', '[role="group"] button'],
      ] as const)
        if (await page.locator(`#root ${selector}`).first().isVisible()) return name
      return ''
    }
    const button = (name: string) => page.getByRole('button', { name, exact: true })
    for (let step = 0; step < 60 && seen.size < 4; step += 1) {
      await settled(page)
      const name = await kind()
      if (name && !seen.has(name))
        await page.screenshot({ animations: 'disabled', path: info.outputPath(`${name}.png`) })
      if (name) seen.add(name)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollHeight - window.innerHeight,
      )
      expect(overflow, `langkah ${step} (${name})`).toBeLessThanOrEqual(0)
      if (await button('Oke, sudah kenal').isVisible()) await button('Oke, sudah kenal').click()
      else if (await button('Lewati').isVisible()) await button('Lewati').click()
      else if (await button('Lanjut').isVisible())
        await button('Lanjut')
          .click({ timeout: 3000 })
          .catch(() => {})
      else
        await page
          .locator('[role="group"] button:not([disabled])')
          .first()
          .click({ timeout: 3000 })
          .catch(() => {})
      await page.waitForTimeout(300)
    }
    expect([...seen].sort()).toEqual(['cara ingat', 'kartu', 'menulis', 'soal'])
  })
}
