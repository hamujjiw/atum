import type { Page } from '@playwright/test'

export interface RubyReport {
  rubies: number
  failures: string[]
}

/**
 * Menyapu semua `ruby` berbacaan di dalam `scope` (selector) dan mengembalikan pelanggaran:
 * (a) penjajaran jukugo ruby JIS X 4051: tiap bacaan per kanji pusatnya <= 0,25 em dari pusat kanjinya
 *     (kecuali sedang meluber karena bacaannya lebih panjang dari kanjinya); ruby tunggal / jukujikun <= 2 px;
 * (b) celah base dengan huruf non-ruby tetangga <= 2 px bila tidak perlu melebar (ruang luberan <= 1 huruf ruby
 *     dan tidak menumpuk ruby tetangga atau tepi wadah);
 * (c) tanpa skala (`scale != 1`), tanpa `letter-spacing` negatif, tepat di atas barisnya, tidak menumpuk
 *     dengan bacaan tetangga, dan tidak terpotong layar / wadah / `clip`.
 */
export async function checkRuby(page: Page, scope = 'body', clip?: string): Promise<RubyReport> {
  return page.evaluate(
    ([scopeSelector, clipSelector]) => {
      const out: { rubies: number; failures: string[] } = { rubies: 0, failures: [] }
      const root = document.querySelector(scopeSelector!)
      if (!root) return out
      const clipBox = clipSelector
        ? document.querySelector(clipSelector)?.getBoundingClientRect()
        : null

      // Kumpulkan kotak teks non-ruby untuk pemeriksaan celah base dengan huruf tetangga.
      const textRects: DOMRect[] = []
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent?.trim()) continue
        const parent = node.parentElement
        if (!parent || parent.closest('ruby, rt, [role="tooltip"]')) continue
        if (getComputedStyle(parent).visibility === 'hidden') continue
        const range = document.createRange()
        range.selectNodeContents(node)
        for (const rect of range.getClientRects()) {
          if (rect.width > 0 && rect.height > 0) textRects.push(rect)
        }
      }

      const items: {
        ruby: HTMLElement
        rt: HTMLElement
        box: DOMRect
        baseBox: DOMRect
        label: string
        rtPx: number
      }[] = []

      for (const ruby of root.querySelectorAll<HTMLElement>('ruby')) {
        const rt = ruby.querySelector<HTMLElement>('rt')
        if (!rt) continue
        const read = (rt.textContent ?? '').replace(/\u200b/g, '')
        if (!read || getComputedStyle(rt).visibility === 'hidden') continue
        if (getComputedStyle(ruby).visibility === 'hidden') continue
        const rtRange = document.createRange()
        rtRange.selectNodeContents(rt)
        const rtBox = rtRange.getBoundingClientRect()
        if (rtBox.width === 0) continue

        const baseEl = ruby.querySelector<HTMLElement>('[data-ruby-base]')
        const baseNodes = baseEl ? [baseEl] : [...ruby.childNodes].filter((node) => node !== rt)
        const rects: DOMRect[] = []
        for (const node of baseNodes) {
          const range = document.createRange()
          range.selectNodeContents(node)
          rects.push(...[...range.getClientRects()].filter((r) => r.width > 0))
        }
        if (!rects.length) continue
        out.rubies += 1
        const baseText = baseEl?.textContent ?? ruby.textContent?.replace(read, '') ?? ''
        const label = `「${read}」/${baseText}`
        const font = getComputedStyle(ruby)
        const baseEm = parseFloat(font.fontSize) || 16
        const rtPx = parseFloat(getComputedStyle(rt).fontSize) || 11

        const near = baseEl
          ? baseEl.getBoundingClientRect()
          : rects.reduce((best, r) => {
              const cx = rtBox.left + rtBox.width / 2
              return Math.abs(r.left + r.width / 2 - cx) < Math.abs(best.left + best.width / 2 - cx)
                ? r
                : best
            })

        // (a) Penjajaran bacaan: per kanji untuk jukugo ruby, terpusat utuh untuk kanji tunggal / jukujikun / romaji.
        const chars = [...ruby.querySelectorAll<HTMLElement>('[data-ruby-char]')]
        const parts = [...ruby.querySelectorAll<HTMLElement>('[data-ruby-part]')]
        if (chars.length > 1 && chars.length === parts.length) {
          const charRects = chars.map((el) => el.getBoundingClientRect())
          const partRects = parts.map((el) => el.getBoundingClientRect())
          for (let i = 1; i < chars.length; i += 1) {
            if (partRects[i]!.left < partRects[i - 1]!.right - 0.5) {
              out.failures.push(
                `${label} bagian 「${parts[i]!.textContent}」 menumpuk 「${parts[i - 1]!.textContent}」`,
              )
            }
          }
          const tol = Math.max(2, baseEm * 0.25)
          // Kelompokkan bagian bacaan yang bersentuhan (akibat luberan intra-kata).
          let start = 0
          while (start < chars.length) {
            let end = start
            while (
              end + 1 < chars.length &&
              partRects[end + 1]!.left - partRects[end]!.right <= 1.5
            ) {
              end += 1
            }
            const idealShifts: number[] = []
            let prefix = 0
            for (let i = start; i <= end; i += 1) {
              const c = charRects[i]!
              const p = partRects[i]!
              idealShifts.push(c.left + c.width / 2 - (prefix + p.width / 2))
              prefix += p.width
            }
            const minPossible = (Math.max(...idealShifts) - Math.min(...idealShifts)) / 2
            const limit = Math.max(tol, minPossible)
            for (let i = start; i <= end; i += 1) {
              const c = charRects[i]!
              const p = partRects[i]!
              const dx = Math.abs(p.left + p.width / 2 - (c.left + c.width / 2))
              if (dx > limit + 1) {
                out.failures.push(
                  `${label} bagian 「${parts[i]!.textContent}」/${chars[i]!.textContent} bergeser ${dx.toFixed(1)} px (> ${limit.toFixed(1)} px)`,
                )
              }
            }
            start = end + 1
          }
        } else {
          const cx = rtBox.left + rtBox.width / 2
          const dx = Math.abs(cx - (near.left + near.width / 2))
          if (dx > 2) out.failures.push(`${label} bergeser ${dx.toFixed(1)} px dari kanjinya`)
        }

        let overlap = rtBox.bottom - near.top
        const large = parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue('--jp-xl'),
        )
        if (!ruby.hasAttribute('data-furigana') && baseEm > large) {
          const control = document.createElement('ruby')
          control.lang = ruby.closest('[lang]')?.getAttribute('lang') ?? 'ja'
          Object.assign(control.style, {
            font: font.font,
            position: 'fixed',
            visibility: 'hidden',
            whiteSpace: 'nowrap',
          })
          control.append(document.createTextNode(baseText))
          const controlRt = document.createElement('rt')
          controlRt.style.font = getComputedStyle(rt).font
          controlRt.textContent = read
          control.append(controlRt)
          document.body.append(control)
          const baseRange = document.createRange()
          baseRange.selectNodeContents(control.firstChild!)
          const readingRange = document.createRange()
          readingRange.selectNodeContents(controlRt)
          overlap -=
            readingRange.getBoundingClientRect().bottom - baseRange.getBoundingClientRect().top
          control.remove()
        }
        if (overlap > 4 || overlap < -8) out.failures.push(`${label} tidak tepat di atas barisnya`)
        if (rtBox.left < 0 || rtBox.right > innerWidth)
          out.failures.push(`${label} keluar dari layar`)
        if (clipBox && (rtBox.left < clipBox.left - 1 || rtBox.right > clipBox.right + 1))
          out.failures.push(`${label} keluar dari kertas atau kartu`)
        for (
          let el: HTMLElement | null = rt.parentElement;
          el && el !== document.body;
          el = el.parentElement
        ) {
          const cs = getComputedStyle(el)
          if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
            const b = el.getBoundingClientRect()
            if (rtBox.left < b.left - 1 || rtBox.right > b.right + 1 || rtBox.top < b.top - 1) {
              out.failures.push(`${label} terpotong ${el.className}`)
              break
            }
          }
        }
        // (c) Furigana tidak boleh dipadatkan (scaleX != 1 atau letter-spacing negatif).
        for (const el of [ruby, rt, ...rt.querySelectorAll<HTMLElement>('*')]) {
          const cs = getComputedStyle(el)
          if (cs.transform !== 'none') {
            const m = new DOMMatrixReadOnly(cs.transform)
            if (Math.abs(m.a - 1) > 0.001 || Math.abs(m.d - 1) > 0.001) {
              out.failures.push(`${label} diskalakan (${m.a.toFixed(2)}x${m.d.toFixed(2)})`)
              break
            }
          }
        }
        if (rt.lang !== 'ja-Latn') {
          const ls = getComputedStyle(rt).letterSpacing
          if (ls !== 'normal' && parseFloat(ls) < -0.05) {
            out.failures.push(`${label} jarak huruf dipadatkan (${ls})`)
          }
        }
        items.push({ ruby, rt, box: rtBox, baseBox: near, label, rtPx })
      }

      // (c) Tidak ada dua bacaan yang saling tumpang tindih.
      for (let i = 0; i < items.length; i += 1)
        for (let j = i + 1; j < items.length; j += 1) {
          const a = items[i]!.box
          const b = items[j]!.box
          const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left)
          const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
          if (overlapX > 0.5 && overlapY > 1)
            out.failures.push(`${items[i]!.label} menumpuk dengan ${items[j]!.label}`)
        }

      // (b) Celah base dengan huruf non-ruby tetangga <= 2 px bila ruang luberan (<= 1 huruf ruby) sebenarnya cukup.
      const clipLimitsOf = (ruby: HTMLElement) => {
        let left = 1
        let right = innerWidth - 1
        if (clipBox) {
          left = Math.max(left, clipBox.left + 1)
          right = Math.min(right, clipBox.right - 1)
        }
        for (let el = ruby.parentElement; el && el !== document.body; el = el.parentElement) {
          const cs = getComputedStyle(el)
          const isOverflowClip = cs.overflowX !== 'visible' || cs.overflowY !== 'visible'
          const isWordButton =
            el.tagName === 'BUTTON' &&
            (el.hasAttribute('aria-expanded') || el.hasAttribute('data-letter-word'))
          const isBox =
            el.hasAttribute('data-letter-paper') ||
            el.hasAttribute('data-q') ||
            el.matches('[data-feedback] > div') ||
            (el.tagName === 'BUTTON' && !isWordButton)
          if (!isOverflowClip && !isBox) continue
          const r = el.getBoundingClientRect()
          if (r.width <= 0) continue
          if (el.hasAttribute('data-q')) {
            left = Math.max(left, r.left + parseFloat(cs.paddingLeft) + 1)
            right = Math.min(right, r.right - parseFloat(cs.paddingRight) - 1)
          } else {
            left = Math.max(left, r.left + 1)
            right = Math.min(right, r.right - 1)
          }
        }
        return { left, right }
      }

      for (const item of items) {
        if (!item.ruby.hasAttribute('data-furigana')) continue
        const rubyRect = item.ruby.getBoundingClientRect()
        const midY = item.baseBox.top + item.baseBox.height / 2
        const tol = Math.max(item.baseBox.height * 0.7, 10)
        const sameLine = (r: DOMRect) => Math.abs(r.top + r.height / 2 - midY) < tol
        const overL = Math.max(0, item.baseBox.left - item.box.left)
        const overR = Math.max(0, item.box.right - item.baseBox.right)
        const limits = clipLimitsOf(item.ruby)

        const leftNeighbors = textRects.filter(
          (r) => sameLine(r) && r.right <= rubyRect.left + 2 && r.right >= rubyRect.left - 3,
        )
        const rightNeighbors = textRects.filter(
          (r) => sameLine(r) && r.left >= rubyRect.right - 2 && r.left <= rubyRect.right + 3,
        )
        const sameLineRubies = items.filter((other) => other !== item && sameLine(other.baseBox))
        const prevRuby = sameLineRubies
          .filter((other) => other.baseBox.right <= item.baseBox.left + 1)
          .sort((a, b) => b.baseBox.right - a.baseBox.right)[0]
        const nextRuby = sameLineRubies
          .filter((other) => other.baseBox.left >= item.baseBox.right - 1)
          .sort((a, b) => a.baseBox.left - b.baseBox.left)[0]

        if (leftNeighbors.length > 0 && overL <= item.rtPx - 0.25) {
          const prevRight = Math.max(...leftNeighbors.map((r) => r.right))
          const prevRubyClear = !prevRuby || item.baseBox.left - prevRuby.box.right >= overL + 2.5
          const clipClear = item.baseBox.left - limits.left >= overL + 1.5
          const gap = item.baseBox.left - prevRight
          if (prevRubyClear && clipClear && gap > 2) {
            out.failures.push(`${item.label} melebar di kiri (${gap.toFixed(1)} px > 2 px)`)
          }
        }
        if (rightNeighbors.length > 0 && overR <= item.rtPx - 0.25) {
          const nextLeft = Math.min(...rightNeighbors.map((r) => r.left))
          const nextRubyClear = !nextRuby || nextRuby.box.left - item.baseBox.right >= overR + 2.5
          const clipClear = limits.right - item.baseBox.right >= overR + 1.5
          const gap = nextLeft - item.baseBox.right
          if (nextRubyClear && clipClear && gap > 2) {
            out.failures.push(`${item.label} melebar di kanan (${gap.toFixed(1)} px > 2 px)`)
          }
        }
      }

      return out
    },
    [scope, clip] as const,
  )
}
