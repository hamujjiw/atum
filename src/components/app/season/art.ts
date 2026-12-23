import paper from '@/assets/scene/kertas.png'
import type { Season } from '@/domain/japanSeason'

/**
 * Gambar latar empat musim, digambar kode seperti buku gambar tangan: garis tepi cokelat tipis yang sesekali
 * terputus, warna rata, dan tekstur kertas. Warnanya bagian dari gambar (seperti `setArtData.ts`), bukan warna
 * antarmuka, jadi ditulis di sini dan tidak ikut token. Benda yang bergerak dipisah dari yang diam supaya
 * geraknya cukup `transform` di lapisan sendiri.
 */

type Point = [x: number, y: number]
type Pair = [string, string]
interface Palette {
  sky: Pair
  cloud: Pair
  ground: string
  mark: string
  crown: Pair
  trunk: string
  deep: string
}

/** Satu bagian pemandangan; tidak semua musim punya semua bagian (hasilnya string kosong). */
export type ScenePart =
  | 'cloudNear'
  | 'cloudFar'
  | 'offering'
  | 'offeringReeds'
  | 'moon'
  | 'stars'
  | 'twinkle'
  | 'land'
  | 'fireflies'
  | 'horizon'
  | 'left'
  | 'right'
  | 'hill'
  | 'tree'
  | 'treat'
  | 'reeds'
  | 'fallen'
  | 'tuft'
  | 'bough'
  | 'pendant'
  | 'pendantSmall'
  | 'firework'
  | 'fireworkSmall'
  | 'drift0'
  | 'drift1'
  | 'drift2'
  | 'drift3'

const DAY: Record<Season, Palette> = {
  winter: {
    sky: ['#bfe0f3', '#e6f3f8'],
    cloud: ['#ffffff', '#dfe6ea'],
    ground: '#fbfcfd',
    mark: '#b7c6d3',
    crown: ['#a4c6b2', '#c9e0d0'],
    trunk: '#dcc8b8',
    deep: '',
  },
  hanami: {
    sky: ['#c3e4f7', '#fde6ee'],
    cloud: ['#ffffff', '#e4e7ea'],
    ground: '#d3eabb',
    mark: '#8a8f5e',
    crown: ['#f7bfce', '#fde0e6'],
    trunk: '#e2cbbb',
    deep: '',
  },
  summer: {
    sky: ['#93d8f6', '#cfeffa'],
    cloud: ['#ffffff', '#dfe6ea'],
    ground: '#c1e2a0',
    mark: '#6f8a52',
    crown: ['#93cc8a', '#bfe3a9'],
    trunk: '#dfc6b2',
    deep: '',
  },
  autumn: {
    sky: ['#cfe6ee', '#fbeed9'],
    cloud: ['#ffffff', '#ece5dd'],
    ground: '#f3e2b4',
    mark: '#a98a5a',
    crown: ['#f0a86a', '#fbd3a0'],
    trunk: '#dcc0a8',
    deep: '',
  },
}
const NIGHT: Record<Season, Omit<Palette, 'cloud' | 'trunk'>> = {
  winter: {
    sky: ['#172762', '#4066b4'],
    ground: '#93b4ee',
    mark: '#5c80c6',
    crown: ['#2b6a78', '#4f98a4'],
    deep: '#1c3474',
  },
  hanami: {
    sky: ['#2c2468', '#9a5fae'],
    ground: '#4da07c',
    mark: '#2c7558',
    crown: ['#e084b8', '#f8b4d6'],
    deep: '#17483f',
  },
  summer: {
    sky: ['#0e2f6e', '#2f86b8'],
    ground: '#40a06a',
    mark: '#22724a',
    crown: ['#24805a', '#48ab78'],
    deep: '#10463a',
  },
  autumn: {
    sky: ['#2e2060', '#8a559f'],
    ground: '#c08a48',
    mark: '#8c5c2a',
    crown: ['#d96a30', '#f79a50'],
    deep: '#4c2a1e',
  },
}

const NIGHT_CLOUD: Pair = ['#8fa4e0', '#7389ca']
const NIGHT_TRUNK = '#94707a'
const LINE = { day: '#7d584b', night: '#2b2345' }
const PETAL = 'M0 5C-5 1.5-4.4-4-1.2-5L0-3.6 1.2-5C4.4-4 5 1.5 0 5Z'
const STAR = 'q.8 4.2 5 5q-4.2.8-5 5q-.8-4.2-5-5q4.2-.8 5-5Z'

/** Pengacak berbenih: gambarnya selalu sama setiap kali dibuat. */
const rng = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647
const f = (n: number) => +n.toFixed(1)
const mix = (a: string, b: string, t: number) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')

/** Tepi bergelombang lembut melewati titik-titik, untuk tajuk pohon, salju, dan rumput. */
function scallop(points: Point[], random: () => number, out = 0.42) {
  let d = `M${f(points[0]![0])} ${f(points[0]![1])}`
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1]!
    const [x1, y1] = points[i]!
    const nx = y1 - y0
    const ny = x0 - x1
    const k = out * (0.8 + random() * 0.5)
    d += `C${f(x0 + nx * k + (x1 - x0) * 0.1)} ${f(y0 + ny * k + (y1 - y0) * 0.1)} ${f(x1 + nx * k - (x1 - x0) * 0.1)} ${f(y1 + ny * k - (y1 - y0) * 0.1)} ${f(x1)} ${f(y1)}`
  }
  return d
}

