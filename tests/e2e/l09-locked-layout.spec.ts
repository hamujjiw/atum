import { expect, test, type Page } from './base.ts'

/**
 * Tata letak terkunci semua soal pilihan + Opsi B soal isian (L09) (Keputusan: Tata letak soal, Pedoman bagian 11):
 * - Semua pilihan tetap di tempat saat jawaban salah (benar hijau, yang diklik merah).
 * - Kartu arti L09 dan tombol pilihan memakai permukaan `--color-surface` (bukan transparan).
 * - Lembar umpan balik muncul sebagai overlay di ruang cadangan bawah tanpa menutupi pilihan terakhir.
 * - Ruang rumpang (.blank) selalu selebar pilihan terpanjang (inline-grid); pilihan L09 pendek memakai grid 2x2.
 * - Lembar salah soal pilihan ringkas (tanpa kartu jawaban benar .fbAnswer).
 * - Posisi seluruh elemen identik di keadaan idle, right, dan wrong, tanpa overflow, pada 375 x 660, 360 x 640,
 *   dan desktop 1280 x 800.
 */
interface Rect {
  x: number
  y: number
  width: number
  height: number
  bottom: number
}

interface Snapshot {
  scrollHeight: number
  innerHeight: number
  scrollWidth: number
  innerWidth: number
  meaningLines: number
  sentenceLines: number
  meaningBg: string
  screenBg: string
  title: Rect
  meaning: Rect
  sentence: Rect
  blank: Rect
  choices: (Rect & { className: string; visible: boolean; bg: string })[]
  feedback: (Rect & { hasAnswerCard: boolean }) | null
}

const WORST_CASE = {
  id: {
    prompt:
      'Siang ini sepertinya hujan deras akan turun, jadi sebaiknya bawa payung sebelum pergi ke stasiun.',
    before: '午後から雨が降る',
    fill: 'かもしれません',
    after: 'から、出かける前に傘を忘れないでね。',
    wrong: ['はずです', 'ところです', 'にちがいない'],
  },
  en: {
    prompt:
      'It looks like heavy rain may fall this afternoon, so you should bring an umbrella before heading to the station.',
    before: '午後から雨が降る',
    fill: 'かもしれません',
    after: 'から、出かける前に傘を忘れないでね。',
    wrong: ['はずです', 'ところです', 'にちがいない'],
  },
} as const

function buildUrl(sample: (typeof WORST_CASE)['id' | 'en'], state: 'idle' | 'right' | 'wrong') {
  const query = new URLSearchParams({
    type: 'L09',
    before: sample.before,
    fill: sample.fill,
    after: sample.after,
    prompt: sample.prompt,
    state,
    romaji: '0',
  })
  for (const choice of sample.wrong) query.append('wrong', choice)
  return `/_soal?${query}`
}

async function measure(page: Page, url: string): Promise<Snapshot> {
  await page.goto(url)
  await page.locator('[data-shot]').waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map((animation) => animation.finished)),
  )
  return page.evaluate(() => {
    const toRect = (el: Element): Rect => {
      const r = el.getBoundingClientRect()
      return {
        x: Math.round(r.x * 10) / 10,
        y: Math.round(r.y * 10) / 10,
        width: Math.round(r.width * 10) / 10,
        height: Math.round(r.height * 10) / 10,
        bottom: Math.round(r.bottom * 10) / 10,
      }
    }
    const lineCount = (el: Element) => {
      const range = document.createRange()
      range.selectNodeContents(el)
      const tops = new Set<number>()
      for (const r of range.getClientRects()) {
        if (r.width > 1 && r.height > 1) tops.add(Math.round(r.top / 8))
      }
      return tops.size
    }
    const screen = document.querySelector<HTMLElement>('[data-shot]')!
    const title = screen.querySelector<HTMLElement>('h1')!
    const meaning = screen.querySelector<HTMLElement>('[class*="fillMeaning"]')!
    const sentence = screen.querySelector<HTMLElement>('[class*="fillSentence"]')!
    const blank = sentence.querySelector<HTMLElement>('[class*="blank_"]')!
    const choiceButtons = [...screen.querySelectorAll<HTMLElement>('[role="group"] button')]
    const feedbackEl = screen.querySelector<HTMLElement>('section[class*="feedback"]')
    const sentenceLines = (() => {
      const words = [...sentence.querySelectorAll<HTMLElement>('[data-word]')].filter(
        (el) => getComputedStyle(el).visibility !== 'hidden',
      )
      const tops = new Set(words.map((w) => Math.round(w.getBoundingClientRect().top / 16)))
      return tops.size
    })()

    return {
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      meaningLines: lineCount(meaning),
      sentenceLines,
      meaningBg: getComputedStyle(meaning).backgroundColor,
      screenBg: getComputedStyle(screen).backgroundColor,
      title: toRect(title),
      meaning: toRect(meaning),
      sentence: toRect(sentence),
      blank: toRect(blank),
      choices: choiceButtons.map((button) => ({
        ...toRect(button),
        className: button.className,
        visible: getComputedStyle(button).visibility !== 'hidden' && button.offsetHeight > 0,
        bg: getComputedStyle(button).backgroundColor,
      })),
      feedback: feedbackEl
        ? {
            ...toRect(feedbackEl),
            hasAnswerCard: Boolean(feedbackEl.querySelector('[class*="fbAnswer"]')),
          }
        : null,
    }
  })
}

