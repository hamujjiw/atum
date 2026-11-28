import { expect, test, type Page } from './base.ts'
import { applyPreset, playUntil } from './helpers.ts'

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

/** Merekam tiap bingkai: opasitas dan kotak anak-anak badan soal, lalu layout-shift. */
async function startRecording(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __frames: number[][][]; __shift: number }
    w.__frames = []
    w.__shift = 0
    const t0 = performance.now()
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as unknown as {
        value: number
        startTime: number
        hadRecentInput: boolean
      }[])
        if (!entry.hadRecentInput && entry.startTime >= t0) w.__shift += entry.value
    }).observe({ type: 'layout-shift', buffered: true })
    const tick = () => {
      const body = document.querySelector('[class*="_body_"]')
      w.__frames.push(
        body
          ? [...body.children].map((child) => {
              const rect = child.getBoundingClientRect()
              return [rect.top, rect.height, +getComputedStyle(child).opacity, rect.left]
            })
          : [],
      )
      if (performance.now() - t0 < 1200) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
}

test('pindah soal: tanpa layout shift, tanpa loncatan tata letak, dan soal lama memudar sampai habis', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai Tahap 3/)
  await page.goto('/pelajaran/h-u5-l1')
  const answers = page.locator('[role="group"][aria-label="Jawabanmu"] button')
  const next = page.getByRole('button', { name: 'Lanjut', exact: true })
  let checked = 0
  for (let step = 0; step < 80 && checked < 3; step += 1) {
    if (await answers.count()) {
      await page.waitForTimeout(900) // soal selesai masuk
      await answers.first().click()
      await page.getByRole('button', { name: 'Periksa', exact: true }).click()
      await expect(next.last()).toBeVisible()
      await page.waitForTimeout(700) // lembar umpan balik selesai naik
      await startRecording(page)
      await next.last().click()
      await page.waitForTimeout(1300)
      const { frames, shift } = await page.evaluate(() => {
        const w = window as unknown as { __frames: number[][][]; __shift: number }
        return { frames: w.__frames, shift: w.__shift }
      })
      expect(shift).toBe(0)
      for (let i = 1; i < frames.length; i += 1) {
        const [before, after] = [frames[i - 1], frames[i]]
        for (let k = 0; k < Math.min(before.length, after.length); k += 1) {
          // Tidak ada yang lenyap mendadak: soal lama hanya boleh hilang lewat pudarnya sendiri.
          expect(
            before[k][2] - after[k][2],
            `bingkai ${i}, bagian ${k} lenyap mendadak`,
          ).toBeLessThan(0.2)
        }
        if (before.length === after.length && before.every((kid) => kid[2] > 0.05)) {
          // Isi yang sedang terlihat tidak boleh berubah tinggi atau pindah.
          before.forEach((kid, k) => {
            expect(
              Math.abs(kid[0] - after[k][0]),
              `bingkai ${i}, bagian ${k} bergeser`,
            ).toBeLessThanOrEqual(1)
            expect(
              Math.abs(kid[1] - after[k][1]),
              `bingkai ${i}, bagian ${k} berubah tinggi`,
            ).toBeLessThanOrEqual(1)
          })
        }
        if (before.length !== after.length)
          expect(
            Math.min(...before.map((kid) => kid[2]), 0),
            `bingkai ${i}: badan soal berganti saat terlihat`,
          ).toBeLessThan(0.05)
      }
      checked += 1
      continue
    }
    const skip = page.getByRole('button', { name: /^(Oke, sudah kenal|Siap!|Lanjut)$/ }).first()
    if (await skip.isVisible()) await skip.click()
    else await page.waitForTimeout(150)
  }
  expect(checked).toBe(3)
})

/**
 * Setiap klik "Lanjut" merekam 1,3 detik: skor keterlihatan teks (jumlah opasitas efektif), perpindahan teks
 * yang sama antarbingkai, dan layout shift. Jenis soal yang ditinggalkan dicatat dari DOM saat klik.
 */
