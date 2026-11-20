import { expect, test, type Page } from './base.ts'
import { freshStart } from './helpers'
import { checkRuby } from './rubyCheck'

/** Setiap lembar kelima belas surat Tegami: furigana tepat di atas kanjinya (laporan iPhone, 20 November 2026). */
const IDS = [
  'h3',
  'h4',
  'h5',
  'h6',
  'h7',
  'h8',
  'h9',
  'o1',
  'o2',
  'o3',
  'o4',
  'o5',
  'o6',
  'o7',
  'o8',
].map((id) => `surat-${id}`)
const SIZES = [
  { width: 360, height: 640 },
  { width: 375, height: 660 },
  { width: 1280, height: 800 },
]

async function prepare(page: Page) {
  await freshStart(page)
  await page.getByRole('button', { name: 'Coba mode demo' }).click()
  await page.getByRole('button', { name: /Mulai Hiroshima/ }).click()
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? 'null')
    for (let n = 1; n <= 40; n += 1)
      state.progress.units[`tahap-${n}-ujian`] = { status: 'completed' }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
}

/** Setiap furigana surat benar-benar terlihat: punya ukuran, tidak transparan, dan tidak terpotong overflow. */
async function hiddenRt(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = []
    const offsets: number[] = []
    const labels: string[] = []
    const root = document.querySelector('[class*="text"][lang="ja"]')
    if (!root) return ['teks surat tidak ditemukan']
    for (const rt of root.querySelectorAll<HTMLElement>('ruby rt')) {
      const read = (rt.textContent ?? '').replace(/\u200b/g, '')
      if (!read) continue
      const box = rt.getBoundingClientRect()
      if (box.width <= 0 || box.height <= 0) {
        out.push(`「${read}」 tidak berukuran`)
        continue
      }
      let opacity = 1
      for (let el: HTMLElement | null = rt; el && el !== document.body; el = el.parentElement) {
        const cs = getComputedStyle(el)
        opacity *= Number(cs.opacity)
        if (cs.display === 'none' || cs.visibility === 'hidden') opacity = 0
        if (el !== rt && (cs.overflowX !== 'visible' || cs.overflowY !== 'visible')) {
          const b = el.getBoundingClientRect()
          if (
            box.top < b.top - 1 ||
            box.bottom > b.bottom + 1 ||
            box.left < b.left - 1 ||
            box.right > b.right + 1
          )
            out.push(`「${read}」 terpotong ${el.className}`)
        }
      }
      if (opacity <= 0) out.push(`「${read}」 transparan`)
    }
    // Furigana tidak boleh membuat baris melar: setiap kanji berfurigana duduk di garis kertas, yang mengikuti baris
    // pertama (titik ukur data-probe), jadi jaraknya dari baris pertama kelipatan tinggi baris.
    const lh = parseFloat(getComputedStyle(root).lineHeight)
    const probe = root.querySelector('[data-probe]')?.getBoundingClientRect().bottom
    if (probe !== undefined)
      for (const ruby of root.querySelectorAll<HTMLElement>('ruby')) {
        const base = ruby.firstChild
        if (!base) continue
        const range = document.createRange()
        range.selectNodeContents(base)
        const rect = [...range.getClientRects()].find((r) => r.width > 0)
        if (!rect) continue
        const top = (rect.top + rect.bottom) / 2 - probe
        const off = top - Math.round(top / lh) * lh
        offsets.push(off)
        labels.push(ruby.textContent ?? '')
      }
    // Baris terakhir tetap di dalam kertas.
    const paper = root.closest('[class*="paper"]')?.getBoundingClientRect()
    const last = [...root.querySelectorAll('p')].at(-1)?.getBoundingClientRect()
    if (paper && last && last.bottom > paper.bottom + 1)
      out.push(`baris terakhir terpotong kertas (${(last.bottom - paper.bottom).toFixed(1)} px)`)
    if (offsets.length) {
      const spread = Math.max(...offsets) - Math.min(...offsets)
      if (spread > 1)
        out.push(
          `baris tidak sejajar garis kertas (selisih ${spread.toFixed(1)} px, ${labels[offsets.indexOf(Math.max(...offsets))]})`,
        )
    }
    return out
  })
}

async function openLetter(page: Page, id: string) {
  await page.goto(`/surat/${id}`)
}

for (const size of SIZES)
  for (const dark of [false, true])
    test(`furigana surat sejajar, ${size.width}x${size.height} ${dark ? 'gelap' : 'terang'}`, async ({
      page,
    }) => {
      test.setTimeout(600_000)
      await page.setViewportSize(size)
      await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: dark ? 'dark' : 'light' })
      await prepare(page)
      let rubies = 0
      const failures: string[] = []
      for (const id of IDS) {
        await openLetter(page, id)
        const dialog = page.getByRole('dialog').first()
        await dialog.waitFor({ timeout: 8000 })
        const dots = await dialog.getByRole('button', { name: /^Ke lembar/ }).count()
        for (let sheet = 0; sheet < Math.max(dots, 1); sheet += 1) {
          if (dots) await dialog.getByRole('button', { name: `Ke lembar ${sheet + 1}` }).click()
          await page.evaluate(() => document.fonts.ready)
          await page.waitForTimeout(60)
          const report = await checkRuby(page, '[class*="text"][lang="ja"]', '[class*="paper"]')
          rubies += report.rubies
          for (const failure of await hiddenRt(page))
            failures.push(`${id} lembar ${sheet + 1}: ${failure}`)
          for (const failure of report.failures)
            failures.push(`${id} lembar ${sheet + 1}: ${failure}`)
          if (process.env.SHOT && id === 'surat-h3' && sheet === 0)
            await page.screenshot({
              path: `${process.env.SHOT}/surat-${size.width}-${dark ? 'g' : 't'}.png`,
            })
        }
      }
      console.log(
        `surat ${size.width}x${size.height} ${dark ? 'gelap' : 'terang'}: ${rubies} furigana, ${failures.length} pelanggaran`,
      )
      console.log(failures.slice(0, 8).join('\n'))
      expect(rubies).toBeGreaterThan(50)
      expect(failures).toEqual([])
    })
