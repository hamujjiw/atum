/** Keping puzzle 4 x 3 di kotak 288 x 216. Tepi dalam berlekuk, tepi luar lurus. */
export const PUZZLE_COLS = 4
export const PUZZLE_ROWS = 3
const SIZE = 72
export const PUZZLE_VIEWBOX = `0 0 ${PUZZLE_COLS * SIZE} ${PUZZLE_ROWS * SIZE}`

type Point = [number, number]

/** Tepi berlekuk dari a ke b; lekuknya menghadap arah normal kali sign. */
function knob(a: Point, b: Point, normal: Point, sign: number): string {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1])
  const dx = (b[0] - a[0]) / length
  const dy = (b[1] - a[1]) / length
  const nx = normal[0] * sign
  const ny = normal[1] * sign
  const p = (u: number, v: number) =>
    `${Math.round((a[0] + dx * u * length + nx * v * length) * 10) / 10} ${Math.round((a[1] + dy * u * length + ny * v * length) * 10) / 10}`
  return (
    `L${p(0.36, 0)} C${p(0.41, 0)} ${p(0.42, 0.06)} ${p(0.39, 0.1)} ` +
    `C${p(0.33, 0.18)} ${p(0.41, 0.27)} ${p(0.5, 0.27)} ` +
    `C${p(0.59, 0.27)} ${p(0.67, 0.18)} ${p(0.61, 0.1)} ` +
    `C${p(0.58, 0.06)} ${p(0.59, 0)} ${p(0.64, 0)} L${b[0]} ${b[1]}`
  )
}

const vertical = (row: number, col: number) => ((row + col) % 2 === 0 ? 1 : -1)
const horizontal = (row: number, col: number) => ((row * 3 + col) % 2 === 1 ? 1 : -1)

function piece(col: number, row: number): string {
  const x0 = col * SIZE
  const y0 = row * SIZE
  const x1 = x0 + SIZE
  const y1 = y0 + SIZE
  const parts = [`M${x0} ${y0}`]
  parts.push(
    row === 0 ? `L${x1} ${y0}` : knob([x0, y0], [x1, y0], [0, 1], horizontal(row - 1, col)),
  )
  parts.push(
    col === PUZZLE_COLS - 1 ? `L${x1} ${y1}` : knob([x1, y0], [x1, y1], [1, 0], vertical(row, col)),
  )
  parts.push(
    row === PUZZLE_ROWS - 1
      ? `L${x0} ${y1}`
      : knob([x1, y1], [x0, y1], [0, 1], horizontal(row, col)),
  )
  parts.push(col === 0 ? 'Z' : `${knob([x0, y1], [x0, y0], [1, 0], vertical(row, col - 1))} Z`)
  return parts.join(' ')
}

/** Jalur 12 keping, urut baris lalu kolom. */
export const PUZZLE_PATHS = Array.from({ length: PUZZLE_COLS * PUZZLE_ROWS }, (_, index) =>
  piece(index % PUZZLE_COLS, Math.floor(index / PUZZLE_COLS)),
)
