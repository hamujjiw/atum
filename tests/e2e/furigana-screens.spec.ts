import { readFileSync } from 'node:fs'
import { expect, test, type Page } from './base.ts'
import { applyPreset } from './helpers'
import { checkRuby } from './rubyCheck'

/**
 * Furigana (dan romaji) tepat di atas hurufnya di semua layar yang menampilkannya: cerita, obrolan, pelajaran
 * beserta lembar umpan balik, tab Kata, tab Huruf (kanji), dan soal paham surat. Laporan iPhone, 20 November 2026.
 */
const CONFIGS = [
  { name: '360x640 gelap furigana', w: 360, h: 640, dark: true, romaji: false, all: false },
  { name: '375x660 terang furigana', w: 375, h: 660, dark: false, romaji: false, all: true },
  { name: '375x660 terang romaji', w: 375, h: 660, dark: false, romaji: true, all: false },
  { name: '1280x800 terang furigana', w: 1280, h: 800, dark: false, romaji: false, all: false },
]

const stories: { unit: string }[] = JSON.parse(readFileSync('content/stories.json', 'utf8')).stories
const ITEM_IDS: string[] = (
  JSON.parse(readFileSync('content/items.json', 'utf8')) as { id: string }[]
).map((item) => item.id)
const STORY_UNITS = stories.map((story) => story.unit)

async function setup(page: Page, config: (typeof CONFIGS)[number]) {
  await page.setViewportSize({ width: config.w, height: config.h })
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: config.dark ? 'dark' : 'light' })
  await applyPreset(page, /^Mulai Tahap 8/)
  await page.evaluate(
    ([romaji, ids, stories, allStories]) => {
      const state = JSON.parse(localStorage.getItem('atum:v1') ?? 'null')
      const now = Date.now()
      state.srs.items = {}
      for (const id of ids as string[]) {
        if (id.startsWith('kanji:')) continue
        state.srs.items[id] = { lvl: 2, due: now + 1e9, ok: 3, ng: 0, last: now }
      }
      for (const unit of stories) {
        // Cerita N3 menempel ke Paw: terbuka begitu telapak Paw itu lulus, bukan dari status unit.
        if (unit.startsWith('paw-')) {
          state.progress.lessons[`${unit}:palm`] = {
            completedAt: now,
            bestAccuracy: 1,
            sessionsDone: 1,
            timesCompleted: 1,
          }
        } else state.progress.units[unit] = { status: 'completed' }
      }
      state.demo.admin = allStories
      state.user.settings.romaji = romaji
      state.user.settings.furigana = true
      localStorage.setItem('atum:v1', JSON.stringify(state))
    },
    [config.romaji, ITEM_IDS, STORY_UNITS, config.all] as const,
  )
}

interface Tally {
  rubies: number
  failures: string[]
}

async function sweep(page: Page, tally: Tally, label: string, scope = 'body') {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(120)
  const report = await checkRuby(page, scope)
  tally.rubies += report.rubies
  for (const failure of report.failures) tally.failures.push(`${label}: ${failure}`)
}

/** Lanjut kalau aktif, kalau tidak pilihan pertama; berhenti kalau tidak ada yang bisa ditekan. */
async function advance(page: Page): Promise<boolean> {
  const more = page.getByRole('button', { name: 'Lihat artinya' })
  if (await more.count()) await more.first().click()
  const next = page.getByRole('button', { name: /^(Lanjut|Periksa|Next)$/ }).first()
  if ((await next.count()) && (await next.isEnabled())) {
    await next.click()
    await page.waitForTimeout(150)
    return true
  }
  const choice = page.getByRole('group').last().getByRole('button').first()
  if (await choice.count()) {
    await choice.click({ trial: false }).catch(() => undefined)
    await page.waitForTimeout(150)
    return true
  }
  return false
}

function report(name: string, tally: Tally) {
  console.log(`${name}: ${tally.rubies} furigana/romaji, ${tally.failures.length} pelanggaran`)
  if (tally.failures.length) console.log(tally.failures.slice(0, 10).join('\n'))
}

