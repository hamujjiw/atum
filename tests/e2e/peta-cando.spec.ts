import { readFileSync } from 'node:fs'
import { expect, test, type Page } from './base.ts'
import { applyPreset } from './helpers'

/**
 * R5: label topik paw di peta, can-do unit, contoh di popover, dan baris konteks soal.
 * Tangkapan layar ditulis ke folder `SHOTS` bila variabel itu diisi.
 */
const SHOTS = process.env.SHOTS
const SIZES = [
  { name: '360x640', width: 360, height: 640 },
  { name: 'desktop', width: 1280, height: 800 },
]

async function setLang(page: Page, lang: string) {
  await page.evaluate((value) => localStorage.setItem('atum:lang', value), lang)
  await page.reload()
  // Tawaran ngobrol muncul sendiri setelah peta dibuka.
  await page.waitForSelector('dialog[open]', { timeout: 5000 }).catch(() => undefined)
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog[open]')).toHaveCount(0)
}

async function shot(page: Page, name: string) {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` })
}

for (const lang of ['id', 'en'] as const) {
  test.describe(`soal dengan context, ${lang}`, () => {
    test.use({ defaultLang: lang })
    for (const size of SIZES) {
      test(`semua soal ber-context muat dan tidak bergulir, ${size.name}`, async ({ page }) => {
        test.setTimeout(900_000)
        await page.setViewportSize(size)
        await page.emulateMedia({ reducedMotion: 'reduce' })
        // Romaji tidak tampil di soal pelajaran nyata (LessonPlayer: romajiMode='never', EXERCISE_AID.romaji=false);
        // QuestionShot membawa default romaji nyala bila parameter ini tidak dikirim.
        await page.goto('/_soal?q=%22context%22%3A&n=0&state=idle&romaji=0')
        await page.waitForSelector('[data-shot]', { timeout: 120_000 })
        const rows = await page.evaluate(async () => {
          const out: {
            key: string
            state: string
            ctx: string
            scrollY: number
            scrollX: number
            ctxVisible: boolean
          }[] = []
          for (let n = 0; n < 200; n += 1) {
            for (const state of ['idle', 'wrong']) {
              history.pushState({}, '', `/_soal?q=%22context%22%3A&n=${n}&state=${state}&romaji=0`)
              dispatchEvent(new PopStateEvent('popstate'))
              await new Promise((resolve) => setTimeout(resolve, 300))
              if (document.querySelector('[data-missing]')) return out
              const lead = document.querySelector<HTMLElement>('[class*="leadContext"]')
              const box = lead?.getBoundingClientRect()
              out.push({
                key: document.querySelector<HTMLElement>('[data-shot]')?.dataset.shot ?? String(n),
                state,
                ctx: lead?.textContent ?? '',
                scrollY: document.documentElement.scrollHeight - innerHeight,
                scrollX: document.documentElement.scrollWidth - innerWidth,
                ctxVisible:
                  !!box &&
                  box.width > 0 &&
                  box.left >= 0 &&
                  box.right <= innerWidth &&
                  box.top >= 0 &&
                  box.bottom <= innerHeight,
              })
            }
          }
          return out
        })
        console.log(`context ${lang} ${size.name}: ${rows.length / 2} soal x 2 keadaan`)
        expect(rows.length).toBeGreaterThanOrEqual(2 * 20)
        for (const row of rows) {
          expect(row.ctx, `${row.key} tanpa teks context`).not.toBe('')
          expect(row.ctxVisible, `${row.key} ${row.state}: baris context terpotong`).toBe(true)
          expect(row.scrollX, `${row.key} gulir samping`).toBeLessThanOrEqual(0)
          expect(row.scrollY, `${row.key} ${row.state}: gulir tegak`).toBeLessThanOrEqual(0)
        }
      })
    }
  })
}

test('semua L06 dengan alternatives_jp menerima jawaban setara', async ({ page }) => {
  // Konten sekarang belum memakai alternatives_jp; pemeriksaan ini menyapu apa pun yang ada.
  const { readdirSync } = await import('node:fs')
  let count = 0
  for (const name of readdirSync('content/units')) {
    const text = readFileSync(`content/units/${name}`, 'utf8')
    for (const match of text.matchAll(/"alternatives_jp":\s*\[([^\]]*)\]/g)) {
      count += 1
      expect(match[1]).toContain('"')
    }
  }
  console.log(`L06 dengan alternatives_jp: ${count}`)
  await page.goto('/')
  const ok = await page.evaluate(async () => {
    const path = '/src/domain/answers.ts'
    const { isOrderCorrect } = await import(/* @vite-ignore */ path)
    const q = {
      id: 'x',
      type: 'L06',
      prompt: { id: 'Ini buku.' },
      items: [],
      tokens: ['これ', 'は', 'ほん', 'です'],
      alternatives_jp: ['ほんです、これは。', 'これはほんです。'],
    }
    return [
      isOrderCorrect(q as never, ['これ', 'は', 'ほん', 'です']),
      isOrderCorrect(q as never, ['ほん', 'です', 'これ', 'は']),
      isOrderCorrect(q as never, ['です', 'ほん', 'は', 'これ']),
    ]
  })
  expect(ok).toEqual([true, true, false])
})

for (const lang of ['id', 'en'] as const) {
  test(`label topik semua paw Fukuoka muat di peta 360 px, ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 })
    const stages = JSON.parse(readFileSync('content/stages.json', 'utf8')).stages as {
      city: string
      units: { id: string; lessons: { title: string }[] }[]
    }[]
    const en = JSON.parse(readFileSync('content/i18n/en.json', 'utf8')) as Record<string, string>
    const titles = stages
      .filter((stage) => stage.city === 'fukuoka')
      .flatMap((stage) => stage.units.flatMap((unit) => unit.lessons.map((l) => l.title)))
    await applyPreset(page, /^Pelajar aktif/)
    await setLang(page, lang)
    await expect(page.locator('[class*="tip"]').first()).toBeVisible()
    const rows = await page.evaluate(
      ({ titles, en, lang }) => {
        const holder = document.createElement('div')
        holder.className = document.querySelector('[class*="tip"]')?.className ?? ''
        const tip = document.querySelector<HTMLElement>('[class*="tip"]')
        if (!tip) return null
        const clone = tip.cloneNode(true) as HTMLElement
        clone.style.position = 'static'
        clone.style.transform = 'none'
        clone.style.animation = 'none'
        clone.style.visibility = 'hidden'
        tip.parentElement?.append(clone)
        const rows = titles.map((title, i) => {
          clone.textContent = `Paw ${(i % 4) + 1} · ${lang === 'en' ? (en[title] ?? title) : title}`
          const box = clone.getBoundingClientRect()
          return {
            title,
            width: box.width,
            height: box.height,
            pawWidth: tip.parentElement!.getBoundingClientRect().width,
          }
        })
        clone.remove()
        return rows
      },
      { titles, en, lang },
    )
    expect(rows).not.toBeNull()
    console.log(
      `label paw ${lang}: ${rows?.length} judul, tertinggi ${Math.max(...(rows ?? []).map((r) => r.height))} px`,
    )
    for (const row of rows ?? []) {
      expect(row.width, row.title).toBeLessThanOrEqual(row.pawWidth)
      expect(row.height, row.title).toBeLessThanOrEqual(80)
    }
  })
}