const RECORDER = () => {
  const w = window as unknown as Record<string, unknown>
  const recs: unknown[] = []
  w.__recs = recs
  let cls = 0
  let t0 = 0
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries() as unknown as {
      value: number
      startTime: number
      hadRecentInput: boolean
    }[])
      if (!entry.hadRecentInput && entry.startTime >= t0) cls += entry.value
  }).observe({ type: 'layout-shift', buffered: true })

  type Snap = { score: number; m: Map<Element, number[]> }
  const effective = (el: Element) => {
    let opacity = 1
    for (let node: Element | null = el; node && node !== document.body; node = node.parentElement) {
      const style = getComputedStyle(node)
      if (style.visibility === 'hidden' || style.display === 'none') return 0
      opacity *= Number(style.opacity)
    }
    return opacity
  }
  const snap = (): Snap => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    const m = new Map<Element, number[]>()
    let score = 0
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement
      if (!el || !node.textContent?.trim() || m.has(el)) continue
      const rect = el.getBoundingClientRect()
      if (rect.width === 0 || rect.bottom < 0 || rect.top > innerHeight) continue
      if (el.closest('[class*="_dock_"],[class*="_feedback_"]')) continue
      const opacity = effective(el)
      // Posisi tata letak (bukan kotak terlukis), supaya gerak transform yang disengaja tidak dihitung loncatan.
      const box = el as HTMLElement
      m.set(el, [box.offsetTop, box.offsetHeight, box.offsetLeft, opacity])
      score += opacity
    }
    return { score, m }
  }
  const kindNow = () => {
    if (document.querySelector('input[lang="ja"]')) return 'type'
    if (document.querySelector('[class*="matchTile"]')) return 'match'
    if (document.querySelector('[role="group"][aria-label="Potongan kata"]')) return 'order'
    if (/Dengar/.test(document.querySelector('h1')?.textContent ?? '')) return 'listen'
    const group = document.querySelector('[role="group"][aria-label="Jawabanmu"]')
    if (group) return group.querySelector('[class*="pictureCard"]') ? 'pic' : 'choice'
    return 'other'
  }

  let stop: (() => void) | null = null
  document.addEventListener(
    'click',
    (event) => {
      const button = (event.target as Element | null)?.closest('button')
      const label = button?.textContent?.trim()
      if (label === 'Periksa') {
        stop?.()
        return
      }
      if (label !== 'Lanjut') return
      stop?.()
      const kind = kindNow()
      const wrong = /Belum tepat/.test(document.body.textContent ?? '')
      let prev = snap()
      const base = Math.max(1, prev.score)
      const issues: string[] = []
      t0 = performance.now()
      cls = 0
      let live = true
      const finish = () => {
        if (!live) return
        live = false
        recs.push({ kind, wrong, cls, issues })
      }
      stop = finish
      const tick = () => {
        if (!live) return
        const t = Math.round(performance.now() - t0)
        const cur = snap()
        const drop = (prev.score - cur.score) / base
        if (drop > 0.35) issues.push(`drop ${t}ms ${drop.toFixed(2)}`)
        for (const [el, a] of prev.m) {
          const b = cur.m.get(el)
          if (
            b &&
            Math.min(a[3], b[3]) > 0.3 &&
            Math.abs(a[2] - b[2]) < 3 &&
            (Math.abs(a[0] - b[0]) > 1.5 || Math.abs(a[1] - b[1]) > 1.5)
          )
            issues.push(`jump ${t}ms ${el.tagName}.${String(el.className)}`)
        }
        prev = cur
        if (t < 1300) requestAnimationFrame(tick)
        else finish()
      }
      requestAnimationFrame(tick)
    },
    true,
  )
}

interface Rec {
  kind: string
  wrong: boolean
  cls: number
  issues: string[]
}

// Adegan penanda (soal diulang, tanpa bantuan) dan ringkasan punya gerak masuk sendiri yang disengaja.
const DELIBERATE = /_chip_|_bubbleJp_|_letter_|_nextCount_|_nextLabel_/

const PHONES = [
  { name: 'iPhone 12', viewport: { width: 390, height: 844 } },
  { name: 'Pixel 5', viewport: { width: 393, height: 727 } },
  { name: '360x640', viewport: { width: 360, height: 640 } },
]

for (const phone of PHONES)
  test.describe(phone.name, () => {
    test.use({ viewport: phone.viewport })

    test('semua jenis soal: pindah ke soal berikutnya dan ke ringkasan tanpa kedip', async ({
      page,
    }) => {
      test.setTimeout(300_000)
      await page.addInitScript(RECORDER)
      await applyPreset(page, /^Mulai Hiroshima/)
      const all: Rec[] = []
      for (const lesson of ['f-u10-l4', 'f-u1-l3']) {
        await page.goto(`/pelajaran/${lesson}`)
        await playUntil(page, /Pelajaran selesai|Nilai sempurna/)
        await page.waitForTimeout(1500)
        all.push(...(await page.evaluate(() => (window as unknown as { __recs: Rec[] }).__recs)))
      }
      const questions = all.filter((rec) => rec.kind !== 'other')
      const kinds = new Set(questions.map((rec) => rec.kind))
      for (const needed of ['choice', 'order', 'listen'])
        expect([...kinds], `jenis ${needed} harus terukur`).toContain(needed)
      expect(questions.some((rec) => rec.wrong)).toBe(true)
      expect(questions.some((rec) => !rec.wrong)).toBe(true)
      for (const rec of questions) {
        const problems = rec.issues.filter(
          (issue) => issue.startsWith('drop') || !DELIBERATE.test(issue),
        )
        expect(problems, `${rec.kind}${rec.wrong ? ' salah' : ''}`).toEqual([])
        expect(rec.cls, `layout shift ${rec.kind}${rec.wrong ? ' salah' : ''}`).toBeLessThan(0.005)
      }
    })
  })
