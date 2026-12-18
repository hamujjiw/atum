import { expect, test } from './base'
import { applyPreset, LABELS, playUntil, summaryNext, type Answerer } from './helpers'
import type { Page } from '@playwright/test'
import items from '../../content/items.json' with { type: 'json' }

/**
 * Tes tiket: lulus membuka kota tujuan, tapi layar hasilnya tetap tampil (bukan "Konten pelajaran ini sedang
 * disiapkan"), lengkap dengan koban tiket, lalu tombolnya membawa ke kota berikutnya. Untuk akun baru dan akun
 * yang dimigrasi dari kurikulum Fukuoka lama.
 */

const vocab = items.filter((item) => item.type === 'vocab')
const readingOf = new Map(vocab.map((item) => [item.jp, item.audioText]))
const meaningOf = new Map(vocab.map((item) => [item.jp, item.meaning]))
const kanaOf = new Map(vocab.map((item) => [item.meaning, item.audioText]))
const hasKanji = /[\u4e00-\u9faf]/

/** Soal kanji: pilih bacaan atau arti kata pada prompt. Soal lain: pilihan pertama. */
const choose: Answerer = async (page) => {
  const screen = await page.locator('body').evaluate((element) => {
    const copy = element.cloneNode(true) as HTMLElement
    copy.querySelectorAll('rt, [role="group"]').forEach((node) => node.remove())
    return copy.textContent ?? ''
  })
  const choices = await page
    .locator('[role="group"][aria-label="Jawabanmu"] button')
    .allInnerTexts()
  for (const [jp, reading] of readingOf)
    if (hasKanji.test(jp) && screen.includes(jp)) {
      if (choices.some((choice) => choice.replace(/\s+/g, '') === reading)) return reading
      const meaning = meaningOf.get(jp)
      if (meaning && choices.includes(meaning)) return meaning
    }
  return null
}

/** Soal mengetik: kata dengan arti yang ditampilkan, ditulis dalam kana. */
const type: Answerer = async (page) => {
  const meaning = (await page.locator('[class*="bubbleText"]').first().innerText()).trim()
  return kanaOf.get(meaning) ?? null
}

/** Soal tes tiket berbasis Paw diganti soal satu pilihan supaya hasilnya pasti lulus atau gagal. */
async function easyExams(page: Page, pass = true) {
  const sample = Array.from({ length: 6 }, (_, index) => ({
    id: `easy-ticket-${index}`,
    items: [],
    bare: true,
    type: 'L09',
    prompt: { before: 'これは', after: 'です' },
    choices: [pass ? 'ほん' : 'いえ'],
    answer: 'ほん',
  }))
  await page.route('**/src/screens/lesson/pawTicket.ts*', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `export const pawTicketQuestions = () => ${JSON.stringify(sample)}; export const gradePawTicketWrite = () => ({ correct: true });`,
    }),
  )
}

const SIZES = [
  { width: 360, height: 640 },
  { width: 375, height: 660 },
  { width: 390, height: 844 },
  { width: 1280, height: 800 },
]

/** Judul sekarang di dalam pita: kata tidak terbelah dan tulisan tidak keluar dari bidang pita. */
async function titleLayout(page: Page) {
  return page.locator('[class*="bannerBand"] h1').evaluate((title) => {
    const range = document.createRange()
    const node = title.firstChild!
    const text = node.textContent ?? ''
    const splitWords: string[] = []
    for (const match of text.matchAll(/\S+/g)) {
      range.setStart(node, match.index!)
      range.setEnd(node, match.index! + match[0].length)
      // Jumlah baris tetap benar saat seluruh pita dimiringkan; selisih Y per huruf tidak.
      if (range.getClientRects().length > 1) splitWords.push(match[0])
    }
    const band = title.parentElement!.getBoundingClientRect()
    const box = title.getBoundingClientRect()
    return {
      splitWords,
      bannerOverflow: Math.max(
        0,
        Math.round(band.left - box.left),
        Math.round(box.right - band.right),
        Math.round(band.top - box.top),
        Math.round(box.bottom - band.bottom),
      ),
    }
  })
}