for (const lang of ['id', 'en'] as const) {
  for (const size of SIZES) {
    test(`peta, lembar unit, dan popover, ${lang} ${size.name}`, async ({ page }) => {
      await page.setViewportSize(size)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await applyPreset(page, /^Pelajar aktif/)
      await setLang(page, lang)
      const tip = page.locator('[data-toe-index]')
      await expect(tip).toBeVisible()
      await expect(tip).toContainText('Paw')
      const box = await tip.boundingBox()
      expect(box && box.x >= 0 && box.x + box.width <= size.width).toBe(true)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      )
      for (const scheme of ['light', 'dark'] as const) {
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
        await shot(page, `peta-${lang}-${size.name}-${scheme}`)
      }
      await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
      await page.locator('[data-current]').first().click()
      await expect(page.locator('[role=dialog][aria-labelledby=judul-pelajaran]')).toBeVisible()
      await page.waitForTimeout(500)
      await shot(page, `popover-${lang}-${size.name}`)
      await page.keyboard.press('Escape')
      await page
        .getByRole('button', { name: /^(Panduan unit|Open guide for unit|Unit \d+ guide)/i })
        .first()
        .click()
      await page.waitForTimeout(500)
      await shot(page, `sheet-${lang}-${size.name}`)
      await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
      await shot(page, `sheet-${lang}-${size.name}-dark`)
    })
  }
}

test('tangkapan soal ber-context (L04 dan L06, terang dan gelap, id dan en)', async ({ page }) => {
  test.skip(!SHOTS, 'hanya bila SHOTS diisi')
  test.setTimeout(300_000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const lang of ['id', 'en']) {
    await page.addInitScript((value) => localStorage.setItem('atum:lang', value), lang)
    for (const size of SIZES) {
      await page.setViewportSize(size)
      for (const type of ['L04', 'L06']) {
        for (const state of ['idle', 'wrong']) {
          for (const theme of ['light', 'dark'] as const) {
            await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
            await page.goto(`/_soal?type=${type}&q=%22context%22%3A&n=0&state=${state}&romaji=0`)
            await page.waitForSelector('[data-shot]', { timeout: 60_000 })
            await page.waitForTimeout(300)
            await shot(page, `soal-${type}-${state}-${theme}-${lang}-${size.name}`)
          }
        }
      }
    }
  }
})
