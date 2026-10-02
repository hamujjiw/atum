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

  if (art.hood) {
    for (const ear of [...byClass(root, 'ear-l'), ...byClass(root, 'ear-r')]) ear.remove()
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
