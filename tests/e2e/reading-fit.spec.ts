import { expect, test } from './base.ts'

/**
 * Semua teks pilihan, ubin, pasangan, bank kata, jawaban umpan balik, dan pilihan obrolan dari seluruh konten
 * dirender di komponen aslinya (halaman `/_bacaan`), lalu setiap kata dan setiap romaji atau furigana harus
 * berada di dalam kartunya dan di dalam kolom soal. Keputusan bagian 6, "Ukuran teks di kartu".
 */
const PARTS = 40
const SIZES = [
  { width: 360, height: 640 },
  { width: 375, height: 660 },
  { width: 1280, height: 800 },
]

interface Report {
  texts: number
  failures: string[]
}

test.describe.configure({ mode: 'parallel' })

// Romaji tidak lagi tampil di kalimat, pilihan, atau ubin mana pun (Batas romaji, Keputusan bagian 1, cb63b59);
// hanya di pengenalan kana dan sesi huruf yang berisi huruf tunggal. Varian romaji nyala dihapus.
// Perkiraan baris menganggap huruf Jepang selebar 1 em (Hiragino Sans, Noto Sans JP, Yu Gothic). Mesin tanpa
// font itu yang jatuh ke font proporsional (mis. IPAPGothic) melaporkan 'tampil 2 baris, terhitung 1' palsu.
for (const size of SIZES)
  for (const romaji of [false])
    test(`teks Jepang tidak keluar dari kartu, ${size.width}x${size.height}, romaji ${romaji ? 'nyala' : 'mati'}`, async ({
      page,
    }) => {
      test.setTimeout(900_000)
      await page.setViewportSize(size)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      let texts = 0
      const failures: string[] = []
      for (
        let part = Number(process.env.P0 ?? 0);
        part < Number(process.env.P1 ?? PARTS);
        part += 1
      ) {
        await page.goto(
          `/_bacaan?part=${part}&of=${PARTS}&romaji=${romaji ? 1 : 0}${process.env.EXTRA ?? ''}`,
        )
        await page.locator('[data-q]').first().waitFor()
        await page.evaluate(() => document.fonts.ready)
        await page.evaluate(() =>
          Promise.all(document.getAnimations().map((animation) => animation.finished)),
        )
        const report: Report = await page.evaluate(() => {
          const w = window as unknown as {
            __capital: (word: string) => boolean
            __fit: {
              count: (text: string) => number
              size: (kind: string, count: number, desktop: boolean) => number
            }
          }
          const out: Report = { texts: 0, failures: [] }
          const slack = 1
          const outside = (inner: DOMRect, outer: DOMRect) =>
            inner.left < outer.left - slack || inner.right > outer.right + slack
          const baseBox = (element: HTMLElement) => {
            const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
              acceptNode: (node) =>
                node.parentElement?.closest('rt') || !node.textContent?.trim()
                  ? NodeFilter.FILTER_REJECT
                  : NodeFilter.FILTER_ACCEPT,
            })
            const range = document.createRange()
            const node = walker.nextNode()
            if (!node) return element.getBoundingClientRect()
            range.selectNodeContents(node)
            return range.getBoundingClientRect()
          }
          for (const section of document.querySelectorAll<HTMLElement>('[data-q]')) {
            const style = getComputedStyle(section)
            const column = section.getBoundingClientRect()
            const content = new DOMRect(
              column.left + parseFloat(style.paddingLeft),
              column.top,
              column.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
              column.height,
            )
            const key = section.dataset.q ?? ''
            const cards = [
              ...section.querySelectorAll<HTMLElement>('button, [data-feedback] > div'),
            ].filter(
              (card) =>
                !card.hasAttribute('aria-expanded') && /[぀-ヿ一-龯]/.test(card.textContent ?? ''),
            )
            // Tinggi kartu mengikuti isi: tidak lebih dari isi + jarak dalam + garis, kecuali tinggi minimum kartu
            // atau kartu lain sebaris (baris pasangkan dan papan pilihan rata tinggi per baris).
            const sized = cards.map((card) => {
              const cs = getComputedStyle(card)
              const range = document.createRange()
              range.selectNodeContents(card)
              const inner = [...range.getClientRects()].filter((rect) => rect.height > 0)
              const top = Math.min(...inner.map((rect) => rect.top))
              const bottom = Math.max(...inner.map((rect) => rect.bottom))
              const edges =
                parseFloat(cs.paddingTop) +
                parseFloat(cs.paddingBottom) +
                parseFloat(cs.borderTopWidth) +
                parseFloat(cs.borderBottomWidth)
              const box = card.getBoundingClientRect()
              const need = Math.max(bottom - top + edges, parseFloat(cs.minHeight) || 0)
              return { card, box, need }
            })
            for (const { card, box } of sized) {
              // Ubin bank kata punya tinggi tetap (--tile-h) yang diperiksa terhadap garis jawabannya.
              if (/token|_word_/.test(card.className)) continue
              // Kotak sejenis satu soal sama tinggi, setinggi yang tertinggi isinya.
              const row = sized
              // Tinggi baris 1.3 menambah sekitar 0,3 × ukuran huruf di atas kotak huruf yang diukur Range.
              const leadOf = (el: HTMLElement) => {
                const inner = el.querySelector<HTMLElement>('[lang="ja"][class*="text"]')
                return (
                  (inner ? parseFloat(getComputedStyle(inner).fontSize) * 0.3 : 0) +
                  // Teks Indonesia dua baris di pasangan: tinggi baris 1.5 lebih besar dari kotak yang diukur Range.
                  (/matchTile/.test(el.className) ? 8 : 0)
                )
              }
              const lead = Math.max(...sized.map((other) => leadOf(other.card)))
              const allowed = Math.max(...row.map((other) => other.need)) + 3 + lead
              if (box.height > allowed)
                out.failures.push(
                  `${key}: kartu 「${(card.textContent ?? '').slice(0, 30)}」 ${card.className} tinggi ${Math.round(box.height)} > isi ${Math.round(allowed)}`,
                )
            }
            for (const card of cards) {
              out.texts += 1
              const label = (card.textContent ?? '').slice(0, 40)
              if (card.scrollWidth > card.clientWidth + slack)
                out.failures.push(
                  `${key}: 「${label}」 isi ${card.scrollWidth} > kotak ${card.clientWidth}`,
                )
              const box = card.getBoundingClientRect()
              if (outside(box, content))
                out.failures.push(`${key}: kartu 「${label}」 keluar dari kolom`)
              for (const part of card.querySelectorAll<HTMLElement>('[data-word], rt, rt > span')) {
                if (outside(part.getBoundingClientRect(), box)) {
                  out.failures.push(
                    `${key}: 「${part.textContent}」 di 「${label}」 keluar dari kartu`,
                  )
                  break
                }
              }
            }
            // Kalimat soal di gelembung dan kalimat isian juga tidak boleh keluar dari kolom.
            // Lewati elemen `visibility: hidden` (mis. `.blankGhost` penahan lebar rumpang L09) karena
            // `alignJukugoRuby` dan `rubyCheck` sengaja tidak menyelaraskan ruby tersembunyi.
            for (const part of section.querySelectorAll<HTMLElement>(
              '[data-word], rt, rt > span',
            )) {
              if (getComputedStyle(part).visibility === 'hidden') continue
              if (outside(part.getBoundingClientRect(), content)) {
                out.failures.push(`${key}: 「${part.textContent}」 keluar dari kolom soal`)
                break
              }
            }
            // Pemeriksaan 5 sampai 8 per satuan huruf (pedoman bagian 8).
            const px = (value: string) => parseFloat(value)
            const SCALE = [16, 18, 20, 22, 28, 40, 64]
            for (const root of section.querySelectorAll<HTMLElement>(
              '[lang="ja"][class*="text"]',
            )) {
              const rootStyle = getComputedStyle(root)
              if (rootStyle.visibility === 'hidden') continue
              const rubies = [...root.querySelectorAll<HTMLElement>('ruby')]
              const fontSize = px(rootStyle.fontSize)
              out.texts += 1
              // 2: ukuran dari skala
              if (!SCALE.includes(Math.round(fontSize)) && fontSize !== 0)
                out.failures.push(`${key}: ukuran ${fontSize} di luar skala`)
              // 7: huruf paling jelas
              if (rubies.length && fontSize < 16 - 0.5)
                out.failures.push(`${key}: huruf ${fontSize} px di bawah 16`)
              let previous: HTMLElement | null = null
              for (const ruby of rubies) {
                const rt = ruby.querySelector<HTMLElement>('rt')
                const base = ruby.firstChild
                if (!rt || !base) continue
                if (
                  getComputedStyle(ruby).visibility === 'hidden' ||
                  getComputedStyle(rt).visibility === 'hidden'
                )
                  continue
                const range = document.createRange()
                range.selectNodeContents(base)
                const letter = range.getBoundingClientRect()
                const box = ruby.getBoundingClientRect()
                const mark = /^[。、？！]/.test(base.textContent ?? '')
                const read = (rt.textContent ?? '').replace(/[\u200b]/g, '')
                if (read) {
                  const rtRange = document.createRange()
                  rtRange.selectNodeContents(rt)
                  const rtBox = rtRange.getBoundingClientRect()
                  // 5: romaji/kanji tunggal di tengah hurufnya; jukugo ruby sejajar per kanji (JIS X 4051)
                  const jukugoChars = [...ruby.querySelectorAll<HTMLElement>('[data-ruby-char]')]
                  const jukugoParts = [...ruby.querySelectorAll<HTMLElement>('[data-ruby-part]')]
                  if (jukugoChars.length > 1 && jukugoChars.length === jukugoParts.length) {
                    const baseEm = px(getComputedStyle(ruby).fontSize) || 16
                    const cRects = jukugoChars.map((el) => el.getBoundingClientRect())
                    const pRects = jukugoParts.map((el) => el.getBoundingClientRect())
                    const tol = Math.max(2, baseEm * 0.25)
                    let start = 0
                    while (start < cRects.length) {
                      let end = start
                      while (
                        end + 1 < cRects.length &&
                        pRects[end + 1]!.left - pRects[end]!.right <= 1.5
                      ) {
                        end += 1
                      }
                      const idealShifts: number[] = []
                      let prefix = 0
                      for (let i = start; i <= end; i += 1) {
                        idealShifts.push(
                          cRects[i]!.left + cRects[i]!.width / 2 - (prefix + pRects[i]!.width / 2),
                        )
                        prefix += pRects[i]!.width
                      }
                      const minPossible = (Math.max(...idealShifts) - Math.min(...idealShifts)) / 2
                      const limit = Math.max(tol, minPossible)
                      for (let i = start; i <= end; i += 1) {
                        const dx = Math.abs(
                          pRects[i]!.left +
                            pRects[i]!.width / 2 -
                            (cRects[i]!.left + cRects[i]!.width / 2),
                        )
                        if (dx > limit + 1)
                          out.failures.push(
                            `${key}: 「${jukugoParts[i]!.textContent}」 tidak sejajar 「${jukugoChars[i]!.textContent}」 (${dx.toFixed(1)} px)`,
                          )
                      }
                      start = end + 1
                    }
                  } else if (
                    Math.abs(rtBox.left + rtBox.width / 2 - (letter.left + letter.width / 2)) > 1
                  )
                    out.failures.push(`${key}: 「${read}」 tidak di tengah 「${base.textContent}」`)
                  // 6: huruf tidak renggang, romaji tidak menempel (lebar gabungan base + rt pada jukugo ruby asimetris)
                  const unionWidth =
                    Math.max(letter.right, rtBox.right) - Math.min(letter.left, rtBox.left)
                  const wanted = Math.max(letter.width, rtBox.width + 2, unionWidth + 2)
                  if (box.width - wanted > 1)
                    out.failures.push(
                      `${key}: satuan 「${base.textContent}」 renggang ${Math.round(box.width - wanted)} px`,
                    )
                  if (previous && Math.abs(previous.getBoundingClientRect().top - box.top) < 2) {
                    const before = previous.querySelector('rt')
                    const beforeRange = document.createRange()
                    beforeRange.selectNodeContents(before!)
                    const gap = rtBox.left - beforeRange.getBoundingClientRect().right
                    if (before && (before.textContent ?? '').trim() && gap < 1.5 && gap > -50)
                      out.failures.push(`${key}: romaji 「${read}」 menempel ke sebelahnya`)
                  }
                  // 7: hierarki (--furigana-size: max(11px, 0.5em) sesuai CLAUDE.md aturan 6 & Keputusan bagian 6)
                  const rs = getComputedStyle(rt)
                  const baseColor = getComputedStyle(ruby).color
                  const wrongColor =
                    rt.lang === 'ja-Latn' ? rs.color === baseColor : rs.color !== baseColor
                  const readingSize =
                    rt.lang === 'ja-Latn'
                      ? 13
                      : Math.max(11, px(getComputedStyle(ruby).fontSize) * 0.5)
                  if (
                    Math.abs(px(rs.fontSize) - readingSize) > 0.1 ||
                    Number(rs.fontWeight) >= 700 ||
                    wrongColor
                  )
                    out.failures.push(
                      `${key}: gaya romaji 「${read}」 salah (${rs.fontSize} ${rs.fontWeight} ${rs.color})`,
                    )
                }
                // 8: tanda baca tidak yatim
                if (mark && previous && Math.abs(baseBox(previous).top - letter.top) > 3)
                  out.failures.push(`${key}: 「${base.textContent}」 yatim di baris baru`)
                previous = ruby
              }
              // 2: jumlah baris terhitung tidak lebih sedikit dari yang tampil
              const predicted = Number(root.dataset.lines ?? 0)
              if (predicted > 0) {
                const tops = new Set(
                  [...root.querySelectorAll<HTMLElement>('[data-word]')].map((w) =>
                    Math.round(baseBox(w).top / 8),
                  ),
                )
                if (tops.size > predicted)
                  out.failures.push(`${key}: tampil ${tops.size} baris, terhitung ${predicted}`)
              }
            }
            // Tanda baca bukan bagian romaji dan duduk di baris huruf; ubin bank kata Indonesia persis seperti pedoman.
            for (const rt of section.querySelectorAll<HTMLElement>('rt')) {
              if (/[。、？！「」・ー…]/.test(rt.textContent ?? ''))
                out.failures.push(`${key}: tanda baca di teks bacaan 「${rt.textContent}」`)
            }
            for (const ruby of section.querySelectorAll<HTMLElement>('ruby')) {
              if (getComputedStyle(ruby).visibility === 'hidden') continue
              const base = ruby.firstChild
              const before = ruby.previousElementSibling
              if (!base || !before || !/^[。、？！]/.test(base.textContent ?? '')) continue
              const a = document.createRange()
              a.selectNodeContents(base)
              const b = document.createRange()
              b.selectNodeContents(before.firstChild as Node)
              if (
                Math.abs(a.getBoundingClientRect().bottom - b.getBoundingClientRect().bottom) > 3 &&
                Math.abs(a.getBoundingClientRect().top - b.getBoundingClientRect().top) < 40
              )
                out.failures.push(`${key}: 「${base.textContent}」 tidak di baris huruf`)
            }
            for (const tile of section.querySelectorAll<HTMLElement>(
              '[class*="bank"] > button:not([lang])',
            )) {
              const cs = getComputedStyle(tile)
              if (
                cs.fontSize !== '16px' ||
                cs.fontWeight !== '600' ||
                cs.paddingTop !== '8px' ||
                cs.paddingLeft !== '14px' ||
                cs.height !== '44px'
              )
                out.failures.push(
                  `${key}: ubin 「${tile.textContent}」 ${cs.fontSize} ${cs.fontWeight} ${cs.padding} ${cs.height}`,
                )
            }
            // Ubin bekas di bank berukuran persis sama dengan ubin yang sudah dipindah ke area jawaban (≤ 1 px).
            for (const area of section.querySelectorAll<HTMLElement>('[class*="answerArea"]')) {
              const moved = [...area.querySelectorAll<HTMLElement>('button')]
              for (const ghost of section.querySelectorAll<HTMLElement>(
                '[class*="bank"] > button[aria-hidden]',
              )) {
                const twin = moved.find((tile) => tile.textContent === ghost.textContent)
                if (!twin) continue
                const g = ghost.getBoundingClientRect()
                const t = twin.getBoundingClientRect()
                if (Math.abs(g.width - t.width) > 1 || Math.abs(g.height - t.height) > 1)
                  out.failures.push(
                    `${key}: ubin bekas 「${ghost.textContent}」 ${Math.round(g.width)}x${Math.round(g.height)} beda dari ${Math.round(t.width)}x${Math.round(t.height)}`,
                  )
              }
            }
            // Ubin di area jawaban duduk tepat di garisnya (selisih ≤ 1 px).
            for (const area of section.querySelectorAll<HTMLElement>('[class*="answerArea"]')) {
              const tiles = [...area.querySelectorAll<HTMLElement>('button')]
              const top = area.getBoundingClientRect().top
              const pitchBase = tiles[0]?.getBoundingClientRect().height ?? 0
              const rowGap = parseFloat(getComputedStyle(area).rowGap) || 8
              for (const tile of tiles) {
                const rel = tile.getBoundingClientRect().bottom - top - 4
                const row = Math.round((rel - pitchBase) / (pitchBase + rowGap))
                if (Math.abs(rel - (pitchBase + row * (pitchBase + rowGap))) > 1)
                  out.failures.push(`${key}: ubin 「${tile.textContent}」 tidak di garis jawaban`)
              }
            }
            // 10: kotak sejenis sama besar (selisih ≤ 1 px), hanya hurufnya yang berbeda: ukuran tiap teks
            // adalah fungsi dari jumlah hurufnya sendiri (tidak lebih besar dari ambangnya, tidak naik untuk
            // teks yang lebih panjang, dan sama untuk teks sepanjang itu).
            for (const group of section.querySelectorAll<HTMLElement>(
              '[role="group"], [class*="matchGrid"]',
            )) {
              const isBank = /bank|answerArea/.test(group.className)
              const uniformHeight = isBank || /matchGrid|grid|Grid/.test(group.className)
              const boxes = [...group.querySelectorAll<HTMLElement>(':scope > button')]
              if (boxes.length > 1) {
                const rects = boxes.map((box) => box.getBoundingClientRect())
                if (uniformHeight) {
                  const heights = rects.map((rect) => rect.height)
                  if (Math.max(...heights) - Math.min(...heights) > 1)
                    out.failures.push(
                      `${key}: tinggi kotak tidak seragam ${heights.map(Math.round)}`,
                    )
                }
                if (!isBank) {
                  const spanning = /grid|Grid/.test(group.className) && boxes.length % 2 === 1
                  const same = (spanning ? rects.slice(0, -1) : rects).map((rect) => rect.width)
                  if (same.length && Math.max(...same) - Math.min(...same) > 1)
                    out.failures.push(`${key}: lebar kotak tidak seragam ${same.map(Math.round)}`)
                }
              }
              const kind = isBank
                ? 'bank'
                : /matchGrid|grid|Grid/.test(group.className)
                  ? 'card'
                  : 'list'
              const seen: { count: number; size: number; text: string }[] = []
              for (const el of group.querySelectorAll<HTMLElement>(
                'button [lang="ja"][class*="text"], button[lang="ja"] [class*="text"]',
              )) {
                const text = el.textContent ?? ''
                const clone = el.cloneNode(true) as HTMLElement
                clone.querySelectorAll('rt').forEach((rt) => rt.remove())
                const own = w.__fit.count(clone.textContent ?? '')
                const size = px(getComputedStyle(el).fontSize)
                const top = w.__fit.size(kind, own, window.innerWidth >= 1024)
                if (size > top + 0.5)
                  out.failures.push(`${key}: 「${text}」 ${size} px melebihi ambangnya ${top}`)
                seen.push({ count: own, size, text })
              }
              for (const x of seen)
                for (const y of seen)
                  if (x.count < y.count && x.size < y.size - 0.5)
                    out.failures.push(
                      `${key}: 「${x.text}」 lebih pendek tapi lebih kecil dari 「${y.text}」`,
                    )
            }
            // 9: kapital di bank kata Indonesia hanya nama diri
            for (const tile of section.querySelectorAll<HTMLElement>(
              '[class*="bank"] > button:not([lang])',
            )) {
              const word = (tile.textContent ?? '').trim()
              if (
                /^\p{Lu}/u.test(word) &&
                !w.__capital(word) &&
                tile.getAttribute('aria-hidden') === null
              )
                out.failures.push(`${key}: ubin 「${word}」 berkapital bukan nama diri`)
            }
          }
          return out
        })
        texts += report.texts
        failures.push(...report.failures)
      }
      console.log(
        `${size.width}x${size.height} romaji ${romaji ? 'nyala' : 'mati'}: ${texts} teks diperiksa, ${failures.length} keluar kotak`,
      )
      if (!process.env.P1) expect(texts).toBeGreaterThan(10_000)
      expect(failures.slice(0, 30)).toEqual([])
    })
