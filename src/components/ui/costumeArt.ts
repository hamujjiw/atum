import type { CostumeId } from '@/domain/costume'
import { PAW_PAD, PAW_TOES } from './pawShape'

/*
 * Kostum penuh digambar di atas rig kucing: tudung di dalam kepala (ikut bergerak), baju di dalam badan
 * sebelum lengan, lengan diwarnai seperti baju, dan telinga kucing disembunyikan di balik tudung.
 * Semua bentuk ditulis di koordinat rig remaja (kepala 43,8 sampai 196,2 x 56 sampai 178, badan
 * 70 sampai 170 x 178 sampai 220) lalu diskalakan ke kepala dan badan tiap rig.
 */

const SVG_NS = 'http://www.w3.org/2000/svg'
const REF_HEAD_W = 152.4
const REF_HEAD_H = 122
const REF_BODY_W = 100
const OPEN = { cx: 120, cy: 130, rx: 62, ry: 42 }
const ROUND =
  'M32 130 C32 80 72 42 120 42 C168 42 208 80 208 130 C208 172 178 186 120 186 C62 186 32 172 32 130 Z'
const EGG =
  'M28 134 C28 78 70 30 120 30 C170 30 212 78 212 134 C212 176 182 192 120 192 C58 192 28 176 28 134 Z'
const FILL = 'x="20" y="140" width="200" height="100"'

type Draw = (ink: string, w: number) => string

interface Art {
  hood?: Draw
  /** Hiasan kepala yang tidak menutup telinga, misalnya ikat kepala. */
  crown?: Draw
  /** Sembunyikan telinga walau tanpa tudung, untuk topi yang menutup kepala. */
  hideEars?: boolean
  body: Draw
  sleeve: string
  tail?: string
  plate?: boolean
}

const n = (value: number) => Math.round(value * 100) / 100

function line(ink: string, w: number) {
  return `stroke="${ink}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"`
}

function openTop(x: number) {
  const dx = (x - OPEN.cx) / OPEN.rx
  return OPEN.cy - OPEN.ry * Math.sqrt(Math.max(0, 1 - dx * dx))
}

function shine(d: string, w: number) {
  return `<path d="${d}" fill="none" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="${n(w * 1.1)}" stroke-linecap="round"/>`
}

function star(cx: number, cy: number, r: number, fill: string) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5
    const radius = i % 2 === 0 ? r : r * 0.48
    return `${n(cx + radius * Math.cos(angle))} ${n(cy + radius * Math.sin(angle))}`
  })
  return `<path d="M${points.join(' L')} Z" fill="${fill}"/>`
}

interface HoodParts {
  outer?: string
  back?: string
  inside?: string
  front?: string
  /** Isi tudung yang tidak berupa satu bentuk (wol domba). */
  custom?: string
  rim?: string
}

function hood(ink: string, w: number, fill: string, parts: HoodParts = {}) {
  const outer = parts.outer ?? ROUND
  const o = OPEN
  const body =
    parts.custom ??
    `<path d="${outer}" fill="${fill}"/><clipPath id="hood-clip"><path d="${outer}"/></clipPath>` +
      `<g clip-path="url(#hood-clip)">${parts.inside ?? ''}</g>` +
      `<path d="${outer}" fill="none" ${line(ink, w)}/>`
  const rim = parts.rim
    ? `<ellipse cx="${o.cx}" cy="${o.cy}" rx="${o.rx + 4.5}" ry="${o.ry + 4.5}" fill="none" stroke="${parts.rim}" stroke-width="${n(w * 1.3)}"/>`
    : ''
  return (
    `<defs><mask id="hood-hole" maskUnits="userSpaceOnUse" x="-200" y="-200" width="640" height="640">` +
    `<rect x="-200" y="-200" width="640" height="640" fill="#FFFFFF"/>` +
    `<ellipse cx="${o.cx}" cy="${o.cy}" rx="${o.rx}" ry="${o.ry}" fill="#000000"/></mask></defs>` +
    `${parts.back ?? ''}<g mask="url(#hood-hole)">${body}${rim}</g>` +
    `<ellipse cx="${o.cx}" cy="${o.cy}" rx="${o.rx}" ry="${o.ry}" fill="none" ${line(ink, w * 0.85)}/>` +
    (parts.front ?? '')
  )
}

/** Lambang paw atum selebar `size`, berpusat di (cx, cy). */
function pawMon(cx: number, cy: number, size: number, fill: string) {
  const s = size / 44
  const toes = PAW_TOES.map(
    (toe) =>
      `<ellipse cx="${toe.cx}" cy="${toe.cy}" rx="${toe.rx}" ry="${toe.ry}" transform="rotate(${toe.rotate} ${toe.cx} ${toe.cy})"/>`,
  ).join('')
  return `<g transform="translate(${n(cx - 32 * s)} ${n(cy - 34 * s)}) scale(${n(s)})" fill="${fill}"><path d="${PAW_PAD}"/>${toes}</g>`
}

/** Baris titik di sepanjang garis lengkung, seperti tali pengikat. */
const stitches = (d: string, color: string, w: number) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${n(w * 0.75)}" stroke-linecap="round" stroke-dasharray="0 ${n(w * 1.9)}"/>`

const dots = (spots: [number, number, number][], fill: string) =>
  spots.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('')

const band = (y: number, fill: string, ink: string, w: number) =>
  `<rect x="20" y="${y}" width="200" height="30" fill="${fill}"/><path d="M20 ${y} H220" stroke="${ink}" stroke-width="${n(w * 0.5)}"/>`

