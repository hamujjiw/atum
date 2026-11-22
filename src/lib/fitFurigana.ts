/** Padatkan bacaan yang berdampingan, bukan merenggangkan huruf dasar atau mengubah pemenggalan baris. */
export function fitFurigana(root: HTMLElement, constrainEdges = true) {
  let boundary: Element | null = constrainEdges ? root : root.closest('button')
  for (let parent = root.parentElement; !boundary && parent; parent = parent.parentElement) {
    if (['block', 'flex', 'grid'].includes(getComputedStyle(parent).display)) boundary = parent
  }
  const bounds = boundary?.getBoundingClientRect()
  const readings = [...root.querySelectorAll<HTMLElement>('ruby')].flatMap((ruby) => {
    const rt = ruby.querySelector<HTMLElement>('rt')
    if (
      !rt?.textContent?.trim() ||
      !ruby.firstChild ||
      getComputedStyle(rt).visibility === 'hidden'
    )
      return []
    const reading = rt.lang === 'ja-Latn' ? null : rt.querySelector<HTMLElement>('span')
    const label = document.createRange()
    label.selectNodeContents(rt)
    const readingBox = label.getBoundingClientRect()
    const base = document.createRange()
    base.selectNode(ruby.firstChild)
    const box = base.getBoundingClientRect()
    // Animasi masuk mengecilkan koordinat layar, tetapi bukan lebar tata letak bacaan.
    const scale = ruby.getBoundingClientRect().width / ruby.offsetWidth || 1
    return [{ reading, readingBox, box, scale, center: box.left + box.width / 2 }]
  })
  for (const current of readings) {
    if (!current.reading) continue
    let half = bounds
      ? Math.min(current.center - bounds.left, bounds.right - current.center)
      : Infinity
    for (const other of readings) {
      if (
        other === current ||
        other.box.bottom <= current.box.top ||
        other.box.top >= current.box.bottom
      )
        continue
      const available = other.reading
        ? Math.abs(other.center - current.center) / 2
        : other.center < current.center
          ? current.center - other.readingBox.right
          : other.readingBox.left - current.center
      half = Math.min(half, available - current.scale)
    }
    const width = current.reading.offsetWidth
    current.reading.style.setProperty(
      '--furigana-scale',
      `${Math.min(1, Math.max(1, (half * 2) / current.scale) / width)}`,
    )
  }
}
