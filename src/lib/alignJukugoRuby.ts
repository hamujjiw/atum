import { allocateNeighborOverhang, solveJukugoSpans, type JukugoLayout } from '@/domain/jukugoRuby'

const MIN_RUBY_GAP = 2

/** Mengembalikan wadah teks Jepang terluar yang menampung ruby di baris yang sama. */
export function rubyScopeOf(el: HTMLElement): HTMLElement {
  const paper = el.closest<HTMLElement>('[data-letter-paper]')
  if (paper) return paper
  let cur: HTMLElement | null = el.closest<HTMLElement>('[lang="ja"]')
  let top = cur
  while (cur?.parentElement) {
    const parentJa: HTMLElement | null = cur.parentElement.closest<HTMLElement>('[lang="ja"]')
    if (!parentJa) break
    top = parentJa
    cur = parentJa
  }
  return top ?? el.parentElement ?? el
}

function clipBoundsOf(ruby: HTMLElement): { left: number; right: number } {
  let left = 1
  let right = window.innerWidth - 1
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

interface MeasuredRuby {
  ruby: HTMLElement
  parts: HTMLElement[]
  baseRect: DOMRect
  rtPx: number
  layout: JukugoLayout
  maxLeft: number
  maxRight: number
  padL: number
  padR: number
}

/**
 * Menjajarkan seluruh `<ruby data-furigana>` dalam satu wadah sesuai jukugo ruby JIS X 4051:
 * - Tiap bacaan per kanji ditempatkan di atas kanjinya sendiri (bila bisa dipecah); jukujikun tetap terpusat.
 * - Kelebihan lebar boleh meluber ke kana/okurigana tetangga di baris yang sama maksimal 1 huruf ruby per sisi,
 *   tanpa melampaui batas kartu/kertas/layar dan tanpa menumpuk ruby tetangga.
 * - Base kanji hanya melebar (`--ruby-pad-l` / `--ruby-pad-r`) bila ruang luberan tidak cukup.
 */
export function alignJukugoRuby(scope: HTMLElement): void {
  const rubies = [...scope.querySelectorAll<HTMLElement>('ruby[data-furigana]')]
  if (rubies.length === 0) return

  // 1. Reset padding dan margin bacaan agar pengukuran memakai posisi dan lebar alami.
  for (const ruby of rubies) {
    ruby.style.setProperty('--ruby-pad-l', '0px')
    ruby.style.setProperty('--ruby-pad-r', '0px')
    const track = ruby.querySelector<HTMLElement>('[data-ruby-track]')
    if (track) track.style.marginInlineStart = '0px'
    for (const part of ruby.querySelectorAll<HTMLElement>('[data-ruby-part]')) {
      part.style.marginInlineStart = '0px'
    }
  }

  // 2. Kumpulkan kotak teks non-ruby di dalam wadah untuk mendeteksi kana/okurigana tetangga.
  const textRects: DOMRect[] = []
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT)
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

  // 3. Ukur setiap ruby dan hitung batas luberan maksimal (1 huruf ruby per sisi ke tetangga non-ruby).
  const measured: MeasuredRuby[] = []
  for (const ruby of rubies) {
    if (getComputedStyle(ruby).visibility === 'hidden') continue
    const baseEl = ruby.querySelector<HTMLElement>('[data-ruby-base]')
    const rt = ruby.querySelector<HTMLElement>('rt')
    const chars = [...ruby.querySelectorAll<HTMLElement>('[data-ruby-char]')]
    const parts = [...ruby.querySelectorAll<HTMLElement>('[data-ruby-part]')]
    if (!baseEl || !rt || chars.length === 0 || chars.length !== parts.length) continue
    const baseRect = baseEl.getBoundingClientRect()
    if (baseRect.width <= 0) continue

    const baseWidths = chars.map((el) => el.getBoundingClientRect().width)
    const rubyWidths = parts.map((el) => el.getBoundingClientRect().width)
    const rtPx = parseFloat(getComputedStyle(rt).fontSize) || 11
    const layout = solveJukugoSpans(baseWidths, rubyWidths)
    const clip = clipBoundsOf(ruby)
    const midY = baseRect.top + baseRect.height / 2
    const lineTol = Math.max(baseRect.height * 0.7, 10)
    const sameLine = (r: DOMRect) => Math.abs(r.top + r.height / 2 - midY) < lineTol

    const hasLeftNeighbor = textRects.some(
      (r) => sameLine(r) && r.right <= baseRect.left + 3 && r.right >= baseRect.left - 4,
    )
    const hasRightNeighbor = textRects.some(
      (r) => sameLine(r) && r.left >= baseRect.right - 3 && r.left <= baseRect.right + 4,
    )

    const maxLeft = hasLeftNeighbor ? Math.min(rtPx, Math.max(0, baseRect.left - clip.left)) : 0
    const maxRight = hasRightNeighbor ? Math.min(rtPx, Math.max(0, clip.right - baseRect.right)) : 0

    measured.push({
      ruby,
      parts,
      baseRect,
      rtPx,
      layout,
      maxLeft,
      maxRight,
      padL: 0,
      padR: 0,
    })
  }
  if (measured.length === 0) return

  // 4. Kelompokkan ruby per baris visual dan pastikan ruby bersebelahan tidak pernah bersentuhan.
  const lines: MeasuredRuby[][] = []
  for (const item of measured) {
    const midY = item.baseRect.top + item.baseRect.height / 2
    const tol = Math.max(item.baseRect.height * 0.7, 10)
    const line = lines.find((group) => {
      const first = group[0]!
      const firstMid = first.baseRect.top + first.baseRect.height / 2
      return Math.abs(firstMid - midY) < tol
    })
    if (line) line.push(item)
    else lines.push([item])
  }

  for (const line of lines) {
    line.sort((a, b) => a.baseRect.left - b.baseRect.left)
    for (let i = 0; i < line.length - 1; i += 1) {
      const left = line[i]!
      const right = line[i + 1]!
      const gap = Math.max(0, right.baseRect.left - left.baseRect.right)
      const wantA = Math.min(left.layout.overRight, left.maxRight)
      const wantB = Math.min(right.layout.overLeft, right.maxLeft)
      const { grantA, grantB } = allocateNeighborOverhang(gap, wantA, wantB, MIN_RUBY_GAP)
      left.maxRight = Math.min(left.maxRight, grantA)
      right.maxLeft = Math.min(right.maxLeft, grantB)
    }
  }

  for (const item of measured) {
    item.padL = Math.max(0, item.layout.overLeft - item.maxLeft)
    item.padR = Math.max(0, item.layout.overRight - item.maxRight)
  }

  // Jaga jarak bacaan minimal 2 px bila dua ruby sangat berdekatan atau bersentuhan langsung.
  for (const line of lines) {
    for (let i = 0; i < line.length - 1; i += 1) {
      const left = line[i]!
      const right = line[i + 1]!
      const gap = Math.max(0, right.baseRect.left - left.baseRect.right)
      const leftTail = left.layout.totalBase - (left.layout.ends.at(-1) ?? left.layout.totalBase)
      const rightHead = right.layout.starts[0] ?? 0
      const rtGap = leftTail + left.padR + gap + right.padL + rightHead
      if (rtGap < MIN_RUBY_GAP) {
        const extra = (MIN_RUBY_GAP - rtGap) / 2
        left.padR += extra
        right.padL += extra
      }
    }
  }

  // 5. Terapkan padding dan posisi tiap bagian bacaan (starts[0] di track agar kotak rt pas dengan hurufnya).
  for (const item of measured) {
    item.ruby.style.setProperty('--ruby-pad-l', `${item.padL.toFixed(2)}px`)
    item.ruby.style.setProperty('--ruby-pad-r', `${item.padR.toFixed(2)}px`)
    const { starts, ends } = item.layout
    const track = item.ruby.querySelector<HTMLElement>('[data-ruby-track]')
    if (track) track.style.marginInlineStart = `${(starts[0] ?? 0).toFixed(2)}px`
    for (let i = 0; i < item.parts.length; i += 1) {
      const margin = i === 0 ? 0 : (starts[i] ?? 0) - (ends[i - 1] ?? 0)
      item.parts[i]!.style.marginInlineStart = `${margin.toFixed(2)}px`
    }
  }

  // 6. Pemeriksaan akhir: bila luberan menyentuh tepi kartu/kertas, tarik kembali hingga maksimal overLeft/overRight.
  for (const item of measured) {
    const track = item.ruby.querySelector<HTMLElement>('[data-ruby-track]')
    if (!track) continue
    const tr = track.getBoundingClientRect()
    const clip = clipBoundsOf(item.ruby)
    if (tr.left < clip.left && item.padL < item.layout.overLeft) {
      item.padL = Math.min(item.layout.overLeft, item.padL + (clip.left - tr.left))
      item.ruby.style.setProperty('--ruby-pad-l', `${item.padL.toFixed(2)}px`)
    }
    if (tr.right > clip.right && item.padR < item.layout.overRight) {
      item.padR = Math.min(item.layout.overRight, item.padR + (tr.right - clip.right))
      item.ruby.style.setProperty('--ruby-pad-r', `${item.padR.toFixed(2)}px`)
    }
  }
}

/**
 * Menjajarkan ruby seketika lalu mengulang bila ukuran berubah, fon selesai dimuat, atau animasi masuk
 * pada wadah/leluhur (seperti kartu jawaban berbalik) selesai.
 */
export function observeJukugoRuby(scope: HTMLElement): () => void {
  let disposed = false
  const run = () => {
    if (!disposed) alignJukugoRuby(scope)
  }
  run()
  const observer = new ResizeObserver(run)
  observer.observe(scope)
  void document.fonts.ready.then(run)

  const pending: Promise<unknown>[] = []
  for (let el: HTMLElement | null = scope; el && el !== document.body; el = el.parentElement) {
    if (typeof el.getAnimations !== 'function') continue
    for (const anim of el.getAnimations()) {
      if (anim.playState === 'running' || anim.pending) {
        pending.push(anim.finished.catch(() => {}))
      }
    }
  }
  if (pending.length > 0) void Promise.all(pending).then(run)

  return () => {
    disposed = true
    observer.disconnect()
  }
}