function onigiri(): Art {
  const rice = '#FFFDF7'
  const outer =
    'M120 18 C136 18 146 30 156 44 C178 72 210 102 210 140 C210 170 190 186 162 186 L78 186 ' +
    'C50 186 30 170 30 140 C30 102 62 72 84 44 C94 30 104 18 120 18 Z'
  const grains: [number, number, number][] = [
    [108, 50, -20],
    [132, 46, 15],
    [120, 68, 0],
    [88, 74, -35],
    [152, 76, 30],
    [46, 154, 40],
    [194, 154, -40],
    [98, 180, 10],
    [142, 180, -10],
    [50, 112, -60],
    [190, 112, 60],
  ]
  return {
    sleeve: rice,
    hood: (ink, w) =>
      hood(ink, w, rice, {
        outer,
        inside:
          grains
            .map(
              ([x, y, r]) =>
                `<ellipse cx="${x}" cy="${y}" rx="4.2" ry="2.4" transform="rotate(${r} ${x} ${y})" fill="none" stroke="#E4DACA" stroke-width="${n(w * 0.42)}"/>`,
            )
            .join('') + shine('M98 40 Q90 52 80 66', w),
        front:
          `<circle cx="120" cy="37" r="8.5" fill="#E86A7E" ${line(ink, w * 0.75)}/>` +
          `<ellipse cx="117.2" cy="34" rx="2.6" ry="1.7" fill="#FFFFFF" opacity=".85"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${rice}"/><rect x="95" y="178" width="50" height="60" fill="#22352B"/>` +
      `<path d="M104 186 V232 M115 186 V232 M126 186 V232 M137 186 V232" stroke="#2E4638" stroke-width="${n(w * 0.35)}"/>` +
      `<path d="M95 178 V238 M145 178 V238" stroke="${ink}" stroke-width="${n(w * 0.55)}"/>`,
  }
}

function purin(): Art {
  const custard = '#FFE28A'
  const dome =
    'M54 66 C58 46 86 36 120 36 C154 36 182 46 186 66 L204 158 C208 178 192 186 170 186 ' +
    'L70 186 C48 186 32 178 36 158 Z'
  const caramel =
    'M54 70 C56 46 86 36 120 36 C154 36 184 46 186 70 C188 80 186 90 180 91 C174 92 173 84 168 82 ' +
    'C162 80 158 74 150 74 L90 74 C82 74 78 80 72 82 C67 84 66 92 60 91 C54 90 52 80 54 70 Z'
  return {
    sleeve: custard,
    plate: true,
    hood: (ink, w) =>
      hood(ink, w, custard, {
        outer: dome,
        inside:
          `<path d="${caramel}" fill="#B4642C" ${line(ink, w * 0.8)}/>` +
          `<path d="M80 52 Q96 43 112 42" fill="none" stroke="#D98C55" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>` +
          shine('M46 118 Q44 140 48 160', w),
        front:
          `<path d="M120 26 Q122 20 129 17" fill="none" stroke="#4E8A3E" stroke-width="${n(w * 0.65)}" stroke-linecap="round"/>` +
          `<circle cx="117" cy="33" r="9" fill="#E5484D" ${line(ink, w * 0.75)}/>` +
          `<ellipse cx="113.8" cy="29.8" rx="2.7" ry="1.8" fill="#FFFFFF" opacity=".9"/>`,
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${custard}"/>` +
      `<path d="M86 186 Q84 200 88 214" fill="none" stroke="#FFF2C4" stroke-width="${n(w * 1.1)}" stroke-linecap="round"/>`,
  }
}

function jasHujan(): Art {
  const yellow = '#FFD43B'
  const deep = '#E2B417'
  const boot = '#3A5BC7'
  return {
    sleeve: yellow,
    hood: (ink, w) =>
      hood(ink, w, yellow, {
        inside:
          `<path d="M120 42 V70" stroke="${deep}" stroke-width="${n(w * 0.55)}" stroke-linecap="round"/>` +
          shine('M60 84 Q72 62 94 52', w),
        front: `<path d="M46 99 C70 74 170 74 194 99 C170 89 70 89 46 99 Z" fill="${yellow}" ${line(ink, w * 0.85)}/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${yellow}"/>` +
      `<path d="M120 180 V210" stroke="${deep}" stroke-width="${n(w * 0.55)}" stroke-linecap="round"/>` +
      `<circle cx="127" cy="189" r="3.2" fill="${boot}" ${line(ink, w * 0.4)}/>` +
      `<circle cx="127" cy="201" r="3.2" fill="${boot}" ${line(ink, w * 0.4)}/>` +
      band(210, boot, ink, w),
  }
}

function maneki(): Art {
  const white = '#FFFFFF'
  const orange = '#F5A04A'
  const pink = '#F8BDC6'
  return {
    sleeve: white,
    hood: (ink, w) =>
      hood(ink, w, white, {
        back:
          `<path d="M42 92 L48 32 Q51 21 61 26 L100 52 Z" fill="${white}" ${line(ink, w)}/>` +
          `<path d="M53 74 L56 40 L85 56 Z" fill="${pink}"/>` +
          `<path d="M198 92 L192 32 Q189 21 179 26 L140 52 Z" fill="${white}" ${line(ink, w)}/>` +
          `<path d="M187 74 L184 40 L155 56 Z" fill="${pink}"/>`,
        inside:
          `<ellipse cx="66" cy="70" rx="40" ry="30" fill="${orange}"/>` +
          `<ellipse cx="176" cy="54" rx="24" ry="17" fill="#3A3438"/>` +
          `<ellipse cx="204" cy="150" rx="16" ry="20" fill="${orange}"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/><ellipse cx="78" cy="214" rx="18" ry="14" fill="${orange}"/>` +
      `<rect x="20" y="186" width="200" height="7.5" fill="#E5484D"/>` +
      `<path d="M20 193.5 H220" stroke="${ink}" stroke-width="${n(w * 0.4)}"/>` +
      `<circle cx="120" cy="199.5" r="6" fill="#F5B72E" ${line(ink, w * 0.6)}/>` +
      `<path d="M116.5 201.5 H123.5" stroke="${ink}" stroke-width="${n(w * 0.45)}" stroke-linecap="round"/>` +
      `<circle cx="118" cy="197.5" r="1.4" fill="#FFFFFF" opacity=".8"/>`,
  }
}

function domba(): Art {
  const wool = '#FFFFFF'
  const curl = '#E3DFF0'
  const bumps = Array.from({ length: 13 }, (_, i) => {
    const angle = ((200 - i * 18) * Math.PI) / 180
    return [n(120 + 76 * Math.cos(angle)), n(120 - 72 * Math.sin(angle))] as const
  })
  const curls = (spots: readonly (readonly [number, number])[], w: number) =>
    spots
      .map(
        ([x, y]) =>
          `<path d="M${n(x - 5)} ${n(y + 2)} q5 -7 10 0" fill="none" stroke="${curl}" stroke-width="${n(w * 0.5)}" stroke-linecap="round"/>`,
      )
      .join('')
  return {
    sleeve: wool,
    hood: (ink, w) => {
      const outline = bumps
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="${wool}" ${line(ink, w * 2)}/>`)
        .join('')
      const fill = bumps
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="${wool}"/>`)
        .join('')
      const ears = [
        [42, 14],
        [198, -14],
      ]
        .map(
          ([x, rot]) =>
            `<ellipse cx="${x}" cy="116" rx="9" ry="18" transform="rotate(${rot} ${x} 116)" fill="#F6D8CB" ${line(ink, w * 0.8)}/>` +
            `<ellipse cx="${x}" cy="119" rx="4.2" ry="10.5" transform="rotate(${rot} ${x} 119)" fill="#EDB3A8"/>`,
        )
        .join('')
      return hood(ink, w, wool, {
        custom:
          outline +
          `<path d="${ROUND}" fill="${wool}" ${line(ink, w)}/><path d="${ROUND}" fill="${wool}"/>` +
          fill +
          curls(
            bumps.filter((_, i) => i % 3 === 1),
            w,
          ) +
          shine('M62 150 Q60 164 66 174', w),
        front: ears,
      })
    },
    body: (ink, w) =>
      `<rect ${FILL} fill="${wool}"/>` +
      curls(
        [
          [104, 193],
          [134, 199],
          [112, 206],
        ],
        w,
      ) +
      star(126, 190, 4.6, '#F8C85A') +
      band(212, '#6B6478', ink, w),
  }
}

function gurita(): Art {
  const pink = '#F47C8C'
  const light = '#F9AAB5'
  return {
    sleeve: pink,
    hood: (ink, w) =>
      hood(ink, w, pink, {
        outer: EGG,
        inside:
          dots(
            [
              [92, 52, 8],
              [142, 46, 6],
              [166, 70, 5],
              [70, 82, 5],
              [196, 116, 5],
              [44, 128, 6],
              [186, 158, 4],
            ],
            light,
          ) + shine('M58 90 Q66 64 90 48', w),
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${pink}"/>` +
      [
        [110, 194],
        [130, 194],
        [102, 205],
        [120, 205],
        [138, 205],
      ]
        .map(
          ([x, y]) =>
            `<circle cx="${x}" cy="${y}" r="3.4" fill="#FCD3D9" stroke="#D95F75" stroke-width="${n(w * 0.3)}"/>`,
        )
        .join('') +
      `<path d="M20 214 Q32 208 44 214 Q56 220 68 214 Q80 208 92 214 Q104 220 116 214 Q128 208 140 214 Q152 220 164 214 Q176 208 188 214 Q200 220 212 214" fill="none" stroke="#D95F75" stroke-width="${n(w * 0.45)}"/>`,
  }
}

function celengan(): Art {
  const pink = '#F9B8C8'
  const deep = '#F28AA0'
  return {
    sleeve: pink,
    hood: (ink, w) =>
      hood(ink, w, pink, {
        back:
          `<path d="M62 72 C50 62 42 46 44 30 C56 30 78 40 94 52 Z" fill="${pink}" ${line(ink, w)}/>` +
          `<path d="M65 61 C57 55 52 45 52 37 C62 38 74 44 84 51 Z" fill="${deep}"/>` +
          `<path d="M178 72 C190 62 198 46 196 30 C184 30 162 40 146 52 Z" fill="${pink}" ${line(ink, w)}/>` +
          `<path d="M175 61 C183 55 188 45 188 37 C178 38 166 44 156 51 Z" fill="${deep}"/>` +
          `<path d="M109 47 A11 11 0 0 1 131 47 Z" fill="#F5B72E" ${line(ink, w * 0.7)}/>` +
          `<path d="M114 41 Q120 37 126 41" fill="none" stroke="#FFE28A" stroke-width="${n(w * 0.5)}" stroke-linecap="round"/>`,
        inside:
          `<rect x="106" y="45" width="28" height="6" rx="3" fill="#8A4A5A"/>` +
          shine('M58 92 Q66 72 84 62', w),
        front:
          `<ellipse cx="120" cy="73" rx="14" ry="9.5" fill="#F59AB0" ${line(ink, w * 0.7)}/>` +
          `<ellipse cx="115" cy="73" rx="2.4" ry="3.4" fill="#C96A84"/><ellipse cx="125" cy="73" rx="2.4" ry="3.4" fill="#C96A84"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${pink}"/><ellipse cx="120" cy="203" rx="22" ry="17" fill="#FCD3DD"/>` +
      band(213, '#E58BA2', ink, w),
  }
}

function jamWeker(): Art {
  const mint = '#7CCFDE'
  const gold = '#F5B72E'
  return {
    sleeve: mint,
    hood: (ink, w) => {
      const ticks = Array.from({ length: 12 }, (_, i) => {
        const angle = (i * Math.PI) / 6
        const long = i % 3 === 0
        const r1 = 6
        const r2 = long ? 13 : 10.5
        const x1 = OPEN.cx + (OPEN.rx + r1) * Math.sin(angle)
        const y1 = OPEN.cy - (OPEN.ry + r1) * Math.cos(angle)
        const x2 = OPEN.cx + (OPEN.rx + r2) * Math.sin(angle)
        const y2 = OPEN.cy - (OPEN.ry + r2) * Math.cos(angle)
        return `<path d="M${n(x1)} ${n(y1)} L${n(x2)} ${n(y2)}" stroke="${ink}" stroke-width="${n(w * (long ? 0.8 : 0.55))}" stroke-linecap="round"/>`
      }).join('')
      const bell = (x: number, rot: number) =>
        `<g transform="rotate(${rot} ${x} 46)"><path d="M${x - 17} 52 C${x - 17} 30 ${x + 17} 30 ${x + 17} 52 Z" fill="${gold}" ${line(ink, w * 0.85)}/>` +
        `<path d="M${x - 9} 40 Q${x - 4} 34 ${x + 2} 34" fill="none" stroke="#FFE28A" stroke-width="${n(w * 0.6)}" stroke-linecap="round"/></g>`
      return hood(ink, w, mint, {
        back:
          bell(78, -22) +
          bell(162, 22) +
          `<path d="M120 44 V32" stroke="${ink}" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/>` +
          `<circle cx="120" cy="29" r="4.5" fill="${gold}" ${line(ink, w * 0.6)}/>`,
        inside: ticks + shine('M58 92 Q66 72 84 62', w),
      })
    },
    body: (ink, w) =>
      `<rect ${FILL} fill="${mint}"/>` +
      `<circle cx="120" cy="200" r="11" fill="#FFFFFF" ${line(ink, w * 0.6)}/>` +
      `<path d="M120 200 L114 194 M120 200 L127 195" stroke="${ink}" stroke-width="${n(w * 0.5)}" stroke-linecap="round"/>` +
      `<circle cx="120" cy="200" r="1.6" fill="#E5484D"/>` +
      band(213, gold, ink, w),
  }
}

function katak(): Art {
  const green = '#8DCB6B'
  const dark = '#72B553'
  return {
    sleeve: green,
    hood: (ink, w) =>
      hood(ink, w, green, {
        back:
          `<circle cx="84" cy="44" r="20" fill="${green}" ${line(ink, w)}/>` +
          `<circle cx="156" cy="44" r="20" fill="${green}" ${line(ink, w)}/>`,
        inside:
          dots(
            [
              [46, 118, 5],
              [192, 114, 6],
              [54, 150, 4],
              [186, 152, 4.5],
              [150, 66, 3.5],
            ],
            dark,
          ) + shine('M58 92 Q66 74 80 66', w),
        front: [84, 156]
          .map(
            (x) =>
              `<circle cx="${x}" cy="41" r="12.5" fill="#FFFFFF" ${line(ink, w * 0.7)}/>` +
              `<circle cx="${x + 1.5}" cy="42.5" r="6.8" fill="#2B2427"/>` +
              `<circle cx="${x - 0.5}" cy="39.8" r="2.4" fill="#FFFFFF"/>`,
          )
          .join(''),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${green}"/><ellipse cx="120" cy="204" rx="23" ry="19" fill="#E9F5C9"/>` +
      band(213, dark, ink, w),
  }
}

function kue(): Art {
  const cream = '#FFF4E6'
  const pink = '#FFB1C6'
  const frost =
    'M34 110 C34 68 74 38 120 38 C166 38 206 68 206 110 C206 122 199 128 193 123 C188 119 190 106 182 100 ' +
    'C178 97 176 104 172 104 C166 104 168 92 160 86 C150 80 140 80 120 80 C100 80 90 80 80 86 ' +
    'C72 92 74 104 68 104 C64 104 62 97 58 100 C50 106 52 119 47 123 C41 128 34 122 34 110 Z'
  const berry = (x: number, y: number, ink: string, w: number) =>
    `<path d="M${x} ${y - 9} C${x + 7} ${y - 9} ${x + 10} ${y - 3} ${x + 9} ${y + 2} C${x + 8} ${y + 8} ${x + 2} ${y + 12} ${x} ${y + 13} ` +
    `C${x - 2} ${y + 12} ${x - 8} ${y + 8} ${x - 9} ${y + 2} C${x - 10} ${y - 3} ${x - 7} ${y - 9} ${x} ${y - 9} Z" fill="#E5484D" ${line(ink, w * 0.7)}/>` +
    (
      [
        [-4, 0],
        [3, -2],
        [0, 5],
        [4, 4],
        [-3, 7],
      ] as const
    )
      .map(([dx, dy]) => `<ellipse cx="${x + dx}" cy="${y + dy}" rx="1" ry="1.5" fill="#FFE28A"/>`)
      .join('') +
    `<path d="M${x - 7} ${y - 9} Q${x} ${y - 15} ${x + 7} ${y - 9} Q${x} ${y - 6} ${x - 7} ${y - 9} Z" fill="#5BAA4A" ${line(ink, w * 0.55)}/>`
  const sprinkles: [number, number, number, string][] = [
    [92, 58, 30, '#F5B72E'],
    [108, 48, -20, '#4A6CD4'],
    [138, 50, 40, '#35B26A'],
    [156, 62, -35, '#F5B72E'],
    [72, 74, -10, '#4A6CD4'],
    [170, 80, 20, '#FFFFFF'],
    [124, 64, 70, '#FFFFFF'],
    [54, 92, 50, '#35B26A'],
    [188, 92, -50, '#4A6CD4'],
  ]
  return {
    sleeve: cream,
    hood: (ink, w) =>
      hood(ink, w, cream, {
        inside:
          `<path d="${frost}" fill="${pink}" ${line(ink, w * 0.8)}/>` +
          sprinkles
            .map(
              ([x, y, r, c]) =>
                `<rect x="${x - 3.5}" y="${y - 1.3}" width="7" height="2.6" rx="1.3" transform="rotate(${r} ${x} ${y})" fill="${c}"/>`,
            )
            .join(''),
        front:
          `<rect x="114" y="27" width="12" height="16" rx="3" fill="#A9BCF5" ${line(ink, w * 0.7)}/>` +
          `<path d="M115 33 L125 29 M115 40 L125 36" stroke="#FFFFFF" stroke-width="${n(w * 0.55)}" stroke-linecap="round"/>` +
          `<path d="M120 16 C125 21 125 25 120 27 C115 25 115 21 120 16 Z" fill="#F5B72E" ${line(ink, w * 0.55)}/>` +
          `<path d="M120 20 C122 22.5 122 24 120 25 C118 24 118 22.5 120 20 Z" fill="#FFE28A"/>` +
          berry(88, 50, ink, w) +
          berry(152, 50, ink, w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="#FFE6B8"/><rect x="20" y="190" width="200" height="7" fill="${pink}"/>` +
      `<rect x="20" y="204" width="200" height="6" fill="#FFFFFF"/>` +
      `<path d="M20 190 H220 M20 197 H220 M20 204 H220 M20 210 H220" stroke="${ink}" stroke-width="${n(w * 0.3)}" opacity=".35"/>`,
  }
}

function bebek(): Art {
  const yellow = '#FFE066'
  const orange = '#F59A3C'
  return {
    sleeve: yellow,
    hood: (ink, w) =>
      hood(ink, w, yellow, {
        back:
          `<path d="M120 46 C112 34 118 22 128 27 C124 31 123 38 120 46 Z" fill="${yellow}" ${line(ink, w * 0.8)}/>` +
          `<path d="M118 46 C106 40 104 30 112 28 C113 34 115 40 118 46 Z" fill="${yellow}" ${line(ink, w * 0.8)}/>`,
        inside: shine('M58 92 Q66 72 84 62', w),
        front:
          `<path d="M100 74 C104 63 136 63 140 74 C136 85 104 85 100 74 Z" fill="${orange}" ${line(ink, w * 0.75)}/>` +
          `<path d="M103 74 Q120 79 137 74" fill="none" stroke="#D9782A" stroke-width="${n(w * 0.5)}" stroke-linecap="round"/>` +
          `<ellipse cx="113" cy="69.5" rx="2" ry="1.3" fill="#FFFFFF" opacity=".7"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${yellow}"/><ellipse cx="120" cy="204" rx="22" ry="18" fill="#FFF2B0"/>` +
      band(213, orange, ink, w),
  }
}

function dino(): Art {
  const teal = '#6CC9A8'
  const spikes: [number, number, number, number][] = [
    [64, 58, -1, -1.15],
    [92, 46, -0.45, -1],
    [120, 42, 0, -1],
    [148, 46, 0.45, -1],
    [176, 58, 1, -1.15],
  ]
  return {
    sleeve: teal,
    tail: teal,
    hood: (ink, w) => {
      const back = spikes
        .map(([x, y, nx0, ny0]) => {
          const length = Math.hypot(nx0, ny0)
          const nx = nx0 / length
          const ny = ny0 / length
          const tx = -ny
          const ty = nx
          const tip = [x + nx * 22, y + ny * 22]
          return (
            `<path d="M${n(x + tx * 12)} ${n(y + ty * 12)} L${n(tip[0]! + tx * 4)} ${n(tip[1]! + ty * 4)} ` +
            `Q${n(tip[0]! + nx * 3)} ${n(tip[1]! + ny * 3)} ${n(tip[0]! - tx * 4)} ${n(tip[1]! - ty * 4)} ` +
            `L${n(x - tx * 12)} ${n(y - ty * 12)} Z" fill="#F8C85A" ${line(ink, w * 0.85)}/>`
          )
        })
        .join('')
      const teeth = [100, 113.5, 126.5, 140]
        .map(
          (x) =>
            `<path d="M${x - 6} ${n(openTop(x - 6) - 1.5)} L${x} ${n(openTop(x) + 8)} L${x + 6} ${n(openTop(x + 6) - 1.5)} Z" fill="#FFFFFF" ${line(ink, w * 0.55)}/>`,
        )
        .join('')
      return hood(ink, w, teal, {
        back,
        inside:
          shine('M58 92 Q66 72 84 62', w) +
          dots(
            [
              [48, 124, 5],
              [194, 120, 5.5],
              [56, 152, 3.5],
              [186, 154, 4],
            ],
            '#5AB494',
          ),
        front: teeth,
      })
    },
    body: (_ink, w) =>
      `<rect ${FILL} fill="${teal}"/>` +
      `<path d="M100 184 Q120 178 140 184 L142 214 Q120 220 98 214 Z" fill="#DDF5EA"/>` +
      `<path d="M100 194 Q120 189 140 194 M99 204 Q120 199 141 204" fill="none" stroke="#B8E6D3" stroke-width="${n(w * 0.5)}" stroke-linecap="round"/>`,
  }
}

function daruma(): Art {
  const red = '#E04646'
  const gold = '#F5B72E'
  return {
    sleeve: red,
    hood: (ink, w) =>
      hood(ink, w, red, {
        outer: EGG,
        rim: gold,
        inside:
          [
            'M40 104 Q34 120 44 132 Q52 140 46 150',
            'M200 104 Q206 120 196 132 Q188 140 194 150',
            'M52 168 Q66 178 82 176',
            'M188 168 Q174 178 158 176',
          ]
            .map(
              (d) =>
                `<path d="${d}" fill="none" stroke="${gold}" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/>`,
            )
            .join('') +
          `<circle cx="120" cy="58" r="13" fill="${gold}" ${line(ink, w * 0.6)}/>` +
          `<circle cx="120" cy="58" r="7" fill="none" stroke="${red}" stroke-width="${n(w * 0.6)}"/>` +
          `<circle cx="120" cy="58" r="2.5" fill="${red}"/>` +
          shine('M56 86 Q66 62 90 48', w),
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${red}"/>` +
      `<path d="M98 214 Q120 222 142 214" fill="none" stroke="${gold}" stroke-width="${n(w * 0.7)}" stroke-linecap="round"/>` +
      `<circle cx="120" cy="198" r="9" fill="none" stroke="${gold}" stroke-width="${n(w * 0.7)}"/>` +
      `<path d="M115 198 Q120 192 125 198 Q120 204 115 198 Z" fill="${gold}"/>` +
      `<path d="M20 214 H220" stroke="#B82F33" stroke-width="${n(w * 0.4)}"/>`,
  }
}

function yukata(): Art {
  const indigo = '#3550B0'
  const cord = '#F5B72E'
  const flowers = [
    [86, 192],
    [152, 196],
    [98, 214],
    [144, 214],
    [82, 206],
    [156, 184],
  ]
    .map(
      ([x, y]) =>
        (
          [
            [0, -2.6],
            [2.5, -0.8],
            [1.6, 2.2],
            [-1.6, 2.2],
            [-2.5, -0.8],
          ] as const
        )
          .map(([dx, dy]) => `<circle cx="${x! + dx}" cy="${y! + dy}" r="2" fill="#FFFFFF"/>`)
          .join('') + `<circle cx="${x}" cy="${y}" r="1.2" fill="${cord}"/>`,
    )
    .join('')
  return {
    sleeve: indigo,
    body: (ink, w) =>
      `<rect ${FILL} fill="${indigo}"/>${flowers}` +
      `<path d="M100 176 L121 199 L141 176" fill="none" stroke="#FFFFFF" stroke-width="${n(w * 1.5)}" stroke-linejoin="round"/>` +
      `<path d="M92 176 L121 204 M148 176 L118 203" fill="none" stroke="#22357E" stroke-width="${n(w * 1.4)}" stroke-linecap="round"/>` +
      `<rect x="20" y="201" width="200" height="10" fill="#F28AA0"/>` +
      `<path d="M20 206 H220" stroke="${cord}" stroke-width="${n(w * 0.5)}"/>` +
      `<path d="M20 201 H220 M20 211 H220" stroke="${ink}" stroke-width="${n(w * 0.4)}"/>` +
      band(216, '#C98F4E', ink, w),
  }
}

function samurai(): Art {
  const lacquer = '#2A2D45'
  const crimson = '#D0343C'
  const deep = '#8E1F2A'
  const gold = '#F2C14E'
  const outer =
    'M32 112 C32 62 70 32 120 32 C170 32 208 62 208 112 C210 132 212 148 210 162 ' +
    'C206 180 168 188 120 188 C72 188 34 180 30 162 C28 148 30 132 32 112 Z'
  const bowl =
    'M14 118 C14 70 60 26 120 26 C180 26 226 70 226 118 C190 100 160 90 120 90 C80 90 50 100 14 118 Z'
  const lame = (y: number) => `M10 ${y + 12} Q120 ${y - 22} 230 ${y + 12}`
  const ribs = [40, 62, 88, 152, 178, 200]
  // Fukigaeshi: sayap di kiri dan kanan helm yang melipat ke luar.
  const flap = (ink: string, w: number, mirror: boolean) => {
    const d =
      'M63 100 C57 88 43 84 32 88 C25 92 25 104 28 113 C32 123 42 128 52 125 C58 121 62 114 63 108 Z'
    const g = mirror ? ' transform="matrix(-1 0 0 1 240 0)"' : ''
    return (
      `<g${g}><path d="${d}" fill="${crimson}" ${line(ink, w * 0.85)}/>` +
      `<path d="${d}" fill="none" stroke="${gold}" stroke-width="${n(w * 0.7)}" transform="translate(45 106) scale(.74) translate(-45 -106)"/>` +
      `${pawMon(44.5, 106.5, 12, gold)}</g>`
    )
  }
  return {
    sleeve: crimson,
    hood: (ink, w) =>
      hood(ink, w, crimson, {
        outer,
        inside:
          [118, 136, 154, 172]
            .map(
              (y) =>
                `<path d="${lame(y)}" fill="none" stroke="${deep}" stroke-width="${n(w * 0.55)}"/>` +
                stitches(lame(y + 9), gold, w),
            )
            .join('') +
          `<path d="${bowl}" fill="${lacquer}" ${line(ink, w * 0.7)}/>` +
          ribs
            .map(
              (x) =>
                `<path d="M120 34 Q${x} 40 ${x} ${x < 120 ? 108 - (x - 40) * 0.2 : 108 - (200 - x) * 0.2}" fill="none" stroke="#5A5F86" stroke-width="${n(w * 0.45)}"/>`,
            )
            .join('') +
          shine('M58 78 Q68 56 92 44', w) +
          `<path d="M33 164 C42 177 78 183 120 183 C162 183 198 177 207 164" fill="none" stroke="${gold}" stroke-width="${n(w * 0.7)}"/>` +
          `<circle cx="120" cy="36" r="4.5" fill="${gold}" ${line(ink, w * 0.5)}/>`,
        front:
          flap(ink, w, false) +
          flap(ink, w, true) +
          `<path d="M48 104 C70 80 170 80 192 104 C170 92 70 92 48 104 Z" fill="${lacquer}" ${line(ink, w * 0.8)}/>` +
          `<path d="M56 100 C78 90 162 90 184 100" fill="none" stroke="${gold}" stroke-width="${n(w * 0.5)}" stroke-linecap="round"/>` +
          // Maedate: bulan sabit emas dengan lambang paw di tengahnya.
          `<path d="M44 24 C68 94 172 94 196 24 C166 68 74 68 44 24 Z" fill="${gold}" ${line(ink, w * 0.8)}/>` +
          `<path d="M58 40 C78 68 100 74 112 75" fill="none" stroke="#FFF3C4" stroke-width="${n(w * 0.6)}" stroke-linecap="round"/>` +
          `<circle cx="120" cy="72" r="12" fill="${lacquer}" ${line(ink, w * 0.7)}/>` +
          `<circle cx="120" cy="72" r="9.2" fill="none" stroke="${gold}" stroke-width="${n(w * 0.45)}"/>` +
          pawMon(120, 72.5, 12, gold),
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${lacquer}"/>` +
      `<path d="M20 204 Q120 212 220 204 V240 H20 Z" fill="${crimson}"/>` +
      `<path d="M97 209 V240 M120 211 V240 M143 209 V240" stroke="${deep}" stroke-width="${n(w * 0.45)}"/>` +
      stitches('M20 215 Q120 223 220 215', gold, w) +
      `<path d="M20 204 Q120 212 220 204" fill="none" stroke="${gold}" stroke-width="${n(w * 0.8)}"/>` +
      `<path d="M78 188 Q120 196 162 188" fill="none" stroke="#5A5F86" stroke-width="${n(w * 0.45)}"/>` +
      pawMon(120, 197, 12, gold),
  }
}

/** Ujung tudung yang bergerigi lembut, seperti adonan tempura atau bulu. */
function bumpy(
  count: number,
  radius: number,
  fill: string,
  ink: string,
  w: number,
  outlineOnly = false,
) {
  return Array.from({ length: count }, (_, i) => {
    const angle = ((200 - (i * 220) / (count - 1)) * Math.PI) / 180
    const x = n(120 + 80 * Math.cos(angle))
    const y = n(124 - 76 * Math.sin(angle))
    return outlineOnly
      ? `<circle cx="${x}" cy="${y}" r="${radius}" fill="${fill}" ${line(ink, w * 2)}/>`
      : `<circle cx="${x}" cy="${y}" r="${radius}" fill="${fill}"/>`
  }).join('')
}

function shinkansen(): Art {
  const white = '#F7F9FC'
  const blue = '#2F5BB7'
  const glass = '#28324A'
  const window = (mirror: boolean) =>
    `<path d="M56 92 Q70 62 113 54 L114 76 Q84 78 64 100 Z" fill="${glass}"${mirror ? ' transform="matrix(-1 0 0 1 240 0)"' : ''}/>`
  return {
    sleeve: white,
    tail: blue,
    hood: (ink, w) =>
      hood(ink, w, white, {
        outer: EGG,
        inside:
          window(false) +
          window(true) +
          `<path d="M56 92 Q70 62 113 54 L114 76 Q84 78 64 100 Z M184 92 Q170 62 127 54 L126 76 Q156 78 176 100 Z" fill="none" ${line(ink, w * 0.55)}/>` +
          `<path d="M72 80 Q84 66 102 61" fill="none" stroke="#7E90B8" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/>` +
          `<path d="M24 140 Q36 182 120 190 Q204 182 216 140" fill="none" stroke="${blue}" stroke-width="${n(w * 3.2)}"/>` +
          `<path d="M28 128 Q40 168 120 176 Q200 168 212 128" fill="none" stroke="${blue}" stroke-width="${n(w * 0.7)}"/>` +
          shine('M46 120 Q44 104 50 92', w),
        front:
          `<circle cx="120" cy="38" r="7.5" fill="#FFFFFF" ${line(ink, w * 0.6)}/>` +
          `<circle cx="120" cy="38" r="3.4" fill="#FFE28A"/>` +
          `<ellipse cx="44" cy="154" rx="7" ry="5" fill="#FFE28A" ${line(ink, w * 0.5)} transform="rotate(-35 44 154)"/>` +
          `<ellipse cx="196" cy="154" rx="7" ry="5" fill="#FFE28A" ${line(ink, w * 0.5)} transform="rotate(35 196 154)"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<rect x="20" y="196" width="200" height="9" fill="${blue}"/>` +
      `<path d="M20 196 H220 M20 205 H220" stroke="${ink}" stroke-width="${n(w * 0.35)}"/>` +
      `<rect x="20" y="209" width="200" height="3.5" fill="${blue}"/>` +
      `<rect x="104" y="181" width="13" height="10" rx="2.5" fill="${glass}"/><rect x="123" y="181" width="13" height="10" rx="2.5" fill="${glass}"/>`,
  }
}

function tempura(): Art {
  const batter = '#F2B45A'
  const crumb = '#D98F35'
  const shrimp = '#F0643C'
  const crumbs = (spots: [number, number, number][]) =>
    spots
      .map(
        ([x, y, r]) =>
          `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${n(r * 0.7)}" transform="rotate(${(x * 7) % 60} ${x} ${y})" fill="${crumb}"/>`,
      )
      .join('')
  return {
    sleeve: batter,
    hood: (ink, w) =>
      hood(ink, w, batter, {
        custom:
          bumpy(15, 13, batter, ink, w, true) +
          `<path d="${ROUND}" fill="${batter}" ${line(ink, w)}/>` +
          bumpy(15, 13, batter, ink, w) +
          crumbs([
            [84, 60, 4],
            [150, 56, 3.5],
            [116, 52, 3],
            [60, 92, 3.5],
            [182, 90, 4],
            [44, 140, 3],
            [198, 136, 3.5],
            [52, 170, 3],
            [190, 168, 3],
          ]) +
          shine('M58 96 Q66 74 86 60', w),
        back:
          `<path d="M120 52 C110 36 98 22 90 8 C104 10 114 18 120 26 C126 18 136 10 150 8 C142 22 130 36 120 52 Z" fill="${shrimp}" ${line(ink, w * 0.85)}/>` +
          `<path d="M120 46 V22 M110 40 L100 20 M130 40 L140 20" stroke="#C94428" stroke-width="${n(w * 0.45)}" stroke-linecap="round"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${batter}"/>` +
      crumbs([
        [100, 190, 3],
        [134, 186, 3.5],
        [118, 200, 3],
        [146, 204, 3],
        [92, 208, 3.5],
      ]) +
      `<path d="M20 214 H220" stroke="${crumb}" stroke-width="${n(w * 0.6)}"/>` +
      `<path d="M20 214 H220" stroke="${ink}" stroke-width="${n(w * 0.25)}" opacity=".4"/>`,
  }
}

function ayam(): Art {
  const white = '#FFFFFF'
  const red = '#E5484D'
  const beak = '#F5B72E'
  return {
    sleeve: white,
    tail: '#F08C3A',
    hood: (ink, w) =>
      hood(ink, w, white, {
        back:
          `<path d="M92 52 C84 34 96 24 106 32 C106 14 126 12 128 30 C134 14 154 18 150 36 C162 30 170 44 158 54 Z" fill="${red}" ${line(ink, w * 0.85)}/>` +
          `<path d="M104 38 Q108 32 114 33" fill="none" stroke="#F58E92" stroke-width="${n(w * 0.6)}" stroke-linecap="round"/>`,
        inside:
          `<path d="M40 118 Q44 100 52 92 M200 118 Q196 100 188 92" fill="none" stroke="#EDE6DA" stroke-width="${n(w * 0.7)}" stroke-linecap="round"/>` +
          shine('M58 96 Q66 74 86 62', w),
        front:
          `<path d="M110 79 Q120 74 130 79 L121 94 Q120 96 119 94 Z" fill="${beak}" ${line(ink, w * 0.7)}/>` +
          `<path d="M113 82 Q120 79 127 82" fill="none" stroke="#FFE28A" stroke-width="${n(w * 0.45)}" stroke-linecap="round"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      [96, 112, 128, 144]
        .map(
          (x) =>
            `<path d="M${x - 8} 192 Q${x} 202 ${x + 8} 192" fill="none" stroke="#F3C46B" stroke-width="${n(w * 0.7)}" stroke-linecap="round"/>`,
        )
        .join('') +
      `<path d="M104 205 Q112 215 120 205 Q128 215 136 205" fill="none" stroke="#F3C46B" stroke-width="${n(w * 0.7)}" stroke-linecap="round"/>` +
      band(214, '#F08C3A', ink, w),
  }
}

function panda(): Art {
  const white = '#FFFFFF'
  const black = '#2B2427'
  return {
    sleeve: black,
    tail: white,
    hood: (ink, w) =>
      hood(ink, w, white, {
        back:
          `<circle cx="66" cy="58" r="21" fill="${black}" ${line(ink, w)}/>` +
          `<circle cx="174" cy="58" r="21" fill="${black}" ${line(ink, w)}/>` +
          `<circle cx="62" cy="54" r="5" fill="#5A5155"/><circle cx="170" cy="54" r="5" fill="#5A5155"/>`,
        inside: shine('M58 96 Q66 74 86 62', w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<path d="M20 176 H220 V191 Q120 199 20 191 Z" fill="${black}"/>` +
      `<path d="M20 207 Q120 199 220 207 V240 H20 Z" fill="${black}"/>` +
      `<ellipse cx="120" cy="199" rx="8" ry="5" fill="#9BCB6B" ${line(ink, w * 0.4)}/>` +
      `<path d="M114 199 H126" stroke="#6FA34A" stroke-width="${n(w * 0.35)}"/>`,
  }
}

function stroberi(): Art {
  const red = '#E5484D'
  const seed = '#FFE28A'
  const leaf = '#4E9A44'
  const seeds = (spots: [number, number][]) =>
    spots
      .map(
        ([x, y]) =>
          `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="3.4" fill="${seed}" transform="rotate(${x < 120 ? 15 : -15} ${x} ${y})"/>`,
      )
      .join('')
  const crown = (ink: string, w: number) =>
    Array.from({ length: 5 }, (_, i) => {
      const angle = -90 + (i - 2) * 38
      const at = (r: number, a: number) =>
        `${n(120 + r * Math.cos((a * Math.PI) / 180))} ${n(46 + r * Math.sin((a * Math.PI) / 180))}`
      return `<path d="M120 46 Q${at(40, angle - 14)} ${at(58, angle)} Q${at(40, angle + 14)} 120 46 Z" fill="${leaf}" ${line(ink, w * 0.7)}/>`
    }).join('')
  return {
    sleeve: red,
    hood: (ink, w) =>
      hood(ink, w, red, {
        outer: EGG,
        inside:
          seeds([
            [80, 70],
            [104, 58],
            [136, 58],
            [160, 70],
            [56, 100],
            [184, 100],
            [44, 132],
            [196, 132],
            [54, 164],
            [186, 164],
            [120, 44],
          ]) + shine('M58 96 Q66 74 86 60', w),
        back: crown(ink, w),
        front: `<path d="M120 40 Q122 28 130 22" fill="none" stroke="${leaf}" stroke-width="${n(w * 1.1)}" stroke-linecap="round"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${red}"/>` +
      seeds([
        [98, 196],
        [118, 190],
        [138, 196],
        [108, 208],
        [130, 208],
      ]) +
      `<path d="M20 178 H220 V184 L208 192 L196 184 L184 192 L172 184 L160 192 L148 184 L136 192 L124 184 L112 192 L100 184 L88 192 L76 184 L64 192 L52 184 L40 192 L28 184 L20 188 Z" fill="${leaf}"/>` +
      `<path d="M20 188 L28 184 L40 192 L52 184 L64 192 L76 184 L88 192 L100 184 L112 192 L124 184 L136 192 L148 184 L160 192 L172 184 L184 192 L196 184 L208 192 L220 184" fill="none" stroke="${ink}" stroke-width="${n(w * 0.4)}" stroke-linejoin="round"/>`,
  }
}

function burungHantu(): Art {
  const brown = '#A97C50'
  const light = '#E9D3B0'
  const dark = '#7A5634'
  const scallops = (y: number, from: number, to: number, color: string, w: number) =>
    Array.from({ length: Math.floor((to - from) / 14) + 1 }, (_, i) => {
      const x = from + i * 14
      return `<path d="M${x - 7} ${y} Q${x} ${y + 8} ${x + 7} ${y}" fill="none" stroke="${color}" stroke-width="${n(w * 0.6)}" stroke-linecap="round"/>`
    }).join('')
  return {
    sleeve: brown,
    tail: dark,
    hood: (ink, w) =>
      hood(ink, w, brown, {
        back:
          `<path d="M50 84 L40 30 Q42 24 48 28 L92 58 Z" fill="${brown}" ${line(ink, w)}/>` +
          `<path d="M190 84 L200 30 Q198 24 192 28 L148 58 Z" fill="${brown}" ${line(ink, w)}/>` +
          `<path d="M52 70 L46 38 L76 58 Z M188 70 L194 38 L164 58 Z" fill="${dark}"/>`,
        inside:
          scallops(60, 90, 150, dark, w) +
          scallops(72, 76, 164, dark, w) +
          shine('M50 120 Q48 140 54 160', w),
        front:
          [94, 146]
            .map(
              (x) =>
                `<circle cx="${x}" cy="66" r="17" fill="${light}" ${line(ink, w * 0.7)}/>` +
                `<circle cx="${x}" cy="67" r="10" fill="#F5B72E"/>` +
                `<circle cx="${x}" cy="67" r="6" fill="#2B2427"/>` +
                `<circle cx="${x - 2.4}" cy="64.4" r="2.2" fill="#FFFFFF"/>`,
            )
            .join('') +
          `<path d="M114 78 L126 78 L120 90 Z" fill="#F5B72E" ${line(ink, w * 0.6)}/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${brown}"/>` +
      `<ellipse cx="120" cy="204" rx="30" ry="26" fill="${light}"/>` +
      scallops(188, 100, 140, '#C9A97E', w) +
      scallops(198, 94, 146, '#C9A97E', w) +
      scallops(208, 100, 140, '#C9A97E', w) +
      `<path d="M20 216 H220" stroke="${ink}" stroke-width="${n(w * 0.3)}" opacity=".35"/>`,
  }
}

function shiba(): Art {
  const tan = '#E8A458'
  const cream = '#FFF1DC'
  const inner = '#F6C99A'
  return {
    sleeve: tan,
    tail: tan,
    hood: (ink, w) =>
      hood(ink, w, tan, {
        back:
          `<path d="M44 96 L52 34 Q55 24 64 29 L104 56 Z" fill="${tan}" ${line(ink, w)}/>` +
          `<path d="M55 78 L59 42 L88 58 Z" fill="${inner}"/>` +
          `<path d="M196 96 L188 34 Q185 24 176 29 L136 56 Z" fill="${tan}" ${line(ink, w)}/>` +
          `<path d="M185 78 L181 42 L152 58 Z" fill="${inner}"/>`,
        inside:
          `<ellipse cx="120" cy="186" rx="80" ry="30" fill="${cream}"/>` +
          `<ellipse cx="94" cy="76" rx="9" ry="5" fill="${cream}" transform="rotate(-12 94 76)"/>` +
          `<ellipse cx="146" cy="76" rx="9" ry="5" fill="${cream}" transform="rotate(12 146 76)"/>` +
          shine('M58 96 Q66 74 86 62', w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${tan}"/>` +
      `<ellipse cx="120" cy="204" rx="26" ry="24" fill="${cream}"/>` +
      `<rect x="20" y="182" width="200" height="6" fill="#E5484D"/>` +
      `<path d="M20 182 H220 M20 188 H220" stroke="${ink}" stroke-width="${n(w * 0.35)}"/>` +
      `<circle cx="120" cy="193" r="4.2" fill="#F5B72E" ${line(ink, w * 0.45)}/>`,
  }
}

function kotakPos(): Art {
  const red = '#E0383E'
  const dark = '#A82329'
  const box = 'M34 186 L34 100 C34 58 72 38 120 38 C168 38 206 58 206 100 L206 186 Z'
  const mark = (x: number, y: number, s: number, color: string, w: number) =>
    `<path d="M${x - 7 * s} ${y - 6 * s} H${x + 7 * s} M${x - 7 * s} ${y - 1 * s} H${x + 7 * s} M${x} ${y - 1 * s} V${y + 8 * s}" fill="none" stroke="${color}" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/>`
  return {
    sleeve: red,
    hood: (ink, w) =>
      hood(ink, w, red, {
        outer: box,
        inside:
          `<rect x="86" y="56" width="68" height="11" rx="5" fill="${dark}" ${line(ink, w * 0.6)}/>` +
          `<path d="M90 61.5 H150" stroke="#2B2427" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/>` +
          `<path d="M34 100 C40 76 60 60 86 52" fill="none" stroke="${dark}" stroke-width="${n(w * 0.6)}"/>` +
          shine('M48 120 Q46 140 50 162', w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${red}"/>` +
      `<rect x="102" y="184" width="36" height="22" rx="4" fill="#FFFFFF" ${line(ink, w * 0.45)}/>` +
      mark(120, 195, 1.1, red, w) +
      `<rect x="20" y="212" width="200" height="30" fill="${dark}"/>` +
      `<path d="M20 212 H220" stroke="${ink}" stroke-width="${n(w * 0.45)}"/>`,
  }
}

function happi(): Art {
  const navy = '#2B3F8C'
  const red = '#D0343C'
  const white = '#FFFFFF'
  const waves = [180, 196]
    .map(
      (y) =>
        `<path d="M20 ${y} Q30 ${y - 6} 40 ${y} Q50 ${y + 6} 60 ${y} Q70 ${y - 6} 80 ${y} Q90 ${y + 6} 100 ${y} Q110 ${y - 6} 120 ${y} Q130 ${y + 6} 140 ${y} Q150 ${y - 6} 160 ${y} Q170 ${y + 6} 180 ${y} Q190 ${y - 6} 200 ${y} Q210 ${y + 6} 220 ${y}" fill="none" stroke="#3E57B0" stroke-width="2"/>`,
    )
    .join('')
  const band = 'M47 94 Q120 52 193 94'
  return {
    sleeve: navy,
    crown: (ink, w) =>
      `<path d="${band}" fill="none" stroke="${ink}" stroke-width="${n(w * 4.6)}" stroke-linecap="round"/>` +
      `<path d="${band}" fill="none" stroke="${white}" stroke-width="${n(w * 3)}" stroke-linecap="round"/>` +
      `<path d="${band}" fill="none" stroke="${red}" stroke-width="${n(w * 1.2)}" stroke-dasharray="5 6" stroke-linecap="round"/>` +
      `<path d="M182 84 C196 76 208 82 210 92 C200 90 194 94 190 100 Z" fill="${white}" ${line(ink, w * 0.6)}/>` +
      `<path d="M184 90 C194 98 196 110 190 118 C186 110 180 104 176 100 Z" fill="${white}" ${line(ink, w * 0.6)}/>` +
      `<circle cx="184" cy="88" r="6.5" fill="${red}" ${line(ink, w * 0.6)}/>`,
    body: (ink, w) =>
      `<rect ${FILL} fill="${navy}"/>${waves}` +
      `<path d="M98 176 L120 202 L142 176" fill="none" stroke="${white}" stroke-width="${n(w * 2.6)}" stroke-linejoin="round"/>` +
      `<path d="M98 176 L120 202 L142 176" fill="none" stroke="${red}" stroke-width="${n(w * 1.1)}" stroke-linejoin="round"/>` +
      `<circle cx="140" cy="200" r="7.5" fill="${white}" ${line(ink, w * 0.4)}/>` +
      pawMon(140, 200.5, 9, red) +
      `<rect x="20" y="208" width="200" height="7" fill="${red}"/>` +
      `<path d="M20 208 H220 M20 215 H220" stroke="${ink}" stroke-width="${n(w * 0.35)}"/>` +
      `<path d="M20 211.5 H220" stroke="${white}" stroke-width="${n(w * 0.45)}" stroke-dasharray="3 4"/>`,
  }
}

/** Bercak bulat tak beraturan, untuk motif jerapah, sapi, atau rusa. */
function blob(x: number, y: number, s: number, fill: string) {
  return (
    `<path d="M${n(x - s)} ${n(y - s * 0.6)} Q${n(x)} ${n(y - s * 1.15)} ${n(x + s)} ${n(y - s * 0.5)} ` +
    `Q${n(x + s * 1.2)} ${n(y + s * 0.4)} ${n(x + s * 0.3)} ${n(y + s * 0.9)} Q${n(x - s * 0.6)} ${n(y + s)} ` +
    `${n(x - s * 1.1)} ${n(y + s * 0.2)} Z" fill="${fill}"/>`
  )
}

/** Gambar yang sama di sisi kanan, dicerminkan terhadap garis tengah x = 120. */
const mirror = (markup: string) => `${markup}<g transform="matrix(-1 0 0 1 240 0)">${markup}</g>`

/** Telinga bulat (beruang, tanuki, koala, hamster). */
function roundEars(r: number, fill: string, inner: string, ink: string, w: number, y = 58) {
  return mirror(
    `<circle cx="64" cy="${y}" r="${r}" fill="${fill}" ${line(ink, w)}/>` +
      `<circle cx="${n(64 + r * 0.12)}" cy="${n(y + r * 0.12)}" r="${n(r * 0.55)}" fill="${inner}"/>`,
  )
}

/** Telinga runcing (rubah, harimau, rusa). */
function pointEars(fill: string, inner: string, ink: string, w: number, tall = 0) {
  return mirror(
    `<path d="M46 94 L54 ${32 - tall} Q57 ${22 - tall} 66 ${27 - tall} L104 56 Z" fill="${fill}" ${line(ink, w)}/>` +
      `<path d="M57 78 L61 ${42 - tall} L88 58 Z" fill="${inner}"/>`,
  )
}

function bunga(cx: number, cy: number, r: number, petal: string, center: string) {
  const petals = Array.from({ length: 5 }, (_, i) => {
    const a = -90 + i * 72
    const x = n(cx + r * 0.52 * Math.cos((a * Math.PI) / 180))
    const y = n(cy + r * 0.52 * Math.sin((a * Math.PI) / 180))
    return `<ellipse cx="${x}" cy="${y}" rx="${n(r * 0.42)}" ry="${n(r * 0.55)}" transform="rotate(${a + 90} ${x} ${y})" fill="${petal}"/>`
  }).join('')
  return `${petals}<circle cx="${cx}" cy="${cy}" r="${n(r * 0.24)}" fill="${center}"/>`
}

function jerapah(): Art {
  const yellow = '#F2C14E'
  const patch = '#B8742F'
  const horn = '#8A5A2B'
  const spots = (list: [number, number, number][]) =>
    list.map(([x, y, s]) => blob(x, y, s, patch)).join('')
  return {
    sleeve: yellow,
    tail: patch,
    hood: (ink, w) =>
      hood(ink, w, yellow, {
        back:
          mirror(
            `<path d="M98 54 L91 24" stroke="${ink}" stroke-width="${n(w * 4.4)}" stroke-linecap="round"/>` +
              `<path d="M98 54 L91 24" stroke="${yellow}" stroke-width="${n(w * 2.6)}" stroke-linecap="round"/>` +
              `<circle cx="90" cy="20" r="8" fill="${horn}" ${line(ink, w * 0.8)}/>`,
          ) +
          mirror(
            `<path d="M46 92 Q14 80 8 96 Q22 110 48 104 Z" fill="${yellow}" ${line(ink, w)}/>` +
              `<path d="M40 96 Q24 92 18 97 Q28 104 42 101 Z" fill="#F7D98B"/>`,
          ),
        inside:
          spots([
            [76, 68, 11],
            [120, 52, 9],
            [164, 68, 11],
            [46, 116, 9],
            [194, 116, 9],
            [52, 160, 10],
            [188, 160, 10],
            [100, 182, 8],
            [142, 182, 8],
          ]) + shine('M58 96 Q66 74 86 62', w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${yellow}"/>` +
      spots([
        [94, 190, 8],
        [140, 188, 9],
        [116, 206, 8],
        [86, 214, 7],
        [152, 212, 8],
      ]) +
      `<path d="M20 218 H220" stroke="${ink}" stroke-width="${n(w * 0.3)}" opacity=".35"/>`,
  }
}

function sakura(): Art {
  const pink = '#F7C3D1'
  const light = '#FCE2EA'
  const deep = '#E77F9C'
  const center = '#FFD36E'
  const big = Array.from({ length: 7 }, (_, i) => {
    const a = 195 - i * 35
    const x = n(120 + 92 * Math.cos((a * Math.PI) / 180))
    const y = n(120 - 86 * Math.sin((a * Math.PI) / 180))
    return [x, y, 90 - a] as const
  })
  return {
    sleeve: pink,
    hood: (ink, w) =>
      hood(ink, w, pink, {
        back: big
          .map(
            ([x, y, r]) =>
              `<path d="M${x} ${n(y + 30)} C${n(x - 26)} ${n(y + 10)} ${n(x - 20)} ${n(y - 24)} ${x} ${n(y - 20)} C${n(x + 20)} ${n(y - 24)} ${n(x + 26)} ${n(y + 10)} ${x} ${n(y + 30)} Z" fill="${light}" ${line(ink, w * 0.8)} transform="rotate(${r} ${x} ${y})"/>`,
          )
          .join(''),
        inside:
          bunga(80, 66, 16, light, center) +
          bunga(160, 66, 16, light, center) +
          bunga(120, 50, 12, '#FFFFFF', center) +
          bunga(46, 130, 12, light, center) +
          bunga(194, 130, 12, light, center) +
          dots(
            [
              [100, 60, 2],
              [140, 60, 2],
              [62, 98, 2.2],
              [178, 98, 2.2],
            ],
            deep,
          ) +
          shine('M58 96 Q66 74 86 62', w),
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${pink}"/>` +
      bunga(98, 194, 12, light, center) +
      bunga(142, 202, 12, light, center) +
      bunga(120, 214, 9, '#FFFFFF', center) +
      `<path d="M20 182 Q120 192 220 182" fill="none" stroke="${deep}" stroke-width="${n(w * 0.8)}"/>`,
  }
}

function tanuki(): Art {
  const brown = '#9B7653'
  const dark = '#4E3B2C'
  const cream = '#F0DFC5'
  const leaf = '#5DA34A'
  return {
    sleeve: brown,
    tail: dark,
    hood: (ink, w) =>
      hood(ink, w, brown, {
        back: roundEars(19, brown, dark, ink, w),
        inside:
          `<ellipse cx="62" cy="126" rx="24" ry="32" fill="${dark}"/>` +
          `<ellipse cx="178" cy="126" rx="24" ry="32" fill="${dark}"/>` +
          `<ellipse cx="120" cy="190" rx="82" ry="26" fill="${cream}"/>` +
          shine('M70 70 Q84 56 104 50', w),
        front:
          `<path d="M120 50 C104 44 100 24 120 14 C140 24 136 44 120 50 Z" fill="${leaf}" ${line(ink, w * 0.7)}/>` +
          `<path d="M120 48 V20" stroke="#3E7A31" stroke-width="${n(w * 0.5)}" stroke-linecap="round"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${brown}"/>` +
      `<ellipse cx="120" cy="206" rx="32" ry="26" fill="${cream}" ${line(ink, w * 0.35)}/>` +
      `<path d="M112 200 Q120 206 128 200" fill="none" stroke="#D8C2A2" stroke-width="${n(w * 0.6)}" stroke-linecap="round"/>`,
  }
}

function teruTeru(): Art {
  const white = '#FFFFFF'
  const shade = '#E6ECF4'
  const red = '#E5484D'
  const drop = '#7EB6E8'
  const drops = (list: [number, number][]) =>
    list
      .map(
        ([x, y]) =>
          `<path d="M${x} ${y - 5} Q${x + 4} ${y + 1} ${x} ${y + 4} Q${x - 4} ${y + 1} ${x} ${y - 5} Z" fill="${drop}"/>`,
      )
      .join('')
  return {
    sleeve: white,
    hood: (ink, w) =>
      hood(ink, w, white, {
        back: `<path d="M112 46 Q120 4 128 46" fill="none" stroke="${red}" stroke-width="${n(w * 1.2)}" stroke-linecap="round"/>`,
        inside:
          `<path d="M40 150 Q60 176 80 184 M200 150 Q180 176 160 184" fill="none" stroke="${shade}" stroke-width="${n(w * 1.4)}" stroke-linecap="round"/>` +
          shine('M58 96 Q66 74 86 62', w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<path d="M96 188 V236 M120 190 V236 M144 188 V236" stroke="${shade}" stroke-width="${n(w * 0.8)}"/>` +
      drops([
        [92, 202],
        [148, 206],
        [108, 216],
      ]) +
      `<path d="M20 182 Q120 188 220 182" fill="none" stroke="${ink}" stroke-width="${n(w * 2.6)}"/>` +
      `<path d="M20 182 Q120 188 220 182" fill="none" stroke="${red}" stroke-width="${n(w * 1.6)}"/>` +
      `<path d="M120 186 C104 172 92 188 108 194 Z M120 186 C136 172 148 188 132 194 Z" fill="${red}" ${line(ink, w * 0.55)}/>` +
      `<path d="M116 190 L108 206 M124 190 L132 206" stroke="${red}" stroke-width="${n(w * 1.3)}" stroke-linecap="round"/>` +
      `<circle cx="120" cy="187" r="4.4" fill="${red}" ${line(ink, w * 0.55)}/>`,
  }
}

function kelinci(): Art {
  const white = '#FFFFFF'
  const pink = '#F7B6C6'
  const ear = (ink: string, w: number) =>
    `<path d="M84 60 C68 34 64 4 78 -6 C92 -12 102 18 104 56 Z" fill="${white}" ${line(ink, w)}/>` +
    `<path d="M88 52 C78 34 76 10 82 4 C90 2 96 24 98 50 Z" fill="${pink}"/>`
  return {
    sleeve: white,
    tail: white,
    hood: (ink, w) =>
      hood(ink, w, white, {
        back: mirror(ear(ink, w)),
        inside:
          `<ellipse cx="62" cy="160" rx="10" ry="6" fill="${pink}" opacity=".7"/><ellipse cx="178" cy="160" rx="10" ry="6" fill="${pink}" opacity=".7"/>` +
          shine('M58 96 Q66 74 86 62', w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<ellipse cx="120" cy="206" rx="26" ry="22" fill="#FDEFF3"/>` +
      `<path d="M134 196 L148 214 Q151 218 146 218 L131 200 Z" fill="#F28C38" ${line(ink, w * 0.45)}/>` +
      `<path d="M132 198 Q128 188 134 186 M134 196 Q136 186 142 188" fill="none" stroke="#5DA34A" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/>`,
  }
}

function kardus(): Art {
  const card = '#D6A56A'
  const dark = '#B07E45'
  const tape = '#E9D2A6'
  const box = 'M30 186 L30 66 Q30 52 44 52 L196 52 Q210 52 210 66 L210 186 Z'
  const arrow = (x: number, y: number, color: string, w: number) =>
    `<path d="M${x} ${y + 9} V${y - 7} M${x - 5} ${y - 2} L${x} ${y - 8} L${x + 5} ${y - 2}" fill="none" stroke="${color}" stroke-width="${n(w * 0.7)}" stroke-linecap="round" stroke-linejoin="round"/>`
  return {
    sleeve: card,
    hood: (ink, w) =>
      hood(ink, w, card, {
        outer: box,
        back: mirror(
          `<path d="M46 56 L18 24 L64 16 L94 54 Z" fill="${card}" ${line(ink, w)}/>` +
            `<path d="M50 52 L28 27 L62 22" fill="none" stroke="${dark}" stroke-width="${n(w * 0.5)}"/>`,
        ),
        inside:
          `<rect x="106" y="40" width="28" height="44" fill="${tape}"/>` +
          `<path d="M106 40 V84 M134 40 V84" stroke="${dark}" stroke-width="${n(w * 0.35)}"/>` +
          arrow(48, 112, dark, w) +
          arrow(58, 112, dark, w) +
          arrow(182, 112, dark, w) +
          arrow(192, 112, dark, w) +
          pawMon(186, 160, 16, dark),
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${card}"/>` +
      `<rect x="108" y="176" width="24" height="64" fill="${tape}"/>` +
      `<path d="M108 176 V240 M132 176 V240" stroke="${dark}" stroke-width="${n(w * 0.35)}"/>` +
      `<path d="M20 214 H220" stroke="${dark}" stroke-width="${n(w * 0.5)}"/>` +
      arrow(88, 196, dark, w) +
      arrow(152, 196, dark, w),
  }
}

function pinguin(): Art {
  const black = '#2E3140'
  const white = '#FFFFFF'
  const beak = '#F5A623'
  return {
    sleeve: black,
    tail: black,
    hood: (ink, w) =>
      hood(ink, w, black, {
        inside:
          `<path d="M42 160 C38 110 70 84 98 92 Q120 76 142 92 C170 84 202 110 198 160 C200 186 160 192 120 192 C80 192 40 186 42 160 Z" fill="${white}"/>` +
          `<path d="M58 66 Q74 52 98 48" fill="none" stroke="#5B6072" stroke-width="${n(w * 1.1)}" stroke-linecap="round"/>`,
        front: `<path d="M110 76 Q120 70 130 76 L121 88 Q120 90 119 88 Z" fill="${beak}" ${line(ink, w * 0.7)}/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${black}"/>` +
      `<ellipse cx="120" cy="208" rx="34" ry="32" fill="${white}" ${line(ink, w * 0.35)}/>` +
      `<path d="M106 180 Q120 186 134 180" fill="none" stroke="${beak}" stroke-width="${n(w * 1.4)}" stroke-linecap="round"/>`,
  }
}

function kappa(): Art {
  const green = '#79C26C'
  const dark = '#4C8F44'
  const plate = '#E8F1F6'
  const belly = '#F2E2A0'
  const spikes = Array.from({ length: 9 }, (_, i) => {
    const x = 58 + i * 15.5
    return `L${n(x + 7.7)} ${i % 2 ? 30 : 26} L${n(x + 15.5)} 46`
  }).join(' ')
  return {
    sleeve: green,
    tail: dark,
    hood: (ink, w) =>
      hood(ink, w, green, {
        back: `<path d="M58 50 ${spikes} Z" fill="${dark}" ${line(ink, w * 0.8)}/>`,
        inside:
          `<ellipse cx="120" cy="192" rx="84" ry="24" fill="${belly}"/>` +
          shine('M58 96 Q66 74 86 62', w),
        front:
          `<ellipse cx="120" cy="42" rx="34" ry="10" fill="${plate}" ${line(ink, w * 0.8)}/>` +
          `<path d="M100 40 Q112 36 126 38" fill="none" stroke="#FFFFFF" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${green}"/>` +
      `<ellipse cx="120" cy="208" rx="32" ry="28" fill="${belly}" ${line(ink, w * 0.35)}/>` +
      `<path d="M100 196 H140 M96 208 H144 M100 220 H140" stroke="#D9C47E" stroke-width="${n(w * 0.5)}"/>` +
      `<path d="M138 188 L156 206 Q160 212 154 214 L134 194 Z" fill="#5CA845" ${line(ink, w * 0.45)}/>` +
      `<path d="M140 194 L150 204" stroke="#A9D98F" stroke-width="${n(w * 0.5)}" stroke-linecap="round"/>`,
  }
}

function oni(): Art {
  const red = '#E0533F'
  const horn = '#F5D76E'
  const hair = '#3A2E2E'
  const tiger = '#F5C142'
  const curls = Array.from({ length: 7 }, (_, i) => {
    const x = 66 + i * 18
    const y = 56 - Math.sin((i / 6) * Math.PI) * 10
    return `<circle cx="${x}" cy="${n(y)}" r="12" fill="${hair}"/>`
  }).join('')
  const horns = (ink: string, w: number) =>
    mirror(
      `<path d="M78 58 Q70 34 76 12 Q90 30 100 52 Z" fill="${horn}" ${line(ink, w * 0.85)}/>` +
        `<path d="M80 46 Q86 44 94 46 M78 34 Q82 32 88 34" fill="none" stroke="#D9A93B" stroke-width="${n(w * 0.6)}" stroke-linecap="round"/>`,
    )
  return {
    sleeve: red,
    tail: hair,
    hood: (ink, w) =>
      hood(ink, w, red, {
        back: horns(ink, w),
        inside: curls + shine('M48 128 Q46 146 52 164', w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${red}"/>` +
      `<path d="M20 200 Q120 208 220 200 V240 H20 Z" fill="${tiger}"/>` +
      [92, 112, 132, 152]
        .map(
          (x) =>
            `<path d="M${x} 206 Q${x + 4} 214 ${x - 2} 224" fill="none" stroke="${hair}" stroke-width="${n(w * 1.2)}" stroke-linecap="round"/>`,
        )
        .join('') +
      `<path d="M20 200 Q120 208 220 200" fill="none" stroke="${ink}" stroke-width="${n(w * 0.45)}"/>`,
  }
}

function ramen(): Art {
  const noodle = '#F6DE94'
  const noodleLine = '#E2BE62'
  const bowl = '#D8433B'
  const waves = [68, 90, 112, 150, 172]
    .map(
      (y, i) =>
        `<path d="M30 ${y} Q45 ${y - 7} 60 ${y} T90 ${y} T120 ${y} T150 ${y} T180 ${y} T210 ${y}" fill="none" stroke="${noodleLine}" stroke-width="${n(1.6 + (i % 2) * 0.4)}"/>`,
    )
    .join('')
  const raimon = (y: number, color: string, w: number) =>
    Array.from({ length: 8 }, (_, i) => {
      const x = 28 + i * 26
      return `<path d="M${x} ${y + 6} V${y} H${x + 12} V${y + 6} H${x + 6} V${y + 3}" fill="none" stroke="${color}" stroke-width="${n(w * 0.5)}"/>`
    }).join('')
  return {
    sleeve: bowl,
    hood: (ink, w) =>
      hood(ink, w, noodle, {
        back:
          `<rect x="40" y="22" width="34" height="46" rx="3" fill="#2F4A35" ${line(ink, w * 0.8)} transform="rotate(-12 57 45)"/>` +
          `<path d="M150 50 L212 2 M162 54 L222 12" stroke="${ink}" stroke-width="${n(w * 2.4)}" stroke-linecap="round"/>` +
          `<path d="M150 50 L212 2 M162 54 L222 12" stroke="#C9935A" stroke-width="${n(w * 1.2)}" stroke-linecap="round"/>`,
        inside: waves + shine('M58 96 Q66 74 86 62', w),
        front:
          `<circle cx="158" cy="56" r="15" fill="#FFFFFF" ${line(ink, w * 0.7)}/>` +
          `<path d="M158 56 m-1 0 a2 2 0 1 1 3 2 a5 5 0 1 1 -8 -5 a8 8 0 1 1 13 9" fill="none" stroke="#EE7A9A" stroke-width="${n(w * 0.7)}" stroke-linecap="round"/>` +
          `<ellipse cx="86" cy="58" rx="17" ry="13" fill="#FFFFFF" ${line(ink, w * 0.7)}/>` +
          `<circle cx="88" cy="58" r="8" fill="#F5A623"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${bowl}"/>` +
      `<rect x="20" y="176" width="200" height="8" fill="#FFFFFF"/>` +
      `<path d="M20 184 H220" stroke="${ink}" stroke-width="${n(w * 0.35)}"/>` +
      raimon(196, '#FFFFFF', w) +
      `<path d="M20 214 H220" stroke="#A9302A" stroke-width="${n(w * 0.6)}"/>`,
  }
}

function dango(): Art {
  const pink = '#F6A7BE'
  const white = '#FBF6EC'
  const green = '#9BCB6B'
  const stick = '#D9B27C'
  return {
    sleeve: white,
    hood: (ink, w) =>
      hood(ink, w, pink, {
        back:
          `<path d="M120 50 V-30" stroke="${ink}" stroke-width="${n(w * 2.2)}" stroke-linecap="round"/>` +
          `<path d="M120 50 V-30" stroke="${stick}" stroke-width="${n(w * 1.1)}" stroke-linecap="round"/>` +
          `<circle cx="120" cy="-6" r="20" fill="${green}" ${line(ink, w)}/>` +
          `<circle cx="120" cy="30" r="22" fill="${white}" ${line(ink, w)}/>` +
          `<path d="M108 -14 Q114 -20 122 -20 M106 22 Q112 15 122 14" fill="none" stroke="#FFFFFF" stroke-width="${n(w * 0.9)}" stroke-linecap="round" opacity=".8"/>`,
        inside: shine('M58 96 Q66 74 86 62', w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<rect x="20" y="204" width="200" height="40" fill="${green}"/>` +
      `<path d="M20 204 H220" stroke="${ink}" stroke-width="${n(w * 0.45)}"/>` +
      `<path d="M120 178 V240" stroke="${stick}" stroke-width="${n(w * 1.3)}"/>`,
  }
}

function pelangi(): Art {
  const colors = ['#E5484D', '#F28C38', '#F5C542', '#5DB860', '#4C8DDB', '#8A63C9']
  const cloud = (x: number, y: number, ink: string, w: number) =>
    `<path d="M${x - 20} ${y + 8} Q${x - 26} ${y - 4} ${x - 14} ${y - 6} Q${x - 10} ${y - 18} ${x + 2} ${y - 12} Q${x + 14} ${y - 18} ${x + 18} ${y - 4} Q${x + 28} ${y} ${x + 20} ${y + 8} Z" fill="#FFFFFF" ${line(ink, w * 0.7)}/>`
  return {
    sleeve: '#CDE7F7',
    hood: (ink, w) =>
      hood(ink, w, '#FFFFFF', {
        inside:
          colors
            .map(
              (c, i) =>
                `<ellipse cx="120" cy="134" rx="${68 + i * 7}" ry="${48 + i * 7}" fill="none" stroke="${c}" stroke-width="${n(w * 1.5)}"/>`,
            )
            .join('') + shine('M58 70 Q70 58 86 52', w),
        front: cloud(48, 176, ink, w) + cloud(192, 176, ink, w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="#CDE7F7"/>` +
      colors
        .map((c, i) => `<rect x="20" y="${196 + i * 3.4}" width="200" height="3.4" fill="${c}"/>`)
        .join('') +
      `<path d="M20 196 H220 M20 216.4 H220" stroke="${ink}" stroke-width="${n(w * 0.3)}"/>`,
  }
}

function masinis(): Art {
  const navy = '#24325C'
  const gold = '#E3B341'
  const visor = '#161B2A'
  return {
    sleeve: navy,
    crown: (ink, w) =>
      `<path d="M70 66 Q66 34 120 30 Q174 34 170 66 Z" fill="${navy}" ${line(ink, w)}/>` +
      `<rect x="70" y="56" width="100" height="10" fill="${gold}" ${line(ink, w * 0.6)}/>` +
      `<path d="M66 66 Q120 84 174 66 Q120 74 66 66 Z" fill="${visor}" ${line(ink, w * 0.8)}/>` +
      `<circle cx="120" cy="45" r="8" fill="${gold}" ${line(ink, w * 0.5)}/>` +
      pawMon(120, 45.5, 9, navy) +
      `<path d="M84 40 Q96 34 108 34" fill="none" stroke="#3F5288" stroke-width="${n(w * 1.1)}" stroke-linecap="round"/>`,
    body: (ink, w) =>
      `<rect ${FILL} fill="${navy}"/>` +
      `<path d="M104 178 L120 196 L136 178" fill="#FFFFFF" ${line(ink, w * 0.45)}/>` +
      `<path d="M116 186 L120 206 L124 186 Z" fill="#C8373E"/>` +
      dots(
        [
          [104, 202, 2.6],
          [136, 202, 2.6],
          [104, 214, 2.6],
          [136, 214, 2.6],
        ],
        gold,
      ) +
      `<rect x="20" y="222" width="200" height="4" fill="${gold}"/>`,
  }
}

function taiyaki(): Art {
  const gold = '#D89A4A'
  const dark = '#A86A2C'
  const light = '#F3C77C'
  const scales = (y: number, from: number, to: number, w: number) =>
    Array.from({ length: Math.floor((to - from) / 16) + 1 }, (_, i) => {
      const x = from + i * 16
      return `<path d="M${x - 8} ${y} Q${x} ${y + 9} ${x + 8} ${y}" fill="none" stroke="${dark}" stroke-width="${n(w * 0.6)}" stroke-linecap="round"/>`
    }).join('')
  return {
    sleeve: gold,
    tail: dark,
    hood: (ink, w) =>
      hood(ink, w, gold, {
        outer: EGG,
        back:
          `<path d="M80 40 Q100 4 132 14 Q150 20 160 40 Z" fill="${gold}" ${line(ink, w)}/>` +
          `<path d="M96 32 L102 18 M112 30 L116 14 M128 30 L134 16 M144 34 L150 24" stroke="${dark}" stroke-width="${n(w * 0.6)}" stroke-linecap="round"/>` +
          `<path d="M206 118 L236 92 Q244 120 236 148 Z" fill="${gold}" ${line(ink, w)}/>` +
          `<path d="M214 118 L232 104 M214 126 L234 128 M214 134 L230 142" stroke="${dark}" stroke-width="${n(w * 0.6)}" stroke-linecap="round"/>`,
        inside:
          scales(58, 96, 176, w) +
          scales(72, 76, 188, w) +
          `<circle cx="58" cy="82" r="9" fill="#FFF3D6" ${line(ink, w * 0.6)}/>` +
          `<circle cx="58" cy="82" r="4.6" fill="#2B2427"/>` +
          `<path d="M34 120 Q44 128 34 136" fill="none" stroke="${dark}" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/>` +
          `<path d="M60 176 Q120 196 180 176" fill="none" stroke="${light}" stroke-width="${n(w * 2)}" stroke-linecap="round"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${gold}"/>` +
      scales(188, 90, 150, w) +
      scales(200, 82, 158, w) +
      scales(212, 90, 150, w) +
      `<path d="M20 224 H220" stroke="${ink}" stroke-width="${n(w * 0.3)}" opacity=".35"/>`,
  }
}

function hamster(): Art {
  const orange = '#F2B36B'
  const white = '#FFF7EC'
  const pink = '#F7B6C6'
  return {
    sleeve: orange,
    tail: orange,
    hood: (ink, w) =>
      hood(ink, w, orange, {
        back: roundEars(14, orange, pink, ink, w, 62),
        inside:
          `<ellipse cx="120" cy="150" rx="84" ry="54" fill="${white}"/>` +
          `<path d="M112 48 Q120 44 128 48" fill="none" stroke="#D88E45" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>` +
          shine('M58 96 Q66 74 86 62', w),
        front:
          `<circle cx="48" cy="152" r="15" fill="${white}" ${line(ink, w * 0.7)}/>` +
          `<circle cx="192" cy="152" r="15" fill="${white}" ${line(ink, w * 0.7)}/>` +
          `<ellipse cx="48" cy="156" rx="6" ry="3.6" fill="${pink}"/><ellipse cx="192" cy="156" rx="6" ry="3.6" fill="${pink}"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${orange}"/>` +
      `<ellipse cx="120" cy="208" rx="30" ry="28" fill="${white}"/>` +
      `<ellipse cx="120" cy="200" rx="6" ry="10" fill="#4B4146" ${line(ink, w * 0.4)}/>` +
      `<path d="M120 191 V209" stroke="#E9E2D8" stroke-width="${n(w * 0.6)}"/>`,
  }
}

function monyetSalju(): Art {
  const fur = '#B7A08C'
  const light = '#E3D3C3'
  const inner = '#E9A9A0'
  const steam = '#C9D3DE'
  return {
    sleeve: fur,
    tail: '#8E7A68',
    hood: (ink, w) =>
      hood(ink, w, fur, {
        back: roundEars(13, fur, inner, ink, w, 70),
        inside:
          bumpy(15, 12, light, ink, w) +
          `<ellipse cx="120" cy="190" rx="84" ry="24" fill="${light}"/>` +
          shine('M58 96 Q66 74 86 62', w),
        front:
          `<g transform="rotate(-8 120 40)"><rect x="86" y="30" width="68" height="20" rx="7" fill="#FFFFFF" ${line(ink, w * 0.8)}/>` +
          `<path d="M90 37 H150 M90 43 H150" stroke="#7EB6E8" stroke-width="${n(w * 0.6)}"/></g>` +
          `<path d="M100 22 Q94 14 100 6 Q106 -2 100 -10 M120 18 Q114 10 120 2 Q126 -6 120 -14 M140 22 Q134 14 140 6 Q146 -2 140 -10" fill="none" stroke="${steam}" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>`,
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${fur}"/>` +
      `<ellipse cx="120" cy="210" rx="32" ry="28" fill="${light}"/>` +
      `<path d="M106 210 A14 10 0 0 0 134 210 Z" fill="none" stroke="#D0543F" stroke-width="${n(w * 0.8)}" stroke-linejoin="round"/>` +
      `<path d="M112 204 Q108 198 112 192 Q116 186 112 180 M120 204 Q116 198 120 192 Q124 186 120 180 M128 204 Q124 198 128 192 Q132 186 128 180" fill="none" stroke="#D0543F" stroke-width="${n(w * 0.7)}" stroke-linecap="round"/>`,
  }
}

function ninja(): Art {
  const navy = '#2A2E45'
  const dark = '#1B1E2E'
  const steel = '#AEB6C4'
  const red = '#C8373E'
  return {
    sleeve: navy,
    tail: dark,
    hood: (ink, w) =>
      hood(ink, w, navy, {
        back:
          `<path d="M196 84 C214 88 228 100 236 116 C224 112 214 108 204 104 Z" fill="${red}" ${line(ink, w * 0.7)}/>` +
          `<path d="M196 90 C210 104 216 122 214 138 C206 126 200 116 192 106 Z" fill="${red}" ${line(ink, w * 0.7)}/>`,
        inside:
          `<path d="M30 92 Q120 62 210 92 L210 108 Q120 80 30 108 Z" fill="${red}"/>` +
          `<path d="M30 92 Q120 62 210 92 M30 108 Q120 80 210 108" fill="none" stroke="${ink}" stroke-width="${n(w * 0.45)}"/>` +
          `<path d="M58 66 Q74 52 98 48" fill="none" stroke="#3E4463" stroke-width="${n(w * 1.1)}" stroke-linecap="round"/>`,
        front:
          `<rect x="98" y="62" width="44" height="22" rx="4" fill="${steel}" ${line(ink, w * 0.7)}/>` +
          pawMon(120, 73.5, 13, '#6B7486') +
          `<circle cx="103" cy="67" r="1.6" fill="#6B7486"/><circle cx="137" cy="67" r="1.6" fill="#6B7486"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${navy}"/>` +
      `<path d="M96 178 L120 204 L144 178" fill="none" stroke="${dark}" stroke-width="${n(w * 2.2)}" stroke-linejoin="round"/>` +
      `<rect x="20" y="208" width="200" height="9" fill="${red}"/>` +
      `<path d="M20 208 H220 M20 217 H220" stroke="${ink}" stroke-width="${n(w * 0.35)}"/>` +
      `<path d="M140 194 l3 6 l6 -3 l-3 6 l6 3 l-6 3 l3 6 l-6 -3 l-3 6 l-3 -6 l-6 3 l3 -6 l-6 -3 l6 -3 l-3 -6 l6 3 Z" fill="${steel}" ${line(ink, w * 0.4)}/>`,
  }
}

function lebah(): Art {
  const yellow = '#F7C948'
  const black = '#2B2427'
  const wing = '#DDEFFC'
  return {
    sleeve: yellow,
    tail: black,
    hood: (ink, w) =>
      hood(ink, w, yellow, {
        back: mirror(
          `<ellipse cx="34" cy="96" rx="20" ry="30" fill="${wing}" ${line(ink, w * 0.7)} transform="rotate(-30 34 96)" opacity=".95"/>` +
            `<path d="M102 50 Q92 28 82 14" fill="none" stroke="${black}" stroke-width="${n(w * 1.1)}" stroke-linecap="round"/>` +
            `<circle cx="80" cy="11" r="6" fill="${black}"/>`,
        ),
        inside:
          `<path d="M20 64 Q120 34 220 64 L220 80 Q120 50 20 80 Z" fill="${black}"/>` +
          `<path d="M20 176 Q120 196 220 176 L220 196 Q120 214 20 196 Z" fill="${black}"/>` +
          shine('M48 120 Q46 140 52 158', w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${yellow}"/>` +
      `<rect x="20" y="192" width="200" height="9" fill="${black}"/>` +
      `<rect x="20" y="210" width="200" height="9" fill="${black}"/>` +
      `<path d="M20 228 H220" stroke="${ink}" stroke-width="${n(w * 0.3)}" opacity=".3"/>`,
  }
}

function robot(): Art {
  const silver = '#C9D1DB'
  const dark = '#8892A0'
  const blue = '#5BC0EB'
  const box = 'M34 186 L34 72 Q34 46 60 46 L180 46 Q206 46 206 72 L206 186 Z'
  return {
    sleeve: silver,
    tail: dark,
    hood: (ink, w) =>
      hood(ink, w, silver, {
        outer: box,
        rim: blue,
        back:
          `<path d="M120 48 V16" stroke="${ink}" stroke-width="${n(w * 1.8)}" stroke-linecap="round"/>` +
          `<path d="M120 48 V16" stroke="${dark}" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/>` +
          `<circle cx="120" cy="12" r="7" fill="#E5484D" ${line(ink, w * 0.7)}/>` +
          mirror(
            `<rect x="18" y="104" width="18" height="30" rx="5" fill="${dark}" ${line(ink, w * 0.7)}/>`,
          ),
        inside:
          dots(
            [
              [48, 60, 3],
              [192, 60, 3],
              [48, 172, 3],
              [192, 172, 3],
            ],
            dark,
          ) +
          `<path d="M60 58 H180" stroke="#E6EBF1" stroke-width="${n(w * 1.2)}" stroke-linecap="round"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${silver}"/>` +
      `<rect x="98" y="184" width="44" height="26" rx="4" fill="#2E3446" ${line(ink, w * 0.45)}/>` +
      `<path d="M120 204 C110 196 108 188 115 188 Q118 188 120 192 Q122 188 125 188 C132 188 130 196 120 204 Z" fill="#F07C9B"/>` +
      dots(
        [
          [104, 218, 3],
          [116, 218, 3],
        ],
        '#E5484D',
      ) +
      dots([[128, 218, 3]], '#F5C542') +
      dots([[140, 218, 3]], '#5DB860'),
  }
}

function hiu(): Art {
  const blue = '#6C93C4'
  const white = '#FFFFFF'
  const teeth = Array.from({ length: 7 }, (_, i) => {
    const x = 84 + i * 12
    const top = openTop(x)
    return `${n(x - 5)} ${n(openTop(x - 5))} L${x} ${n(top + 8)} L${n(x + 5)} ${n(openTop(x + 5))}`
  })
  return {
    sleeve: blue,
    tail: blue,
    hood: (ink, w) =>
      hood(ink, w, blue, {
        back: `<path d="M98 50 Q118 22 132 2 Q140 26 150 50 Z" fill="${blue}" ${line(ink, w)}/>`,
        inside:
          `<ellipse cx="120" cy="186" rx="88" ry="34" fill="${white}"/>` +
          `<path d="M40 110 Q46 118 40 126 M46 104 Q52 114 46 124 M194 110 Q188 118 194 126" fill="none" stroke="#4A6E9E" stroke-width="${n(w * 0.7)}" stroke-linecap="round"/>` +
          shine('M58 70 Q70 58 86 52', w),
        front: teeth
          .map((t) => `<path d="M${t} Z" fill="${white}" ${line(ink, w * 0.5)}/>`)
          .join(''),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${blue}"/>` +
      `<ellipse cx="120" cy="210" rx="32" ry="30" fill="${white}" ${line(ink, w * 0.35)}/>`,
  }
}

function penyihir(): Art {
  const purple = '#6B4FA0'
  const dark = '#4A3478'
  const gold = '#F5C542'
  const hat = (ink: string, w: number) =>
    `<path d="M70 62 Q92 34 108 4 Q118 -16 150 -22 Q130 -6 128 12 Q138 40 170 62 Z" fill="${purple}" ${line(ink, w)}/>` +
    `<path d="M76 52 Q120 44 164 52 L168 62 Q120 54 72 62 Z" fill="${dark}"/>` +
    `<rect x="112" y="47" width="16" height="12" rx="2" fill="none" stroke="${gold}" stroke-width="${n(w * 0.8)}"/>` +
    `<ellipse cx="120" cy="66" rx="86" ry="15" fill="${purple}" ${line(ink, w)}/>` +
    star(104, 28, 5, gold) +
    star(136, 4, 4, gold) +
    `<path d="M124 30 a7 7 0 1 0 6 -10 a5.5 5.5 0 1 1 -6 10 Z" fill="${gold}"/>`
  return {
    sleeve: purple,
    hideEars: true,
    crown: hat,
    body: (ink, w) =>
      `<rect ${FILL} fill="${purple}"/>` +
      `<path d="M100 178 L120 200 L140 178" fill="none" stroke="${gold}" stroke-width="${n(w * 0.9)}"/>` +
      star(102, 210, 4.5, gold) +
      star(138, 204, 3.5, gold) +
      `<rect x="20" y="222" width="200" height="4" fill="${gold}"/>` +
      `<path d="M150 186 L166 230" stroke="${ink}" stroke-width="${n(w * 1.8)}" stroke-linecap="round"/>` +
      `<path d="M150 186 L166 230" stroke="#9C6B3E" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>` +
      star(149, 183, 5, gold),
  }
}

function kuraKura(): Art {
  const green = '#7DB46C'
  const shell = '#A7783F'
  const plate = '#C9995A'
  const belly = '#F2D98C'
  const hex = (cx: number, cy: number, r: number) =>
    `<path d="M${cx - r} ${cy} L${n(cx - r / 2)} ${n(cy - r * 0.87)} L${n(cx + r / 2)} ${n(cy - r * 0.87)} L${cx + r} ${cy} L${n(cx + r / 2)} ${n(cy + r * 0.87)} L${n(cx - r / 2)} ${n(cy + r * 0.87)} Z" fill="${plate}" stroke="#7E5629" stroke-width="1.6"/>`
  return {
    sleeve: green,
    tail: green,
    hood: (ink, w) =>
      hood(ink, w, green, {
        inside:
          `<path d="M24 112 Q30 36 120 34 Q210 36 216 112 Q120 92 24 112 Z" fill="${shell}"/>` +
          hex(120, 58, 15) +
          hex(92, 74, 13) +
          hex(148, 74, 13) +
          hex(62, 92, 11) +
          hex(178, 92, 11) +
          `<path d="M24 112 Q120 92 216 112" fill="none" stroke="${ink}" stroke-width="${n(w * 0.6)}"/>` +
          dots(
            [
              [52, 150, 4],
              [188, 150, 4],
              [70, 176, 3.5],
              [170, 176, 3.5],
            ],
            '#5E9450',
          ),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${green}"/>` +
      `<ellipse cx="120" cy="208" rx="36" ry="32" fill="${belly}" ${line(ink, w * 0.4)}/>` +
      `<path d="M120 178 V240 M86 198 H154 M86 216 H154" stroke="#D2B25E" stroke-width="${n(w * 0.6)}"/>`,
  }
}

function dokter(): Art {
  const white = '#FFFFFF'
  const steel = '#B7C0CC'
  return {
    sleeve: white,
    crown: (ink, w) =>
      `<path d="M50 84 Q120 50 190 84" fill="none" stroke="${ink}" stroke-width="${n(w * 2.6)}" stroke-linecap="round"/>` +
      `<path d="M50 84 Q120 50 190 84" fill="none" stroke="#5E6878" stroke-width="${n(w * 1.4)}" stroke-linecap="round"/>` +
      `<circle cx="120" cy="58" r="14" fill="${steel}" ${line(ink, w * 0.8)}/>` +
      `<circle cx="120" cy="58" r="4" fill="#5E6878"/>` +
      `<path d="M110 51 Q114 47 119 47" fill="none" stroke="#FFFFFF" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/>`,
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<path d="M98 178 L120 206 L142 178" fill="#BFE3F2" ${line(ink, w * 0.45)}/>` +
      `<path d="M120 206 V240" stroke="#D9DEE5" stroke-width="${n(w * 0.6)}"/>` +
      `<path d="M102 182 Q90 210 110 216" fill="none" stroke="#5E6878" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>` +
      `<circle cx="112" cy="216" r="4.5" fill="${steel}" ${line(ink, w * 0.45)}/>` +
      `<rect x="130" y="206" width="14" height="12" fill="none" stroke="#D9DEE5" stroke-width="${n(w * 0.5)}"/>` +
      `<path d="M134 210 V200" stroke="#3E73C8" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>`,
  }
}

function koki(): Art {
  const white = '#FFFFFF'
  const red = '#E5484D'
  return {
    sleeve: white,
    crown: (ink, w) =>
      `<path d="M80 56 C58 46 62 8 92 12 C98 -10 142 -10 148 12 C178 8 182 46 160 56 Z" fill="${white}" ${line(ink, w)}/>` +
      `<path d="M98 22 Q102 34 100 46 M140 22 Q136 34 138 46" fill="none" stroke="#E5E8EE" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>` +
      `<rect x="78" y="48" width="84" height="16" rx="4" fill="${white}" ${line(ink, w * 0.8)}/>`,
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<path d="M104 178 L120 196 L136 178 Z" fill="${red}" ${line(ink, w * 0.45)}/>` +
      `<path d="M120 196 L114 210 L120 206 L126 210 Z" fill="${red}" ${line(ink, w * 0.4)}/>` +
      dots(
        [
          [104, 204, 2.6],
          [136, 204, 2.6],
          [104, 216, 2.6],
          [136, 216, 2.6],
        ],
        '#9AA3B0',
      ) +
      `<path d="M20 226 H220" stroke="#E5E8EE" stroke-width="${n(w * 0.6)}"/>`,
  }
}

function seifuku(): Art {
  const white = '#FFFFFF'
  const navy = '#2B3F7A'
  const red = '#D0343C'
  const collar = 'M20 176 H220 V198 H168 L120 216 L72 198 H20 Z'
  return {
    sleeve: white,
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<path d="${collar}" fill="${navy}" ${line(ink, w * 0.45)}/>` +
      `<path d="M20 193 H70 L120 211 L170 193 H220" fill="none" stroke="${white}" stroke-width="${n(w * 0.6)}"/>` +
      `<path d="M120 210 C108 200 98 212 112 218 Z M120 210 C132 200 142 212 128 218 Z" fill="${red}" ${line(ink, w * 0.45)}/>` +
      `<path d="M116 214 L110 232 M124 214 L130 232" stroke="${red}" stroke-width="${n(w * 1.4)}" stroke-linecap="round"/>` +
      `<circle cx="120" cy="212" r="3.6" fill="${red}" ${line(ink, w * 0.45)}/>`,
  }
}

function naga(): Art {
  const teal = '#3BA57D'
  const dark = '#2C7A5C'
  const gold = '#E9B949'
  const belly = '#F3DFA2'
  const mane = '#E0533F'
  const antler =
    `<path d="M88 52 Q76 30 80 6 M80 22 Q68 16 62 4 M82 34 Q94 26 98 14" fill="none" stroke="#4B4146" stroke-width="7" stroke-linecap="round"/>` +
    `<path d="M88 52 Q76 30 80 6 M80 22 Q68 16 62 4 M82 34 Q94 26 98 14" fill="none" stroke="${gold}" stroke-width="4" stroke-linecap="round"/>`
  const scales = (y: number, from: number, to: number, w: number) =>
    Array.from({ length: Math.floor((to - from) / 14) + 1 }, (_, i) => {
      const x = from + i * 14
      return `<path d="M${x - 7} ${y} Q${x} ${y + 8} ${x + 7} ${y}" fill="none" stroke="${dark}" stroke-width="${n(w * 0.6)}" stroke-linecap="round"/>`
    }).join('')
  return {
    sleeve: teal,
    tail: dark,
    hood: (ink, w) =>
      hood(ink, w, teal, {
        back: mirror(
          antler +
            `<path d="M34 100 L14 90 L30 112 L10 112 L32 128 L16 136 L40 142 Z" fill="${mane}" ${line(ink, w * 0.7)}/>`,
        ),
        inside:
          scales(58, 92, 148, w) +
          scales(70, 78, 162, w) +
          `<ellipse cx="120" cy="190" rx="84" ry="24" fill="${belly}"/>` +
          shine('M48 120 Q46 140 52 158', w),
        front: mirror(
          `<path d="M64 144 Q38 142 26 126 Q20 114 30 110" fill="none" stroke="${ink}" stroke-width="${n(w * 1.9)}" stroke-linecap="round"/>` +
            `<path d="M64 144 Q38 142 26 126 Q20 114 30 110" fill="none" stroke="${gold}" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>`,
        ),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${teal}"/>` +
      `<ellipse cx="120" cy="210" rx="30" ry="32" fill="${belly}" ${line(ink, w * 0.35)}/>` +
      `<path d="M96 196 H144 M92 208 H148 M94 220 H146" stroke="#D9BF6E" stroke-width="${n(w * 0.6)}"/>`,
  }
}

function polisi(): Art {
  const navy = '#1F2D52'
  const shirt = '#BFD9F2'
  const gold = '#E3B341'
  return {
    sleeve: navy,
    crown: (ink, w) =>
      `<path d="M66 64 Q58 30 120 26 Q182 30 174 64 Z" fill="${navy}" ${line(ink, w)}/>` +
      `<rect x="68" y="54" width="104" height="11" fill="#11192E" ${line(ink, w * 0.6)}/>` +
      `<path d="M64 65 Q120 86 176 65 Q120 74 64 65 Z" fill="#11192E" ${line(ink, w * 0.8)}/>` +
      star(120, 42, 9, gold) +
      `<path d="M82 40 Q96 32 110 32" fill="none" stroke="#3A4C7E" stroke-width="${n(w * 1.1)}" stroke-linecap="round"/>`,
    body: (ink, w) =>
      `<rect ${FILL} fill="${navy}"/>` +
      `<path d="M102 178 L120 198 L138 178 Z" fill="${shirt}" ${line(ink, w * 0.45)}/>` +
      `<path d="M117 186 L120 204 L123 186 Z" fill="${navy}"/>` +
      star(140, 202, 5.5, gold) +
      `<rect x="20" y="216" width="200" height="7" fill="#11192E"/>` +
      `<rect x="114" y="215" width="12" height="9" rx="1.5" fill="${gold}"/>`,
  }
}

function ikanMas(): Art {
  const orange = '#F2793A'
  const light = '#FFD9BE'
  const fin = '#F7A26E'
  const bubble = (x: number, y: number, r: number, w: number) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#E4F3FC" stroke="#8CC7EA" stroke-width="${n(w * 0.6)}"/>`
  return {
    sleeve: orange,
    tail: orange,
    hood: (ink, w) =>
      hood(ink, w, orange, {
        outer: EGG,
        back:
          `<path d="M86 40 Q96 0 130 -6 Q118 14 140 6 Q132 24 156 22 Q146 34 154 44 Z" fill="${fin}" ${line(ink, w * 0.8)}/>` +
          mirror(
            `<path d="M34 146 Q6 150 0 176 Q18 170 34 176 Z" fill="${fin}" ${line(ink, w * 0.8)}/>`,
          ),
        inside:
          `<ellipse cx="120" cy="186" rx="80" ry="30" fill="${light}"/>` +
          `<path d="M60 64 Q76 50 96 46" fill="none" stroke="#FFB48A" stroke-width="${n(w * 1.2)}" stroke-linecap="round"/>`,
        front: bubble(206, 52, 7, w) + bubble(218, 30, 5, w) + bubble(204, 14, 3.5, w),
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${orange}"/>` +
      `<ellipse cx="120" cy="208" rx="30" ry="28" fill="${light}"/>` +
      [96, 112, 128, 144]
        .map(
          (x) =>
            `<path d="M${x - 8} 186 Q${x} 194 ${x + 8} 186" fill="none" stroke="#D85E22" stroke-width="${n(w * 0.6)}" stroke-linecap="round"/>`,
        )
        .join(''),
  }
}

function singa(): Art {
  const gold = '#E8B04E'
  const mane = '#C47A2C'
  const light = '#F8E3B7'
  return {
    sleeve: gold,
    tail: mane,
    hood: (ink, w) =>
      hood(ink, w, gold, {
        custom:
          bumpy(17, 16, mane, ink, w, true) +
          bumpy(17, 16, mane, ink, w) +
          `<path d="${ROUND}" fill="${gold}"/>` +
          `<clipPath id="mane-clip"><path d="${ROUND}"/></clipPath>` +
          `<ellipse cx="120" cy="188" rx="74" ry="22" fill="${light}" clip-path="url(#mane-clip)"/>` +
          `<path d="${ROUND}" fill="none" ${line(ink, w)}/>` +
          shine('M58 96 Q66 74 86 62', w),
        back: roundEars(13, gold, '#D89442', ink, w, 50),
      }),
    body: () =>
      `<rect ${FILL} fill="${gold}"/>` +
      `<ellipse cx="120" cy="208" rx="30" ry="28" fill="${light}"/>` +
      `<path d="M20 178 Q50 194 80 184 Q100 196 120 186 Q140 196 160 184 Q190 194 220 178 Z" fill="${mane}"/>`,
  }
}

function koala(): Art {
  const grey = '#A3A9B4'
  const fluff = '#F3F4F7'
  const leaf = '#6FAE77'
  return {
    sleeve: grey,
    tail: grey,
    hood: (ink, w) =>
      hood(ink, w, grey, {
        back: mirror(
          `<circle cx="48" cy="70" r="27" fill="${grey}" ${line(ink, w)}/>` +
            `<circle cx="51" cy="73" r="16" fill="${fluff}"/>` +
            `<path d="M38 62 Q42 56 48 58 M36 76 Q40 72 44 74" fill="none" stroke="#D9DCE2" stroke-width="${n(w * 0.7)}" stroke-linecap="round"/>`,
        ),
        inside:
          `<ellipse cx="120" cy="190" rx="82" ry="26" fill="${fluff}"/>` +
          shine('M58 96 Q66 74 86 62', w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${grey}"/>` +
      `<ellipse cx="120" cy="208" rx="30" ry="28" fill="${fluff}"/>` +
      `<path d="M128 186 Q148 190 150 210 Q132 206 128 186 Z" fill="${leaf}" ${line(ink, w * 0.45)}/>` +
      `<path d="M130 190 Q140 198 146 206" fill="none" stroke="#4E8C57" stroke-width="${n(w * 0.45)}"/>`,
  }
}

function kupuKupu(): Art {
  const lilac = '#B9A2E0'
  const orange = '#F59E3B'
  const black = '#2B2427'
  const wing =
    `<path d="M70 70 C40 20 0 20 2 56 C4 86 40 100 66 96 Z" fill="${orange}" stroke="${black}" stroke-width="6"/>` +
    `<path d="M66 104 C40 104 14 120 22 144 C32 162 56 150 72 122 Z" fill="#F7C46B" stroke="${black}" stroke-width="5"/>` +
    `<circle cx="20" cy="50" r="5" fill="#FFFFFF"/><circle cx="34" cy="38" r="3.5" fill="#FFFFFF"/><circle cx="30" cy="140" r="3.5" fill="#FFFFFF"/>`
  return {
    sleeve: lilac,
    tail: lilac,
    hood: (ink, w) =>
      hood(ink, w, lilac, {
        back:
          mirror(wing) +
          mirror(
            `<path d="M104 50 Q96 24 84 10" fill="none" stroke="${black}" stroke-width="${n(w * 1.1)}" stroke-linecap="round"/>` +
              `<circle cx="82" cy="8" r="5.5" fill="${black}"/>`,
          ),
        inside:
          shine('M58 96 Q66 74 86 62', w) +
          `<path d="M40 150 Q120 210 200 150" fill="none" stroke="#9C84C8" stroke-width="${n(w * 1.2)}"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${lilac}"/>` +
      [188, 204, 220]
        .map((y) => `<rect x="20" y="${y}" width="200" height="6" fill="#8F75C0"/>`)
        .join('') +
      `<path d="M20 230 H220" stroke="${ink}" stroke-width="${n(w * 0.3)}" opacity=".3"/>`,
  }
}

function kado(): Art {
  const teal = '#45B7B0'
  const pink = '#F2719A'
  const box = 'M32 186 L32 70 Q32 54 48 54 L192 54 Q208 54 208 70 L208 186 Z'
  const spots: [number, number, number][] = [
    [56, 76, 4],
    [184, 76, 4],
    [46, 120, 3.5],
    [194, 120, 3.5],
    [60, 168, 4],
    [180, 168, 4],
  ]
  return {
    sleeve: teal,
    hood: (ink, w) =>
      hood(ink, w, teal, {
        outer: box,
        back:
          `<path d="M120 54 C96 20 70 30 82 50 C88 58 104 58 120 54 Z" fill="${pink}" ${line(ink, w * 0.8)}/>` +
          `<path d="M120 54 C144 20 170 30 158 50 C152 58 136 58 120 54 Z" fill="${pink}" ${line(ink, w * 0.8)}/>`,
        inside:
          `<rect x="108" y="40" width="24" height="160" fill="${pink}"/>` +
          `<path d="M108 40 V200 M132 40 V200" stroke="${ink}" stroke-width="${n(w * 0.4)}"/>` +
          dots(spots, '#FFFFFF'),
        front: `<circle cx="120" cy="52" r="8" fill="${pink}" ${line(ink, w * 0.8)}/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${teal}"/>` +
      `<rect x="108" y="176" width="24" height="64" fill="${pink}"/>` +
      `<path d="M108 176 V240 M132 176 V240" stroke="${ink}" stroke-width="${n(w * 0.4)}"/>` +
      dots(
        [
          [88, 192, 3.5],
          [152, 192, 3.5],
          [92, 214, 3],
          [148, 214, 3],
        ],
        '#FFFFFF',
      ),
  }
}

function siput(): Art {
  const skin = '#D7E59A'
  const shell = '#C98A4B'
  const shellDark = '#9C6534'
  const spiral = (cx: number, cy: number, r: number, w: number) =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${shell}" ${line('#4B4146', w)}/>` +
    `<path d="M${cx} ${cy} m-2 0 a3 3 0 1 1 5 2 a7 7 0 1 1 -11 -5 a12 12 0 1 1 18 9 a${n(r * 0.7)} ${n(r * 0.7)} 0 1 1 -${n(r * 0.95)} -${n(r * 0.55)}" fill="none" stroke="${shellDark}" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/>`
  return {
    sleeve: skin,
    tail: '#B9C978',
    hood: (ink, w) =>
      hood(ink, w, skin, {
        back:
          spiral(196, 74, 40, w) +
          mirror(
            `<path d="M102 52 L94 14" stroke="${ink}" stroke-width="${n(w * 2.6)}" stroke-linecap="round"/>` +
              `<path d="M102 52 L94 14" stroke="${skin}" stroke-width="${n(w * 1.4)}" stroke-linecap="round"/>` +
              `<circle cx="93" cy="11" r="6.5" fill="${skin}" ${line(ink, w * 0.7)}/>` +
              `<circle cx="93" cy="12" r="2.5" fill="#4B4146"/>`,
          ),
        inside:
          shine('M58 96 Q66 74 86 62', w) +
          `<ellipse cx="120" cy="190" rx="80" ry="22" fill="#E8F0BE"/>`,
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${skin}"/>` +
      `<g transform="translate(120 206) scale(.45) translate(-196 -74)">${spiral(196, 74, 40, w * 1.6)}</g>`,
  }
}

function kitsune(): Art {
  const white = '#FFFFFF'
  const red = '#E5484D'
  const gold = '#E9B949'
  return {
    sleeve: white,
    tail: white,
    hood: (ink, w) =>
      hood(ink, w, white, {
        back: pointEars(white, red, ink, w, 6),
        inside:
          `<path d="M84 72 Q94 62 104 70 M136 70 Q146 62 156 72" fill="none" stroke="${red}" stroke-width="${n(w * 1.4)}" stroke-linecap="round"/>` +
          dots(
            [
              [120, 58, 4],
              [56, 120, 3],
              [184, 120, 3],
            ],
            red,
          ) +
          `<path d="M44 150 Q52 170 70 178 M196 150 Q188 170 170 178" fill="none" stroke="${red}" stroke-width="${n(w * 1.1)}" stroke-linecap="round"/>`,
        front: `<circle cx="120" cy="42" r="6" fill="${gold}" ${line(ink, w * 0.6)}/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      `<path d="M96 178 L120 204 L144 178" fill="none" stroke="${red}" stroke-width="${n(w * 1.4)}"/>` +
      `<path d="M20 204 Q120 210 220 204 V240 H20 Z" fill="${red}"/>` +
      `<path d="M20 204 Q120 210 220 204" fill="none" stroke="${ink}" stroke-width="${n(w * 0.45)}"/>` +
      `<path d="M108 210 V240 M132 210 V240" stroke="#B9363B" stroke-width="${n(w * 0.5)}"/>` +
      `<circle cx="120" cy="196" r="4" fill="${gold}" ${line(ink, w * 0.4)}/>`,
  }
}

function rusa(): Art {
  const brown = '#B7834F'
  const light = '#F4E1C6'
  const antler = '#7A5634'
  const spots: [number, number, number][] = [
    [84, 62, 4],
    [104, 52, 3.5],
    [136, 52, 3.5],
    [156, 62, 4],
    [52, 104, 3.5],
    [188, 104, 3.5],
  ]
  return {
    sleeve: brown,
    tail: light,
    hood: (ink, w) =>
      hood(ink, w, brown, {
        back: mirror(
          `<path d="M92 50 Q82 30 86 10 M86 26 Q74 22 70 10" fill="none" stroke="${ink}" stroke-width="${n(w * 2.4)}" stroke-linecap="round"/>` +
            `<path d="M92 50 Q82 30 86 10 M86 26 Q74 22 70 10" fill="none" stroke="${antler}" stroke-width="${n(w * 1.2)}" stroke-linecap="round"/>` +
            `<path d="M46 92 Q14 78 8 94 Q22 110 48 104 Z" fill="${brown}" ${line(ink, w)}/>` +
            `<path d="M40 96 Q24 90 18 95 Q28 104 42 101 Z" fill="${light}"/>`,
        ),
        inside:
          dots(spots, '#FFFFFF') +
          `<ellipse cx="120" cy="190" rx="82" ry="24" fill="${light}"/>` +
          shine('M58 96 Q66 74 86 62', w),
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${brown}"/>` +
      `<ellipse cx="120" cy="210" rx="28" ry="26" fill="${light}"/>` +
      dots(
        [
          [88, 188, 3.5],
          [152, 190, 3.5],
          [84, 210, 3],
          [156, 212, 3],
        ],
        '#FFFFFF',
      ) +
      `<circle cx="140" cy="204" r="9" fill="#E3BA7A" ${line(ink, w * 0.45)}/>` +
      `<circle cx="140" cy="204" r="5.5" fill="none" stroke="#C99A55" stroke-width="${n(w * 0.4)}"/>`,
  }
}

function gajah(): Art {
  const grey = '#9AA3B5'
  const pink = '#F2B8C6'
  const light = '#C5CBD7'
  return {
    sleeve: grey,
    tail: grey,
    hood: (ink, w) =>
      hood(ink, w, grey, {
        back: mirror(
          `<path d="M46 72 C2 50 -10 118 18 142 C30 152 44 146 48 132 Z" fill="${grey}" ${line(ink, w)}/>` +
            `<path d="M40 82 C12 70 6 116 24 132 C32 138 40 132 42 124 Z" fill="${pink}"/>`,
        ),
        inside:
          `<ellipse cx="120" cy="190" rx="82" ry="22" fill="${light}"/>` +
          shine('M58 96 Q66 74 86 62', w),
        front:
          `<path d="M120 88 Q112 62 124 46 Q134 34 146 42" fill="none" stroke="${ink}" stroke-width="${n(w * 5.4)}" stroke-linecap="round"/>` +
          `<path d="M120 88 Q112 62 124 46 Q134 34 146 42" fill="none" stroke="${grey}" stroke-width="${n(w * 3.6)}" stroke-linecap="round"/>` +
          `<path d="M112 70 Q118 72 122 68 M114 58 Q120 60 124 56" fill="none" stroke="#7E879A" stroke-width="${n(w * 0.5)}" stroke-linecap="round"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${grey}"/>` +
      `<ellipse cx="120" cy="210" rx="28" ry="26" fill="${light}"/>` +
      `<path d="M20 222 H220" stroke="${ink}" stroke-width="${n(w * 0.3)}" opacity=".3"/>`,
  }
}

function harimau(): Art {
  const orange = '#F08A2E'
  const black = '#2B2427'
  const white = '#FFF6EA'
  const stripe = (d: string, w: number) =>
    `<path d="${d}" fill="none" stroke="${black}" stroke-width="${n(w * 1.6)}" stroke-linecap="round"/>`
  return {
    sleeve: orange,
    tail: orange,
    hood: (ink, w) =>
      hood(ink, w, orange, {
        back: roundEars(15, orange, white, ink, w, 56),
        inside:
          stripe('M120 46 V62 M106 50 L110 62 M134 50 L130 62', w) +
          stripe('M32 112 L50 116 M30 130 L48 132 M34 148 L50 146', w) +
          stripe('M208 112 L190 116 M210 130 L192 132 M206 148 L190 146', w) +
          `<ellipse cx="120" cy="190" rx="82" ry="24" fill="${white}"/>` +
          shine('M62 70 Q74 58 92 52', w),
      }),
    body: (_ink, w) =>
      `<rect ${FILL} fill="${orange}"/>` +
      `<ellipse cx="120" cy="210" rx="28" ry="26" fill="${white}"/>` +
      stripe('M76 188 L90 192 M74 204 L88 206 M76 220 L90 220', w) +
      stripe('M164 188 L150 192 M166 204 L152 206 M164 220 L150 220', w),
  }
}

function unicorn(): Art {
  const white = '#FFFFFF'
  const gold = '#F2C14E'
  const locks = ['#F6A7C8', '#C6A8F0', '#9FE0CF', '#FFD38A']
  return {
    sleeve: white,
    tail: '#F6A7C8',
    hood: (ink, w) =>
      hood(ink, w, white, {
        back:
          pointEars(white, '#F6C1D6', ink, w) +
          locks
            .map(
              (c, i) =>
                `<path d="M${150 + i * 10} ${46 + i * 22} C${190 + i * 6} ${40 + i * 24} ${214} ${70 + i * 26} ${206 - i * 4} ${96 + i * 24} C${196 - i * 4} ${84 + i * 24} ${176} ${74 + i * 22} ${160 + i * 8} ${66 + i * 22} Z" fill="${c}" ${line(ink, w * 0.7)}/>`,
            )
            .join(''),
        inside: shine('M58 96 Q66 74 86 62', w),
        front:
          `<path d="M110 54 L120 6 L130 54 Z" fill="${gold}" ${line(ink, w * 0.8)}/>` +
          `<path d="M112 44 L128 40 M114 32 L126 28 M117 20 L124 18" stroke="#D99A2B" stroke-width="${n(w * 0.6)}" stroke-linecap="round"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${white}"/>` +
      star(102, 200, 5, '#C6A8F0') +
      star(140, 212, 4.5, '#F6A7C8') +
      star(124, 190, 3.5, '#9FE0CF') +
      `<path d="M20 228 H220" stroke="${ink}" stroke-width="${n(w * 0.3)}" opacity=".25"/>`,
  }
}

function lumbaLumba(): Art {
  const blue = '#7EC4E8'
  const belly = '#F2FAFF'
  const dark = '#5AA6D0'
  return {
    sleeve: blue,
    tail: blue,
    hood: (ink, w) =>
      hood(ink, w, blue, {
        back:
          `<path d="M100 48 Q124 26 150 4 Q146 30 148 50 Z" fill="${blue}" ${line(ink, w)}/>` +
          mirror(
            `<path d="M38 150 Q12 156 4 180 Q24 176 40 168 Z" fill="${dark}" ${line(ink, w * 0.8)}/>`,
          ),
        inside:
          `<ellipse cx="120" cy="188" rx="84" ry="30" fill="${belly}"/>` +
          shine('M58 96 Q66 74 86 62', w),
        front:
          `<circle cx="206" cy="50" r="6" fill="#E4F3FC" stroke="#8CC7EA" stroke-width="${n(w * 0.6)}"/>` +
          `<circle cx="216" cy="32" r="4" fill="#E4F3FC" stroke="#8CC7EA" stroke-width="${n(w * 0.6)}"/>`,
      }),
    body: (ink, w) =>
      `<rect ${FILL} fill="${blue}"/>` +
      `<ellipse cx="120" cy="210" rx="30" ry="30" fill="${belly}" ${line(ink, w * 0.35)}/>`,
  }
}

function wisuda(): Art {
  const black = '#26232B'
  const gold = '#E9B949'
  return {
    sleeve: black,
    crown: (ink, w) =>
      `<path d="M84 56 Q84 74 120 76 Q156 74 156 56 Z" fill="${black}" ${line(ink, w * 0.8)}/>` +
      `<path d="M52 46 L120 22 L188 46 L120 70 Z" fill="${black}" ${line(ink, w)}/>` +
      `<path d="M70 44 L120 27" stroke="#4A4552" stroke-width="${n(w * 0.9)}" stroke-linecap="round"/>` +
      `<circle cx="120" cy="46" r="3.5" fill="${gold}"/>` +
      `<path d="M120 46 L170 56 L172 82" fill="none" stroke="${gold}" stroke-width="${n(w * 0.8)}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M168 80 L176 80 L178 94 L166 94 Z" fill="${gold}" ${line(ink, w * 0.5)}/>`,
    body: (ink, w) =>
      `<rect ${FILL} fill="${black}"/>` +
      `<path d="M102 178 L120 196 L138 178 Z" fill="#FFFFFF" ${line(ink, w * 0.4)}/>` +
      `<path d="M96 180 L104 240 M144 180 L136 240" stroke="${gold}" stroke-width="${n(w * 2)}"/>` +
      `<g transform="rotate(-25 120 214)"><rect x="104" y="208" width="32" height="10" rx="5" fill="#FFF8E7" ${line(ink, w * 0.45)}/>` +
      `<rect x="117" y="207" width="5" height="12" fill="#D0343C"/></g>`,
  }
}

function raja(): Art {
  const gold = '#F2C14E'
  const deep = '#D99A2B'
  const red = '#C8323C'
  const ermine = '#FFFFFF'
  const points = 'M74 64 L72 28 L90 44 L104 16 L120 38 L136 16 L150 44 L168 28 L166 64 Z'
  return {
    sleeve: red,
    crown: (ink, w) =>
      `<path d="${points}" fill="${gold}" ${line(ink, w)}/>` +
      `<rect x="72" y="52" width="96" height="14" rx="3" fill="${deep}" ${line(ink, w * 0.7)}/>` +
      dots(
        [
          [72, 26, 4],
          [104, 14, 4],
          [136, 14, 4],
          [168, 26, 4],
        ],
        gold,
      ) +
      `<circle cx="120" cy="59" r="4.5" fill="${red}"/><circle cx="96" cy="59" r="3.5" fill="#4C8DDB"/><circle cx="144" cy="59" r="3.5" fill="#4C8DDB"/>` +
      `<path d="M82 46 L84 30" stroke="#FFF1C2" stroke-width="${n(w * 0.8)}" stroke-linecap="round"/>`,
    body: (ink, w) =>
      `<rect ${FILL} fill="${red}"/>` +
      `<path d="M20 176 H220 V192 Q120 204 20 192 Z" fill="${ermine}"/>` +
      `<path d="M20 192 Q120 204 220 192" fill="none" stroke="${ink}" stroke-width="${n(w * 0.4)}"/>` +
      dots(
        [
          [84, 186, 2.2],
          [104, 190, 2.2],
          [136, 190, 2.2],
          [156, 186, 2.2],
        ],
        '#2B2427',
      ) +
      `<path d="M96 196 Q120 214 144 196" fill="none" stroke="${gold}" stroke-width="${n(w * 0.9)}"/>` +
      `<circle cx="120" cy="210" r="6" fill="${gold}" ${line(ink, w * 0.45)}/>` +
      pawMon(120, 210.5, 7, deep),
  }
}

const ART: Record<CostumeId, () => Art> = {
  onigiri,
  purin,
  'jas-hujan': jasHujan,
  maneki,
  domba,
  gurita,
  celengan,
  'jam-weker': jamWeker,
  katak,
  kue,
  bebek,
  dino,
  daruma,
  yukata,
  samurai,
  shinkansen,
  tempura,
  ayam,
  panda,
  stroberi,
  'burung-hantu': burungHantu,
  shiba,
  'kotak-pos': kotakPos,
  happi,
  jerapah,
  sakura,
  tanuki,
  'teru-teru': teruTeru,
  kelinci,
  kardus,
  pinguin,
  kappa,
  oni,
  ramen,
  dango,
  pelangi,
  masinis,
  taiyaki,
  hamster,
  'monyet-salju': monyetSalju,
  ninja,
  lebah,
  robot,
  hiu,
  penyihir,
  'kura-kura': kuraKura,
  dokter,
  koki,
  seifuku,
  naga,
  polisi,
  'ikan-mas': ikanMas,
  singa,
  koala,
  'kupu-kupu': kupuKupu,
  kado,
  siput,
  kitsune,
  rusa,
  gajah,
  harimau,
  unicorn,
  'lumba-lumba': lumbaLumba,
  wisuda,
  raja,
}

const cache = new Map<CostumeId, Art>()
const artOf = (id: CostumeId) => {
  let art = cache.get(id)
  if (!art) {
    art = ART[id]()
    cache.set(id, art)
  }
  return art
}

const numbers = (d: string) => (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)
const byClass = (root: Element, name: string) => [...root.querySelectorAll(`[class~="${name}"]`)]

function fragment(doc: Document, markup: string) {
  const parsed = new DOMParser().parseFromString(
    `<svg xmlns="${SVG_NS}">${markup}</svg>`,
    'image/svg+xml',
  )
  return [...parsed.documentElement.childNodes].map((node) => doc.importNode(node, true))
}

/** Menambahkan kostum ke SVG rig. Dipanggil sebelum id diberi awalan per instans. */
export function applyCostume(svg: string, costume: CostumeId, face = false): string {
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
  const root = doc.documentElement
  const headMove = byClass(root, 'head-move')[0]
  const body = byClass(root, 'body')[0]
  if (!headMove || !body) return svg
  const headPath = [...headMove.children].find(
    (el) => el.tagName === 'path' && (el.getAttribute('fill') ?? 'none') !== 'none',
  )
  const bodyPath = [...body.children].find(
    (el) => el.tagName === 'path' && (el.getAttribute('fill') ?? 'none') !== 'none',
  )
  const headD = headPath?.getAttribute('d')
  const bodyD = bodyPath?.getAttribute('d')
  if (!headD || !bodyD) return svg
  const h = numbers(headD)
  const [left, , , , , , cx, top, , , , , right, , , , , , , bottom] = h as number[]
  const b = numbers(bodyD)
  const xs = b.filter((_, i) => i % 2 === 0)
  const ys = b.filter((_, i) => i % 2 === 1)
  const outline = (group: Element, d: string) =>
    [...group.children].find((el) => el.getAttribute('d') === d && el.getAttribute('stroke'))
  const headLine = outline(headMove, headD)
  const ink = headLine?.getAttribute('stroke') ?? '#4B4146'
  const headSw = Number(headLine?.getAttribute('stroke-width') ?? 4.6)
  const bodySw = Number(outline(body, bodyD)?.getAttribute('stroke-width') ?? headSw)
  if ([left, cx, top, right, bottom].some((v) => v === undefined || Number.isNaN(v))) return svg

  const art = artOf(costume)
  const sx = (right! - left!) / REF_HEAD_W
  const sy = (bottom! - top!) / REF_HEAD_H
  const bodyLeft = Math.min(...xs)
  const bodyRight = Math.max(...xs)
  const bodyBottom = Math.max(...ys)
  const bsx = (bodyRight - bodyLeft) / REF_BODY_W
  const bsy = (bodyBottom - bottom!) / (220 - 178)

  const defs = doc.createElementNS(SVG_NS, 'defs')
  defs.append(...fragment(doc, `<clipPath id="cos-body"><path d="${bodyD}"/></clipPath>`))
  root.insertBefore(defs, root.firstChild)

  if (art.hood || art.hideEars)
    for (const ear of [...byClass(root, 'ear-l'), ...byClass(root, 'ear-r')]) ear.remove()
  if (art.hood) {
    const transform = `translate(${n(cx!)} ${n(top!)}) scale(${n(sx)} ${n(sy)}) translate(-120 -56)`
    headMove.append(
      ...fragment(
        doc,
        `<g transform="${transform}">${art.hood(ink, headSw / ((sx + sy) / 2))}</g>`,
      ),
    )
    if (face) {
      // Kotak wajah diperlebar supaya tudung beserta hiasannya ikut terlihat.
      const x0 = cx! + (14 - 120) * sx
      const y0 = top! + (8 - 56) * sy
      root.setAttribute('data-face-box', `${n(x0)} ${n(y0)} ${n(212 * sx)} ${n(186 * sy)}`)
    }
  }

  if (art.crown) {
    const transform = `translate(${n(cx!)} ${n(top!)}) scale(${n(sx)} ${n(sy)}) translate(-120 -56)`
    headMove.append(
      ...fragment(
        doc,
        `<g transform="${transform}">${art.crown(ink, headSw / ((sx + sy) / 2))}</g>`,
      ),
    )
  }

  const armAt = [...body.children].find((el) => el.getAttribute('class') === 'arm-l') ?? null
  const transform = `translate(${n(cx!)} ${n(bottom!)}) scale(${n(bsx)} ${n(bsy)}) translate(-120 -178)`
  for (const node of fragment(
    doc,
    `<g clip-path="url(#cos-body)"><g transform="${transform}">${art.body(ink, bodySw / ((bsx + bsy) / 2))}</g></g>` +
      `<path d="${bodyD}" fill="none" stroke="${ink}" stroke-width="${bodySw}" stroke-linecap="round" stroke-linejoin="round"/>`,
  ))
    body.insertBefore(node, armAt)

  for (const arm of [...byClass(root, 'arm-l'), ...byClass(root, 'arm-r')])
    for (const path of arm.querySelectorAll('path'))
      if ((path.getAttribute('fill') ?? 'none') !== 'none') path.setAttribute('fill', art.sleeve)

  if (art.tail) {
    const tails = byClass(root, 'tail').flatMap((tail) => [...tail.querySelectorAll('path')])
    for (const el of body.children) {
      if (el === bodyPath) break
      if (el.tagName === 'path' && el.getAttribute('fill') === 'none')
        tails.push(el as SVGPathElement)
    }
    for (const path of tails) {
      const color = path.getAttribute('stroke')
      if (color && color !== ink) path.setAttribute('stroke', art.tail)
    }
  }

  if (art.plate && !face) {
    const whole = byClass(root, 'whole')[0]
    if (whole) {
      const rx = (bodyRight - bodyLeft) * 0.66
      const [plate] = fragment(
        doc,
        `<ellipse cx="${n(cx!)}" cy="${n(bodyBottom)}" rx="${n(rx)}" ry="${n(rx * 0.13)}" fill="#FFFFFF" stroke="${ink}" stroke-width="${n(bodySw * 0.8)}"/>`,
      )
      if (plate) whole.insertBefore(plate, body)
    }
  }

  return new XMLSerializer().serializeToString(root)
}