function ring(
  x: number,
  y: number,
  rx: number,
  ry: number,
  n: number,
  random: () => number,
  jitter: number,
): Point[] {
  const points = Array.from({ length: n }, (_, i): Point => {
    const a = (i / n) * 6.283 - 1.6
    const k =
      1 +
      (random() - 0.5) * jitter +
      Math.sin(a * 3 + x) * jitter * 0.55 +
      Math.cos(a * 2 + y) * jitter * 0.45
    return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]
  })
  return [...points, points[0]!]
}

const paletteOf = (season: Season, night: boolean): Palette =>
  night ? { ...NIGHT[season], cloud: NIGHT_CLOUD, trunk: NIGHT_TRUNK } : DAY[season]

/** Semua benda satu musim, siang atau malam. */
function brush(season: Season, night: boolean) {
  const p = paletteOf(season, night)
  const ink = night ? LINE.night : LINE.day
  const pen = (width = 1.7) =>
    `stroke="${ink}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`
  const place = (x: number, y: number, k: number, art: string) =>
    `<g transform="translate(${x} ${y})scale(${k})" ${pen()}>${art}</g>`
  const line = (d: string, width = 1.7, dash = '58 2.5 34 2 80 3', color = ink) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`

  const SNOW = night ? '#e2ebff' : '#ffffff'
  const SHADE = night ? '#b9caf2' : '#dbe7f1'
  const RED = night ? '#c9556b' : '#ec7f86'
  const RED_DARK = night ? '#9c3d55' : '#d4626d'
  const BLUSH = night ? '#e08aa2' : '#f6a9b0'
  const CREAM = night ? '#e6dcf0' : '#fffaf2'
  const STEM = night ? '#1c6f58' : '#8cc58a'
  const PINK = night ? ['#f09cc6', '#fbc9de', '#c9619a'] : ['#f9bccd', '#fde3ea', '#e88aa6']
  const MAPLE = night ? ['#e0672f', '#f79a50', '#c64a35'] : ['#f0a06a', '#f8c48a', '#e98567']
  const LEAF = night ? ['#2f9a68', '#58b985', '#24805a'] : ['#9fd394', '#c3e6ae', '#86c287']

  const crown = (x: number, y: number, rx: number, ry: number) => {
    const seed = Math.round(x * 7 + y * 3 + 11)
    const jitter = rx > 50 ? 0.15 : 0.1
    const edge = scallop(ring(x, y, rx, ry, 17, rng(seed), jitter), rng(seed + 1))
    const inner = scallop(
      ring(x, y + ry * 0.03, rx * 0.9, ry * 0.89, 17, rng(seed), jitter),
      rng(seed + 1),
    )
    const random = rng(seed + 5)
    let art =
      `<path d="${edge}Z" fill="${p.crown[1]}"/><path d="${inner}Z" fill="${p.crown[0]}"/>` +
      line(edge)
    for (let i = 0; i < 4; i++) {
      const cx = x + (random() - 0.5) * rx * 1.1
      const cy = y + (random() - 0.55) * ry * 0.9
      const w = 6 + random() * 3
      art += line(
        scallop(
          [
            [cx - w, cy + 3],
            [cx, cy],
            [cx + w, cy + 2.5],
          ],
          random,
          0.5,
        ),
        1.4,
        '',
      )
    }
    return art
  }

  const tree = (x: number, y: number, s: number, side: number) => {
    const w = s * 0.13
    const trunk = `M${f(x - w * 1.5)} ${y}Q${f(x - w * 0.8)} ${f(y - s * 0.12)} ${f(x - w * 0.8)} ${f(y - s * 0.55)}L${f(x + w * 0.8)} ${f(y - s * 0.55)}Q${f(x + w * 0.8)} ${f(y - s * 0.12)} ${f(x + w * 1.6)} ${y}`
    return (
      `<path d="${trunk}Z" fill="${p.trunk}"/>` +
      line(trunk, 1.7, '46 2 90 3') +
      line(
        `M${f(x - w * 0.2)} ${f(y - s * 0.36)}v${f(s * 0.12)}M${f(x + w * 0.35)} ${f(y - s * 0.24)}v${f(s * 0.1)}`,
        1.2,
        '',
      ) +
      crown(x + side * s * 0.12, y - s * 0.93, s * 0.8, s * 0.54)
    )
  }

  const PINE_TIERS = [
    [0.5, 0.18, 0.5],
    [0.4, 0.5, 0.46],
    [0.29, 0.82, 0.44],
  ] as const
  const pine = (x: number, y: number, s: number) => {
    let art = `<rect x="${f(x - s * 0.07)}" y="${f(y - s * 0.22)}" width="${f(s * 0.14)}" height="${f(s * 0.22)}" fill="${p.trunk}" stroke="${ink}" stroke-width="1.6"/>`
    PINE_TIERS.forEach(([w, b, h], i) => {
      const by = y - s * b
      const top = by - s * h
      const skirt = scallop(
        [
          [x + s * w, by],
          [x + s * w * 0.5, by + 3],
          [x, by + 1],
          [x - s * w * 0.5, by + 3],
          [x - s * w, by],
        ],
        rng(i + 3),
        0.3,
      )
      const d = `M${f(x)} ${f(top)}Q${f(x + s * w * 0.35)} ${f(by - s * 0.14)} ${f(x + s * w)} ${f(by)}${skirt.slice(skirt.indexOf('C'))}Q${f(x - s * w * 0.35)} ${f(by - s * 0.14)} ${f(x)} ${f(top)}Z`
      art +=
        `<path d="${d}" fill="${p.crown[0]}"/><path d="M${f(x)} ${f(top)}Q${f(x + s * w * 0.3)} ${f(by - s * 0.18)} ${f(x + s * w * 0.62)} ${f(by - s * 0.09)}Q${f(x + s * w * 0.4)} ${f(by - s * 0.03)} ${f(x + s * w * 0.2)} ${f(by - s * 0.12)}Q${f(x)} ${f(by - s * 0.02)} ${f(x - s * w * 0.22)} ${f(by - s * 0.12)}Q${f(x - s * w * 0.42)} ${f(by - s * 0.03)} ${f(x - s * w * 0.62)} ${f(by - s * 0.09)}Q${f(x - s * w * 0.3)} ${f(by - s * 0.18)} ${f(x)} ${f(top)}Z" fill="${SNOW}"/>` +
        line(d)
    })
    return art
  }

  const grass = (x: number, y: number, k = 1, n = 4) => {
    let d = ''
    for (let i = 0; i < n; i++)
      d += `M${f(x + i * 3.6 * k)} ${f(y + (i % 2) * 0.8)}q${f(1.2 * k)} ${f(-3.4 * k)} ${f(3 * k)} ${f((-5.6 - (i % 3)) * k)}`
    return line(d, 1.2, '', p.mark)
  }
  const snowMarks = (d: string) => line(d, 1.4, '', p.mark)

  const flower = (x: number, y: number, s: number, color: string, stem = true) => {
    let art = stem ? line(`M${x} ${f(y + 3 * s)}q-.6 ${f(4 * s)} .4 ${f(8 * s)}`, 1.3, '') : ''
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.283 - 1.57
      art += `<circle cx="${f(x + Math.cos(a) * 3 * s)}" cy="${f(y + Math.sin(a) * 3 * s)}" r="${f(2.3 * s)}" fill="${color}" stroke="${ink}" stroke-width="1.1"/>`
    }
    return (
      art +
      `<circle cx="${x}" cy="${y}" r="${f(2.1 * s)}" fill="${color}"/><circle cx="${x}" cy="${y}" r="${f(1.2 * s)}" fill="${ink}"/>`
    )
  }
  const daisy = (x: number, y: number, s: number) =>
    `<g fill="#fffef6" opacity="${night ? 0.55 : 0.95}">${[0, 1, 2, 3, 4].map((i) => `<ellipse cx="${f(x + Math.cos(i * 1.257) * 4.2 * s)}" cy="${f(y + Math.sin(i * 1.257) * 3 * s)}" rx="${f(3 * s)}" ry="${f(2.4 * s)}"/>`).join('')}</g><ellipse cx="${x}" cy="${y}" rx="${f(2.2 * s)}" ry="${f(1.6 * s)}" fill="#f6dd8a"/>`
  const sunflower = (x: number, y: number, s: number) => {
    const stem = `M${x} ${f(y + 8 * s)}q2 ${f(14 * s)} 0 ${f(28 * s)}`
    let art =
      line(stem, 3.4, '') +
      line(stem, 1.4, '', STEM) +
      `<path d="M${x + 1} ${f(y + 26 * s)}q${f(5 * s)} ${f(-9 * s)} ${f(13 * s)} ${f(-6 * s)}q${f(-3 * s)} ${f(9 * s)} ${f(-13 * s)} ${f(6 * s)}Z" fill="${STEM}" stroke="${ink}" stroke-width="1.4"/>`
    for (let i = 0; i < 10; i++)
      art += `<ellipse cx="${x}" cy="${f(y - 8 * s)}" rx="${f(2.9 * s)}" ry="${f(4.4 * s)}" transform="rotate(${i * 36} ${x} ${y})" fill="${night ? '#d8b05c' : '#ffd766'}" stroke="${ink}" stroke-width="1.2"/>`
    return (
      art +
      `<circle cx="${x}" cy="${y}" r="${f(5.8 * s)}" fill="${night ? '#7a5a4c' : '#b98462'}" stroke="${ink}" stroke-width="1.4"/>`
    )
  }

  const cloud = (x: number, y: number, s: number) =>
    `<g transform="translate(${x} ${y})scale(${s})"><path d="M-34 4q2-13 17-12q7-14 22-7q11-6 17 5q14 0 13 12q-4 6-14 4q-9 5-18 0q-10 5-20 0q-14 4-17-2Z" fill="${p.cloud[0]}"/><path d="M-15-8q7-14 20-7q11-6 16 4q-10 7-19 3q-8 5-17 0Z" fill="${p.cloud[1]}"/><ellipse cx="48" cy="12" rx="6" ry="2.4" fill="${p.cloud[0]}"/></g>`

  const petal = (x: number, y: number, a: number, color: string, s = 1) =>
    `<path transform="translate(${x} ${y})rotate(${a})scale(${s})" d="${PETAL}" fill="${color}" stroke="${ink}" stroke-width="1.1" stroke-linejoin="round"/>`
  const fallen = (list: readonly (readonly number[])[]) =>
    list
      .map(
        ([x, y, a], i) =>
          `<path transform="translate(${x} ${y})rotate(${a})scale(1 .62)" d="${PETAL}" fill="${PINK[i % 2]}" stroke="${ink}" stroke-width=".7" stroke-opacity=".45"/>`,
      )
      .join('')
  const blossom = (x: number, y: number, r: number, a: number, c: number) => {
    let art = `<g transform="translate(${x} ${y})rotate(${a})scale(${r / 10})" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round">`
    for (let i = 0; i < 5; i++)
      art += `<path transform="rotate(${i * 72})" d="M0 0C-5.6-2.6-5.8-8.6-2.2-10.6L0-8.6 2.2-10.6C5.8-8.6 5.6-2.6 0 0Z" fill="${PINK[c]}"/>`
    return art + `<circle r="2" fill="${PINK[2]}" stroke="none"/></g>`
  }
  const maple = (x: number, y: number, r: number, a: number, c: number) =>
    `<path transform="translate(${x} ${y})rotate(${a})scale(${f(r * 10) / 100})" d="M0 12V4C-3 6.5-6 7-8 6.2L-6.5 3.2C-9 2.6-11 .6-11.6-1.6L-7.6-2.4C-9-5-9-7.6-8-9.6L-3.6-6.2C-3.6-9-2-11.8 0-13.5C2-11.8 3.6-9 3.6-6.2L8-9.6C9-7.6 9-5 7.6-2.4L11.6-1.6C11 .6 9 2.6 6.5 3.2L8 6.2C6 7 3 6.5 0 4Z" fill="${MAPLE[c]}" ${pen(1.4)}/>`
  const leaf = (x: number, y: number, r: number, a: number, c: number) =>
    `<g transform="translate(${x} ${y})rotate(${a})scale(${f(r * 10) / 100})" ${pen(1.4)}><path d="M0 11C-9 5-9-6 0-14C9-6 9 5 0 11Z" fill="${LEAF[c]}"/><path d="M0 8V-6" fill="none" stroke-width="1"/></g>`

  /** Tikar piknik miring, dipakai hanami (dango dan teh) dan musim panas (semangka). */
  const mat = (color: string) =>
    `<path d="M-44 13L-30-9Q2-11 36-9L48 13Q2 17-44 13Z" fill="${color}"/><path d="M-36.5 9.5L-26.5-6Q2-7.6 32.5-6L40.5 9.5Q2 12.6-36.5 9.5Z" fill="none" stroke="${CREAM}" stroke-width="1.6"/>`
  const picnic = (x: number, y: number, k: number) => {
    const green = night ? '#7fb98f' : '#bfdc9c'
    const stick = night ? '#8d6a63' : '#c99a6d'
    const dango = (dx: number, dy: number) =>
      `<g transform="translate(${dx} ${dy})rotate(24)"><path d="M0-22V17" stroke-width="3.6"/><path d="M0-22V17" stroke="${stick}" stroke-width="1.5"/><circle cy="-15" r="5.6" fill="${PINK[0]}"/><circle cy="-5" r="5.6" fill="${CREAM}"/><circle cy="5" r="5.6" fill="${green}"/></g>`
    return place(
      x,
      y,
      k,
      `${mat(night ? '#c55f7c' : '#f29aa6')}<ellipse cx="-7" cy="2" rx="20" ry="6" fill="${CREAM}"/>${dango(-10, -9)}${dango(3, -8)}<path d="M20-4H33L31.5 6Q26.5 8 21.5 6Z" fill="${green}"/><path d="M24-8q-2-3 0-5M29-8q-2-3 0-5" fill="none" stroke-width="1.2"/>`,
    )
  }
  const watermelon = (x: number, y: number, k: number) => {
    const slice = (dx: number, dy: number, a: number) =>
      `<g transform="translate(${dx} ${dy})rotate(${a})"><path d="M-15 0Q0 9 15 0L0-24Z" fill="${night ? '#d9566a' : '#f58a8a'}"/><path d="M-15 0Q0 9 15 0L16.5 3Q0 13-16.5 3Z" fill="${night ? '#3f9468' : '#8cc98a'}"/><path d="M-5-4v2.5M4-5v2.5M0-12v2.5" stroke-width="2"/></g>`
    return place(
      x,
      y,
      k,
      `${mat(night ? '#4d7fc0' : '#a9d4ee')}<ellipse cx="-3" cy="3" rx="25" ry="7" fill="${CREAM}"/>${slice(-12, -1, -10)}${slice(8, 0, 12)}`,
    )
  }
  /** Tsukimi: rumput susuki (bergerak, jadi terpisah) di belakang susunan dango di nampan kayu. */
  const susuki = (x: number, y: number, k: number) => {
    const reed = (a: number, h: number, bend: number) =>
      `<path d="M${a} 14Q${f(a + bend * 0.2)} ${-h * 0.5} ${a + bend} ${-h}" fill="none" stroke-width="1.5"/><path d="M${a + bend} ${-h}q${f(bend * 0.9)}-5 ${f(bend * 1.5)} 3M${f(a + bend * 0.86)} ${-h + 6}q${f(bend * 0.8)}-4 ${f(bend * 1.4)} 4M${f(a + bend * 0.72)} ${-h + 13}q${f(bend * 0.7)}-3 ${f(bend * 1.2)} 4" fill="none" stroke="${night ? '#c9a45f' : '#d8b878'}" stroke-width="3.2"/>`
    return place(x, y, k, reed(27, 46, 9) + reed(32, 34, 11) + reed(23, 38, -5))
  }
  const tsukimi = (x: number, y: number, k: number) => {
    const balls = (
      [
        [-13, -11],
        [0, -11],
        [13, -11],
        [-6.5, -21],
        [6.5, -21],
        [0, -31],
      ] as Point[]
    )
      .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="6.2" fill="${CREAM}"/>`)
      .join('')
    return place(
      x,
      y,
      k,
      `<path d="M-17 0H17L14 14H-14Z" fill="${night ? '#8c5f3f' : '#d3a676'}"/><circle cy="7.5" r="3" fill="${ink}" stroke="none" opacity=".6"/><path d="M-25-6H25L22 1H-22Z" fill="${night ? '#a9784f' : '#e3bd90'}"/>${balls}`,
    )
  }
  const snowCat = (x: number, y: number, k: number) => {
    const tail = 'M23-17C36-15 41-25 36-32C34-36 28-34 30-29'
    const wool = night ? '#f0d6dc' : '#ffffff'
    return place(
      x,
      y,
      k,
      `<path d="${tail}" fill="none" stroke-width="8.5"/><path d="${tail}" fill="none" stroke="${SNOW}" stroke-width="5"/>` +
        `<path d="M0-46C20-46 30-34 30-20C30-5 20 1 0 1S-30-5-30-20C-30-34-20-46 0-46Z" fill="${SNOW}"/><path d="M29-15C27-4 17 0 0 0S-26-3-29-13C-20-6-10-5 0-5.5S22-7 29-15Z" fill="${SHADE}" stroke="none"/>` +
        `<path d="M-26-28L-41-39M-37-36L-41-31M-37-36L-38-43M26-30L40-45M37-41L43-41M37-41L36-48" fill="none" stroke-width="2.4"/>` +
        `<path d="M-24-70L-23-89Q-22-92-19-90L-9-82Q0-84 9-82L19-90Q22-92 23-89L24-70C29-52 17-42 0-42S-29-52-24-70Z" fill="${SNOW}"/><path d="M27-58C24-46 13-43 0-43S-23-46-27-57C-18-49-9-48 0-48S19-49 27-58Z" fill="${SHADE}" stroke="none"/>` +
        `<path d="M-20-85L-19.5-77L-13.5-80.5ZM20-85L19.5-77L13.5-80.5Z" fill="${night ? '#e7a3b6' : '#f9c3c8'}" stroke="none"/>` +
        `<path d="M-8-81L-6.5-94H7.5L9-81Q0-78-8-81Z" fill="${RED}"/><path d="M-7.3-86.5Q0-84.5 8.3-86.5" fill="none" stroke="${wool}" stroke-width="2.2"/>` +
        `<path d="M-4.5-57.5Q-2.2-54.5 0-57Q2.2-54.5 4.5-57.5" fill="none"/><path d="M-18-56.5h5M13-56.5h5" stroke="${BLUSH}" stroke-width="3.6"/>` +
        `<path d="M12-42C17-34 18-27 15-19L23-16.5C27-26 25-36 20-44Z" fill="${RED_DARK}"/><path d="M-22-49Q0-39 22-49Q26-43 23-39Q0-29-23-39Q-26-43-22-49Z" fill="${RED}"/><path d="M-12-44.5L-13-35M0-42.5V-33M12-44.5L13-35" fill="none" stroke="${wool}" stroke-width="2.2"/>` +
        `<g fill="${ink}" stroke="none"><circle cx="-10" cy="-62" r="2.7"/><circle cx="10" cy="-62" r="2.7"/><circle cx="-1" cy="-24" r="1.9"/><circle cx="-1" cy="-14.5" r="1.9"/></g>`,
    )
  }
  /** Kelinci salju: gumpalan salju bertelinga daun. */
  const snowBunny = (x: number, y: number, k: number) =>
    place(
      x,
      y,
      k,
      `<path d="M-17 0C-18-13-8-17 1-17S18-10 17 0Q0 4-17 0Z" fill="${SNOW}"/><path d="M16-3Q0 1-16-3L-17 0Q0 4 17 0Z" fill="${SHADE}" stroke="none"/><path d="M-6-15Q-9-28-1-29Q3-22-1-15ZM3-15Q4-27 12-25Q13-17 8-13Z" fill="${night ? '#4c8f7d' : '#9fcf96'}"/><circle cx="-10" cy="-7" r="1.9" fill="${RED_DARK}" stroke="none"/><path d="M-14.5-3.5h2" stroke="${BLUSH}" stroke-width="2.6"/>`,
    )

  /** Lampion hanami, digantung dari titik (0, 0). */
  const lantern = `${night ? '<g fill="#ffd9a0" stroke="none"><circle cy="32" r="30" opacity=".22"/><circle cy="32" r="21" opacity=".28"/></g>' : ''}<path d="M0 0V18M0 48V56" fill="none"/><path d="M-9 20Q-16 32-9 44H9Q16 32 9 20Z" fill="${night ? '#ffe3a6' : '#fff3ee'}"/><path d="M-12.5 27Q0 30 12.5 27M-12.5 37Q0 40 12.5 37" fill="none" stroke-width="1.1" stroke-opacity=".55"/><path d="M-6 17H6V20.5H-6ZM-6 44H6V47.5H-6Z" fill="${PINK[2]}"/>`
  /** Lonceng angin kaca musim panas, digantung dari titik (0, 0). */
  const chime = (color: string) =>
    `<path d="M0 0V18M0 34V48" fill="none"/><path d="M-13 33C-15 21-8 16 0 16S15 21 13 33Q0 37-13 33Z" fill="${color}" fill-opacity=".88"/><path d="M-7 28q3-4 6 0t6 0" fill="none" stroke="#ffffff" stroke-width="1.8"/><path d="M-5.5 48H5.5L6.5 70H-4.5Z" fill="${CREAM}"/><path d="M0 53v10" fill="none" stroke="${RED}" stroke-width="2"/>`
  const pendant = (k: number, color: string) =>
    season === 'hanami'
      ? place(32, 0, k, lantern)
      : season === 'summer'
        ? place(32, 0, k, chime(color))
        : ''

  /** Dahan yang menjulur dari pojok kanan atas: sakura, daun hijau, atau momiji. */
  const bough = () => {
    const twig =
      'M424 14C372 20 330 26 292 44S216 72 168 70M330 30C318 52 300 70 276 84M250 60C236 44 214 34 190 32M372 20C366 44 356 62 338 78'
    const spots = [
      [404, 14, 15, 10],
      [386, 36, 13, 40],
      [366, 12, 14, 70],
      [352, 40, 15, 20],
      [338, 78, 12, 0],
      [352, 62, 11, 55],
      [326, 18, 13, 30],
      [312, 40, 14, 12],
      [278, 82, 12, 44],
      [290, 66, 11, 8],
      [282, 34, 13, 60],
      [262, 56, 14, 25],
      [244, 40, 11, 50],
      [226, 58, 12, 5],
      [206, 30, 12, 33],
      [188, 34, 10, 66],
      [200, 72, 12, 18],
      [180, 66, 10, 48],
      [164, 72, 9, 10],
      [414, 44, 12, 62],
      [396, 58, 10, 15],
      [306, 16, 10, 5],
      [218, 44, 9, 22],
    ] as const
    const wood = `<path d="${twig}" fill="none" stroke="${ink}" stroke-width="8.5" stroke-linecap="round"/><path d="${twig}" fill="none" stroke="${night ? '#94707a' : '#c9a58f'}" stroke-width="5" stroke-linecap="round"/>`
    return (
      wood +
      spots
        .map(([x, y, r, a], i) =>
          season === 'hanami'
            ? blossom(x, y, r, a, i % 3 === 1 ? 1 : 0)
            : season === 'autumn'
              ? maple(x, y, r * 1.05, a * 3 - 60, i % 3)
              : leaf(x, y, r * 0.95, a * 4 + 40, i % 3),
        )
        .join('')
    )
  }

  const firework = (r: number, colors: Pair, rays: number) => {
    let art = ''
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * 6.283
      const at = (k: number) => `${f(32 + Math.cos(a) * r * k)} ${f(32 + Math.sin(a) * r * k)}`
      const [cx, cy] = at(1).split(' ')
      art += `<path d="M${at(0.32)}L${at(0.78)}" stroke="${colors[i % 2]}" stroke-width="2.2" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="1.9" fill="${colors[(i + 1) % 2]}"/>`
    }
    return art + `<circle cx="32" cy="32" r="2.6" fill="${colors[1]}"/>`
  }

  const stars = (list: readonly (readonly number[])[]) =>
    `<g fill="#fff3cf">${list.map(([x, y, big]) => (big ? `<path d="M${x} ${y! - 5}${STAR}"/>` : `<circle cx="${x}" cy="${y}" r="1.5"/>`)).join('')}</g>`
  const moon = (x: number, y: number, k: number) =>
    `<g transform="translate(${x} ${y})scale(${k})"><circle r="21" fill="#fbeec0" stroke="${ink}" stroke-width="1.7" stroke-dasharray="70 3"/><g fill="#eedda0"><circle cx="-7" cy="-4" r="4"/><circle cx="7" cy="7" r="3"/></g></g>`

  return {
    p,
    ink,
    SNOW,
    SHADE,
    PINK,
    line,
    tree,
    pine,
    grass,
    snowMarks,
    flower,
    daisy,
    sunflower,
    cloud,
    petal,
    fallen,
    maple,
    picnic,
    watermelon,
    susuki,
    tsukimi,
    snowCat,
    snowBunny,
    pendant,
    bough,
    firework,
    stars,
    moon,
  }
}

const svg = (w: number, h: number, art: string, attributes = '') =>
  art && `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"${attributes}>${art}</svg>`

/** Lapisan 400 x 320 yang mengisi seluruh bidangnya, menempel di tepi bawah. */
const layer = (art: string) => svg(400, 320, art, ' preserveAspectRatio="xMidYMax slice"')

/**
 * Kelopak, daun, dan salju yang turun: empat lapisan, masing-masing beberapa butir yang jatuh bersama. Kelopak dan
 * daun digeser ke sisi yang tidak ada pohonnya, supaya tidak pernah terlihat menempel di tajuk.
 */
const DRIFT = [
  [
    [22, 138, 30, 1.1],
    [214, 176, 60, 1],
    [120, 60, 70, 0.8],
    [250, 268, 120, 1],
  ],
  [
    [86, 100, 30, 1],
    [168, 24, 150, 0.9],
    [196, 236, 15, 1],
    [40, 262, 80, 0.9],
  ],
  [
    [204, 84, 110, 1.1],
    [58, 206, 20, 0.9],
    [250, 138, 65, 0.9],
    [128, 280, 10, 0.8],
  ],
  [
    [142, 176, 200, 1.1],
    [14, 40, 100, 0.8],
    [240, 36, 5, 0.75],
    [98, 232, 140, 1],
  ],
] as const
const CLEAR_SIDE = { hanami: 6, autumn: 138 }

function drift(season: Season, night: boolean, index: 0 | 1 | 2 | 3) {
  if (season === 'summer') return ''
  const b = brush(season, night)
  const spots = season === 'autumn' ? DRIFT[index].slice(0, 2) : DRIFT[index]
  return layer(
    spots
      .map(([x, y, a, k], i) =>
        season === 'winter'
          ? `<circle cx="${f(x * 1.5)}" cy="${y}" r="${f(2.5 * k)}" fill="#ffffff"/>`
          : season === 'hanami'
            ? b.petal(x + CLEAR_SIDE.hanami, y, a, b.PINK[(i + index) % 2]!, k)
            : b.maple(x + CLEAR_SIDE.autumn, y, 7.6 * k, a, (i + index) % 3),
      )
      .join(''),
  )
}

/** Peralihan halus (kosinus) antara dua titik, supaya tepi bukit memudar tanpa kelihatan batasnya. */
function fade(from: number, to: number, rising: boolean) {
  return Array.from({ length: 11 }, (_, i) => {
    const t = i / 10
    const eased = (1 - Math.cos(Math.PI * t)) / 2
    return `<stop offset="${f((from + (to - from) * t) * 1000) / 1000}" stop-color="#fff" stop-opacity="${(rising ? eased : 1 - eased).toFixed(3)}"/>`
  }).join('')
}

/** Bukit Sambutan desktop: memudar ke kiri, kanan, dan bawah, tidak pernah berbentuk kotak. */
function hill(season: Season, night: boolean) {
  const { p, line } = brush(season, night)
  const ground = night ? mix(p.ground, p.sky[1], 0.3) : p.ground
  const ridge = 'M60 118C180 74 330 50 505 50S835 72 945 118'
  const body = `${ridge}C1010 150 1010 620 1000 620H0C-10 620-10 150 60 118Z`
  const area = 'maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="620"'
  const sheet = (id: string) => `<rect width="1000" height="620" fill="url(#season-${id})"/>`
  return svg(
    1000,
    620,
    `<defs><linearGradient id="season-side">${fade(0.03, 0.42, true)}${fade(0.58, 0.97, false)}</linearGradient>` +
      `<linearGradient id="season-down" x2="0" y2="1">${fade(0.2, 0.96, false)}</linearGradient>` +
      `<linearGradient id="season-ridge">${fade(0.06, 0.38, true)}${fade(0.62, 0.94, false)}</linearGradient>` +
      `<mask id="season-side-mask" ${area}>${sheet('side')}</mask><mask id="season-down-mask" ${area}>${sheet('down')}</mask><mask id="season-ridge-mask" ${area}>${sheet('ridge')}</mask>` +
      `<pattern id="season-paper" width="160" height="160" patternUnits="userSpaceOnUse"><image href="${paper}" width="160" height="160"/></pattern></defs>` +
      `<g mask="url(#season-down-mask)"><g mask="url(#season-side-mask)"><path d="${body}" fill="${ground}"/><path d="${body}" fill="url(#season-paper)" opacity="${night ? 0.16 : 1}"/></g></g>` +
      `<g mask="url(#season-ridge-mask)">${line(ridge, 2)}</g>`,
    ' preserveAspectRatio="none"',
  )
}

/** Daratan pita Profil, 400 x 320, tanpa langit. */
function land(season: Season, night: boolean) {
  const b = brush(season, night)
  const horizon = 'M-10 243Q40 236 96 241T210 240T320 238T410 242'
  let art = `<path d="${horizon}V330H-10Z" fill="${b.p.ground}"/>${b.line(horizon)}`
  if (season === 'winter')
    art +=
      b.pine(46, 264, 92) +
      `<ellipse cx="340" cy="281" rx="44" ry="5" fill="${b.SHADE}"/>` +
      b.snowCat(344, 280, 0.98) +
      b.snowBunny(290, 286, 0.72) +
      b.snowMarks('M92 262q6-3 12 0M112 280q7-3 13 0M300 292q6-3 12 0M20 284q6-3 12 0')
  if (season === 'hanami')
    art +=
      b.tree(352, 264, 112, 1) +
      b.picnic(58, 270, 0.98) +
      b.fallen([
        [112, 262, 20],
        [100, 288, 80],
        [24, 254, 140],
        [290, 262, 30],
        [304, 284, 100],
        [326, 272, 60],
        [368, 282, 10],
        [386, 270, 70],
        [278, 290, 120],
        [130, 290, 40],
        [16, 290, 95],
      ]) +
      b.grass(290, 274, 0.9, 3) +
      b.grass(108, 276, 0.9, 3)
  if (season === 'summer')
    art +=
      b.tree(36, 264, 108, -1) +
      b.sunflower(372, 226, 1.15) +
      b.sunflower(350, 238, 0.85) +
      b.watermelon(336, 278, 0.95) +
      b.grass(86, 268) +
      b.grass(104, 288, 1, 3) +
      b.grass(274, 286) +
      b.daisy(72, 286, 0.95)
  if (season === 'autumn')
    art +=
      b.tree(40, 264, 106, -1) +
      b.grass(84, 270) +
      b.grass(284, 282, 0.9, 3) +
      b.grass(108, 288, 1, 3) +
      b.maple(66, 284, 7, 100, 1) +
      b.maple(106, 290, 6, 20, 2) +
      b.maple(30, 276, 6, 60, 0)
  return layer(art)
}

function draw(season: Season, night: boolean, part: ScenePart): string {
  const b = brush(season, night)
  switch (part) {
    case 'land':
      return land(season, night)
    case 'offering':
      return season === 'autumn' ? layer(b.tsukimi(334, 270, 1.12)) : ''
    case 'offeringReeds':
      return season === 'autumn' ? layer(b.susuki(334, 270, 1.12)) : ''
    case 'hill':
      return hill(season, night)
    case 'cloudNear':
      return night ? '' : svg(100, 40, b.cloud(38, 22, 1))
    case 'cloudFar':
      return svg(100, 40, b.cloud(38, 22, 1))
    case 'moon':
      return night ? svg(44, 44, b.moon(22, 22, 1)) : ''
    case 'stars':
      return night
        ? layer(
            b.stars([
              [178, 26],
              [236, 48],
              [30, 118],
              [318, 104],
            ]),
          )
        : ''
    case 'twinkle':
      return night
        ? layer(
            b.stars([
              [132, 44, 1],
              [274, 24, 1],
              [366, 92],
              [28, 32],
            ]),
          )
        : ''
    case 'fireflies':
      return night && season === 'summer'
        ? layer(
            (
              [
                [120, 160],
                [274, 150],
                [258, 204],
                [98, 214],
                [372, 196],
              ] as Point[]
            )
              .map(
                ([x, y]) =>
                  `<g fill="#f4ffc4"><circle cx="${x}" cy="${y}" r="5" opacity=".3"/><circle cx="${x}" cy="${y}" r="2"/></g>`,
              )
              .join(''),
          )
        : ''
    case 'horizon': {
      let d = 'M-10 24'
      for (let i = 0; i < 24; i++) d += `q50 ${i % 2 ? 7 : -7} 102 0`
      return svg(1200, 66, `<path d="${d}V66H-10Z" fill="${b.p.ground}"/>${b.line(d)}`)
    }
    case 'left':
      return svg(
        150,
        420,
        season === 'winter'
          ? b.pine(34, 212, 88) + b.snowMarks('M14 262q6-3 12 0M30 340q6-3 12 0')
          : season === 'hanami'
            ? b.flower(2, 206, 0.9, night ? '#c98aa0' : '#f6a9b8', false) +
              b.flower(20, 216, 0.85, night ? '#8f86bd' : '#a99bdc', false) +
              b.flower(36, 292, 1, night ? '#c98a8a' : '#f39a98') +
              b.grass(14, 262) +
              b.daisy(24, 352, 1)
            : b.tree(12, 206, 92, -1) +
              b.grass(22, 262) +
              (season === 'summer' ? b.daisy(26, 340, 1) : ''),
      )
    case 'right':
      return season === 'hanami'
        ? svg(
            150,
            420,
            b.tree(138, 206, 92, 1) +
              b.grass(108, 262) +
              b.flower(122, 330, 1, night ? '#c98a8a' : '#f39a98'),
          )
        : ''
    case 'tree':
      return svg(
        200,
        230,
        season === 'winter'
          ? b.pine(100, 212, 104)
          : b.tree(100, 212, season === 'hanami' ? 84 : 98, 0),
      )
    case 'treat':
      return season === 'hanami'
        ? svg(150, 70, b.picnic(72, 44, 1.15))
        : season === 'summer'
          ? svg(150, 70, b.watermelon(72, 44, 1.15))
          : season === 'autumn'
            ? svg(150, 90, b.tsukimi(66, 66, 1.15))
            : svg(
                150,
                120,
                `<ellipse cx="84" cy="111" rx="52" ry="6" fill="${b.SHADE}"/>` +
                  b.snowCat(88, 110, 1.08) +
                  b.snowBunny(27, 111, 0.95),
              )
    case 'reeds':
      return season === 'autumn' ? svg(150, 90, b.susuki(66, 66, 1.15)) : ''
    case 'fallen':
      return season === 'hanami'
        ? svg(
            620,
            300,
            b.fallen([
              [60, 40, 20],
              [96, 50, 80],
              [138, 34, 140],
              [170, 46, 30],
              [210, 60, 100],
              [40, 120, 60],
              [250, 110, 10],
              [330, 40, 70],
              [300, 150, 120],
              [420, 70, 40],
              [470, 130, 95],
              [540, 60, 20],
              [90, 200, 50],
              [220, 220, 130],
              [380, 210, 15],
              [500, 220, 80],
              [580, 160, 110],
            ]),
          )
        : ''
    case 'tuft': {
      const d = scallop(
        [
          [4, 20],
          [20, 12],
          [38, 14],
          [56, 10],
          [74, 14],
          [92, 12],
          [108, 20],
        ],
        rng(4),
        season === 'winter' ? 0.16 : 0.3,
      )
      return svg(
        112,
        30,
        `<path d="${d}Q56 34 4 20Z" fill="${season === 'winter' ? b.SNOW : b.p.ground}"/>` +
          b.line(d, 2.2, '40 2.5 60 2') +
          (season === 'winter' ? '' : b.grass(26, 25) + b.grass(76, 25, 1, 3)),
      )
    }
    case 'bough':
      return season === 'winter' ? '' : svg(430, 100, b.bough())
    case 'pendant':
      return svg(64, 76, b.pendant(1.05, night ? '#5fa8d8' : '#bfe6f5'))
    case 'pendantSmall':
      return svg(64, 76, b.pendant(0.85, night ? '#c98ac0' : '#f8cfdc'))
    case 'firework':
      return night && season === 'summer'
        ? svg(64, 64, b.firework(28, ['#ff9fb0', '#ffe39a'], 12))
        : ''
    case 'fireworkSmall':
      return night && season === 'summer'
        ? svg(64, 64, b.firework(28, ['#8fd8ff', '#ffffff'], 10))
        : ''
    case 'drift0':
      return drift(season, night, 0)
    case 'drift1':
      return drift(season, night, 1)
    case 'drift2':
      return drift(season, night, 2)
    case 'drift3':
      return drift(season, night, 3)
  }
}

const cache = new Map<string, string>()

export function seasonArt(season: Season, night: boolean, part: ScenePart): string {
  const key = `${season}-${night}-${part}`
  let art = cache.get(key)
  if (art === undefined) cache.set(key, (art = draw(season, night, part)))
  return art
}

/** Warna latar untuk CSS: langit, tanah, dan meja (latar seluruh halaman Sambutan desktop). */
export function seasonColors(season: Season, night: boolean) {
  const p = paletteOf(season, night)
  const washi = '#fff9f0'
  return {
    '--season-sky': `linear-gradient(${p.sky[0]}, ${p.sky[1]})`,
    '--season-calm': night
      ? `linear-gradient(${p.sky[0]}, ${mix(p.sky[0], p.sky[1], 0.75)} 45%, ${mix(p.sky[1], p.ground, season === 'hanami' ? 0.14 : 0.34)})`
      : `linear-gradient(${mix(p.sky[0], washi, 0.3)}, ${mix(p.sky[1], washi, 0.35)} 42%, ${mix(p.ground, washi, 0.55)})`,
    '--season-ground': p.ground,
    '--season-deep': night ? p.deep : 'var(--color-background)',
    '--season-paper': `url(${paper})`,
  } as Record<string, string>
}