function expectSameRect(actual: Rect, expected: Rect, label: string) {
  expect(Math.abs(actual.x - expected.x), `${label} x`).toBeLessThanOrEqual(1)
  expect(Math.abs(actual.y - expected.y), `${label} y`).toBeLessThanOrEqual(1)
  expect(Math.abs(actual.width - expected.width), `${label} width`).toBeLessThanOrEqual(1)
  expect(Math.abs(actual.height - expected.height), `${label} height`).toBeLessThanOrEqual(1)
}

const VIEWPORTS = [
  { width: 375, height: 660 },
  { width: 360, height: 640 },
  { width: 1280, height: 800 },
] as const

for (const lang of ['id', 'en'] as const) {
  for (const viewport of VIEWPORTS) {
    test(`L09 terkunci tanpa geser di ${viewport.width}x${viewport.height} (${lang})`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript((value) => {
        localStorage.setItem('atum:lang', value)
        // Urutan pilihan dibuat tetap lintas navigasi supaya kotak pilihan dibandingkan satu per satu.
        Math.random = () => 0.42
      }, lang)

      const sample = WORST_CASE[lang]
      const idle = await measure(page, buildUrl(sample, 'idle'))
      const right = await measure(page, buildUrl(sample, 'right'))
      const wrong = await measure(page, buildUrl(sample, 'wrong'))

      // Pada HP, pastikan kasus uji benar-benar punya kartu arti multi-baris, kalimat 2 baris, dan grid 2x2.
      if (viewport.width < 1024) {
        expect(idle.meaningLines, 'kartu arti multi-baris').toBeGreaterThanOrEqual(2)
        expect(idle.sentenceLines, 'kalimat isian 2 baris').toBeGreaterThanOrEqual(2)
      }
      // Kartu arti dan tombol pilihan terangkat di atas latar (tidak transparan atau sewarna latar).
      expect(idle.meaningBg).not.toBe('rgba(0, 0, 0, 0)')
      expect(idle.meaningBg).not.toBe(idle.screenBg)
      for (const choice of idle.choices) {
        expect(choice.bg).not.toBe('rgba(0, 0, 0, 0)')
        expect(choice.bg).not.toBe(idle.screenBg)
      }
      // Pilihan pendek (<= 7 huruf) tersusun 2x2 (baris pertama dua tombol sejajar).
      expect(Math.abs(idle.choices[0]!.y - idle.choices[1]!.y)).toBeLessThanOrEqual(1)
      expect(idle.choices[2]!.y).toBeGreaterThan(idle.choices[0]!.bottom)

      for (const [name, snap] of [
        ['idle', idle],
        ['right', right],
        ['wrong', wrong],
      ] as const) {
        expect(snap.scrollWidth, `${name} gulir samping`).toBeLessThanOrEqual(snap.innerWidth)
        expect(snap.scrollHeight, `${name} gulir bawah`).toBeLessThanOrEqual(snap.innerHeight)
        expect(snap.choices.length, `${name} 4 pilihan`).toBe(4)
        for (const choice of snap.choices) {
          expect(choice.visible, `${name} pilihan tampil`).toBe(true)
        }
      }

      // Posisi semua elemen identik di keadaan idle, right, dan wrong.
      for (const [name, snap] of [
        ['right', right],
        ['wrong', wrong],
      ] as const) {
        expectSameRect(snap.title, idle.title, `${name} title`)
        expectSameRect(snap.meaning, idle.meaning, `${name} meaning`)
        expectSameRect(snap.sentence, idle.sentence, `${name} sentence`)
        expectSameRect(snap.blank, idle.blank, `${name} blank`)
        for (let i = 0; i < idle.choices.length; i += 1) {
          expectSameRect(snap.choices[i]!, idle.choices[i]!, `${name} choice[${i}]`)
        }
        // Lembar umpan balik tidak boleh menutupi pilihan terakhir.
        expect(snap.feedback, `${name} feedback`).not.toBeNull()
        const lastChoiceBottom = Math.max(...snap.choices.map((c) => c.bottom))
        expect(
          snap.feedback!.y,
          `${name} lembar (${snap.feedback!.y}) menutupi pilihan terakhir (${lastChoiceBottom})`,
        ).toBeGreaterThanOrEqual(lastChoiceBottom - 1)
      }

      // Saat salah: satu pilihan benar (hijau), satu salah (merah), dan lembar salah tanpa kartu jawaban benar.
      expect(wrong.choices.filter((c) => /correct/.test(c.className)).length).toBe(1)
      expect(wrong.choices.filter((c) => /wrong/.test(c.className)).length).toBe(1)
      expect(wrong.feedback!.hasAnswerCard).toBe(false)
    })
  }
}

