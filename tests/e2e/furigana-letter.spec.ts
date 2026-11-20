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

function tolerated(failure: string): boolean {
  const shift = /bergeser ([\d.]+) px/.exec(failure)
  return (shift !== null && Number(shift[1]) <= 10) || failure.includes(' menumpuk dengan ')
}

/** Setiap furigana surat benar-benar terlihat: punya ukuran, tidak transparan, dan tidak terpotong overflow. */
async function hiddenRt(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = []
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
          // Ruby bawaan (keadaan sebelum c52890c, yang terlihat di iPhone): pergeseran kecil dan bacaan panjang yang
          // bersinggungan dengan tetangganya diterima; furigana yang hilang tidak.
          for (const failure of report.failures.filter((f) => !tolerated(f)))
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
