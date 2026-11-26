// Pembangun gambar kostum set (docs/PRD_Kostum_Set_atum.md bagian 4.6 dan 4.7).
//
// Enam set final dari lembar gaya (Kerja, Kondektur, Kimono, Samurai, Peri, Ninja) disalin apa adanya dari
// src/components/ui/setArtData.ts; sepuluh set lain dibangun di sini dari kerangka Kondektur (satu kain, lengan
// baju sewarna badan, manset beda nada halus, kontras hanya di depan, jahitan bahu raglan). Hasilnya ditulis
// kembali ke setArtData.ts, dan (kalau diberi folder) sets.json untuk tools/costume-check.
//
// Pakai: node tools/costume-art/build.mjs [folder-sets-json]

import fs from 'node:fs'
import path from 'node:path'

import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const target = path.join(root, 'src/components/ui/setArtData.ts')
const source = fs.readFileSync(target, 'utf8')

const FINAL = ['kimono', 'samurai', 'peri', 'kerja', 'ninja', 'kondektur']
const ORDER = [
  'kerja',
  'kondektur',
  'ramen',
  'sekolah',
  'piyama',
  'pelaut',
  'kimono',
  'ninja',
  'yukata',
  'dingin',
  'parfait',
  'penyihir',
  'peri',
  'kerajaan',
  'bulan',
  'samurai',
]

function readFinal(id) {
  const block = source.match(new RegExp(`\\n  ${id}: \\{([\\s\\S]*?)\\n  \\}`))
  if (!block) throw new Error(`set final ${id} tidak ditemukan`)
  const field = (name) => block[1].match(new RegExp(`${name}: '([^']*)'`))?.[1]
  return {
    top: Number(block[1].match(/top: (-?[\d.]+)/)[1]),
    head: field('head'),
    body: field('body'),
    ...(field('back') ? { back: field('back') } : {}),
  }
}

// ---------- kerangka ----------

const INK = '#4B4146'
const SHOULDER_L =
  'M90 171 C86 169.5 81.5 169 77 169 C70.4 169 65 174.4 65 181 A12 12 0 0 0 66.12 186.07 Q67 188 69.58 188.42'
const SHOULDER_R =
  'Q173 188 173.88 186.07 A12 12 0 0 0 175 181 C175 174.4 169.6 169 163 169 C158.5 169 154 169.5 150 171 Z'
const HEM = {
  v1: 'C68.5 195 68 203 70 207 Q74 214 86 215 Q120 218 154 215 Q166 214 170 207 C172 203 171.5 195 170.42 188.42',
  // Kelim berenda (seperti Peri): lima lengkung kecil.
  lace: 'C68.5 195 68 203 70 207 Q74 214 82 212 Q92 218 102 213 Q111 219 120 214 Q129 219 138 213 Q148 218 158 212 Q166 214 170 207 C172 203 171.5 195 170.42 188.42',
}
const silhouette = (hem) => `${SHOULDER_L} ${HEM[hem]} ${SHOULDER_R}`
const TUBE =
  'M-10.5 0 C-10.5 -5.8 -5.8 -10 0 -10 C5.8 -10 10.5 -5.8 10.5 0 C11.6 3.5 11.2 7.5 8.8 10.4 Q8.3 12.4 6 12.4 H-6 Q-8.3 12.4 -8.8 10.4 C-11.2 7.5 -11.6 3.5 -10.5 0 Z'
const CUFF =
  'M-10.1 8.9 Q0 10.5 10.1 8.9 C9.6 9.4 9.2 9.9 8.8 10.4 Q8.3 12.4 6 12.4 H-6 Q-8.3 12.4 -8.8 10.4 C-9.2 9.9 -9.6 9.4 -10.1 8.9 Z'
const ARM = {
  l: 'translate(77 181) rotate(38) scale(-1 1)',
  r: 'translate(163 181) rotate(-38)',
}
const RL = 'stroke-linejoin="round" stroke-linecap="round"'

const armGroup = (side, inner) =>
  `<g class="arm-${side}"><g class="arm-${side}-move"><g transform="${ARM[side]}">${inner}</g></g></g>`

/** Bentuk dengan garis detail (2,2 kecuali diberi). */
const shape = (d, fill, w = 2.2) =>
  `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" ${RL}/>`
const line = (d, color, w) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" ${RL}/>`
const dot = (cx, cy, r, fill, w = 2) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ''}/>`
const shine = (cx, cy, rx, ry, rot, op = '.55') =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#FFFFFF" opacity="${op}" transform="rotate(${rot} ${cx} ${cy})"/>`

