import { cssRect, toCss, viewportWidth } from '@/lib/zoom'
import { allocateNeighborOverhang, solveJukugoSpans, type JukugoLayout } from '@/domain/jukugoRuby'

const MIN_RUBY_GAP = 2
const BLOCK_PARENTS = new Set(['P', 'DIV', 'LI', 'DD', 'BLOCKQUOTE'])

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
  // Pada kalimat campuran (mis. soal isian L09 dengan tanda baca di luar HintText), naik satu tingkat
  // ke elemen blok pembungkus agar kana/tanda baca tetangga di baris yang sama ikut terbaca. Ubin dan pilihan
  // (tombol) adalah wadahnya sendiri: kalau ikut naik, satu ruby dijajarkan dua kali dengan wadah berbeda dan
  // padding dari pengukuran bank kata bisa menang.
  if (
    top &&
    top.parentElement &&
    top.tagName !== 'BUTTON' &&
    !top.closest('button') &&
    getComputedStyle(top).display.startsWith('inline')
  ) {
    const parent = top.parentElement
    if (
      parent !== document.body &&
      !parent.hasAttribute('data-q') &&
      BLOCK_PARENTS.has(parent.tagName)
    ) {
      return parent
    }
  }
  return top ?? el.parentElement ?? el
}

function clipBoundsBetween(
  start: HTMLElement | null,
  stop: HTMLElement | null,
  baseLeft: number,
  baseRight: number,
): { left: number; right: number } {
  let left = baseLeft
  let right = baseRight
  for (let el = start; el && el !== stop; el = el.parentElement) {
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
    const r = cssRect(el)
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

function collectTextRects(scope: HTMLElement): DOMRect[] {
  const textRects: DOMRect[] = []
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim()) continue
    const parent = node.parentElement
    if (!parent || parent.closest('ruby, rt, [role="tooltip"]')) continue
    if (getComputedStyle(parent).visibility === 'hidden') continue
    const range = document.createRange()
    range.selectNodeContents(node)
    for (const screenRect of range.getClientRects()) {
      const rect = toCss(screenRect)
      if (rect.width > 0 && rect.height > 0) textRects.push(rect)
    }
  }
  return textRects
}

interface MeasuredRuby {
  ruby: HTMLElement
  baseEl: HTMLElement
  track: HTMLElement | null
  parts: HTMLElement[]
  baseRect: DOMRect
  hasLeftNeighbor: boolean
  rtPx: number
  layout: JukugoLayout
  clip: { left: number; right: number }
  maxLeft: number
  maxRight: number
  padL: number
  padR: number
}

interface PreparedScope {
  scope: HTMLElement
  rubies: HTMLElement[]
  measured: MeasuredRuby[]
}

/**
 * Menjajarkan banyak wadah ruby sekaligus dalam 4 fase terkelompok (reset → ukur → terapkan → cek tepi)
 * agar halaman berisi ratusan kalimat tidak memicu forced reflow berulang kali.
 */
