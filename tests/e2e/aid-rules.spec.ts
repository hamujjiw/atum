import { expect, test, type Page } from './base.ts'
import items from '../../content/items.json' with { type: 'json' }
import { allMapPaws } from '../../src/domain/pawMap.ts'
import { accountState, seedAccount } from './accounts.ts'

// Aturan bantuan baca (Keputusan bagian 1, Batas romaji dan Aturan kanji): di luar tahap kana tidak ada romaji, apa
// pun pengaturan romaji lamanya; kanji yang sudah dipelajari tanpa furigana, yang belum dengan furigana.
const evidence = {
  completedAt: Date.now() - 3 * 86_400_000,
  bestAccuracy: 1,
  timesCompleted: 1,
  sessionsDone: 3,
}
/** Bukti semua Paw sebelum `id` (semua Paw kalau kosong), jadi Paw itu terbuka dari jari pertama. */
const pawsBefore = (id?: string) => {
  const until = id ? allMapPaws.findIndex((paw) => paw.id === id) : allMapPaws.length
  return Object.fromEntries(
    allMapPaws
      .slice(0, until)
      .flatMap((paw) => paw.steps.map((step) => [`${paw.id}:${step.key}`, evidence])),
  )
}
const KANJI = (items as { id: string; type: string }[])
  .filter((item) => item.type === 'kanji')
  .map((item) => item.id.slice('kanji:'.length))
const SCREENS = [
  ...['03', '06', '09', '12', '15', '18'].map((n) => `/pelajaran/paw-${n}`),
  ...Array.from({ length: 18 }, (_, n) => `/pelajaran/paw-${n + 19}`),
  '/ulangan/sesi',
  '/ulangan/kilat',
  '/kata',
  '/pelajari-kana/kanji',
  '/ngobrol/kafe',
]

interface Scan {
  latin: string[]
  learnedWithRuby: string[]
  unlearnedBare: string[]
  kanji: string[]
  ruby: string[]
}

/** Romaji (teks Latin berbahasa ja atau ja-Latn) dan furigana di layar sekarang. */
function scan(page: Page): Promise<Scan> {
  return page.evaluate(async () => {
    // Hafalan terkini dari store (termasuk kanji Paw yang diisi ulang dari bukti progres di store.ts).
    const storePath = '/src/services/local/store.ts'
    const { store } = await import(/* @vite-ignore */ storePath)
    const items = store.getState().srs.items ?? {}
    const known = new Set(
      Object.entries(items)
        .filter(
          ([id, item]) => id.startsWith('kanji:') && ((item as { lvl?: number })?.lvl ?? 0) >= 4,
        )
        .map(([id]) => id.slice('kanji:'.length)),
    )
    const kanji = /\p{Script=Han}/u
    // 々 mengulang kanji di depannya, jadi ikut status hafalan kanji itu (readingLetters.ts, kanjiSession.ts).
    const ownKanji = (char: string, index: number, chars: string[]) =>
      char === '々' ? (chars[index - 1] ?? char) : char
    const out: Scan = { latin: [], learnedWithRuby: [], unlearnedBare: [], kanji: [], ruby: [] }
    for (const el of document.querySelectorAll('[lang="ja-Latn"]'))
      if (el.textContent?.trim()) out.latin.push(el.textContent.trim())
    for (const el of document.querySelectorAll('[lang="ja"]')) {
      if (el.closest('[aria-hidden="true"]')) continue
      if (el.closest('[lang="ja"]') !== el) continue
      for (const rt of el.querySelectorAll('rt'))
        if (/[A-Za-z]/.test(rt.textContent ?? '')) out.latin.push(rt.textContent!)
      for (const ruby of el.querySelectorAll('ruby')) {
        const base = [...ruby.childNodes].filter(
          (node) => node.nodeName !== 'RT' && node.nodeName !== 'RP',
        )
        const text = base.map((node) => node.textContent).join('')
        if (ruby.querySelector('rt')?.textContent?.trim()) out.ruby.push(text)
        // Kata yang bacaannya tak terpisahkan (福岡) berfurigana utuh selama ada kanjinya yang belum dipelajari.
        const chars = [...text].map(ownKanji).filter((char) => kanji.test(char))
        if (
          ruby.querySelector('rt')?.textContent?.trim() &&
          chars.length &&
          chars.every((char) => known.has(char))
        )
          out.learnedWithRuby.push(text)
      }
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (node.parentElement?.closest('ruby, rt, [data-kanji-test]')) continue
        ;[...(node.textContent ?? '')].forEach((char, index, chars) => {
          if (!kanji.test(char)) return
          out.kanji.push(char)
          if (!known.has(ownKanji(char, index, chars))) out.unlearnedBare.push(char)
        })
      }
    }
    return out
  })
}

