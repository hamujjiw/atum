import { expect, test, type Page } from './base.ts'
import { expectLetterAccount, LETTER_ACCOUNTS, prepareLetterAccount } from './letterAccount'
import { checkRuby } from './rubyCheck'
import letterContent from '../../content/letters.json' with { type: 'json' }

/** Setiap lembar kelima belas surat Tegami: furigana tepat di atas kanjinya (laporan iPhone, 20 November 2026). */
const SIZES = [
  { width: 360, height: 640 },
  { width: 375, height: 660 },
  { width: 1280, height: 800 },
]

const LETTER_TEXT = '[class*="text"][lang="ja"]'

/** Kanji yang sudah dipelajari tampil polos sementara kanji belum dipelajari mendapat furigana tanpa pemadatan (Keputusan bagian 1). */
async function expectGroupedUnscaledLetterRubies(page: Page) {
  const pairs = await page
    .locator(LETTER_TEXT)
    .locator('ruby')
    .evaluateAll((nodes) =>
      nodes.map((node) => ({
        base: node.firstChild?.textContent ?? '',
        rt: node.querySelector('rt')?.textContent ?? '',
      })),
    )
  expect(pairs).toContainEqual({ base: '週', rt: 'しゅう' })
  expect(pairs).toContainEqual({ base: '土', rt: 'ど' })
}

/** Bacaan terlihat dan duduk di baris yang sama dengan teks tanpa furigana. */
async function checkLetterPaper(page: Page): Promise<string[]> {
  return page.locator(LETTER_TEXT).evaluate((root) => {
    const out: string[] = []
    const offsets: number[] = []
    const labels: string[] = []
    for (const rt of root.querySelectorAll<HTMLElement>('ruby rt')) {
      const read = (rt.textContent ?? '').replace(/\u200b/g, '')
      if (!read) continue
      const range = document.createRange()
      range.selectNodeContents(rt)
      const box = range.getBoundingClientRect()
      if (getComputedStyle(rt).fontSize !== '11px') out.push(`「${read}」 bukan 11 px`)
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
    const textTop = root.getBoundingClientRect().top
    const shift = parseFloat(getComputedStyle(root).getPropertyValue('--rule-shift'))
    const ruleGap = probe === undefined ? NaN : textTop + shift + (lh - 1.5) - probe
    if (!(ruleGap >= 0 && ruleGap <= 3)) out.push('garis tidak menempel di bawah huruf')
    const paragraphs = [...root.querySelectorAll('p')].map((p) => p.getBoundingClientRect())
    if (
      ![36, 38, 44].includes(lh) ||
      paragraphs.some(({ height }) => Math.abs(height - Math.round(height / lh) * lh) > 0.1)
    )
      out.push(`tinggi baris ${lh} px atau baris melar`)
    if (probe !== undefined) {
      const rowOffset = (rect: DOMRect) => {
        const center = (rect.top + rect.bottom) / 2 - probe
        return center - Math.round(center / lh) * lh
      }
      const kana = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      while (kana.nextNode()) {
        const node = kana.currentNode
        const match = node.textContent?.match(/\p{Script=Hiragana}/u)
        if (match?.index === undefined || !node.parentElement?.closest('p:not([class])')) continue
        if (node.parentElement.closest('ruby')) continue
        const range = document.createRange()
        range.setStart(node, match.index)
        range.setEnd(node, match.index + 1)
        offsets.push(rowOffset(range.getBoundingClientRect()))
        labels.push(match[0])
        break
      }
      for (const ruby of root.querySelectorAll<HTMLElement>('ruby')) {
        const base = ruby.firstChild
        if (!base) continue
        const range = document.createRange()
        range.selectNodeContents(base)
        const rect = [...range.getClientRects()].find((r) => r.width > 0)
        if (!rect) continue
        offsets.push(rowOffset(rect))
        labels.push(ruby.textContent ?? '')
      }
    }
    // Baris terakhir tetap di dalam kertas.
    const paper = root.closest('[class*="paper"]')?.getBoundingClientRect()
    const last = paragraphs.at(-1)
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

for (const size of SIZES)
  test.describe(`${size.width}x${size.height}`, () => {
    const mobile = size.width < 1024
    test.use({
      viewport: size,
      isMobile: mobile,
      hasTouch: mobile,
      deviceScaleFactor: mobile ? 3 : 1,
    })
    for (const account of LETTER_ACCOUNTS)
      for (const dark of [false, true])
        test(`furigana surat sejajar, akun ${account} ${dark ? 'gelap' : 'terang'}`, async ({
          page,
          browserName,
        }) => {
          await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: dark ? 'dark' : 'light' })
          await prepareLetterAccount(page, account)
          let rubies = 0
          const failures: string[] = []
          for (const [index, { id, sheets }] of letterContent.letters.entries()) {
            await page.goto(`/surat/${id}`)
            const dialog = page.getByRole('dialog').first()
            await expect(dialog).toBeVisible({ timeout: 8000 })
            if (index === 0) await expectLetterAccount(page, account)
            const count = mobile ? sheets.length : 1 // Desktop menyatukan semua lembar.
            for (let sheet = 0; sheet < count; sheet += 1) {
              if (count > 1) {
                const dot = dialog.getByRole('button', { name: `Ke lembar ${sheet + 1}` })
                if (sheet > 0) await dot.click()
                await expect(dot).toHaveAttribute('aria-current', 'true')
              }
              await page.evaluate(() => document.fonts.ready)
              const report = await checkRuby(page, LETTER_TEXT, '[class*="paper"]')
              rubies += report.rubies
              const readings = page.locator(LETTER_TEXT).locator('ruby rt')
              if (id === 'surat-h3' && sheet === 0) {
                // Aturan kanji (Keputusan bagian 1): hanya kanji yang belum dipelajari berfurigana.
                const learnedWithRuby = await page.evaluate((selector) => {
                  const items = JSON.parse(localStorage.getItem('atum:v1') ?? '{}').srs?.items ?? {}
                  return [...document.querySelectorAll(`${selector} ruby`)]
                    .map((ruby) => ruby.firstChild?.textContent ?? '')
                    .filter((base) =>
                      [...base].every(
                        (char) =>
                          !/\p{Script=Han}/u.test(char) || (items[`kanji:${char}`]?.lvl ?? 0) >= 4,
                      ),
                    )
                }, LETTER_TEXT)
                expect(learnedWithRuby).toEqual([])
                await expect(readings.first()).toHaveText('わたし')
              }
              if (id === 'surat-h3' && sheet === count - 1)
                await expectGroupedUnscaledLetterRubies(page)
              const annotations = await readings.count()
              expect(report.rubies, `${id} lembar ${sheet + 1}: semua furigana terukur`).toBe(
                annotations,
              )
              for (const failure of [...(await checkLetterPaper(page)), ...report.failures])
                failures.push(`${id} lembar ${sheet + 1}: ${failure}`)
              if (process.env.SHOT && id === 'surat-h3' && sheet === 0)
                await page.screenshot({
                  path: `${process.env.SHOT}/surat-${browserName}-${account}-${size.width}-${dark ? 'g' : 't'}.png`,
                })
            }
          }
          expect(rubies).toBeGreaterThan(50)
          expect(failures).toEqual([])
        })
  })