function alignJukugoRubyBatch(scopes: Iterable<HTMLElement>): void {
  const prepared: PreparedScope[] = []
  for (const scope of scopes) {
    if (!scope.isConnected) continue
    const rubies = [...scope.querySelectorAll<HTMLElement>('ruby[data-furigana]')]
    if (rubies.length > 0) prepared.push({ scope, rubies, measured: [] })
  }
  if (prepared.length === 0) return

  // Fase 1 (TULIS): reset padding dan margin bacaan seluruh wadah sebelum pengukuran.
  for (const group of prepared) {
    for (const ruby of group.rubies) {
      ruby.style.setProperty('--ruby-pad-l', '0px')
      ruby.style.setProperty('--ruby-pad-r', '0px')
      const track = ruby.querySelector<HTMLElement>('[data-ruby-track]')
      if (track) track.style.marginInlineStart = '0px'
      for (const part of ruby.querySelectorAll<HTMLElement>('[data-ruby-part]')) {
        part.style.marginInlineStart = '0px'
      }
    }
  }

  // Fase 2 (BACA): satu kali reflow untuk seluruh wadah; hitung posisi jukugo ruby & batas luberan.
  const vw = viewportWidth() - 1
  for (const group of prepared) {
    const { scope, rubies, measured } = group
    const textRects = collectTextRects(scope)

    // Romaji di atas kana (rt lang ja-Latn) tidak ikut dijajarkan, tapi luberan furigana tidak boleh menumpuknya.
    const foreignRts: DOMRect[] = []
    for (const rt of scope.querySelectorAll<HTMLElement>(
      'ruby:not([data-furigana]) > rt[lang="ja-Latn"]',
    )) {
      if (!rt.textContent?.trim() || rt.closest('ruby[data-furigana]')) continue
      if (getComputedStyle(rt).visibility === 'hidden') continue
      const rect = cssRect(rt)
      if (rect.width > 0 && rect.height > 0) foreignRts.push(rect)
    }

    const scopeClip = clipBoundsBetween(scope, document.body, 1, vw)
    for (const ruby of rubies) {
      if (getComputedStyle(ruby).visibility === 'hidden') continue
      const baseEl = ruby.querySelector<HTMLElement>('[data-ruby-base]')
      const rt = ruby.querySelector<HTMLElement>('rt')
      const track = ruby.querySelector<HTMLElement>('[data-ruby-track]')
      const chars = [...ruby.querySelectorAll<HTMLElement>('[data-ruby-char]')]
      const parts = [...ruby.querySelectorAll<HTMLElement>('[data-ruby-part]')]
      if (!baseEl || !rt || chars.length === 0 || chars.length !== parts.length) continue
      const baseRect = cssRect(baseEl)
      if (baseRect.width <= 0) continue

      const baseWidths = chars.map((el) => cssRect(el).width)
      const rubyWidths = parts.map((el) => cssRect(el).width)
      const rtPx = parseFloat(getComputedStyle(rt).fontSize) || 11
      const layout = solveJukugoSpans(baseWidths, rubyWidths)
      const clip = clipBoundsBetween(ruby.parentElement, scope, scopeClip.left, scopeClip.right)
      const midY = baseRect.top + baseRect.height / 2
      const lineTol = Math.max(baseRect.height * 0.7, 10)
      const sameLine = (r: DOMRect) => Math.abs(r.top + r.height / 2 - midY) < lineTol

      const hasLeftNeighbor = textRects.some(
        (r) => sameLine(r) && r.right <= baseRect.left + 3 && r.right >= baseRect.left - 4,
      )

      const maxLeft = hasLeftNeighbor ? Math.min(rtPx, Math.max(0, baseRect.left - clip.left)) : 0
      // Di ujung kanan baris (tanpa huruf di kanannya), ruang kosong di dalam batas kartu tetap bisa
      // dipakai hingga 1 huruf ruby agar padding kanan semu tidak mendorong kata melompat ke baris baru.
      let maxRight = Math.min(rtPx, Math.max(0, clip.right - baseRect.right))
      let maxLeftFinal = maxLeft
      if (foreignRts.length > 0) {
        const rtRect = cssRect(rt)
        const rtMid = rtRect.top + rtRect.height / 2
        for (const r of foreignRts) {
          if (Math.abs(r.top + r.height / 2 - rtMid) >= Math.max(rtRect.height, rtPx)) continue
          const cx = r.left + r.width / 2
          // Batas bisa negatif bila romaji tetangga sendiri meluber ke arah kanji: base lalu melebar.
          if (cx >= baseRect.right)
            maxRight = Math.min(maxRight, r.left - baseRect.right - MIN_RUBY_GAP)
          else if (cx <= baseRect.left)
            maxLeftFinal = Math.min(maxLeftFinal, baseRect.left - r.right - MIN_RUBY_GAP)
        }
      }

      measured.push({
        ruby,
        baseEl,
        track,
        parts,
        baseRect,
        hasLeftNeighbor,
        rtPx,
        layout,
        clip,
        maxLeft: maxLeftFinal,
        maxRight,
        padL: 0,
        padR: 0,
      })
    }
    if (measured.length === 0) continue

    const lines: MeasuredRuby[][] = []
    for (const item of measured) {
      const midY = item.baseRect.top + item.baseRect.height / 2
      const tol = Math.max(item.baseRect.height * 0.7, 10)
      const line = lines.find((l) => {
        const first = l[0]!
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
        const wantA = Math.max(0, Math.min(left.layout.overRight, left.maxRight))
        const wantB = Math.max(0, Math.min(right.layout.overLeft, right.maxLeft))
        const { grantA, grantB } = allocateNeighborOverhang(gap, wantA, wantB, MIN_RUBY_GAP)
        left.maxRight = Math.min(left.maxRight, grantA)
        right.maxLeft = Math.min(right.maxLeft, grantB)
      }
    }

    for (const item of measured) {
      item.padL = Math.max(0, item.layout.overLeft - item.maxLeft)
      item.padR = Math.max(0, item.layout.overRight - item.maxRight)
    }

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
  }

  // Fase 3 (TULIS): terapkan padding dan posisi tiap bagian bacaan di seluruh wadah.
  for (const group of prepared) {
    for (const item of group.measured) {
      item.ruby.style.setProperty('--ruby-pad-l', `${item.padL.toFixed(2)}px`)
      item.ruby.style.setProperty('--ruby-pad-r', `${item.padR.toFixed(2)}px`)
      const { starts, ends } = item.layout
      if (item.track) item.track.style.marginInlineStart = `${(starts[0] ?? 0).toFixed(2)}px`
      for (let i = 0; i < item.parts.length; i += 1) {
        const margin = i === 0 ? 0 : (starts[i] ?? 0) - (ends[i - 1] ?? 0)
        item.parts[i]!.style.marginInlineStart = `${margin.toFixed(2)}px`
      }
    }
  }

  // Fase 4 (BACA lalu TULIS): pemeriksaan tepi akhir agar luberan tidak pernah menyentuh tepi kartu/kertas.
  const clipFixes: { ruby: HTMLElement; prop: '--ruby-pad-l' | '--ruby-pad-r'; value: number }[] =
    []
  for (const group of prepared) {
    // Padding fase 3 bisa memindah kata ke baris lain, jadi romaji tetangga diukur ulang di posisi akhirnya.
    const foreign = [
      ...group.scope.querySelectorAll<HTMLElement>(
        'ruby:not([data-furigana]) > rt[lang="ja-Latn"]',
      ),
    ]
      .filter(
        (rt) =>
          rt.textContent?.trim() &&
          !rt.closest('ruby[data-furigana]') &&
          getComputedStyle(rt).visibility !== 'hidden',
      )
      .map((rt) => cssRect(rt))
      .filter((r) => r.width > 0 && r.height > 0)
    // Padding fase 3 bisa memindah ubin atau kata ke baris lain, jadi batas kartunya juga diukur ulang di posisi
    // akhirnya. Batas lama membuat bacaan yang aman terlihat keluar dan base melebar tanpa perlu.
    const scopeClip = clipBoundsBetween(group.scope, document.body, 1, vw)
    // Jika padding fase 3 mendorong huruf sebelumnya turun ke baris yang sama dengan ruby yang semula
    // berada di awal baris (`!hasLeftNeighbor`), longgarkan `padL` agar tidak menyisakan celah kiri semu.
    const needsLeftRecheck = group.measured.some((m) => !m.hasLeftNeighbor && m.padL > 0)
    const finalTextRects = needsLeftRecheck ? collectTextRects(group.scope) : null
    const finalTracks = needsLeftRecheck
      ? group.measured
          .filter((m) => m.track)
          .map((m) => ({
            ruby: m.ruby,
            base: cssRect(m.baseEl),
            track: cssRect(m.track!),
          }))
      : null
    for (const item of group.measured) {
      if (!item.track) continue
      const tr = cssRect(item.track)
      const clip = clipBoundsBetween(
        item.ruby.parentElement,
        group.scope,
        scopeClip.left,
        scopeClip.right,
      )
      let padL = item.padL
      let padR = item.padR
      let relaxedLeft = false
      if (!item.hasLeftNeighbor && padL > 0 && finalTextRects && finalTracks) {
        const curRuby = cssRect(item.ruby)
        const curBase = cssRect(item.baseEl)
        const midY = curBase.top + curBase.height / 2
        const tol = Math.max(curBase.height * 0.7, 10)
        const sameLine = (r: DOMRect) => Math.abs(r.top + r.height / 2 - midY) < tol
        const nowHasLeft = finalTextRects.some(
          (r) => sameLine(r) && r.right <= curRuby.left + 2 && r.right >= curRuby.left - 3,
        )
        if (nowHasLeft) {
          let availLeft = Math.min(item.rtPx, Math.max(0, curRuby.left - clip.left))
          for (const other of finalTracks) {
            if (other.ruby === item.ruby || !sameLine(other.base)) continue
            if (other.base.right <= curBase.left + 1) {
              availLeft = Math.min(availLeft, curRuby.left - other.track.right - MIN_RUBY_GAP)
            }
          }
          for (const r of foreign) {
            if (Math.min(r.bottom, tr.bottom) - Math.max(r.top, tr.top) <= 1) continue
            if (r.left + r.width / 2 <= tr.left + tr.width / 2) {
              availLeft = Math.min(availLeft, curRuby.left - r.right - MIN_RUBY_GAP)
            }
          }
          const nextPadL = Math.max(0, item.layout.overLeft - availLeft)
          if (nextPadL < padL - 0.05) {
            padL = nextPadL
            relaxedLeft = true
          }
        }
      }
      if (!relaxedLeft && tr.left < clip.left && padL < item.layout.overLeft)
        padL = Math.min(item.layout.overLeft, padL + (clip.left - tr.left))
      if (tr.right > clip.right && padR < item.layout.overRight)
        padR = Math.min(item.layout.overRight, padR + (tr.right - clip.right))
      for (const r of foreign) {
        if (Math.min(r.bottom, tr.bottom) - Math.max(r.top, tr.top) <= 1) continue
        if (r.left + r.width / 2 >= tr.left + tr.width / 2) {
          const over = tr.right + MIN_RUBY_GAP - r.left
          if (over > 0) padR = Math.max(padR, item.padR + over)
        } else if (!relaxedLeft) {
          const over = r.right + MIN_RUBY_GAP - tr.left
          if (over > 0) padL = Math.max(padL, item.padL + over)
        }
      }
      if (padL !== item.padL) clipFixes.push({ ruby: item.ruby, prop: '--ruby-pad-l', value: padL })
      if (padR !== item.padR) clipFixes.push({ ruby: item.ruby, prop: '--ruby-pad-r', value: padR })
    }
  }
  for (const fix of clipFixes) {
    fix.ruby.style.setProperty(fix.prop, `${fix.value.toFixed(2)}px`)
  }
}

/**
 * Menjajarkan seluruh `<ruby data-furigana>` dalam satu wadah sesuai jukugo ruby JIS X 4051:
 * - Tiap bacaan per kanji ditempatkan di atas kanjinya sendiri (bila bisa dipecah); jukujikun tetap terpusat.
 * - Kelebihan lebar boleh meluber ke kana/okurigana tetangga di baris yang sama maksimal 1 huruf ruby per sisi,
 *   tanpa melampaui batas kartu/kertas/layar dan tanpa menumpuk ruby tetangga.
 * - Base kanji hanya melebar (`--ruby-pad-l` / `--ruby-pad-r`) bila ruang luberan tidak cukup.
 */
export function alignJukugoRuby(scope: HTMLElement): void {
  alignJukugoRubyBatch([scope])
}

const pendingScopes = new Set<HTMLElement>()
let flushScheduled = false

function enqueueAlign(scope: HTMLElement): void {
  pendingScopes.add(scope)
  if (flushScheduled) return
  flushScheduled = true
  queueMicrotask(() => {
    flushScheduled = false
    const batch = [...pendingScopes]
    pendingScopes.clear()
    alignJukugoRubyBatch(batch)
  })
}

interface ScopeEntry {
  count: number
  stop: () => void
}

const activeScopes = new WeakMap<HTMLElement, ScopeEntry>()
let sharedResizeObserver: ResizeObserver | null = null

function getResizeObserver(): ResizeObserver {
  if (!sharedResizeObserver) {
    sharedResizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target instanceof HTMLElement) enqueueAlign(entry.target)
      }
    })
  }
  return sharedResizeObserver
}