/** Bintang lima sudut membulat berpusat (cx, cy). */
function star(cx, cy, r, fill, w = 1.8) {
  const pts = []
  for (let i = 0; i < 10; i++) {
    const a = (-90 + i * 36) * (Math.PI / 180)
    const rr = i % 2 ? r * 0.5 : r
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`)
  }
  const d = `M${pts[0]}L${pts.slice(1).join('L')}Z`
  return w
    ? `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" ${RL}/>`
    : `<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width="1" ${RL}/>`
}

/**
 * Bulan sabit berisi: perut tebal di tengah yang meruncing ke dua ujung membulat kecil (lingkaran luar r dikurangi
 * lingkaran dalam 0,875 r yang digeser 0,56 r), dimiringkan `rot` derajat. `face` menambah mata tidur dan pipi.
 */
function moon(cx, cy, r, rot, face = false) {
  const ri = r * 0.875
  const d = r * 0.56
  const x = (r * r - ri * ri + d * d) / (2 * d)
  const y = Math.sqrt(r * r - x * x)
  const p = (n) => fmt(n)
  const shapeD = `M${p(x)} ${p(-y)} A${p(r)} ${p(r)} 0 1 0 ${p(x)} ${p(y)} A${p(ri)} ${p(ri)} 0 1 1 ${p(x)} ${p(-y)} Z`
  const belly = -r + (r - (d - ri)) / 2
  const details = face
    ? line(
        `M${p(belly - r * 0.16)} ${p(-r * 0.12)} q${p(r * 0.16)} ${p(r * 0.14)} ${p(r * 0.32)} 0`,
        INK,
        1.2,
      ) +
      `<ellipse cx="${p(belly + r * 0.02)}" cy="${p(r * 0.26)}" rx="${p(r * 0.13)}" ry="${p(r * 0.08)}" fill="${C.coral}"/>`
    : ''
  return (
    `<g transform="translate(${cx} ${cy}) rotate(${rot})">` +
    `<path d="${shapeD}" fill="#FDE9B0" stroke="${INK}" stroke-width="${r > 6 ? 2 : 1.6}" ${RL}/>` +
    details +
    '</g>'
  )
}

/**
 * Badan baju satu kain dari kerangka Kondektur: `base` warna kain, `cuff` manset beda nada halus, `seam` jahitan
 * warna tua keluarga baju, `front` detail kontras di depan (dipotong siluet), `motif` isi pola (koordinat badan,
 * ikut ke tabung lewat topeng), `hem` bentuk kelim.
 */
function body({ base, cuff, seam, front = '', motif, hem = 'v1' }) {
  const sil = silhouette(hem)
  const olx = (d) =>
    `<path class="olx" d="${d}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>`
  const pattern = (id) =>
    motif
      ? `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${motif.size}" height="${motif.size}">${motif.tile}</pattern>`
      : ''
  const tube = (side) =>
    `<g clip-path="url(#paw${side})"><g data-arm="${side}"></g></g>` +
    `<clipPath id="ring${side}"><path clip-rule="evenodd" d="M-40 -40 H40 V40 H-40 Z M0 -9.6 A9.6 9.6 0 1 0 0 9.6 A9.6 9.6 0 1 0 0 -9.6 Z"/></clipPath>` +
    `<g clip-path="url(#ring${side})"><path class="mk" d="${TUBE}" fill="none"/><path class="kain" d="${TUBE}" fill="${base}"/>` +
    `<path d="${CUFF}" fill="${cuff}"/>${line('M-9.9 8.9 Q0 10.5 9.9 8.9', seam, 1.4)}` +
    `${shine(-4.5, 5, 2.2, 1.3, 70, '.45')}</g>`
  const tubeMask = (side) =>
    armGroup(side, `<path d="${TUBE}" fill="#fff"/><path d="${CUFF}" fill="#000"/>`)
  return [
    '<clipPath id="pawl"><rect x="-20" y="11.6" width="40" height="20"/></clipPath>',
    '<clipPath id="pawr"><rect x="-20" y="11.6" width="40" height="20"/></clipPath>',
    `<g class="set-ol">${olx(sil)}`,
    armGroup('l', `<g clip-path="url(#pawl)"><g data-arm-ol="l"></g></g>${olx(TUBE)}`),
    armGroup('r', `<g clip-path="url(#pawr)"><g data-arm-ol="r"></g></g>${olx(TUBE)}`),
    '</g>',
    `<path class="mk" d="${sil}" fill="none"/>`,
    `<clipPath id="gclip"><path d="${sil}"/></clipPath>`,
    `<g clip-path="url(#gclip)"><path class="kain" d="${sil}" fill="${base}"/>`,
    motif ? `${pattern('ptb')}<path d="${sil}" fill="url(#ptb)"/>` : '',
    front,
    shine(71, 176, 2.2, 1.3, -20, '.45'),
    shine(169, 176, 2.2, 1.3, -20, '.45'),
    '</g>',
    armGroup('l', tube('l')),
    armGroup('r', tube('r')),
    motif
      ? `<mask id="tubem" maskUnits="userSpaceOnUse" x="0" y="100" width="240" height="160">${tubeMask('l')}${tubeMask('r')}</mask>` +
        `<g mask="url(#tubem)">${pattern('ptt')}<path d="M30 140 H210 V240 H30 Z" fill="url(#ptt)"/></g>`
      : '',
    `<path class="seam" d="M86 172 Q80.5 185.5 69.58 188.42" fill="none" stroke="${seam}" stroke-width="1.4" stroke-linecap="round"/>`,
    `<path class="seam" d="M154 172 Q159.5 185.5 170.42 188.42" fill="none" stroke="${seam}" stroke-width="1.4" stroke-linecap="round"/>`,
  ].join('')
}

/** Pita dua simpul berpusat (cx, cy). */
function bow(cx, cy, s, fill, knot) {
  const L = `M${cx} ${cy} C${cx - 7 * s} ${cy - 8 * s} ${cx - 17 * s} ${cy - 6 * s} ${cx - 15 * s} ${cy + 1 * s} C${cx - 13 * s} ${cy + 8 * s} ${cx - 6 * s} ${cy + 6 * s} ${cx} ${cy} Z`
  const R = `M${cx} ${cy} C${cx + 7 * s} ${cy - 8 * s} ${cx + 17 * s} ${cy - 6 * s} ${cx + 15 * s} ${cy + 1 * s} C${cx + 13 * s} ${cy + 8 * s} ${cx + 6 * s} ${cy + 6 * s} ${cx} ${cy} Z`
  return shape(L, fill) + shape(R, fill) + dot(cx, cy, 3.4 * s, knot)
}

const fmt = (n) => Number(n.toFixed(2))

// ---------- sepuluh set ----------

const C = {
  cream: '#FFF8EE',
  white: '#FFFFFF',
  butter: '#FCE3A0',
  coral: '#F7B2A5',
  pink: '#F8CFE0',
  pinkDeep: '#EFA9C6',
  mint: '#C8EED6',
  blue: '#A9BCF5',
  blueDeep: '#8FA6E6',
}

const NEW = {
  // Koki Ramen: topi koki pendek bulat; baju koki krem dengan celemek koral bermotif naruto.
  ramen: {
    top: 6,
    head:
      shape(
        'M97 52 C85 47 86 28 100 30 C98 14 114 7 122 15 C130 6 148 13 142 30 C155 29 157 47 143 52 Z',
        C.white,
        3.6,
      ) +
      shape('M95 50 Q120 56 145 50 Q147 56 145 61 Q120 67 95 61 Q93 56 95 50 Z', '#F2E6D6') +
      line('M108 28 Q111 39 110 50', '#D9C4AA', 1.8) +
      line('M120 24 V51', '#D9C4AA', 1.6) +
      line('M132 28 Q129 39 130 50', '#D9C4AA', 1.8) +
      dot(120, 56, 3.4, C.coral, 1.8) +
      shine(104, 26, 5, 2.6, -25),
    body: body({
      base: C.cream,
      cuff: '#F2E6D6',
      seam: '#DCC8B0',
      front:
        line('M99 186 Q100 178 104 171', INK, 5.2) +
        line('M99 186 Q100 178 104 171', C.coral, 2.6) +
        line('M141 186 Q140 178 136 171', INK, 5.2) +
        line('M141 186 Q140 178 136 171', C.coral, 2.6) +
        shape(
          'M97 184 Q120 187 143 184 Q148 184 148 189 L149 209 Q149 214 143 214.5 Q120 216.5 97 214.5 Q91 214 91 209 L92 189 Q92 184 97 184 Z',
          C.coral,
        ) +
        line('M95 192 Q120 195 145 192', '#E9A292', 1.4) +
        dot(120, 202, 6.2, C.white, 2) +
        line(
          'M119.4 202 a1.6 1.6 0 1 1 1.6 1.6 a3 3 0 1 1 -3 -3 a4.2 4.2 0 0 1 4.2 4.2',
          C.pinkDeep,
          1.6,
        ) +
        shine(84, 190, 5, 2.5, -60),
    }),
  },

  // Seragam Sekolah: baret biru tua; blus putih kebiruan, kerah sailor biru tua bergaris, pita besar koral.
  sekolah: {
    top: 30,
    head:
      shape('M85 57 C78 43 98 33 121 33 C145 33 163 43 155 57 Q120 66 85 57 Z', '#8E9BD8', 3.6) +
      line('M89 53 Q120 61 151 53', '#7F8CCB', 1.6) +
      dot(126, 31, 3.6, '#8E9BD8', 2) +
      star(140, 48, 3.4, C.butter, 1.4) +
      shine(102, 41, 5.4, 2.6, -15),
    body: body({
      base: '#EEF1FC',
      cuff: '#E1E6F8',
      seam: '#B9C3EA',
      front:
        shape(
          'M82 171 Q101 176 120 197 Q139 176 158 171 Q154 186 120 209 Q86 186 82 171 Z',
          '#8E9BD8',
        ) +
        line('M87 177 Q104 186 120 202 Q136 186 153 177', C.white, 1.6) +
        bow(120, 200, 1, C.coral, C.coral) +
        shape('M117 203 Q112 209 111 213 Q115 215 118 212 Q119 207 120 204 Z', C.coral, 1.8) +
        shape('M123 203 Q128 209 129 213 Q125 215 122 212 Q121 207 120 204 Z', C.coral, 1.8),
    }),
  },

  // Piyama Bintang: topi tidur terkulai berpompom; piyama lila bermotif bintang dan titik, kancing besar.
  piyama: {
    top: 16,
    head:
      shape(
        'M90 60 C86 36 104 20 124 20 C142 20 156 23 161 29 Q164 35 157 36 C150 35 146 39 147 50 L149 60 Q120 67 90 60 Z',
        '#C9BDF2',
        3.6,
      ) +
      shape('M90 53 Q120 60 149 53 Q150 57.5 149 61 Q120 68 90 61 Q89 57 90 53 Z', C.white) +
      dot(163, 27, 6.8, C.butter, 2.2) +
      star(111, 38, 5, C.butter, 1.6) +
      star(134, 31, 3.4, C.butter, 1.4) +
      shine(100, 36, 4.8, 2.4, -30),
    body: body({
      base: '#C9BDF2',
      cuff: '#BDAFEC',
      seam: '#A596E0',
      motif: {
        size: 16,
        tile: star(4, 4.5, 2.6, C.butter, 0) + '<circle cx="12" cy="12.5" r="1.3" fill="#FFFFFF"/>',
      },
      front:
        line('M123 178 Q125 196 123 216', '#A596E0', 1.4) +
        dot(120, 187, 3.6, C.butter) +
        dot(120, 198, 3.6, C.butter) +
        dot(120, 209, 3.6, C.butter) +
        shape('M95 193 A7 7 0 1 0 101 204 A5.4 5.4 0 1 1 95 193 Z', C.butter, 1.8),
    }),
  },

  // Pelaut: topi pelaut putih bergaris biru; kaus bergaris biru-putih, kerah pelaut biru besar, pita koral.
  pelaut: {
    top: 28,
    head:
      shape('M94 58 C93 38 105 30 120 30 C135 30 147 38 146 58 Z', C.white, 3.6) +
      shape('M83 57 Q120 67 157 57 Q162 47 153 42 Q120 52 87 42 Q78 47 83 57 Z', C.white, 3.6) +
      line('M86 50 Q120 59.5 154 50', C.blueDeep, 3) +
      dot(120, 38, 3.4, C.blueDeep, 1.8) +
      shine(106, 37, 5, 2.4, -20),
    body: body({
      base: '#FBFCFF',
      cuff: '#ECF1FA',
      seam: '#B9CBE6',
      motif: {
        size: 8,
        tile: '<rect x="0" y="4.4" width="8" height="3" fill="#9DB8EA"/>',
      },
      front:
        shape(
          'M78 171 Q100 175 120 195 Q140 175 162 171 Q160 188 120 210 Q80 188 78 171 Z',
          C.blueDeep,
        ) +
        line('M83 176 Q103 184 120 202 Q137 184 157 176', C.white, 1.8) +
        bow(120, 202, 0.78, C.coral, C.coral),
    }),
  },

  // Yukata Festival: topi jerami berpita dan bunga; happi aqua bermizutama dengan lapel biru tegak dan sabuk merah muda.
  yukata: {
    top: 32,
    head:
      shape('M100 56 C99 42 108 35 120 35 C132 35 141 42 140 56 Z', C.butter, 3.6) +
      shape('M100 49 Q120 53 140 49 L140.5 55 Q120 59 99.5 55 Z', C.pinkDeep) +
      shape(
        'M84 58 Q120 50 156 58 Q160 64 151 65.5 Q120 70 89 65.5 Q80 64 84 58 Z',
        C.butter,
        3.6,
      ) +
      line('M92 61.5 Q120 57 148 61.5', '#EAC97A', 1.4) +
      [0, 72, 144, 216, 288]
        .map((a) => {
          const t = (a - 90) * (Math.PI / 180)
          return dot(fmt(132 + 3.6 * Math.cos(t)), fmt(45 + 3.6 * Math.sin(t)), 3, C.white, 1.6)
        })
        .join('') +
      dot(132, 45, 2, C.butter, 0) +
      shine(108, 41, 4.4, 2.2, -20),
    body: body({
      base: '#BFE7F2',
      cuff: '#B0DEEC',
      seam: '#86C5DA',
      motif: {
        size: 13,
        tile: '<circle cx="3.25" cy="3.25" r="2.3" fill="#FFFFFF"/><circle cx="9.75" cy="9.75" r="2.3" fill="#FFFFFF"/>',
      },
      front:
        shape('M106 171 Q104 194 106 217 L114 217 Q112 194 114 171 Z', '#5FA8C6') +
        shape('M134 171 Q136 194 134 217 L126 217 Q128 194 126 171 Z', '#5FA8C6') +
        [181, 189, 197, 205, 213]
          .map((y) => dot(110, y, 1.3, C.white, 0) + dot(130, y, 1.3, C.white, 0))
          .join('') +
        shape(
          'M66 200 Q120 208 174 200 Q175 203 174 206.5 Q120 214.5 66 206.5 Q65 203 66 200 Z',
          C.pink,
        ) +
        shape('M150 203 C146 196 138 198 140 203.5 C142 209 148 207 150 203 Z', C.pinkDeep) +
        shape('M150 203 C154 196 162 198 160 203.5 C158 209 152 207 150 203 Z', C.pinkDeep) +
        dot(150, 203, 2.8, C.pink),
    }),
  },

  // Musim Dingin: topi rajut berpompom; mantel menggembung koral, syal mint, kancing kayu.
  dingin: {
    top: 8,
    head:
      shape('M88 60 C85 36 102 26 120 26 C138 26 155 36 152 60 Z', C.mint, 3.6) +
      line('M104 31 Q101 44 102 55', '#96D6AE', 1.8) +
      line('M120 27 V56', '#96D6AE', 1.8) +
      line('M136 31 Q139 44 138 55', '#96D6AE', 1.8) +
      shape('M85 52 Q120 60 155 52 Q158 59 154 65 Q120 73 86 65 Q82 59 85 52 Z', C.mint, 2.4) +
      [94, 102, 110, 118, 126, 134, 142, 150]
        .map((x) => line(`M${x} ${57 + Math.abs(x - 120) * 0.05} v6`, '#96D6AE', 1.6))
        .join('') +
      dot(120, 19, 10, C.cream, 2.4) +
      shine(116, 15, 3.4, 1.8, -25) +
      shine(100, 38, 5, 2.5, -25),
    body: body({
      base: '#F4B9AA',
      cuff: '#EDA99A',
      seam: '#D9897A',
      front:
        line('M69 195 Q120 203 171 195', '#D9897A', 1.4) +
        shape(
          'M84 173 Q120 186 156 173 Q158 179 155 182 Q120 195 85 182 Q82 179 84 173 Z',
          C.mint,
        ) +
        shape('M97 184 Q92 196 94 208 Q99 211 105 208 Q103 196 107 186 Z', C.mint) +
        line('M95.5 196 Q100 197.5 104.5 196', C.white, 1.8) +
        line('M95 202 Q100 203.5 105 202', C.white, 1.8) +
        line('M96 208 v4 M100 209 v4 M104 208 v4', '#93D3AE', 1.6) +
        `<rect x="128" y="193" width="12" height="5.4" rx="2.7" fill="#D4B392" stroke="${INK}" stroke-width="1.8"/>` +
        `<rect x="128" y="204" width="12" height="5.4" rx="2.7" fill="#D4B392" stroke="${INK}" stroke-width="1.8"/>` +
        line(
          'M66 211 Q72 207 78 211 Q84 215 90 212 Q96 216 102 213 Q108 217 114 214 Q120 218 126 214 Q132 217 138 213 Q144 216 150 212 Q156 215 162 211 Q168 207 174 211',
          C.cream,
          6,
        ) +
        shine(84, 192, 5, 2.5, -60),
    }),
  },

  // Parfait: baret stroberi berdaun; baju krim berenda dengan taburan warna dan pita merah muda.
  parfait: {
    top: 4,
    head:
      shape('M88 57 C83 43 101 34 121 34 C142 34 158 44 152 57 Q120 65 88 57 Z', '#F49A9A', 3.6) +
      [
        [100, 47],
        [111, 41],
        [134, 41],
        [143, 49],
        [107, 53],
        [128, 52],
        [94, 53],
        [148, 54],
      ]
        .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.4" ry="2" fill="${C.butter}"/>`)
        .join('') +
      shape(
        'M106 40 C100 34 106 26 113 28 C112 20 128 18 128 26 C135 25 140 34 134 40 Q120 44 106 40 Z',
        C.cream,
        2.4,
      ) +
      line('M110 34 Q120 36 130 33', '#EAD9C0', 1.4) +
      shape('M114 25 C109 21 112 17 118 21 Z', C.mint, 1.6) +
      shape('M127 25 C132 21 129 17 123 21 Z', C.mint, 1.6) +
      line('M121 21 Q123 13 129 10', INK, 2) +
      dot(121, 20, 5.6, '#EF6F7A', 2.2) +
      shine(119, 18, 1.8, 1, -30, '.7'),
    body: body({
      base: '#FFF1D6',
      cuff: '#F8E5C2',
      seam: '#E6C79C',
      hem: 'lace',
      motif: {
        size: 15,
        tile:
          `<rect x="2" y="3" width="5" height="2" rx="1" fill="${C.pinkDeep}" transform="rotate(-30 4.5 4)"/>` +
          `<rect x="9" y="10" width="5" height="2" rx="1" fill="#9FD9B4" transform="rotate(25 11.5 11)"/>`,
      },
      front:
        line(
          'M69 205 Q75 209 81 206 Q87 210 93 207 Q99 211 105 208 Q111 212 117 208.5 Q123 212 129 208.5 Q135 211 141 207.5 Q147 210 153 206.5 Q159 209 165 205.5 Q169 207 171 205',
          C.white,
          3,
        ) +
        bow(120, 188, 0.9, C.pink, C.pinkDeep) +
        dot(120, 202, 3.6, '#F49A9A') +
        dot(120, 212, 3.6, '#F49A9A'),
    }),
  },

  // Penyihir Mungil: topi penyihir terkulai berujung bola; jubah pendek lila berbintang, kerah bulat putih dan bros.
  penyihir: {
    top: 4,
    head:
      shape(
        'M97 59 C99 40 106 26 116 18 C125 11 138 6 147 10 Q152 15 145 18 C134 22 130 36 140 59 Z',
        '#B7A3E8',
        3.6,
      ) +
      shape('M97.5 51 Q118 56 138 51 L140 58 Q118 63 97 58 Z', C.butter) +
      shape(
        'M80 59 Q120 50 160 59 Q165 66 154 67.5 Q120 72 86 67.5 Q75 66 80 59 Z',
        '#A894DD',
        3.6,
      ) +
      dot(151, 9, 5.4, C.butter, 2.2) +
      star(116, 37, 5, C.butter, 1.6) +
      shine(108, 32, 4, 2, -50),
    body: body({
      base: '#B7A3E8',
      cuff: '#AA95E0',
      seam: '#8D79CC',
      front:
        shape('M120 180 C112 177 101 179 102 185 C103 190 113 190 120 185 Z', C.white) +
        shape('M120 180 C128 177 139 179 138 185 C137 190 127 190 120 185 Z', C.white) +
        dot(120, 187, 3.8, C.butter) +
        star(92, 200, 4.6, C.butter) +
        star(147, 196, 4.6, C.butter) +
        star(124, 205, 3.6, C.butter) +
        line('M66 208 Q120 219 174 208', C.butter, 3),
    }),
  },

  // Kerajaan: mahkota bulat berbola; baju pangeran merah muda berselempang dan kerah bulu, jubah pendek biru.
  kerajaan: {
    top: 18,
    head:
      shape(
        'M92 60 L93 44 C93 37 102 37 103 44 Q107 50 111 41 C113 33 127 33 129 41 Q133 50 137 44 C138 37 147 37 147 44 L148 60 Q120 66 92 60 Z',
        C.butter,
        3.6,
      ) +
      dot(98, 33, 4.6, C.butter, 2) +
      dot(120, 27, 5.2, C.butter, 2) +
      dot(142, 33, 4.6, C.butter, 2) +
      shape('M93 54 Q120 59 147 54 L147.5 60 Q120 66 92.5 60 Z', C.white, 2) +
      [98, 106, 114, 122, 130, 138]
        .map((x) => dot(x + 2, 58.6 + (Math.abs(x + 2 - 120) < 10 ? 0.6 : 0), 0.9, INK, 0))
        .join('') +
      dot(120, 46, 3.6, C.pinkDeep, 1.8) +
      shine(102, 47, 3.4, 1.7, -10),
    body: body({
      base: '#F2BFD5',
      cuff: '#EAB0C9',
      seam: '#D592B2',
      front:
        shape('M86 176 Q92 172 98 177 L160 208 Q158 215 150 213 Z', C.butter) +
        dot(132, 197, 4.2, C.white, 2) +
        dot(132, 197, 1.8, C.pinkDeep, 0) +
        shape(
          'M82 172 Q120 186 158 172 Q160 177 156 181 Q148 185 140 183 Q130 189 120 186 Q110 189 100 183 Q92 185 84 181 Q80 177 82 172 Z',
          C.white,
        ) +
        dot(100, 180, 1.1, INK, 0) +
        dot(140, 180, 1.1, INK, 0) +
        dot(112, 183, 1.1, INK, 0) +
        dot(128, 183, 1.1, INK, 0) +
        dot(107, 205, 3.6, C.butter),
    }),
    back:
      shape(
        'M72 173 C56 186 49 205 54 215 Q120 226 186 215 C191 205 184 186 168 173 Z',
        C.blue,
        3.6,
      ) +
      line('M54.5 211.5 Q120 223 185.5 211.5', C.white, 4.6) +
      shine(58, 199, 4, 2, -70),
  },

  // Bulan dan Bintang: topi bulat malam dengan bulan sabit; jubah malam bertabur bintang dan bros bulan.
  bulan: {
    top: 4,
    head:
      shape('M90 60 C88 40 103 30 120 30 C137 30 152 40 150 60 Q120 67 90 60 Z', '#8D97D6', 3.6) +
      line('M146 40 A16 16 0 1 0 126 14', INK, 10) +
      line('M146 40 A16 16 0 1 0 126 14', C.butter, 6) +
      star(110, 45, 4, C.butter, 1.6) +
      star(130, 51, 2.8, C.butter, 1.4) +
      dot(100, 52, 1.4, C.white, 0) +
      shine(102, 40, 4.4, 2.2, -25),
    body: body({
      base: '#8D97D6',
      cuff: '#828CCD',
      seam: '#6F79BC',
      motif: {
        size: 18,
        tile: star(5, 5.5, 2.8, C.butter, 0) + '<circle cx="13.5" cy="14" r="1.3" fill="#FFFFFF"/>',
      },
      front: moon(124, 197, 12.5, -25, true) + line('M68 208 Q120 219 172 208', C.butter, 2.6),
    }),
  },
}

// Kimono: topi final dari lembar gaya; badan dibangun ulang dari kerangka dengan warna dan detail depan yang sama,
// jadi tabung hanya berisi warna dasar dan motif titiknya statis bertopeng (revisi 12). Obi turun 2 satuan (mulai
// y 197 seperti Ninja): garis atasnya dulu bertemu sudut manset tempat telapak menyembul, sehingga 2 px bulu
// terbaca di dalam topeng (Miko, diam, t 1,85 s).
const KIMONO_BODY = body({
  base: '#F8CFE0',
  cuff: '#F2BFD5',
  seam: '#E3A2BF',
  motif: {
    size: 11,
    tile: '<circle cx="2.75" cy="2.75" r="2" fill="#FFFFFF"/><circle cx="8.25" cy="8.25" r="2" fill="#FFFFFF"/>',
  },
  front:
    shape('M140 171 Q134 186 122 195 Q118 193 116 189 Q128 182 132 171 Z', C.cream) +
    shape('M100 171 Q108 189 126 202 Q131 200 133 196 Q117 187 109 171 Z', C.cream) +
    shape(
      'M64 197 Q120 206 176 197 Q178 202 176 207 Q120 216 64 207 Q62 202 64 197 Z',
      C.butter,
      2.4,
    ) +
    line('M66 202.5 Q120 211.5 174 202.5', C.pinkDeep, 2.2) +
    dot(120, 207, 4, C.pinkDeep) +
    shine(84, 190, 5, 2.5, -60),
})

/** Bunga asagao (morning glory) membulat: kelopak bundar, bintang putih di tengah, putik mentega. */
function asagao(cx, cy, r, fill) {
  const rays = [0, 72, 144, 216, 288]
    .map((a) => {
      const t = ((a - 90) * Math.PI) / 180
      return `M${cx} ${cy} L${fmt(cx + r * 0.62 * Math.cos(t))} ${fmt(cy + r * 0.62 * Math.sin(t))}`
    })
    .join(' ')
  return (
    dot(cx, cy, r, fill, 2) +
    dot(cx, cy, r * 0.48, C.white, 0) +
    line(rays, C.white, 1.4) +
    dot(cx, cy, r * 0.17, C.butter, 0)
  )
}

// Topi pilihan untuk tema yang sedang dipilih pemilik (masukan A5): varian A dipakai di aplikasi sampai pemilik
// memilih; galeri katalog menampilkan keduanya.
const HAT_VARIANTS = {
  yukata: {
    a: {
      label: 'Topi jerami kecil miring dengan bunga asagao',
      top: 30,
      head:
        '<g transform="rotate(-10 120 58)">' +
        shape('M104 55 C103 44 110 38 120 38 C130 38 137 44 136 55 Z', C.butter, 3.6) +
        shape('M104 49 Q120 52 136 49 L136.5 55 Q120 58 103.5 55 Z', C.pinkDeep) +
        shape(
          'M90 57 Q120 51 150 57 Q153 62 146 63.5 Q120 67 94 63.5 Q87 62 90 57 Z',
          C.butter,
          3.6,
        ) +
        line('M97 60.5 Q120 57 143 60.5', '#EAC97A', 1.4) +
        shine(111, 43, 3.6, 1.8, -20) +
        '</g>' +
        shape('M134 50 C138 42 148 41 151 47 C146 50 140 52 134 50 Z', C.mint, 1.8) +
        asagao(140, 45, 7.6, '#9FB0F0'),
    },
    b: {
      label: 'Jepit bunga asagao besar di antara telinga',
      top: 20,
      head:
        shape('M108 58 C96 52 92 42 99 39 C106 37 112 46 113 56 Z', C.mint, 1.8) +
        shape('M135 58 C147 53 152 44 147 40 C141 37 133 46 131 56 Z', C.mint, 1.8) +
        `<rect x="109" y="53" width="24" height="7" rx="3.5" fill="${C.butter}" stroke="${INK}" stroke-width="1.8"/>` +
        asagao(122, 38, 16, '#9FB0F0') +
        asagao(101, 50, 7.4, C.pinkDeep) +
        shine(112, 30, 4, 2, -35),
    },
  },
  bulan: {
    a: {
      label: 'Topi penyihir pendek terkulai dengan bulan sabit',
      top: 14,
      head:
        shape(
          'M100 59 C101 45 108 34 119 28 C111 26 102 27 97 31 Q92 27 97 22 C106 15 128 15 134 27 C139 37 141 48 141 59 Z',
          '#8D97D6',
          3.6,
        ) +
        dot(95, 28, 4.6, C.butter, 2) +
        shape(
          'M84 60 Q120 52 156 60 Q160 66 151 67.5 Q120 72 89 67.5 Q80 66 84 60 Z',
          '#7F8ACF',
          3.6,
        ) +
        line('M90 63.5 Q120 67.5 150 63.5', C.butter, 2) +
        moon(131, 45, 8.4, -25) +
        star(112, 44, 3, C.butter, 1.4) +
        star(122, 33, 2.4, C.butter, 1.2) +
        shine(108, 33, 3.4, 1.7, -40),
    },
    b: {
      label: 'Topi tidur terkulai dengan pompom bulan sabit',
      top: 14,
      head:
        shape(
          'M150 60 C154 36 136 20 116 20 C98 20 84 23 79 29 Q76 35 83 36 C90 35 94 39 93 50 L91 60 Q120 67 150 60 Z',
          '#8D97D6',
          3.6,
        ) +
        shape('M150 53 Q120 60 91 53 Q90 57.5 91 61 Q120 68 150 61 Q151 57 150 53 Z', '#E3E6FA') +
        moon(84, 27, 8.6, -25) +
        star(128, 36, 4.4, C.butter, 1.6) +
        star(108, 31, 2.8, C.butter, 1.4) +
        dot(140, 44, 1.4, C.white, 0) +
        dot(116, 45, 1.2, C.white, 0) +
        shine(134, 30, 4.4, 2.2, 25),
    },
  },
}
for (const [id, v] of Object.entries(HAT_VARIANTS))
  Object.assign(NEW[id], { top: v.a.top, head: v.a.head })

const ART = {}
for (const id of ORDER) ART[id] = FINAL.includes(id) ? readFinal(id) : NEW[id]
ART.kimono = { ...ART.kimono, body: KIMONO_BODY }

const esc = (s) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")
const entries = ORDER.map((id) => {
  const a = ART[id]
  return [
    `  ${id}: {`,
    `    top: ${a.top},`,
    `    head: '${esc(a.head)}',`,
    `    body: '${esc(a.body)}',`,
    ...(a.back ? [`    back: '${esc(a.back)}',`] : []),
    '  },',
  ].join('\n')
})

const header = `/*
 * GAMBAR SET (PRD Kostum Set Bagian 4.6 dan 4.7), di koordinat rig remaja. Dibuat oleh
 * tools/costume-art/build.mjs: enam tema dari lembar gaya revisi 12 (Kerja Mungil, Kondektur, Kimono, Ninja, Peri,
 * Samurai) dan sepuluh tema A5 dari kerangka Kondektur. Jangan disunting manual; ubah pembangunnya lalu jalankan
 * ulang. Isi \`head\` masuk ke head-move, \`body\` (lapisan garis, badan baju, lengan baju, jahitan) ke akhir grup
 * body, dan \`back\` (opsional) ke awal grup whole.
 */

import type { SetId } from '@/domain/costume'

export interface SetArt {
  head: string
  body: string
  back?: string
  /** Puncak gambar topi di koordinat rig remaja, untuk kotak wajah. */
  top: number
}

export const SET_ART: Record<SetId, SetArt> = {
${entries.join('\n')}
}
`
fs.writeFileSync(target, header)

const outDir = process.argv[2]
if (outDir) {
  fs.mkdirSync(outDir, { recursive: true })
  const only = process.env.ONLY?.split(',')
  const sets = ORDER.filter((id) => !only || only.includes(id)).map((id) => ({
    id,
    name: id,
    head: ART[id].head,
    body: ART[id].body,
    ...(ART[id].back ? { back: ART[id].back } : {}),
    fill: true,
    hideArms: true,
  }))
  fs.writeFileSync(path.join(outDir, 'sets.json'), JSON.stringify(sets))
  fs.writeFileSync(
    path.join(outDir, 'variants.json'),
    JSON.stringify(
      Object.fromEntries(
        Object.entries(HAT_VARIANTS).map(([id, v]) => [
          id,
          Object.fromEntries(Object.entries(v).map(([k, x]) => [k, { ...x, body: ART[id].body }])),
        ]),
      ),
    ),
  )
}
console.log(`setArtData.ts ditulis (${ORDER.length} set)`)