// Varian akun Fukuoka lama (v9) dihapus: data versi lama kini di-reset (reset.spec.ts).
for (const account of ['baru'] as const) {
  test(`tes tiket lulus (akun ${account}): layar hasil dengan koban, lalu naik ke Hiroshima`, async ({
    page,
  }) => {
    await easyExams(page)
    await applyPreset(page, /^Siap tes tiket/)
    await page.goto('/tiket/hiroshima')
    await expect(page.getByText('Tes tiket ke Hiroshima')).toBeVisible()
    await playUntil(page, /Tiket ke Hiroshima sudah di tangan!/, choose, LABELS.id, type)
    await expect(page.getByText('Konten pelajaran ini sedang disiapkan')).toHaveCount(0)
    // Owner feedback: the passed heading already says this; no duplicate subtitle.
    await expect(page.getByText('Tiket didapat', { exact: true })).toHaveCount(0)
    await expect(page.getByText(/^(8[5-9]|9\d|100)%$/)).toBeVisible()
    const layouts = []
    for (const size of SIZES) {
      await page.setViewportSize(size)
      layouts.push({ ...size, ...(await titleLayout(page)) })
    }
    await page.setViewportSize(SIZES[1])
    expect(layouts).toEqual(SIZES.map((size) => ({ ...size, splitWords: [], bannerOverflow: 0 })))
    await page.screenshot({
      path: test.info().outputPath('hasil-tiket.png'),
      animations: 'disabled',
    })
    await summaryNext(page)
    await expect(page.getByText(/^\+\d+ koban$/)).toBeVisible()
    await page.screenshot({
      path: test.info().outputPath('hasil-tiket-koban.png'),
      animations: 'disabled',
    })
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    await expect(page.locator('[data-milestone-step="next"]')).toBeVisible()
    await page.getByRole('button', { name: 'Naik Shinkansen', exact: true }).click()
    await expect(page).toHaveURL(/\/belajar/)
    await expect(page.getByRole('img', { name: /Papan stasiun Hiroshima/ })).toBeVisible()
  })
}

test('tes tiket belum lulus: kartu tunggu tetap menjaga langkah lanjutan dan tidak membuka kota', async ({
  page,
}) => {
  await easyExams(page, false)
  await applyPreset(page, /^Siap tes tiket/)
  await page.goto('/tiket/hiroshima')
  await playUntil(page, /Sedikit lagi ke Hiroshima/, choose, LABELS.id, type)
  const bar = page.getByRole('progressbar', { name: 'Skor' })
  await expect(bar).toHaveAttribute('aria-valuenow', '0')
  await expect(bar).toHaveAttribute('aria-valuetext', 'Skor 0%, target 85%')
  await expect(page.getByText('Target 85%')).toBeVisible()
  await expect(page.getByText('Coba lagi besok (24 jam)')).toBeVisible()
  await expect(page.locator('[data-summary-step="score"]')).toHaveAttribute(
    'data-summary-final',
    'false',
  )
  await summaryNext(page)
  await expect(page.locator('[data-summary-step]')).toHaveAttribute(
    'data-summary-step',
    /^(streak|goal|badge:.+|rewards)$/,
  )
  await page.getByRole('button', { name: 'Kembali ke peta', exact: true }).click()
  await expect(page).toHaveURL(/\/belajar/)
  await expect(page.getByRole('img', { name: /Papan stasiun Hiroshima/ })).toHaveCount(0)
})

test('tes tiket Hiroshima dan Okayama memakai 20 soal Paw tanpa bantuan (dengar, baca, pola, ketik)', async ({
  page,
}) => {
  await page.goto('/')
  const report = await page.evaluate(async () => {
    const served = (path: string) => path
    const { pawTicketQuestions, gradePawTicketWrite } = await import(
      served('/src/screens/lesson/pawTicket.ts')
    )
    const problems: string[] = []
    for (const city of ['fukuoka', 'hiroshima']) {
      const qs = pawTicketQuestions(city)
      if (!qs || qs.length !== 20) {
        problems.push(`${city}: jumlah soal ${qs?.length ?? 0}, harus 20`)
        continue
      }
      if (qs.some((q: { bare?: boolean }) => !q.bare))
        problems.push(`${city}: masih ada soal dengan bantuan`)
      const counts = qs.reduce((acc: Record<string, number>, q: { type: string }) => {
        acc[q.type] = (acc[q.type] ?? 0) + 1
        return acc
      }, {})
      if (counts.L02 !== 6 || counts.L03 !== 6 || counts.L09 !== 5 || counts.L07 !== 3)
        problems.push(`${city}: sebaran jenis ${JSON.stringify(counts)}`)
      const seen = new Set<string>()
      for (const q of qs) {
        if (q.type === 'L02') {
          if (q.audioParts) problems.push(`${city}: L02 masih membawa audioParts (${q.id})`)
          if (seen.has(q.audioText))
            problems.push(`${city}: kalimat dengar kembar (${q.audioText})`)
          seen.add(q.audioText)
        } else if (q.type === 'L03') {
          if (seen.has(q.prompt.jp)) problems.push(`${city}: kalimat baca kembar (${q.prompt.jp})`)
          seen.add(q.prompt.jp)
        } else if (q.type === 'L07') {
          const model = q.accept?.[0] ?? ''
          if (!model) problems.push(`${city}: L07 tanpa contoh ${q.id}`)
          else if (!model.includes('〇〇') && !gradePawTicketWrite(q, model).correct)
            problems.push(`${city}: L07 gagal dinilai ${q.id} (${model})`)
        }
      }
    }
    return problems
  })
  expect(report).toEqual([])
})
