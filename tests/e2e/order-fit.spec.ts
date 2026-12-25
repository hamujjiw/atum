import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from './base.ts'

/**
 * Soal susun terpanjang di Paw (`fitToScreen` di OrderExercise): layar tidak pernah bergulir, dari kosong, sesudah
 * semua kata terpasang, sampai lembar benar dan lembar koreksi (Pedoman tata letak soal, bagian 8).
 */
interface Drill {
  type: string
  tokens: string[]
  distractors?: string[]
  meaning: { id: string; en: string }
}
const JAPANESE = /[ぁ-んァ-ン一-龯]/

function drillsToCheck(count: number): Drill[] {
  const drills = new Map<string, Drill>()
  const walk = (value: unknown): void => {
    if (Array.isArray(value)) return value.forEach(walk)
    if (!value || typeof value !== 'object') return
    const drill = value as Drill
    if (drill.type === 'L06' && drill.tokens?.length && drill.meaning?.id) {
      const sentence = drill.tokens.join('')
      if (JAPANESE.test(sentence)) drills.set(sentence, drill)
      return
    }
    Object.values(value).forEach(walk)
  }
  for (const file of readdirSync('content').filter((name) => /^paw-\d+\.json$/.test(name)))
    walk(JSON.parse(readFileSync(`content/${file}`, 'utf8')))
  const weight = ({ tokens, distractors = [], meaning }: Drill) =>
    [...tokens, ...distractors].join('').length + 1.6 * tokens.length + 0.25 * meaning.id.length
  const sorted = [...drills.values()].sort((a, b) => weight(b) - weight(a))
  // Beberapa yang sedang ikut diperiksa: yang sudah muat tidak boleh ikut dirapatkan.
  return [...sorted.slice(0, count), ...[150, 300, 450, 600].map((index) => sorted[index]!)]
}

for (const { width, height, locale } of [
  { width: 360, height: 640, locale: 'id' },
  { width: 375, height: 660, locale: 'id' },
  { width: 375, height: 660, locale: 'en' },
] as const)
  test(`soal susun terpanjang tidak bergulir, ${width}x${height} (${locale})`, async ({ page }) => {
    test.setTimeout(180_000)
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addInitScript((lang) => localStorage.setItem('atum:lang', lang), locale)
    const urls = drillsToCheck(14).flatMap(({ tokens, distractors = [], meaning }) =>
      ['idle', 'picked', 'right', 'wrong'].map((state) => {
        const params = new URLSearchParams({
          type: 'L06',
          tokens: tokens.join('|'),
          prompt: meaning[locale],
          romaji: '0',
          state,
        })
        distractors.forEach((word) => params.append('wrong', word))
        return `/_soal?${params}`
      }),
    )
    await page.goto(urls[0]!)
    await page.waitForSelector('[data-shot]', { timeout: 60_000 })
    const over = await page.evaluate(async (urls) => {
      const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
      const open = (url: string) => {
        history.pushState({}, '', url)
        dispatchEvent(new PopStateEvent('popstate'))
      }
      const rows: { url: string; over: number; tooTight: boolean }[] = []
      for (const url of urls) {
        // Soal lain di antaranya supaya ubinnya diacak ulang.
        open('/_soal?type=L06&n=0&state=idle&romaji=0')
        await wait(30)
        open(url)
        await wait(200)
        const over = () => document.documentElement.scrollHeight - innerHeight
        // Mesin yang penuh butuh lebih lama untuk menata furigana; yang diperiksa keadaan akhirnya.
        for (let tries = 0; over() > 0 && tries < 20; tries += 1) await wait(100)
        const after = over()
        const area = document.querySelector<HTMLElement>(
          '[data-fit="tight"], [data-fit="review"], [data-fit="least"]',
        )
        let tooTight = false
        if (area && /state=(idle|wrong)/.test(url)) {
          // Satu tingkat lebih longgar harus benar-benar bergulir, kalau tidak rapatnya berlebihan.
          if (area.dataset.fit === 'least') area.dataset.fit = 'review'
          else if (area.dataset.fit === 'review') area.dataset.fit = 'tight'
          else delete area.dataset.fit
          tooTight = over() <= 0
        }
        rows.push({ url: decodeURIComponent(url), over: after, tooTight })
      }
      return rows
    }, urls)
    expect(over).toHaveLength(72)
    expect(over.filter((row) => row.over > 0)).toEqual([])
    expect(over.filter((row) => row.tooTight)).toEqual([])
  })