for (const romaji of ['always', 'auto'] as const)
  for (const learned of ['none', 'all'] as const)
    test(`bantuan baca: tanpa romaji (${romaji}), furigana hanya untuk kanji belum dipelajari (${learned})`, async ({
      page,
    }) => {
      test.setTimeout(600_000)
      const state = accountState('new')
      Object.assign(state.progress.lessons, pawsBefore())
      state.user!.settings.romaji = romaji
      state.user!.settings.furigana = 'always'
      const known = learned === 'all' ? KANJI : []
      for (const char of known)
        state.srs.items[`kanji:${char}`] = { lvl: 4, due: Date.now() + 1e9, ok: 3, ng: 0, last: 1 }
      await seedAccount(page, state)
      await page.goto('/belajar')
      const total: Scan = { latin: [], learnedWithRuby: [], unlearnedBare: [], kanji: [], ruby: [] }
      for (const path of SCREENS) {
        const paw = /\/pelajaran\/(paw-\d+)/.exec(path)?.[1]
        await page.evaluate(
          ([lessons]) => {
            const saved = JSON.parse(localStorage.getItem('atum:v1')!)
            saved.progress.lessons = lessons
            localStorage.setItem('atum:v1', JSON.stringify(saved))
          },
          [paw ? pawsBefore(paw) : pawsBefore()] as const,
        )
        await page.goto(path)
        await page.locator('#root > *').first().waitFor({ timeout: 30_000 })
        await page
          .locator('[aria-busy="true"]')
          .first()
          .waitFor({ state: 'detached', timeout: 15_000 })
          .catch(() => {})
        await page
          .locator('h1, h2, button')
          .first()
          .waitFor({ timeout: 15_000 })
          .catch(() => {})
        await page.waitForTimeout(200)
        // Beberapa layar pertama (kartu kenalan dan soal) diperiksa dengan maju lewat tombol Lanjut atau Oke.
        for (let step = 0; step < 12; step++) {
          await page
            .locator('[inert]')
            .first()
            .waitFor({ state: 'detached', timeout: 2000 })
            .catch(() => {})
          const found = await scan(page)
          for (const key of Object.keys(total) as (keyof Scan)[])
            total[key].push(...found[key].map((value) => `${path}: ${value}`))
          const next = page
            .getByRole('button', { name: /^(Lanjut|Oke, sudah kenal|Mulai)$/ })
            .first()
          if (!(await next.isVisible().catch(() => false))) break
          if (!(await next.isEnabled().catch(() => false))) break
          try {
            await next.click({ timeout: 2000 })
          } catch {
            break
          }
          await page.waitForTimeout(300)
        }
      }
      console.log(
        `AID ${romaji}/${learned}`,
        JSON.stringify({
          latin: total.latin.length,
          learnedWithRuby: total.learnedWithRuby.length,
          unlearnedBare: total.unlearnedBare.length,
          bareKanji: total.kanji.length,
          ruby: total.ruby.length,
          url: page.url(),
          sample: [
            ...total.latin.slice(0, 5),
            ...total.learnedWithRuby.slice(0, 5),
            ...total.unlearnedBare.slice(0, 8),
          ],
        }),
      )
      expect(total.kanji.length + total.ruby.length).toBeGreaterThan(0)
      expect(total.latin).toEqual([])
      expect(total.learnedWithRuby).toEqual([])
      expect(total.unlearnedBare).toEqual([])
    })
