import type { Page } from '@playwright/test'

export interface RubyReport {
  rubies: number
  failures: string[]
}

/**
 * Menyapu semua `ruby` berbacaan di dalam `scope` (selector) dan mengembalikan pelanggaran:
 * pusat bacaan sama dengan pusat hurufnya (selisih ≤ 2 px), bacaan di atas barisnya, tidak menumpuk dengan bacaan
 * tetangga, dan tidak keluar dari layar maupun dari leluhur yang memotong (overflow) atau dari `clip` (selector).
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
      const items: { rt: HTMLElement; box: DOMRect; label: string }[] = []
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
        const baseNodes = [...ruby.childNodes].filter((node) => node !== rt)
        const rects: DOMRect[] = []
        for (const node of baseNodes) {
          const range = document.createRange()
          range.selectNodeContents(node)
          rects.push(...[...range.getClientRects()].filter((r) => r.width > 0))
        }
        if (!rects.length) continue
        out.rubies += 1
        const label = `「${read}」/${ruby.textContent?.replace(read, '')}`
        // Tempat kanji berada: pecahan baris yang paling dekat dengan bacaannya.
        const cx = rtBox.left + rtBox.width / 2
        const near = rects.reduce((best, r) =>
          Math.abs(r.left + r.width / 2 - cx) < Math.abs(best.left + best.width / 2 - cx)
            ? r
            : best,
        )
        const dx = Math.abs(cx - (near.left + near.width / 2))
        if (dx > 2) out.failures.push(`${label} bergeser ${dx.toFixed(1)} px dari kanjinya`)
        let overlap = rtBox.bottom - near.top
        const font = getComputedStyle(ruby)
        const large = parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue('--jp-xl'),
        )
        if (parseFloat(font.fontSize) > large) {
          const control = document.createElement('ruby')
          control.lang = ruby.closest('[lang]')?.getAttribute('lang') ?? 'ja'
          Object.assign(control.style, {
            font: font.font,
            position: 'fixed',
            visibility: 'hidden',
            whiteSpace: 'nowrap',
          })
          control.append(document.createTextNode(ruby.textContent?.replace(read, '') ?? ''))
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
        // Furigana tidak boleh dipadatkan (scaleX != 1 atau letter-spacing negatif).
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
        items.push({ rt, box: rtBox, label })
      }
      for (let i = 0; i < items.length; i += 1)
        for (let j = i + 1; j < items.length; j += 1) {
          const a = items[i]!.box
          const b = items[j]!.box
          const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left)
          const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
          if (overlapX > 0.5 && overlapY > 1)
            out.failures.push(`${items[i]!.label} menumpuk dengan ${items[j]!.label}`)
        }
      return out
    },
    [scope, clip] as const,
  )
}