for (const type of ['L01', 'L02', 'L03', 'L04'] as const) {
  test(`soal pilihan ${type} terkunci tanpa geser dan permukaan tombol terangkat di 375x660`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 660 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addInitScript(() => {
      Math.random = () => 0.42
    })
    const measureGeneric = async (state: 'idle' | 'right' | 'wrong') => {
      await page.goto(`/_soal?type=${type}&state=${state}&romaji=0`)
      await page.locator('[data-shot]').waitFor()
      await page.evaluate(() => document.fonts.ready)
      await page.evaluate(() =>
        Promise.all(document.getAnimations().map((animation) => animation.finished)),
      )
      return page.evaluate(() => {
        const toRect = (el: Element): Rect => {
          const r = el.getBoundingClientRect()
          return {
            x: Math.round(r.x * 10) / 10,
            y: Math.round(r.y * 10) / 10,
            width: Math.round(r.width * 10) / 10,
            height: Math.round(r.height * 10) / 10,
            bottom: Math.round(r.bottom * 10) / 10,
          }
        }
        const screen = document.querySelector<HTMLElement>('[data-shot]')!
        const choiceButtons = [...screen.querySelectorAll<HTMLElement>('[role="group"] button')]
        const feedbackEl = screen.querySelector<HTMLElement>('section[class*="feedback"]')
        return {
          scrollHeight: document.documentElement.scrollHeight,
          innerHeight: window.innerHeight,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          screenBg: getComputedStyle(screen).backgroundColor,
          choices: choiceButtons.map((button) => ({
            ...toRect(button),
            className: button.className,
            bg: getComputedStyle(button).backgroundColor,
          })),
          feedback: feedbackEl
            ? {
                ...toRect(feedbackEl),
                hasAnswerCard: Boolean(feedbackEl.querySelector('[class*="fbAnswer"]')),
              }
            : null,
        }
      })
    }

    const idle = await measureGeneric('idle')
    const right = await measureGeneric('right')
    const wrong = await measureGeneric('wrong')

    expect(idle.choices.length).toBeGreaterThanOrEqual(2)
    for (const choice of idle.choices) {
      expect(choice.bg).not.toBe('rgba(0, 0, 0, 0)')
      expect(choice.bg).not.toBe(idle.screenBg)
    }
    for (const [name, snap] of [
      ['right', right],
      ['wrong', wrong],
    ] as const) {
      expect(snap.scrollWidth, `${type} ${name} gulir samping`).toBeLessThanOrEqual(snap.innerWidth)
      expect(snap.scrollHeight, `${type} ${name} gulir bawah`).toBeLessThanOrEqual(snap.innerHeight)
      expect(snap.choices.length).toBe(idle.choices.length)
      for (let i = 0; i < idle.choices.length; i += 1) {
        expectSameRect(snap.choices[i]!, idle.choices[i]!, `${type} ${name} choice[${i}]`)
      }
      const lastChoiceBottom = Math.max(...snap.choices.map((c) => c.bottom))
      expect(snap.feedback!.y).toBeGreaterThanOrEqual(lastChoiceBottom - 1)
    }
    expect(wrong.choices.filter((c) => /correct/.test(c.className)).length).toBe(1)
    expect(wrong.choices.filter((c) => /wrong/.test(c.className)).length).toBe(1)
    expect(wrong.feedback!.hasAnswerCard).toBe(false)
  })
}