test('furigana glyph besar: posisi native valid, pergeseran bacaan ditolak', async ({ page }) => {
  await setup(page, CONFIGS[1]!)
  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
  await page.getByRole('radio', { name: 'N5', exact: true }).click()
  await page.getByRole('radio', { name: 'Fukuoka', exact: true }).click()
  await page.getByRole('button', { name: /^人[,、]/ }).click()
  await page.getByRole('dialog').waitFor()
  await page.evaluate(() => document.fonts.ready)
  expect((await checkRuby(page, 'dialog[open]')).failures).toEqual([])
  await page
    .locator('dialog [class*="sheetKana"] rt')
    .first()
    .evaluate((rt) => {
      // Hanya turun: bacaan tetap di tengah kanjinya, jadi yang diuji kasus vertikal.
      rt.style.position = 'relative'
      rt.style.top = '24px'
    })
  expect(
    (await checkRuby(page, 'dialog[open]')).failures.some((failure) =>
      failure.includes('tidak tepat di atas barisnya'),
    ),
  ).toBe(true)
  await page.setContent('<main></main>')
  expect(await checkRuby(page, 'main')).toEqual({ rubies: 0, failures: [] })
})

for (const config of CONFIGS) {
  test(`furigana cerita, ${config.name}`, async ({ page }) => {
    test.setTimeout(600_000)
    await setup(page, config)
    const tally: Tally = { rubies: 0, failures: [] }
    for (const unit of config.all ? STORY_UNITS : STORY_UNITS.slice(8, 11)) {
      await page.goto(`/cerita/${unit}`)
      await expect(page.getByRole('button', { name: 'Lihat artinya' })).toBeVisible()
      for (let step = 0; step < 14; step += 1) {
        await sweep(page, tally, `cerita ${unit} #${step}`)
        if (!(await advance(page))) break
      }
    }
    report(`cerita ${config.name}`, tally)
    expect(tally.rubies).toBeGreaterThan(config.all ? 50 : 3)
    expect(tally.failures).toEqual([])
  })

  test(`furigana tab Kata dan Huruf, ${config.name}`, async ({ page }) => {
    test.setTimeout(300_000)
    await setup(page, config)
    const tally: Tally = { rubies: 0, failures: [] }
    await page.goto('/kata')
    await expect(page.getByRole('heading', { name: 'Koleksi kata' })).toBeVisible()
    await page.getByRole('radio', { name: 'N5', exact: true }).click()
    await page.getByRole('radio', { name: 'Fukuoka', exact: true }).click()
    const cards = page
      .locator('main button:not([role="radio"]), [role="main"] button:not([role="radio"])')
      .filter({ hasText: /[一-龯]/ })
    const showMore = page.getByRole('button', { name: /^Lihat \d+ Paw berikutnya$/ })
    if (await showMore.isVisible()) await showMore.click()
    // Tab Kata memakai kata Paw: ejaan kanji baru tampil setelah kanjinya dipelajari, jadi akun tanpa kanji
    // yang dipelajari hanya menampilkan kana (aturan tab Kata 28 November 2026).
    await expect(page.getByRole('button', { name: /^わたし, / })).toBeVisible()
    await sweep(page, tally, 'kata')
    for (let index = 0; index < Math.min(await cards.count(), 4); index += 1) {
      await cards.nth(index).click()
      await expect(page.getByRole('dialog')).toBeVisible()
      await sweep(page, tally, `kata kartu ${index}`, 'dialog[open]')
      await page.keyboard.press('Escape')
    }
    await page.goto('/kana')
    const kanjiTab = page
      .getByRole('radio', { name: 'Kanji' })
      .or(page.getByRole('tab', { name: 'Kanji' }))
    await kanjiTab.first().click()
    const kanji = page.getByRole('button', { name: /^\p{Script=Han}[,、]/u })
    await expect(kanji.first()).toBeVisible()
    await sweep(page, tally, 'huruf kanji')
    for (let index = 0; index < Math.min(await kanji.count(), 4); index += 1) {
      await kanji.nth(index).click()
      await expect(page.getByRole('dialog')).toBeVisible()
      await sweep(page, tally, `kanji lembar ${index}`, 'dialog[open]')
      await page.keyboard.press('Escape')
    }
    report(`kata dan huruf ${config.name}`, tally)
    expect(tally.rubies).toBeGreaterThan(20)
    expect(tally.failures).toEqual([])
  })
}