/**
 * Menjajarkan ruby dalam satu microtask terkelompok lalu mengulang bila ukuran berubah, fon selesai dimuat,
 * atau animasi masuk pada wadah/leluhur (seperti kartu jawaban berbalik) selesai. Dideduplikasi per wadah.
 */
export function observeJukugoRuby(scope: HTMLElement): () => void {
  const existing = activeScopes.get(scope)
  if (existing) {
    existing.count += 1
    enqueueAlign(scope)
    return () => {
      existing.count -= 1
      if (existing.count <= 0) {
        activeScopes.delete(scope)
        existing.stop()
      }
    }
  }

  let disposed = false
  const schedule = () => {
    if (!disposed) enqueueAlign(scope)
  }
  schedule()
  const observer = getResizeObserver()
  observer.observe(scope)
  void document.fonts.ready.then(schedule)

  const watched: { el: HTMLElement; fn: (event: AnimationEvent) => void }[] = []
  const pending: Promise<unknown>[] = []
  for (let el: HTMLElement | null = scope; el && el !== document.body; el = el.parentElement) {
    const target = el
    const fn = (event: AnimationEvent) => {
      if (event.target === target) schedule()
    }
    target.addEventListener('animationend', fn)
    watched.push({ el: target, fn })
    if (typeof target.getAnimations !== 'function') continue
    for (const anim of target.getAnimations()) {
      if (anim.playState === 'running' || anim.pending) {
        pending.push(anim.finished.catch(() => {}))
      }
    }
  }
  if (pending.length > 0) void Promise.all(pending).then(schedule)

  const entry: ScopeEntry = {
    count: 1,
    stop: () => {
      disposed = true
      observer.unobserve(scope)
      pendingScopes.delete(scope)
      for (const item of watched) item.el.removeEventListener('animationend', item.fn)
    },
  }
  activeScopes.set(scope, entry)
  return () => {
    entry.count -= 1
    if (entry.count <= 0) {
      activeScopes.delete(scope)
      entry.stop()
    }
  }
}
