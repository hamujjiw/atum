/**
 * Papan puzzle 288 x 216. Tiap keping berupa kartu membulat bergaya tombol atum: muka yang memperlihatkan
 * gambar dan tepi bawah tebal, dengan celah kecil antarkeping.
 */
export const BOARD_W = 288
export const BOARD_H = 216
export const PUZZLE_VIEWBOX = `0 0 ${BOARD_W} ${BOARD_H}`

const GAP = 5
const EDGE = 4
const RADIUS = 12

type Point = [number, number]

export interface PuzzleBox {
  x: number
  y: number
  w: number
  /** Tinggi muka keping, tanpa tepi bawah. */
  h: number
}

export interface PuzzleGrid {
  cols: number
  rows: number
  /** Muka tiap keping, urut baris lalu kolom. */
  faces: string[]
  /** Tepi bawah tiap keping (isi dengan `fill-rule: evenodd`). */
  edges: string[]
  /** Celah antarkeping dan pinggir papan (isi dengan `fill-rule: evenodd`). */
  gaps: string
  /** Titik tengah muka tiap keping. */
  centers: Point[]
  boxes: PuzzleBox[]
}

const n = (value: number) => Math.round(value * 10) / 10

function roundRect(x: number, y: number, w: number, h: number) {
  const r = Math.min(RADIUS, w / 2, h / 2)
  return (
    `M${n(x + r)} ${n(y)} H${n(x + w - r)} Q${n(x + w)} ${n(y)} ${n(x + w)} ${n(y + r)} ` +
    `V${n(y + h - r)} Q${n(x + w)} ${n(y + h)} ${n(x + w - r)} ${n(y + h)} ` +
    `H${n(x + r)} Q${n(x)} ${n(y + h)} ${n(x)} ${n(y + h - r)} V${n(y + r)} Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)} Z`
  )
}

const grids = new Map<number, PuzzleGrid>()

/** Susunan kolom x baris yang kepingnya paling mendekati persegi (6 keping jadi 3 x 2, 9 jadi 3 x 3). */
function layout(total: number): { cols: number; rows: number } {
  let best = { cols: total, rows: 1, score: Infinity }
  for (let rows = 1; rows <= total; rows += 1) {
    if (total % rows !== 0) continue
    const cols = total / rows
    const score = Math.abs(Math.log(BOARD_W / cols / (BOARD_H / rows)))
    if (score < best.score) best = { cols, rows, score }
  }
  return best
}

export function puzzleGrid(total: number): PuzzleGrid {
  const cached = grids.get(total)
  if (cached) return cached
  const { cols, rows } = layout(Math.max(1, total))
  const cellW = (BOARD_W - GAP) / cols
  const cellH = (BOARD_H - GAP) / rows
  const boxes = Array.from({ length: total }, (_, index) => ({
    x: GAP + (index % cols) * cellW,
    y: GAP + Math.floor(index / cols) * cellH,
    w: cellW - GAP,
    h: cellH - GAP - EDGE,
  }))
  const tiles = boxes.map((box) => roundRect(box.x, box.y, box.w, box.h + EDGE))
  const grid: PuzzleGrid = {
    cols,
    rows,
    boxes,
    faces: boxes.map((box) => roundRect(box.x, box.y, box.w, box.h)),
    edges: boxes.map(
      (box, index) => `${tiles[index] ?? ''} ${roundRect(box.x, box.y, box.w, box.h)}`,
    ),
    gaps: `M0 0 H${BOARD_W} V${BOARD_H} H0 Z ${tiles.join(' ')}`,
    centers: boxes.map((box) => [box.x + box.w / 2, box.y + box.h / 2]),
  }
  grids.set(total, grid)
  return grid
}
