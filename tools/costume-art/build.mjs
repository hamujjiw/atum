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
  'yatai',
  'tsuyu',
  'kissaten',
  'roti',
  'pos',
  'taiyaki',
  'bento',
  'kimono',
  'ninja',
  'yukata',
  'dingin',
  'parfait',
  'penyihir',
  'matcha',
  'momiji',
  'persik',
  'pelabuhan',
  'takoyaki',
  'shachihoko',
  'peri',
  'kerajaan',
  'bulan',
  'hanabi',
  'astronot',
  'penyelam',
  'sakura',
  'awan',
  'kitsune',
  'samurai',
  'kaligrafer-kana',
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
  // Kelim kotak melebar (happi / jinbei Spesial).
  cape: 'C65 196 60 205 60 212 Q66 218 88 218 Q120 220 152 218 Q174 218 180 212 C180 205 175 196 170.42 188.42',
  // Kelim A-line melebar (mantel / haori Spesial); bagian atas (y < 201) menyisakan ruang bebas telapak.
  flare:
    'C67 196 63 205 56 213 Q64 219 86 219 Q120 222 154 219 Q176 219 184 213 C177 205 173 196 170.42 188.42',
  // Kelim menggembung bulat (baju antariksa Langka).
  puff: 'C67.5 196 60 206 63 212 Q70 219 92 218 Q120 221 148 218 Q170 219 177 212 C180 206 172.5 196 170.42 188.42',
  // Kelim gaun kelopak lebar (furisode / tunik awan Langka).
  petal:
    'C67.5 196 62 206 54 213 Q62 220 75 216 Q88 223 101 217 Q111 223 120 218 Q129 223 139 217 Q152 223 165 216 Q178 220 186 213 C178 206 172.5 196 170.42 188.42',
  // Kelim jubah upacara sangat lebar (Legendaris).
  robe: 'C68 196 62 206 52 215 Q62 222 86 220 Q105 223 120 221 Q135 223 154 220 Q178 222 188 215 C178 206 172 196 170.42 188.42',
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

/** Bunga lima kelopak bulat berpusat (cx, cy). */
function blossom(cx, cy, r, fill, core = C.butter, w = 1.6) {
  const petals = [0, 72, 144, 216, 288]
    .map((a) => {
      const t = ((a - 90) * Math.PI) / 180
      return dot(
        fmt(cx + r * 0.68 * Math.cos(t)),
        fmt(cy + r * 0.68 * Math.sin(t)),
        fmt(r * 0.54),
        fill,
        w,
      )
    })
    .join('')
  return petals + dot(cx, cy, fmt(r * 0.42), core, 0)
}

/** Kilau bintang empat sudut membulat untuk partikel Langka/Legendaris. */
function sparkle4(cx, cy, r, fill, cls = '', w = 1.6) {
  const k = r * 0.34
  const d =
    `M${fmt(cx)} ${fmt(cy - r)} Q${fmt(cx + k)} ${fmt(cy - k)} ${fmt(cx + r)} ${fmt(cy)} ` +
    `Q${fmt(cx + k)} ${fmt(cy + k)} ${fmt(cx)} ${fmt(cy + r)} ` +
    `Q${fmt(cx - k)} ${fmt(cy + k)} ${fmt(cx - r)} ${fmt(cy)} ` +
    `Q${fmt(cx - k)} ${fmt(cy - k)} ${fmt(cx)} ${fmt(cy - r)} Z`
  const stroke = w ? ` stroke="${INK}" stroke-width="${w}"` : ''
  const c = cls ? ` class="${cls}"` : ''
  return `<path${c} d="${d}" fill="${fill}"${stroke} ${RL}/>`
}

/** Kelopak sakura melayang kecil. */
function petalDrop(cx, cy, rx, ry, rot, fill, cls = '') {
  const c = cls ? ` class="${cls}"` : ''
  return (
    `<g${c}><ellipse cx="${fmt(cx)}" cy="${fmt(cy)}" rx="${fmt(rx)}" ry="${fmt(ry)}" ` +
    `fill="${fill}" stroke="${INK}" stroke-width="1.6" transform="rotate(${rot} ${fmt(cx)} ${fmt(cy)})"/></g>`
  )
}

/** Api rubah suci (kitsunebi) biru roh berpendar lembut tanpa garis tebal, memakai radialGradient `#kit-wisp-glow`. */
function wisp(cx, cy, s, cls = '') {
  const c = cls ? ` class="${cls}"` : ''
  const outer =
    `M0 ${fmt(-15 * s)} C${fmt(4.5 * s)} ${fmt(-8.5 * s)} ${fmt(9.5 * s)} ${fmt(-1.5 * s)} ${fmt(8.6 * s)} ${fmt(6 * s)} ` +
    `C${fmt(7.6 * s)} ${fmt(12.2 * s)} ${fmt(3.8 * s)} ${fmt(14.5 * s)} 0 ${fmt(14.5 * s)} ` +
    `C${fmt(-3.8 * s)} ${fmt(14.5 * s)} ${fmt(-7.6 * s)} ${fmt(12.2 * s)} ${fmt(-8.6 * s)} ${fmt(6 * s)} ` +
    `C${fmt(-9.5 * s)} ${fmt(-1.5 * s)} ${fmt(-4.5 * s)} ${fmt(-8.5 * s)} 0 ${fmt(-15 * s)} Z`
  const mid =
    `M0 ${fmt(-9 * s)} C${fmt(3.6 * s)} ${fmt(-3.5 * s)} ${fmt(6 * s)} ${fmt(2 * s)} ${fmt(5.4 * s)} ${fmt(7.2 * s)} ` +
    `C${fmt(4.6 * s)} ${fmt(11 * s)} ${fmt(-4.6 * s)} ${fmt(11 * s)} ${fmt(-5.4 * s)} ${fmt(7.2 * s)} ` +
    `C${fmt(-6 * s)} ${fmt(2 * s)} ${fmt(-3.6 * s)} ${fmt(-3.5 * s)} 0 ${fmt(-9 * s)} Z`
  return (
    `<g${c}><g transform="translate(${fmt(cx)} ${fmt(cy)})">` +
    `<circle cx="0" cy="${fmt(3 * s)}" r="${fmt(25 * s)}" fill="url(#kit-wisp-glow)"/>` +
    `<path d="${outer}" fill="#7CDDFC" opacity=".88"/>` +
    `<path d="${mid}" fill="#DDF7FF"/>` +
    `<circle cx="0" cy="${fmt(6.4 * s)}" r="${fmt(2.7 * s)}" fill="#FFFFFF"/>` +
    '</g></g>'
  )
}

/** Ekor rubah putih salju empuk melengkung huruf S dengan celupan ujung vermilion lembut (menggunakan clipPath). */
function foxTail(id, bx, by, angleDeg, len, thick, curve = 22, swayCls = '') {
  const L = len
  const T = thick
  const Cv = curve
  const outer =
    `M0 ${fmt(-T * 0.36)} ` +
    `C${fmt(L * 0.28)} ${fmt(-T * 1.12 - Cv * 0.3)} ${fmt(L * 0.62)} ${fmt(-T * 1.28 - Cv * 0.95)} ${fmt(L * 0.88)} ${fmt(-T * 0.62 - Cv * 0.72)} ` +
    `C${fmt(L * 1.02)} ${fmt(-T * 0.2 - Cv * 0.45)} ${fmt(L * 1.03)} ${fmt(T * 0.16 - Cv * 0.15)} ${fmt(L * 0.9)} ${fmt(T * 0.46 - Cv * 0.1)} ` +
    `C${fmt(L * 0.66)} ${fmt(T * 1.08 - Cv * 0.35)} ${fmt(L * 0.3)} ${fmt(T * 0.96 - Cv * 0.05)} 0 ${fmt(T * 0.36)} Z`
  // Hanya 24% ujung paling luar yang dicelup merah sakura lembut agar sebagian besar ekor tampil putih salju empuk.
  const tip =
    `M${fmt(L * 0.72)} ${fmt(-T * 1.6 - Cv)} ` +
    `Q${fmt(L * 0.79)} ${fmt(-T * 0.4 - Cv * 0.5)} ${fmt(L * 0.74)} ${fmt(T * 0.2 - Cv * 0.3)} ` +
    `Q${fmt(L * 0.8)} ${fmt(T * 0.7 - Cv * 0.2)} ${fmt(L * 0.72)} ${fmt(T * 1.6 - Cv * 0.2)} ` +
    `H${fmt(L * 1.2)} V${fmt(-T * 1.8 - Cv)} Z`
  const shade =
    `M0 ${fmt(T * 0.1)} ` +
    `C${fmt(L * 0.32)} ${fmt(T * 0.52 - Cv * 0.05)} ${fmt(L * 0.62)} ${fmt(T * 0.62 - Cv * 0.25)} ${fmt(L * 0.82)} ${fmt(T * 0.24 - Cv * 0.12)} ` +
    `L${fmt(L)} ${fmt(T * 1.3)} H0 Z`
  const inner =
    `<defs><clipPath id="ft-${id}"><path d="${outer}"/></clipPath></defs>` +
    `<path d="${outer}" fill="#FFFFFF"/>` +
    `<g clip-path="url(#ft-${id})">` +
    `<path d="${shade}" fill="#EAE4F4" opacity=".82"/>` +
    `<path d="${tip}" fill="#F0737E"/>` +
    '</g>' +
    `<path d="${outer}" fill="none" stroke="${INK}" stroke-width="3" ${RL}/>` +
    `<path d="M${fmt(L * 0.24)} ${fmt(-T * 0.46 - Cv * 0.25)} Q${fmt(L * 0.46)} ${fmt(-T * 0.68 - Cv * 0.62)} ${fmt(L * 0.62)} ${fmt(-T * 0.54 - Cv * 0.72)}" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity=".85"/>`
  return (
    `<g transform="translate(${fmt(bx)} ${fmt(by)}) rotate(${angleDeg})">` +
    (swayCls ? `<g class="${swayCls}" data-kit-tail="${id}">${inner}</g>` : inner) +
    '</g>'
  )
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

  // Penjaga Yatai Hakata: topi casquette kedai bundar berpin mangkuk; happi indigo kerah krem & ombak seigaiha.
  yatai: {
    top: 30,
    head:
      shape('M89 58 C86 42 101 33 120 33 C139 33 154 42 151 58 Q120 64 89 58 Z', '#6E85A8', 3.6) +
      shape('M92 52 Q120 57 148 52 Q151 58 148 61 Q120 67 92 61 Q89 58 92 52 Z', '#F7EFE2', 2.2) +
      shape('M90 59 Q120 66 150 59 Q145 67 120 68.5 Q95 67 90 59 Z', '#5E7599', 2.4) +
      dot(120, 33, 3.2, '#E07A73', 1.8) +
      // Pin mangkuk ramen bulat di depan topi.
      shape(
        'M113 47 Q120 49 127 47 C127 52.5 124 55 120 55 C116 55 113 52.5 113 47 Z',
        '#E07A73',
        1.8,
      ) +
      line('M115 49.5 Q120 51 125 49.5', '#F7EFE2', 1.3) +
      line(
        'M117 44 Q118 41.5 117 39.5 M120 43.5 Q121 41 120 39 M123 44 Q124 41.5 123 39.5',
        '#F7EFE2',
        1.3,
      ) +
      shine(103, 41, 4.4, 2.1, -20),
    body: body({
      base: '#6E85A8',
      cuff: '#F7EFE2',
      seam: '#52688C',
      front:
        // Kerah happi lipat krem.
        shape(
          'M102 171 Q107 188 120 198 Q133 188 138 171 L147 171 Q141 190 120 207 Q99 190 93 171 Z',
          '#F7EFE2',
          2.2,
        ) +
        // Kancing tali silang merah lentera di dada.
        line('M112 195 Q120 198 128 195', '#E07A73', 2.6) +
        dot(112, 195, 2.2, '#E07A73', 1.4) +
        dot(128, 195, 2.2, '#E07A73', 1.4) +
        // Ombak seigaiha sederhana di kelim bawah.
        line(
          'M72 211 Q79 203 86 211 Q93 203 100 211 Q107 203 114 211 Q121 203 128 211 Q135 203 142 211 Q149 203 156 211 Q163 203 169 211',
          '#F7EFE2',
          2,
        ) +
        line(
          'M76 214 Q83 208 90 214 Q97 208 104 214 Q111 208 118 214 Q125 208 132 214 Q139 208 146 214 Q153 208 160 214',
          '#E07A73',
          1.4,
        ) +
        shine(84, 190, 4.8, 2.2, -55),
    }),
  },

  // Hari Hujan Tsuyu: topi sou'wester kuning membulat; jas hujan kuning berkancing besar, capelet bergelombang, kelim biru.
  tsuyu: {
    top: 26,
    head:
      shape('M94 56 C93 37 105 29 120 29 C135 29 147 37 146 56 Z', '#F6D879', 3.6) +
      shape('M95 49 Q120 53.5 145 49 L146 55 Q120 59.5 94 55 Z', '#9BC3E4', 2) +
      shape(
        'M79 58 Q120 49 161 58 Q166 65 154 67.5 Q120 73 86 67.5 Q74 65 79 58 Z',
        '#F6D879',
        3.6,
      ) +
      // Tali dagu dekoratif pendek di pinggir topi (tidak menutup pipi).
      line('M87 65 Q85 70 88 73', '#9BC3E4', 2.2) +
      line('M153 65 Q155 70 152 73', '#9BC3E4', 2.2) +
      dot(120, 40, 2.4, '#FAF9F5', 0) +
      shine(107, 37, 4.6, 2.2, -22),
    body: body({
      base: '#F6D879',
      cuff: '#9BC3E4',
      seam: '#D8B452',
      front:
        // Kerah capelet bergelombang seperti tetes hujan.
        shape(
          'M72 175 Q120 185 168 175 Q170 183 162 187 Q154 191 146 187 Q137 193 128 188 Q120 194 112 188 Q103 193 94 187 Q86 191 78 187 Q70 183 72 175 Z',
          '#FCE494',
          2.2,
        ) +
        // Kancing bulat besar biru awan & saku bundar.
        line('M120 191 V216', '#D8B452', 1.5) +
        dot(120, 197, 3.8, '#9BC3E4', 2) +
        dot(120, 208, 3.8, '#9BC3E4', 2) +
        shape(
          'M84 199 Q91 201 98 199 L98 206 C98 210 94 212 91 212 C88 212 84 210 84 206 Z',
          '#FAF9F5',
          1.8,
        ) +
        shape(
          'M142 199 Q149 201 156 199 L156 206 C156 210 152 212 149 212 C146 212 142 210 142 206 Z',
          '#FAF9F5',
          1.8,
        ) +
        // Kelim biru awan.
        line('M68 212 Q120 220 172 212', '#9BC3E4', 4.4),
    }),
  },

  // Barista Kissaten Retro: topi pelayan kafe moka bergaris krem; kemeja putih, rompi moka, dasi kupu-kupu ceri & celemek.
  kissaten: {
    top: 31,
    head:
      shape('M92 59 C90 42 103 34 120 34 C137 34 150 42 148 59 Q120 65 92 59 Z', '#A8846D', 3.6) +
      shape('M91 52 Q120 57.5 149 52 L149.5 59 Q120 65 90.5 59 Z', '#FAF5ED', 2.2) +
      line('M94 55.5 Q120 61 146 55.5', '#DB7B7C', 1.6) +
      dot(120, 44, 3.2, '#DB7B7C', 1.8) +
      shine(105, 42, 4.4, 2, -18),
    body: body({
      base: '#FAF5ED',
      cuff: '#EFE4D6',
      seam: '#C9B3A1',
      front:
        // Rompi kafe moka.
        shape(
          'M88 172 Q103 177 120 190 Q137 177 152 172 L156 202 Q120 209 84 202 Z',
          '#A8846D',
          2.2,
        ) +
        // Kerah kemeja putih di bawah dagu.
        shape('M103 172 Q112 178 120 185 Q111 186 104 181 Z', '#FAF5ED', 1.8) +
        shape('M137 172 Q128 178 120 185 Q129 186 136 181 Z', '#FAF5ED', 1.8) +
        // Dasi kupu-kupu ceri tepat di y: 185.
        bow(120, 185, 0.72, '#DB7B7C', '#C46466') +
        // Kancing rompi & celemek pinggang putih susu.
        dot(120, 195, 2.4, '#FAF5ED', 1.6) +
        shape('M72 201 Q120 208 168 201 L170 214 Q120 220 70 214 Z', '#FAF5ED', 2.2) +
        line('M74 202 Q120 209 166 202', '#DB7B7C', 2),
    }),
  },

  // Peracik Matcha: baret hijau matcha miring lembut berkuncup daun teh; samue hijau matcha berlapis krem & obi hojicha.
  matcha: {
    top: 24,
    head:
      '<g transform="rotate(8 120 56)">' +
      shape('M86 57 C80 42 98 33 120 33 C142 33 160 42 154 57 Q120 65 86 57 Z', '#95B88F', 3.6) +
      line('M90 53 Q120 60 150 53', '#7A9E74', 1.8) +
      // Kuncup daun teh bundar mungil di puncak.
      line('M120 33 Q121 27 123 25', INK, 2) +
      shape('M120 31 C112 29 109 22 115 21 C120 21 122 27 120 31 Z', '#B7D6AE', 1.8) +
      shape('M122 30 C128 24 135 24 134 30 C131 33 125 32 122 30 Z', '#7EA578', 1.8) +
      shine(103, 42, 4.8, 2.2, -16) +
      '</g>',
    body: body({
      base: '#95B88F',
      cuff: '#84A87E',
      seam: '#6E9168',
      front:
        // Lapis dalam krem susu & kerah silang samue.
        shape('M102 171 Q120 183 138 171 Q128 190 120 197 Q112 190 102 171 Z', '#F9F4E8', 2) +
        shape('M137 171 Q130 185 117 195 Q113 192 112 188 Q124 181 129 171 Z', '#84A87E', 2) +
        shape('M103 171 Q111 188 128 201 Q132 199 134 195 Q119 186 111 171 Z', '#95B88F', 2) +
        // Obi kain tipis cokelat hojicha.
        shape(
          'M65 198 Q120 206 175 198 Q176 202.5 175 207 Q120 215 65 207 Q64 202.5 65 198 Z',
          '#C7A282',
          2.2,
        ) +
        line('M67 202.5 Q120 210.5 173 202.5', '#F9F4E8', 1.8) +
        dot(140, 205, 3.2, '#F9F4E8', 1.8) +
        shine(84, 190, 4.6, 2.2, -55),
    }),
  },

  // Gugur Daun Momiji (Hiroshima): baret rajut merah maple berpin daun momiji emas; kardigan maple, syal ginkgo.
  momiji: {
    top: 28,
    head:
      shape('M86 58 C80 42 98 32 120 32 C142 32 160 42 154 58 Q120 66 86 58 Z', '#DA7B6B', 3.6) +
      line('M104 36 Q102 47 104 56', '#C26657', 1.6) +
      line('M120 33 V58', '#C26657', 1.6) +
      line('M136 36 Q138 47 136 56', '#C26657', 1.6) +
      shape('M87 53 Q120 60 153 53 Q154 58 152 61 Q120 68 88 61 Q86 58 87 53 Z', '#C96D5E', 2.2) +
      // Pin daun momiji bulat warna emas ginkgo.
      shape(
        'M138 46 C135 40 140 37 142 42 C145 37 150 40 146 45 C151 45 151 50 145 50 C145 53 141 53 141 49 C136 51 134 47 138 46 Z',
        '#F0C674',
        1.8,
      ) +
      shine(103, 41, 4.6, 2.2, -20),
    body: body({
      base: '#DA7B6B',
      cuff: '#F8EFE2',
      seam: '#B95E4F',
      front:
        // Belahan tengah krem kardigan dengan kancing kayu bulat.
        shape('M112 184 H128 L129 216 Q120 217 111 216 Z', '#F8EFE2', 2) +
        dot(120, 194, 3.2, '#F0C674', 1.8) +
        dot(120, 204, 3.2, '#F0C674', 1.8) +
        dot(120, 212, 3.2, '#F0C674', 1.8) +
        // Syal lilit pendek emas ginkgo di bawah dagu (y: 180–188).
        shape(
          'M85 178 Q120 187 155 178 Q157 183 153 187 Q120 195 87 187 Q83 183 85 178 Z',
          '#F0C674',
          2.2,
        ) +
        line('M91 183.5 Q120 190.5 149 183.5', '#F8EFE2', 1.6) +
        // Motif titik daun kecil di kelim bawah.
        dot(82, 209, 2.2, '#F0C674', 0) +
        dot(95, 211, 2.2, '#F8EFE2', 0) +
        dot(145, 211, 2.2, '#F8EFE2', 0) +
        dot(158, 209, 2.2, '#F0C674', 0),
    }),
  },

  // Malam Kembang Api: boater malam indigo berpita emas & percikan kembang api; yukata indigo berpercikan & pita obi besar belakang.
  hanabi: {
    top: 26,
    head:
      shape('M98 55 C97 41 107 34 120 34 C133 34 143 41 142 55 Z', '#546894', 3.6) +
      shape('M98 48 Q120 52 142 48 L142.5 54 Q120 58 97.5 54 Z', '#F7D782', 2) +
      shape('M83 56 Q120 49 157 56 Q161 62 152 64 Q120 69 88 64 Q79 62 83 56 Z', '#546894', 3.6) +
      line('M91 59.5 Q120 56 149 59.5', '#F7D782', 1.5) +
      // Bola kembang api kecil (titik kelopak membulat emas & koral).
      [0, 60, 120, 180, 240, 300]
        .map((a) => {
          const t = (a * Math.PI) / 180
          return dot(fmt(135 + 5.2 * Math.cos(t)), fmt(42 + 5.2 * Math.sin(t)), 2.2, '#F0928E', 1.2)
        })
        .join('') +
      dot(135, 42, 2.6, '#F7D782', 1.4) +
      star(108, 43, 3.2, '#F7D782', 1.2) +
      shine(105, 38, 3.8, 1.8, -20),
    body: body({
      base: '#546894',
      cuff: '#475B87',
      seam: '#3A4C73',
      motif: {
        size: 20,
        tile:
          '<circle cx="5" cy="5" r="2.2" fill="#F7D782"/>' +
          '<circle cx="15" cy="14" r="2" fill="#F0928E"/>' +
          '<circle cx="15" cy="5" r="1.1" fill="#FFFFFF"/>' +
          '<circle cx="5" cy="14" r="1.1" fill="#F7D782"/>',
      },
      front:
        // Kerah yukata putih bersih.
        shape('M140 171 Q133 186 121 195 Q117 193 115 189 Q127 182 132 171 Z', C.white, 2) +
        shape('M100 171 Q108 189 126 201 Q130 199 132 195 Q117 187 109 171 Z', C.white, 2) +
        // Obi koral berbusur besar.
        shape(
          'M64 197 Q120 206 176 197 Q178 202.5 176 208 Q120 217 64 208 Q62 202.5 64 197 Z',
          '#F0928E',
          2.4,
        ) +
        line('M66 203 Q120 212 174 203', '#F7D782', 2.4) +
        bow(120, 205, 0.85, '#F0928E', '#F7D782'),
    }),
    back:
      // Pita obi kupu-kupu besar membulat mengintip di kiri & kanan pinggang belakang.
      shape('M75 196 C57 184 44 193 48 204 C51 214 64 214 75 206 Z', '#F0928E', 3.4) +
      shape('M165 196 C183 184 196 193 192 204 C189 214 176 214 165 206 Z', '#F0928E', 3.4) +
      line('M53 200 Q61 201 70 201', '#F7D782', 2) +
      line('M187 200 Q179 201 170 201', '#F7D782', 2) +
      shine(56, 195, 3.2, 1.6, -25) +
      shine(184, 195, 3.2, 1.6, 25),
  },

  // Kaligrafer Kana (Eksklusif): baret tinta abu lembut berpin ume; haori washi krem, lapis abu tinta, obi merah hanko & enso.
  'kaligrafer-kana': {
    top: 28,
    head:
      shape('M86 58 C80 42 98 32 120 32 C142 32 160 42 154 58 Q120 66 86 58 Z', '#6D717D', 3.6) +
      line('M90 53 Q120 60 150 53', '#565A66', 1.8) +
      dot(120, 31, 3.2, '#6D717D', 2) +
      // Pin bunga ume 5 kelopak putih berinti merah stempel hanko.
      [0, 72, 144, 216, 288]
        .map((a) => {
          const t = ((a - 90) * Math.PI) / 180
          return dot(fmt(139 + 3.6 * Math.cos(t)), fmt(47 + 3.6 * Math.sin(t)), 2.7, '#F7F0E2', 1.4)
        })
        .join('') +
      dot(139, 47, 2.3, '#D96F6C', 0) +
      shine(103, 41, 4.8, 2.2, -18),
    body: body({
      base: '#F7F0E2',
      cuff: '#6D717D',
      seam: '#C9BEA8',
      front:
        // Rompi/lapis haori abu tinta di kiri & kanan dada.
        shape('M84 171 Q98 175 108 188 L104 215 Q85 215 74 210 Z', '#6D717D', 2.2) +
        shape('M156 171 Q142 175 132 188 L136 215 Q155 215 166 210 Z', '#6D717D', 2.2) +
        // Motif lingkaran kuas enso kecil membulat di dada washi.
        line('M124 184 A6.5 6.5 0 1 0 125.5 190', '#6D717D', 2.6) +
        // Obi merah stempel hanko.
        shape(
          'M66 199 Q120 207 174 199 Q175 203.5 174 208 Q120 216 66 208 Q65 203.5 66 199 Z',
          '#D96F6C',
          2.2,
        ) +
        line('M68 203.5 Q120 211.5 172 203.5', '#F7F0E2', 1.6) +
        `<rect x="115" y="200" width="10" height="10" rx="2.5" fill="#F7F0E2" stroke="${INK}" stroke-width="1.8"/>` +
        dot(120, 205, 2.1, '#D96F6C', 0),
    }),
  },

  // ---------- Batch 2: 12 set baru (4 Biasa, 4 Spesial, 3 Langka, 1 Legendaris) ----------

  // 1. Pembuat Roti (Biasa · 150): baret melonpan miring bermentega; kemeja krem, celemek kayu manis, saku baguette.
  roti: {
    top: 20,
    head:
      '<g transform="rotate(-11 120 56)">' +
      shape('M86 58 C78 39 94 25 119 25 C144 25 162 38 154 58 Q120 66 86 58 Z', '#F0C784', 3.6) +
      line('M98 40 Q109 49 116 58', '#CC9650', 1.7) +
      line('M112 29 Q124 43 134 57', '#CC9650', 1.7) +
      line('M131 30 Q140 41 146 54', '#CC9650', 1.7) +
      line('M143 39 Q131 49 124 58', '#CC9650', 1.7) +
      line('M128 29 Q116 43 106 57', '#CC9650', 1.7) +
      line('M108 30 Q99 41 94 54', '#CC9650', 1.7) +
      shape('M89 53 Q120 60 151 53 Q153 58 150 62 Q120 69 90 62 Q87 58 89 53 Z', C.cream, 2.2) +
      // Kotak mentega hangat di puncak baret.
      '<rect x="113" y="20" width="14" height="8" rx="3" fill="#FFF0A8" stroke="#4B4146" stroke-width="2"/>' +
      shine(103, 37, 4.8, 2.2, -18) +
      '</g>',
    body: body({
      base: '#F7E7CE',
      cuff: '#EAD2B0',
      seam: '#C9A87C',
      hem: 'v1',
      front:
        // Tali celemek & bib kayu manis.
        line('M99 172 Q98 184 99 194', '#C68B59', 5) +
        line('M141 172 Q142 184 141 194', '#C68B59', 5) +
        shape('M93 189 Q120 194 147 189 L153 216 Q120 220 87 216 Z', '#C68B59', 2.2) +
        line('M94 195 Q120 200 146 195', '#F7E7CE', 1.8) +
        dot(99, 191, 2.3, C.cream, 1.5) +
        dot(141, 191, 2.3, C.cream, 1.5) +
        // Ujung baguette mungil menyembul dari saku celemek.
        shape('M124 201 C126 194 134 194 136 202 Z', '#EBB96E', 1.8) +
        line('M127 198 L131 200', '#B97E3C', 1.3) +
        shape('M103 203 H137 C137 212 130 215 120 215 C110 215 103 212 103 203 Z', '#F7E7CE', 1.8) +
        bow(120, 181, 0.58, '#E07A5F', '#C25F46'),
    }),
  },

  // 2. Kurir Surat (Biasa · 150): topi piket datar bervisor miring & lencana amplop; jaket biru langit, tas selempang.
  pos: {
    top: 18,
    head:
      '<g transform="rotate(6 120 56)">' +
      shape('M90 54 L94 31 Q120 25 146 31 L150 54 Q120 60 90 54 Z', '#E36B5B', 3.6) +
      shape('M90 48 Q120 53 150 48 L151 55 Q120 61 89 55 Z', '#3B4F78', 2.2) +
      // Visor tegas menjorok ke depan kanan.
      shape('M94 55 Q124 51 159 57 Q157 65 130 66 Q104 65 94 55 Z', '#3B4F78', 3.4) +
      // Lencana amplop putih di tengah mahkota.
      '<rect x="110" y="34" width="20" height="13" rx="2.8" fill="#FFFFFF" stroke="#4B4146" stroke-width="1.9"/>' +
      line('M112 36 L120 42 L128 36', '#E36B5B', 1.9) +
      shine(102, 34, 4.2, 1.8, -14) +
      '</g>',
    body: body({
      base: '#8DB8E5',
      cuff: '#6C98CA',
      seam: '#6992C2',
      hem: 'v1',
      front:
        // Kerah kemeja putih & garis jaket.
        shape('M102 171 Q111 180 120 184 Q112 186 100 179 Z', C.white, 1.9) +
        shape('M138 171 Q129 180 120 184 Q128 186 140 179 Z', C.white, 1.9) +
        line('M120 184 V217', '#6992C2', 1.8) +
        dot(120, 193, 2.7, '#F5CE6C', 1.6) +
        dot(120, 206, 2.7, '#F5CE6C', 1.6) +
        // Tali selempang kulit diagonal menuju tas surat bersegel merah di pinggul kanan.
        line('M93 172 Q115 190 144 205', '#7C563C', 5.2) +
        line('M93 172 Q115 190 144 205', '#A87856', 2.4) +
        '<rect x="111" y="185" width="7" height="7" rx="1.8" fill="#F5CE6C" stroke="#4B4146" stroke-width="1.5"/>' +
        '<rect x="131" y="198" width="23" height="16" rx="3.5" fill="#FFF9F0" stroke="#4B4146" stroke-width="2"/>' +
        line('M133 200 L142.5 207 L152 200', '#A87856', 1.7) +
        dot(142.5, 207, 2.4, '#E36B5B', 0),
    }),
  },

  // 3. Kedai Taiyaki (Biasa · 150): topi karamel berpuncak boneka taiyaki mungil berekor; kaus azuki, celemek garis krem.
  taiyaki: {
    top: 10,
    head:
      shape('M90 58 C88 42 102 34 120 34 C138 34 152 42 150 58 Q120 65 90 58 Z', '#D69A5C', 3.6) +
      shape('M89 52 Q120 58 151 52 Q152 57 150 61 Q120 67 90 61 Q88 57 89 52 Z', '#8F4F5A', 2.2) +
      // Ikan taiyaki empuk bertengger di puncak topi dengan ekor menonjol.
      '<g transform="rotate(-8 120 26)">' +
      shape('M138 25 C146 19 152 20 149 27 C153 33 146 36 138 31 Z', '#E2A258', 2.6) +
      shape(
        'M96 27 C98 16 112 12 126 14 C135 16 140 21 140 27 C140 33 135 38 126 40 C112 42 98 38 96 27 Z',
        '#EAB06A',
        3.2,
      ) +
      line('M114 21 Q117 27 114 33', '#BA7A36', 1.6) +
      line('M123 20 Q126 27 123 34', '#BA7A36', 1.6) +
      line('M131 22 Q133 27 131 32', '#BA7A36', 1.6) +
      dot(106, 25, 2, INK, 0) +
      dot(109, 29, 1.8, '#F29A90', 0) +
      shine(110, 18, 4.2, 1.8, -12) +
      '</g>',
    body: body({
      base: '#9D5D67',
      cuff: '#8A4E58',
      seam: '#723C46',
      hem: 'v1',
      front:
        // Kerah garis krem kasual.
        line('M101 172 Q120 183 139 172', '#FAF1E2', 3.2) +
        // Celemek pinggang krem bergaris karamel + pita tengah.
        shape('M66 197 Q120 205 174 197 L176 218 Q120 222 64 218 Z', '#FAF1E2', 2.2) +
        line('M82 200 V218', '#E5C093', 3) +
        line('M98 202 V219', '#E5C093', 3) +
        line('M142 202 V219', '#E5C093', 3) +
        line('M158 200 V218', '#E5C093', 3) +
        line('M66 199 Q120 207 174 199', '#D69A5C', 2.6) +
        bow(120, 204, 0.72, '#D69A5C', '#B87A3C') +
        // Lencana taiyaki kecil di saku bawah.
        shape('M113 212 C114 209 124 209 126 212 C124 215 114 215 113 212 Z', '#EAB06A', 1.4),
    }),
  },

  // 4. Koki Bento (Biasa · 150): topi tabung washoku tinggi berpuncak onigiri segitiga besar; jaket koki kancing mint.
  bento: {
    top: 4,
    head:
      // Pita silinder washoku tinggi di pangkal.
      shape('M92 58 L94 38 Q120 33 146 38 L148 58 Q120 65 92 58 Z', '#A7D7B8', 3.4) +
      line('M94 52 Q120 58 146 52', '#7CB591', 1.8) +
      // Onigiri segitiga membulat besar bertengger di puncak (siluet lancip lembut, sangat beda dari topi ramen).
      shape(
        'M120 5 C127 5 147 26 144 37 C142 44 132 46 120 46 C108 46 98 44 96 37 C93 26 113 5 120 5 Z',
        '#FFFFFF',
        3.6,
      ) +
      // Bungkus nori hijau tua di bagian bawah onigiri.
      shape('M109 34 Q120 31 131 34 L133 45 Q120 47 107 45 Z', '#3E5448', 2) +
      dot(114, 21, 1.5, '#D4B996', 0) +
      dot(125, 22, 1.5, '#D4B996', 0) +
      dot(120, 27, 1.5, '#D4B996', 0) +
      dot(120, 15, 3, '#E87A70', 1.4) +
      shine(110, 28, 3.2, 1.6, -55),
    body: body({
      base: '#FCF8F0',
      cuff: '#A7D7B8',
      seam: '#C9D6CC',
      hem: 'v1',
      front:
        // Lipatan jaket koki ganda berkancing mint.
        shape('M106 173 Q120 179 134 173 L137 216 Q120 218 103 216 Z', '#F2F7F3', 2) +
        dot(111, 193, 2.7, '#89C49E', 1.6) +
        dot(129, 193, 2.7, '#89C49E', 1.6) +
        dot(111, 205, 2.7, '#89C49E', 1.6) +
        dot(129, 205, 2.7, '#89C49E', 1.6) +
        // Syal koral kecil di leher.
        shape('M102 174 Q120 184 138 174 Q134 184 120 189 Q106 184 102 174 Z', '#F08C7D', 2) +
        dot(120, 183, 2.5, '#FFF3D1', 1.4) +
        // Kelim mint kotak lembut.
        line('M66 213 Q120 220 174 213', '#A7D7B8', 4.6),
    }),
  },

  // 5. Ksatria Persik (Spesial · 300 · Okayama): mahkota persik raksasa berdaun lebar; rompi jinbei melebar & pita berkibar.
  persik: {
    top: 2,
    head:
      // Dua daun mint besar membentang lebar di atas ujung telinga (x: 60..180, y: 12..38).
      shape('M106 32 C84 16 62 19 60 32 C68 41 90 42 106 36 Z', '#89CBA4', 3.4) +
      line('M102 33 Q82 29 66 32', '#5A9D76', 2) +
      shape('M134 32 C156 16 178 19 180 32 C172 41 150 42 134 36 Z', '#89CBA4', 3.4) +
      line('M138 33 Q158 29 174 32', '#5A9D76', 2) +
      // Pita putih emas di pangkal mahkota.
      shape('M88 53 Q120 60 152 53 Q154 59 150 63 Q120 70 90 63 Q86 59 88 53 Z', C.white, 2.6) +
      line('M92 58 Q120 64 148 58', '#F2C566', 2.2) +
      // Buah persik besar montok dengan puncak lembut.
      shape(
        'M120 4 C128 11 146 18 148 35 C149 48 137 56 120 56 C103 56 91 48 92 35 C94 18 112 11 120 4 Z',
        '#FBB6C0',
        3.6,
      ) +
      shape(
        'M120 7 C112 15 99 24 100 38 C101 47 110 53 120 53 C114 45 113 24 120 7 Z',
        '#FFD1D8',
        0,
      ) +
      line('M120 12 Q115 31 120 51', '#E58A99', 2) +
      dot(120, 58, 4.4, '#F2C566', 2) +
      shine(108, 25, 4.4, 2.2, -38),
    body: body({
      base: '#FCD0D7',
      cuff: '#F7B9C3',
      seam: '#DF8E9C',
      hem: 'cape',
      front:
        // Rompi ksatria mint lebar di bahu dan sisi badan.
        shape('M56 171 L96 171 Q106 188 108 220 L54 220 Z', '#BFE8D4', 2.2) +
        shape('M184 171 L144 171 Q134 188 132 220 L186 220 Z', '#BFE8D4', 2.2) +
        // Kerah jinbei putih bersih.
        shape(
          'M100 171 Q110 187 120 194 Q130 187 140 171 L132 171 Q126 182 120 187 Q114 182 108 171 Z',
          C.white,
          1.9,
        ) +
        // Tali kepang emas & obi lebar.
        shape('M56 198 Q120 207 184 198 Q186 204 184 209 Q120 218 56 209 Z', '#F2C566', 2.2) +
        line('M58 204 Q120 213 182 204', '#FFF7DC', 2) +
        bow(120, 206, 0.88, '#F28B9B', '#F2C566') +
        // Garis hias emas di tepi rompi.
        line('M96 173 Q105 188 107 219', '#F2C566', 2.2) +
        line('M144 173 Q135 188 133 219', '#F2C566', 2.2),
    }),
    back:
      // Dua pita ujung emas berkibar halus di belakang pinggul (aksen Spesial).
      shape('M64 196 C49 194 39 202 42 212 C47 217 57 214 65 207 Z', '#F28B9B', 3.2) +
      shape('M176 196 C191 194 201 202 198 212 C193 217 183 214 175 207 Z', '#F28B9B', 3.2) +
      line('M46 207 Q54 204 61 202', '#F2C566', 2) +
      line('M194 207 Q186 204 179 202', '#F2C566', 2),
  },

  // 6. Pelancong Kobe (Spesial · 300 · Kobe): topi cloche berpinggir lebar berpita mawar; mantel capelet A-line kancing ganda.
  pelabuhan: {
    top: 8,
    head:
      // Pinggiran topi jerami lebar anggun membentang tepat di atas ujung telinga (x: 62..178).
      shape('M92 48 Q120 56 148 48 Q146 58 120 63 Q94 58 92 48 Z', '#FAF0DC', 2.4) +
      shape('M62 35 Q120 22 178 35 Q181 44 166 47 Q120 56 74 47 Q59 44 62 35 Z', '#FAF0DC', 3.6) +
      line('M74 40 Q120 31 166 40', '#E5CFA8', 1.7) +
      // Mahkota bulat tinggi + pita biru batu & pita mawar besar di samping.
      shape('M92 39 C90 18 103 8 120 8 C137 8 150 18 148 39 Q120 45 92 39 Z', '#FAF0DC', 3.6) +
      shape('M91 30 Q120 36 149 30 L150 39 Q120 45 90 39 Z', '#5C779C', 2.2) +
      bow(147, 32, 0.9, '#E68A96', '#F2C96B') +
      shine(105, 18, 5, 2.2, -24),
    body: body({
      base: '#6C87AB',
      cuff: '#F3E7CE',
      seam: '#4B6485',
      hem: 'flare',
      front:
        // Capelet bahu krem bergelombang rapi di antara jahitan bahu (tidak meluber ke lubang lengan).
        shape(
          'M86 172 Q120 182 154 172 Q155 187 148 193 Q138 197 131 192 Q120 200 109 192 Q102 197 92 193 Q85 187 86 172 Z',
          '#FAF0DC',
          2.2,
        ) +
        line('M93 189 Q120 196 147 189', '#D9BC8E', 1.6) +
        bow(120, 184, 0.68, '#E68A96', '#C96B78') +
        // Sabuk pinggang & kancing emas ganda.
        shape('M52 200 Q120 207 188 200 L189 207 Q120 214 51 207 Z', '#4B6485', 2) +
        '<rect x="115" y="200" width="10" height="9" rx="2.4" fill="#F2C96B" stroke="#4B4146" stroke-width="1.6"/>' +
        dot(102, 213, 2.8, '#F2C96B', 1.5) +
        dot(138, 213, 2.8, '#F2C96B', 1.5),
    }),
    back:
      // Ekor mantel pendek & ujung pita biru lembut di sisi belakang pinggul.
      shape('M61 198 C46 202 42 214 49 218 C56 221 63 216 66 209 Z', '#5C779C', 3.2) +
      shape('M179 198 C194 202 198 214 191 218 C184 221 177 216 174 209 Z', '#5C779C', 3.2) +
      line('M49 214 Q57 212 63 207', '#FAF0DC', 2.2) +
      line('M191 214 Q183 212 177 207', '#FAF0DC', 2.2),
  },

  // 7. Koki Takoyaki (Spesial · 300 · Osaka): topi festival jeruk bertumpuk 3 bola takoyaki; happi kotak lebar berpita tasuki.
  takoyaki: {
    top: 4,
    head:
      shape('M88 57 C85 40 100 32 120 32 C140 32 155 40 152 57 Q120 65 88 57 Z', '#F29A52', 3.6) +
      shape('M88 51 Q120 57 152 51 Q153 56 151 61 Q120 67 89 61 Q87 56 88 51 Z', '#FFF4E2', 2.2) +
      line('M94 56 Q120 61 146 56', '#D95B43', 2.2) +
      // Trio bola takoyaki empuk + saus cokelat + tusuk bulat dekoratif di atas topi.
      line('M127 22 L139 6', '#E5C38A', 3.2) +
      dot(139, 6, 3.2, '#D95B43', 1.6) +
      dot(108, 30, 10, '#E8A558', 3) +
      dot(132, 30, 10, '#E8A558', 3) +
      dot(120, 21, 10.5, '#F0B065', 3.2) +
      // Saus takoyaki & sedikit aonori.
      shape('M111 19 Q120 11 129 19 Q125 22 120 20 Q115 22 111 19 Z', '#6F422B', 0) +
      shape('M100 28 Q108 21 116 28 Q108 31 100 28 Z', '#6F422B', 0) +
      shape('M124 28 Q132 21 140 28 Q132 31 124 28 Z', '#6F422B', 0) +
      dot(118, 17, 1.5, '#68A36D', 0) +
      dot(123, 18, 1.4, '#68A36D', 0) +
      dot(108, 27, 1.4, '#68A36D', 0) +
      dot(132, 27, 1.4, '#68A36D', 0) +
      shine(116, 15, 3, 1.3, -25),
    body: body({
      base: '#FFF4E2',
      cuff: '#F29A52',
      seam: '#DEC4A2',
      hem: 'cape',
      front:
        // Lapel happi jeruk lebar menyilang lembut.
        shape('M96 171 L109 171 Q117 190 124 202 L113 202 Q103 188 96 171 Z', '#F29A52', 2) +
        shape('M144 171 L131 171 Q124 186 118 196 L128 199 Q136 187 144 171 Z', '#F29A52', 2) +
        // Panel pinggir happi biru tua & motif zigzag festival di kelim bawah.
        shape('M54 208 H186 V222 H54 Z', '#E8843C', 0) +
        line(
          'M58 210 L68 216 L78 210 L88 216 L98 210 L108 216 L118 210 L128 216 L138 210 L148 216 L158 210 L168 216 L178 210',
          '#FFF4E2',
          2.4,
        ) +
        // Obi cokelat hangat + lencana lentera emas.
        shape('M56 198 Q120 206 184 198 L185 208 Q120 216 55 208 Z', '#6F422B', 2.2) +
        dot(120, 206, 6.2, '#D95B43', 2) +
        dot(120, 206, 2.8, '#F6D36B', 0),
    }),
    back:
      // Dua ekor pita tasuki festival merah-krem berkibar di kiri & kanan.
      shape('M64 190 C44 182 37 193 43 204 C48 212 58 209 65 203 Z', '#D95B43', 3.2) +
      shape('M176 190 C196 182 203 193 197 204 C192 212 182 209 175 203 Z', '#D95B43', 3.2) +
      line('M46 197 Q54 196 62 197', '#FFF4E2', 2.2) +
      line('M194 197 Q186 196 178 197', '#FFF4E2', 2.2),
  },

  // 8. Kastil Nagoya (Spesial · 300 · Nagoya): mahkota atap pagoda giok melengkung bersirip shachihoko emas kembar; haori giok lebar.
  shachihoko: {
    top: 0,
    head:
      // Pangkal mahkota giok (nada celadon-biru agar aman dari AA topeng bulu hijau #00FF00).
      shape('M90 55 L95 40 H145 L150 55 Q120 63 90 55 Z', '#82C8C6', 3.4) +
      // Atap pagoda tingkat bawah melengkung lebar di atas telinga (x: 62..178, y: 28..45).
      shape(
        'M62 36 C78 35 90 28 98 25 H142 C150 28 162 35 178 36 C173 44 156 46 120 46 C84 46 67 44 62 36 Z',
        '#72BCBC',
        3.6,
      ) +
      line('M88 30 L82 43', '#529B9B', 1.7) +
      line('M104 28 L101 44', '#529B9B', 1.7) +
      line('M120 27 V44', '#529B9B', 1.7) +
      line('M136 28 L139 44', '#529B9B', 1.7) +
      line('M152 30 L158 43', '#529B9B', 1.7) +
      line('M69 40 Q120 45 171 40', '#F5CF6B', 2.2) +
      // Bubungan atas + sepasang shachihoko emas melengkung simetris.
      '<rect x="94" y="18" width="52" height="9" rx="4" fill="#F5CF6B" stroke="#4B4146" stroke-width="2.6"/>' +
      shape(
        'M98 18 C89 10 92 1 102 3 C106 4 106 10 101 11 C104 13 107 15 109 18 Z',
        '#F7D87C',
        2.8,
      ) +
      shape(
        'M142 18 C151 10 148 1 138 3 C134 4 134 10 139 11 C136 13 133 15 131 18 Z',
        '#F7D87C',
        2.8,
      ) +
      dot(120, 14, 4.4, '#E87464', 2) +
      dot(120, 22.5, 2.2, '#E87464', 0) +
      shine(108, 33, 4.6, 1.8, -14),
    body: body({
      base: '#82C8C6',
      cuff: '#72BCBC',
      seam: '#529B9B',
      hem: 'flare',
      front:
        // Kerah lapis gading & koral.
        shape(
          'M96 171 Q108 189 120 197 Q132 189 144 171 L136 171 Q127 183 120 189 Q113 183 104 171 Z',
          '#FFF8EC',
          2,
        ) +
        line('M103 172 Q112 184 120 190 Q128 184 137 172', '#E87464', 2.2) +
        // Panel haori giok lebih tua di sisi & obi brokat emas lebar.
        shape('M52 171 H90 L84 222 H50 Z', '#6CB5B5', 1.8) +
        shape('M188 171 H150 L156 222 H190 Z', '#6CB5B5', 1.8) +
        shape('M52 198 Q120 207 188 198 L189 209 Q120 218 51 209 Z', '#F5CF6B', 2.2) +
        line('M56 204 Q120 213 184 204', '#FFF8EC', 2) +
        // Tali simpul koral di dada (haori-himo).
        line('M98 189 Q120 194 142 189', '#E87464', 2.6) +
        dot(120, 192, 4, '#F5CF6B', 1.9) +
        dot(120, 207, 4.2, '#E87464', 1.9),
    }),
    back:
      // Kelim jubah haori giok bertepi emas mengintip di kedua sisi.
      shape('M61 196 C44 198 39 211 47 218 C54 222 63 217 66 209 Z', '#6CB5B5', 3.4) +
      shape('M179 196 C196 198 201 211 193 218 C186 222 177 217 174 209 Z', '#6CB5B5', 3.4) +
      line('M47 213 Q56 212 63 207', '#F5CF6B', 2.4) +
      line('M193 213 Q184 212 177 207', '#F5CF6B', 2.4),
  },

  // 9. Penjelajah Bintang (Langka · 600): visor kubah antariksa berantena bintang & planet cincin; baju empuk + jetpack roket kembar raksasa.
  astronot: {
    top: -6,
    head:
      // Antena kembar berujung bintang emas.
      line('M94 26 Q84 11 76 6', INK, 3) +
      line('M146 26 Q156 11 164 6', INK, 3) +
      star(75, 4, 6.4, '#FCE07A', 2) +
      star(165, 4, 6.4, '#FCE07A', 2) +
      // Kubah helm terbuka lebar di atas telinga (telinga tetap terlihat utuh).
      shape('M78 44 C76 18 96 10 120 10 C144 10 164 18 162 44 Q120 55 78 44 Z', '#F7FAFF', 3.6) +
      // Pita visor kaca biru langit mengilap berbingkai emas.
      shape('M84 36 C85 21 101 16 120 16 C139 16 155 21 156 36 Q120 44 84 36 Z', '#8EC5F5', 2.4) +
      shape('M91 31 C94 22 108 19 124 20 C112 23 102 28 97 35 Z', '#E4F4FF', 0) +
      shape('M88 49 Q120 58 152 49 Q150 58 120 64 Q90 58 88 49 Z', '#5B84CC', 2.6) +
      line('M90 50 Q120 59 150 50', '#F6C860', 2.2) +
      // Planet pastel bercincin melayang jelas di depan sudut kanan atas kubah.
      '<g transform="translate(166 25) rotate(-22)">' +
      '<ellipse cx="0" cy="0" rx="13" ry="4" fill="none" stroke="#F6C860" stroke-width="2.6"/>' +
      dot(0, 0, 6.4, '#F4A6B8', 2.2) +
      '<path d="M-13 0 A13 4 0 0 0 13 0" fill="none" stroke="#F6C860" stroke-width="2.6"/>' +
      '</g>' +
      shine(103, 24, 5, 2, -24, '.75'),
    body: body({
      base: '#F5F9FF',
      cuff: '#5B84CC',
      seam: '#C2D2EA',
      hem: 'puff',
      front:
        // Tali harness biru kobalt & oranye koral.
        line('M91 171 Q94 190 96 208', '#5B84CC', 5.8) +
        line('M149 171 Q146 190 144 208', '#5B84CC', 5.8) +
        line('M91 171 Q94 190 96 208', '#8EB4F0', 2) +
        line('M149 171 Q146 190 144 208', '#8EB4F0', 2) +
        // Panel radar dada bercahaya.
        '<rect x="102" y="182" width="36" height="19" rx="5" fill="#DCE9FA" stroke="#4B4146" stroke-width="2"/>' +
        star(113, 191.5, 5, '#F6C860', 1.4) +
        dot(126, 188, 2.5, '#F27D65', 1.2) +
        dot(132, 194, 2.5, '#7FD4B0', 1.2) +
        // Sabuk utilitas koral-emas tebal.
        shape('M54 203 Q120 211 186 203 L187 212 Q120 220 53 212 Z', '#F27D65', 2.2) +
        '<rect x="113" y="203" width="14" height="10" rx="3" fill="#F6C860" stroke="#4B4146" stroke-width="1.8"/>' +
        line('M58 216 Q120 222 182 216', '#5B84CC', 4),
    }),
    back:
      // Garis orbit miring tipis di belakang tubuh.
      '<ellipse cx="120" cy="176" rx="102" ry="26" fill="none" stroke="#9EC4F6" stroke-width="3" stroke-dasharray="10 8" transform="rotate(-12 120 176)" opacity=".85"/>' +
      // Jetpack roket kembar raksasa di kiri & kanan (x: 20..68, 172..220).
      shape('M34 134 C34 116 62 116 62 134 L64 198 C64 206 32 206 32 198 Z', '#F5F9FF', 3.6) +
      shape('M34 134 C34 116 62 116 62 134 Q48 140 34 134 Z', '#F27D65', 2.4) +
      line('M33 158 H63', '#5B84CC', 5) +
      line('M33 178 H63', '#F6C860', 4) +
      // Awan api pendorong kiri.
      shape(
        'M34 201 C28 212 36 223 44 218 C48 226 57 224 58 216 C64 218 66 208 61 201 Z',
        '#FCE07A',
        3,
      ) +
      dot(48, 211, 5.5, '#F28B66', 0) +
      shape(
        'M178 134 C178 116 206 116 206 134 L208 198 C208 206 176 206 176 198 Z',
        '#F5F9FF',
        3.6,
      ) +
      shape('M178 134 C178 116 206 116 206 134 Q192 140 178 134 Z', '#F27D65', 2.4) +
      line('M177 158 H207', '#5B84CC', 5) +
      line('M177 178 H207', '#F6C860', 4) +
      // Awan api pendorong kanan.
      shape(
        'M179 201 C174 208 176 218 182 216 C183 224 192 226 196 218 C204 223 212 212 206 201 Z',
        '#FCE07A',
        3,
      ) +
      dot(192, 211, 5.5, '#F28B66', 0) +
      // Sirip samping roket.
      shape('M32 178 L18 194 L33 198 Z', '#5B84CC', 3) +
      shape('M208 178 L222 194 L207 198 Z', '#5B84CC', 3) +
      shine(42, 146, 3.2, 6, 0, '.65') +
      shine(186, 146, 3.2, 6, 0, '.65'),
    front:
      sparkle4(20, 108, 7.2, '#FCE07A', 'aura-twinkle', 1.5) +
      sparkle4(222, 92, 8, '#FCE07A', 'aura-twinkle-b', 1.5) +
      sparkle4(214, 152, 5.2, '#9EC4F6', 'aura-twinkle-c', 1.3),
  },

  // 9b. Penyelam Laut (Langka · 600): helm kaca selam berlampu kuning & snorkel; baju selam biru + pengukur dada + tabung oksigen kembar kuning.
  penyelam: {
    top: -4,
    head:
      // Snorkel kuning melengkung dengan ujung koral di sisi kanan helm.
      line('M160 44 C172 40 174 18 170 4 Q169 -1 161 -1', INK, 8.6) +
      line('M160 44 C172 40 174 18 170 4 Q169 -1 161 -1', '#FACC15', 4.6) +
      dot(161, -1, 3.6, '#FB7185', 1.8) +
      // Kubah helm kaca terbuka di atas telinga (telinga tetap terlihat utuh di avatar wajah).
      shape('M78 44 C76 18 96 10 120 10 C144 10 164 18 162 44 Q120 55 78 44 Z', '#E0F2FE', 3.6) +
      // Visor kaca biru laut mengilap berbingkai kuning.
      shape('M84 36 C85 21 101 16 120 16 C139 16 155 21 156 36 Q120 44 84 36 Z', '#7DD3FC', 2.4) +
      shape('M91 31 C94 22 108 19 124 20 C112 23 102 28 97 35 Z', '#FFFFFF', 0) +
      shape('M88 49 Q120 58 152 49 Q150 58 120 64 Q90 58 88 49 Z', '#0EA5E9', 2.6) +
      line('M90 50 Q120 59 150 50', '#FACC15', 2.4) +
      // Lampu senter kuning di puncak helm.
      '<rect x="110" y="5" width="20" height="10" rx="4.5" fill="#FACC15" stroke="#4B4146" stroke-width="2.4"/>' +
      dot(120, 10, 3.2, '#FEF9C3', 1.4) +
      // Penutup telinga helm kuning di kiri & kanan.
      '<ellipse cx="80" cy="40" rx="4.6" ry="7.4" fill="#FACC15" stroke="#4B4146" stroke-width="2.2"/>' +
      '<ellipse cx="160" cy="40" rx="4.6" ry="7.4" fill="#FACC15" stroke="#4B4146" stroke-width="2.2"/>' +
      shine(103, 24, 5, 2, -24, '.75'),
    body: body({
      base: '#0EA5E9',
      cuff: '#FACC15',
      seam: '#0284C7',
      hem: 'puff',
      front:
        // Tali harness biru tua-abu.
        line('M92 171 Q95 190 97 210', '#1E293B', 5.8) +
        line('M148 171 Q145 190 143 210', '#1E293B', 5.8) +
        // Kerah cincin kuning di leher.
        shape('M84 170 Q120 181 156 170 L153 177 Q120 187 87 177 Z', '#FACC15', 2.2) +
        // Pengukur tekanan dada dengan jarum merah.
        dot(120, 193, 9.5, '#F8FAFC', 2.2) +
        dot(120, 193, 6.4, '#E0F2FE', 0) +
        line('M120 193 L124 188', '#EF4444', 1.8) +
        dot(120, 193, 1.5, INK, 0) +
        // Sabuk pemberat gelap dengan gesper kuning.
        shape('M54 205 Q120 213 186 205 L187 213 Q120 221 53 213 Z', '#1E293B', 2.2) +
        '<rect x="113" y="205" width="14" height="9" rx="2.5" fill="#FACC15" stroke="#4B4146" stroke-width="1.8"/>',
    }),
    back:
      // Tabung oksigen kembar kuning di kiri & kanan.
      '<rect x="34" y="136" width="28" height="62" rx="13" fill="#FACC15" stroke="#4B4146" stroke-width="3.4"/>' +
      '<rect x="35" y="162" width="26" height="8" fill="#0F172A"/>' +
      '<rect x="44" y="127" width="8" height="10" rx="3" fill="#94A3B8" stroke="#4B4146" stroke-width="2.2"/>' +
      '<rect x="178" y="136" width="28" height="62" rx="13" fill="#FACC15" stroke="#4B4146" stroke-width="3.4"/>' +
      '<rect x="179" y="162" width="26" height="8" fill="#0F172A"/>' +
      '<rect x="188" y="127" width="8" height="10" rx="3" fill="#94A3B8" stroke="#4B4146" stroke-width="2.2"/>' +
      shine(42, 148, 3, 6, 0, '.6') +
      shine(186, 148, 3, 6, 0, '.6'),
    front:
      '<circle cx="24" cy="108" r="5" fill="#E0F7FF" stroke="#38BDF8" stroke-width="1.6" class="aura-float"/>' +
      '<circle cx="218" cy="96" r="6" fill="#E0F7FF" stroke="#38BDF8" stroke-width="1.6" class="aura-float-b"/>' +
      '<circle cx="210" cy="154" r="3.8" fill="#E0F7FF" stroke="#38BDF8" stroke-width="1.4" class="aura-float-c"/>',
  },

  // 10. Putri Sakura (Langka · 600): tiara bunga sakura mekar berdaun & pita; gaun furisode kelopak lebar + pita obi & lengan kipas raksasa.
  sakura: {
    top: -4,
    head:
      // Lengkungan pita sutra merah muda & daun mint membentang di atas telinga (x: 62..178).
      shape('M92 34 C72 20 58 28 66 40 C75 46 89 43 98 38 Z', '#F29AB8', 3.4) +
      shape('M148 34 C168 20 182 28 174 40 C165 46 151 43 142 38 Z', '#F29AB8', 3.4) +
      shape('M100 32 C84 14 70 16 74 28 C82 35 94 36 102 34 Z', '#A8DCBE', 2.4) +
      shape('M140 32 C156 14 170 16 166 28 C158 35 146 36 138 34 Z', '#A8DCBE', 2.4) +
      // Tiara emas sabit & tiga bunga sakura besar mekar.
      shape('M88 53 C92 32 106 24 120 24 C134 24 148 32 152 53 Q120 62 88 53 Z', '#F6D17B', 3.4) +
      blossom(93, 35, 11.5, '#FFD3E4', '#F5A6B8', 2.2) +
      blossom(147, 35, 11.5, '#FFD3E4', '#F5A6B8', 2.2) +
      blossom(120, 14, 15.5, '#FFE2EE', '#F7C95C', 2.6) +
      dot(106, 54, 2.8, '#FFF5D6', 1.4) +
      dot(120, 56, 3.4, '#FFF5D6', 1.5) +
      dot(134, 54, 2.8, '#FFF5D6', 1.4),
    body: body({
      base: '#FBC3D8',
      cuff: '#F6ACC8',
      seam: '#E088AA',
      hem: 'petal',
      front:
        // Kerah kimono tiga lapis gading, emas, & mawar.
        shape(
          'M95 171 Q108 190 120 198 Q132 190 145 171 L136 171 Q127 183 120 189 Q113 183 104 171 Z',
          '#FFF8FB',
          2,
        ) +
        line('M102 172 Q112 185 120 191 Q128 185 138 172', '#F5CF6B', 2.2) +
        // Rok kelopak berlapis krem & mawar lembut di bawah.
        shape('M52 206 Q86 218 120 209 Q154 218 188 206 L190 225 H50 Z', '#FFF2F7', 1.8) +
        // Obi imperial emas & mawar lebar + bunga sakura tengah.
        shape('M52 196 Q120 206 188 196 L189 208 Q120 218 51 208 Z', '#E987AA', 2.2) +
        line('M54 202 Q120 212 186 202', '#F7D87C', 2.6) +
        blossom(120, 206, 6.2, '#FFE2EE', '#F7D87C', 1.5) +
        blossom(82, 214, 4, '#F6ACC8', '#F7D87C', 1.1) +
        blossom(158, 214, 4, '#F6ACC8', '#F7D87C', 1.1),
    }),
    back:
      // Pita obi kupu-kupu & lengan furisode raksasa mengembang lebar (x: 12..228, y: 142..224).
      shape('M76 174 C44 134 10 152 18 184 C23 203 48 208 72 196 Z', '#F29AB8', 3.6) +
      shape('M164 174 C196 134 230 152 222 184 C217 203 192 208 168 196 Z', '#F29AB8', 3.6) +
      shape('M74 178 C50 150 28 162 33 183 C37 195 54 198 70 190 Z', '#FFD3E4', 2) +
      shape('M166 178 C190 150 212 162 207 183 C203 195 186 198 170 190 Z', '#FFD3E4', 2) +
      // Pita ekor bawah berkibar lebar.
      shape('M64 192 C40 198 22 214 32 224 C45 229 60 220 70 209 Z', '#E987AA', 3.4) +
      shape('M176 192 C200 198 218 214 208 224 C195 229 180 220 170 209 Z', '#E987AA', 3.4) +
      blossom(38, 174, 8.5, '#FFF2F7', '#F7D87C', 1.8) +
      blossom(202, 174, 8.5, '#FFF2F7', '#F7D87C', 1.8) +
      blossom(46, 214, 6, '#FFD3E4', '#F7D87C', 1.4) +
      blossom(194, 214, 6, '#FFD3E4', '#F7D87C', 1.4),
    front:
      petalDrop(18, 126, 6.2, 3.6, -28, '#FFC4DB', 'aura-float') +
      petalDrop(222, 114, 6.2, 3.6, 32, '#FFC4DB', 'aura-float-b') +
      petalDrop(20, 214, 5, 3, 22, '#FFDCEB', 'aura-float-c') +
      sparkle4(220, 148, 5.2, '#FCE07A', 'aura-twinkle', 1.2),
  },

  // 11. Penjaga Awan (Langka · 600): mahkota awan kumulus tinggi + pelangi pastel & bulan sabit; tunik langit + sayap awan raksasa.
  awan: {
    top: -6,
    head:
      // Busur pelangi pastel datar memeluk belakang mahkota awan (di atas telinga).
      '<path d="M68 40 A54 44 0 0 1 172 40" fill="none" stroke="#4B4146" stroke-width="14" stroke-linecap="round"/>' +
      '<path d="M68 40 A54 44 0 0 1 172 40" fill="none" stroke="#F8B4B8" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M74 40 A48 38 0 0 1 166 40" fill="none" stroke="#FCE094" stroke-width="5.5" stroke-linecap="round"/>' +
      '<path d="M80 40 A42 32 0 0 1 160 40" fill="none" stroke="#B6E6CE" stroke-width="4.5" stroke-linecap="round"/>' +
      // Awan kumulus empuk mengembang tinggi di depan pelangi.
      shape(
        'M82 54 C70 46 76 28 92 30 C92 14 112 8 122 18 C132 6 154 14 150 31 C166 30 170 48 156 54 Q120 64 82 54 Z',
        '#FFFFFF',
        3.6,
      ) +
      line('M94 49 Q120 56 146 49', '#CBE1FA', 2.6) +
      moon(135, 31, 8.6, -24, true) +
      star(102, 37, 4.6, '#FCE07A', 1.6) +
      shine(108, 22, 4.6, 2.2, -20),
    body: body({
      base: '#9EC8F5',
      cuff: '#8AB8EC',
      seam: '#6E9FD8',
      hem: 'petal',
      front:
        // Kerah awan putih tebal bergelombang rapi di antara jahitan bahu.
        shape(
          'M86 172 Q120 180 154 172 C156 183 151 191 144 188 C140 196 131 195 127 189 C123 198 117 198 113 189 C109 195 100 196 96 188 C89 191 84 183 86 172 Z',
          '#FFFFFF',
          2.2,
        ) +
        star(120, 191, 6.2, '#FCE07A', 1.7) +
        // Sabuk emas lembut & kelim awan putih empuk.
        shape('M54 202 Q120 209 186 202 L187 209 Q120 216 53 209 Z', '#FCE094', 2) +
        shape(
          'M50 215 Q68 206 86 215 Q104 207 120 215 Q136 207 154 215 Q172 206 190 215 L192 226 H48 Z',
          '#FFFFFF',
          2,
        ),
    }),
    back:
      // Sayap awan malaikat bertingkat sangat lebar (x: 6..234, y: 108..218).
      shape(
        'M76 164 C62 126 26 106 14 128 C4 146 16 162 28 164 C10 172 8 196 28 202 C28 218 54 222 72 206 Z',
        '#FFFFFF',
        3.6,
      ) +
      shape(
        'M70 170 C58 142 32 130 24 146 C18 158 28 168 38 170 C24 176 26 192 42 196 C46 204 60 204 69 196 Z',
        '#DFEEFD',
        1.8,
      ) +
      shape(
        'M164 164 C178 126 214 106 226 128 C236 146 224 162 212 164 C230 172 232 196 212 202 C212 218 186 222 168 206 Z',
        '#FFFFFF',
        3.6,
      ) +
      shape(
        'M170 170 C182 142 208 130 216 146 C222 158 212 168 202 170 C216 176 214 192 198 196 C194 204 180 204 171 196 Z',
        '#DFEEFD',
        1.8,
      ) +
      // Bintang gantung mungil di bawah ujung sayap.
      line('M22 166 V180', '#F6C860', 1.8) +
      star(22, 184, 5.2, '#FCE07A', 1.4) +
      line('M218 166 V180', '#F6C860', 1.8) +
      star(218, 184, 5.2, '#FCE07A', 1.4),
    front:
      sparkle4(18, 96, 7.6, '#FCE07A', 'aura-twinkle', 1.5) +
      sparkle4(222, 100, 6.8, '#FCE07A', 'aura-twinkle-b', 1.5) +
      sparkle4(20, 214, 5, '#FFFFFF', 'aura-float-b', 1.3),
  },

  // 12. Kitsune Suci (LEGENDARIS · 1.200 · Umum): roh rubah kuil Jepang yang anggun — dominan putih salju, aksen
  // vermilion tipis, topeng porselen kitsune mungil & bunga tsubaki/sakura, 8 ekor putih salju panjang melengkung S
  // (+ ekor asli kucing = 9), selendang sutra tipis, halo bulan ganda tipis, & 4 api rubah biru roh (kitsunebi).
  kitsune: {
    top: -12,
    aura:
      '<defs>' +
      '<radialGradient id="kit-aura-moon" cx="50%" cy="46%" r="50%">' +
      '<stop offset="0%" stop-color="#FFFFFF" stop-opacity=".75"/>' +
      '<stop offset="38%" stop-color="#BCEEFF" stop-opacity=".38"/>' +
      '<stop offset="70%" stop-color="#F6C8E0" stop-opacity=".2"/>' +
      '<stop offset="100%" stop-color="#F6C8E0" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<radialGradient id="kit-wisp-glow" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="#B8F0FF" stop-opacity=".78"/>' +
      '<stop offset="42%" stop-color="#6DD6FA" stop-opacity=".32"/>' +
      '<stop offset="100%" stop-color="#6DD6FA" stop-opacity="0"/>' +
      '</radialGradient>' +
      '</defs>' +
      '<circle class="aura-pulse" cx="120" cy="126" r="130" fill="url(#kit-aura-moon)"/>' +
      // Cincin bulan purnama lembut di belakang kepala (tipis & lapang, nuansa roh kuil Jepang).
      '<circle cx="120" cy="112" r="88" fill="#FFFDF9" opacity=".28"/>' +
      '<g class="aura-spin">' +
      '<circle cx="120" cy="128" r="112" fill="none" stroke="#E5BE67" stroke-width="2" stroke-dasharray="18 12" opacity=".9"/>' +
      '<circle cx="120" cy="128" r="104" fill="none" stroke="#7ED8FA" stroke-width="1.5" stroke-dasharray="3 16" opacity=".85"/>' +
      [0, 60, 120, 180, 240, 300]
        .map((a, i) => {
          const t = (a * Math.PI) / 180
          const x = fmt(120 + 112 * Math.cos(t))
          const y = fmt(128 + 112 * Math.sin(t))
          return i % 2 === 0 ? sparkle4(x, y, 5.8, '#FFF4C8', '', 0) : dot(x, y, 2.8, '#9BE2FC', 0)
        })
        .join('') +
      '</g>' +
      '<g class="aura-spin-rev">' +
      '<circle cx="120" cy="122" r="88" fill="none" stroke="#E8C678" stroke-width="1.7" opacity=".84"/>' +
      [0, 45, 90, 135, 180, 225, 270, 315]
        .map((a) => {
          const t = (a * Math.PI) / 180
          const x = fmt(120 + 88 * Math.cos(t))
          const y = fmt(122 + 88 * Math.sin(t))
          return dot(x, y, 2.2, '#F7B8C8', 0)
        })
        .join('') +
      '</g>',
    head:
      // Pita tali sutra mizuhiki putih-vermilion tipis di pangkal ubun-ubun (kedua telinga kucing tetap 100% utuh).
      line('M94 56 Q120 64 146 56', INK, 5.6) +
      line('M94 56 Q120 64 146 56', '#E45A68', 2.8) +
      line('M102 59 Q120 64 138 59', '#FFFFFF', 1.4) +
      // Bunga sakura/tsubaki putih & daun lembut mengapit kanan-kiri topeng.
      shape('M95 40 C83 28 73 31 78 40 C84 46 92 46 98 44 Z', '#B8E0CC', 2) +
      shape('M145 40 C157 28 167 31 162 40 C156 46 148 46 142 44 Z', '#B8E0CC', 2) +
      // Topeng porselen kitsune mungil putih salju dimiringkan manis di atas kepala (ikon rubah kuil Jepang).
      '<g transform="translate(120 33) rotate(-8)">' +
      // Telinga topeng kecil membulat berujung vermilion lembut.
      shape('M-20 -10 C-24 -26 -14 -36 -5 -26 C-2 -22 -2 -15 -5 -11 Z', '#FFFFFF', 3.2) +
      shape('M-16 -16 C-18 -24 -13 -30 -8 -24 C-7 -21 -8 -17 -10 -15 Z', '#F0737E', 0) +
      shape('M20 -10 C24 -26 14 -36 5 -26 C2 -22 2 -15 5 -11 Z', '#FFFFFF', 3.2) +
      shape('M16 -16 C18 -24 13 -30 8 -24 C7 -21 8 -17 10 -15 Z', '#F0737E', 0) +
      // Wajah topeng porselen kitsune lembut & membulat.
      shape(
        'M-23 -2 C-24 -14 -14 -20 0 -20 C14 -20 24 -14 23 -2 C22 12 10 21 0 23 C-10 21 -22 12 -23 -2 Z',
        '#FFFFFF',
        3.4,
      ) +
      // Riasan garis merah tipis khas kitsune-men (mata terpejam tenang, tanda dahi, & pipi).
      line('M-13 0 Q-8 -5 -3 0', '#E45A68', 2.2) +
      line('M3 0 Q8 -5 13 0', '#E45A68', 2.2) +
      line('M-17 7 Q-12 10 -8 7', '#F28E98', 1.6) +
      line('M8 7 Q12 10 17 7', '#F28E98', 1.6) +
      dot(0, -10, 2.8, '#E45A68', 0) +
      dot(0, 12, 2.1, INK, 0) +
      line('M-3 15 Q0 17.5 3 15', '#E45A68', 1.4) +
      shine(-10, -10, 4, 1.8, -28, '.7') +
      '</g>' +
      // Bunga sakura putih-merah muda & jepit emas tipis di pangkal samping.
      blossom(144, 48, 8.8, '#FFE4EC', '#F2D078', 1.8) +
      blossom(96, 51, 6.2, '#FFFFFF', '#F0737E', 1.6) +
      dot(120, 61, 3.6, '#F5DC92', 1.7),
    body: body({
      base: '#FFFFFF',
      cuff: '#F0737E',
      seam: '#DBD5E8',
      hem: 'robe',
      front:
        // Kerah kimono miko putih salju bertumpuk merah vermilion lembut & sedikit emas sampanye.
        shape(
          'M92 171 Q107 192 120 200 Q133 192 148 171 L139 171 Q128 184 120 191 Q112 184 101 171 Z',
          '#E45A68',
          2,
        ) +
        line('M98 172 Q110 186 120 193 Q130 186 142 172', '#F5DC92', 2) +
        // Hakama merah kuil (shu-iro) bersih berlipit rapi dengan aksen garis putih tipis di kelim.
        shape('M48 202 Q120 211 192 202 L194 226 H46 Z', '#D94B5A', 2) +
        line('M88 209 L84 223', '#B03443', 1.5) +
        line('M104 211 L102 224', '#B03443', 1.5) +
        line('M136 211 L138 224', '#B03443', 1.5) +
        line('M152 209 L156 223', '#B03443', 1.5) +
        line('M54 219 Q120 226 186 219', '#FFF5F7', 2.4) +
        // Obi putih mutiara lembut dengan tali kepang merah tipis (bukan sabuk kuning tebal!).
        shape('M48 197 Q120 206 192 197 L193 207 Q120 216 47 207 Z', '#FFF9FA', 2) +
        line('M50 202 Q120 211 190 202', '#E45A68', 2.2) +
        bow(120, 205, 0.78, '#E45A68', '#F5DC92') +
        // Lonceng suzu kecil sampanye di bawah kerah.
        dot(120, 190, 3.8, '#F5DC92', 1.6),
    }),
    back:
      // Kipas 8 ekor rubah putih salju empuk melengkung simetris dengan ayunan CSS bergelombang per ekor.
      // Bersama 1 ekor asli kucing di kanan, membentuk siluet ekor sembilan yang hidup dan anggun.
      foxTail('l1', 96, 174, -138, 128, 22, 22, 'tail-sway tail-sway-1') +
      foxTail('l2', 92, 180, -156, 118, 23, 18, 'tail-sway tail-sway-2') +
      foxTail('l3', 92, 188, -173, 108, 23, 10, 'tail-sway tail-sway-3') +
      foxTail('l4', 96, 196, 170, 98, 21, -8, 'tail-sway tail-sway-4') +
      '<g transform="translate(240 0) scale(-1 1)">' +
      foxTail('r1', 96, 174, -138, 128, 22, 22, 'tail-sway tail-sway-1r') +
      foxTail('r2', 92, 180, -156, 118, 23, 18, 'tail-sway tail-sway-2r') +
      foxTail('r3', 92, 188, -173, 108, 23, 10, 'tail-sway tail-sway-3r') +
      foxTail('r4', 96, 196, 170, 98, 21, -8, 'tail-sway tail-sway-4r') +
      '</g>' +
      // Selendang sutra tipis semitransparan melayang anggun (bukan tabung kuning tebal).
      '<g class="aura-float-b">' +
      '<path d="M26 112 C4 134 10 176 42 192 C60 201 76 190 88 182" fill="none" stroke="#FFFFFF" stroke-width="7.5" stroke-linecap="round" opacity=".82"/>' +
      '<path d="M26 112 C4 134 10 176 42 192 C60 201 76 190 88 182" fill="none" stroke="#F7B8C8" stroke-width="2.6" stroke-linecap="round" opacity=".78"/>' +
      '</g>' +
      '<g class="aura-float-c">' +
      '<path d="M214 112 C236 134 230 176 198 192 C180 201 164 190 152 182" fill="none" stroke="#FFFFFF" stroke-width="7.5" stroke-linecap="round" opacity=".82"/>' +
      '<path d="M214 112 C236 134 230 176 198 192 C180 201 164 190 152 182" fill="none" stroke="#F7B8C8" stroke-width="2.6" stroke-linecap="round" opacity=".78"/>' +
      '</g>' +
      // Ujung lengan miko putih salju panjang melambai di sisi pinggang dengan tepi vermilion tipis.
      shape('M72 184 C46 186 30 206 40 222 C50 229 66 221 72 208 Z', '#FFFFFF', 3.2) +
      shape('M168 184 C194 186 210 206 200 222 C190 229 174 221 168 208 Z', '#FFFFFF', 3.2) +
      line('M42 216 Q56 217 69 209', '#E45A68', 2.8) +
      line('M198 216 Q184 217 171 209', '#E45A68', 2.8),
    front:
      // 4 api rubah biru roh (kitsunebi) berpendar lembut melayang di ruang terbuka + kelopak sakura & kilau bintang.
      wisp(10, 48, 0.96, 'aura-float') +
      wisp(230, 44, 0.92, 'aura-float-b') +
      wisp(-2, 104, 0.76, 'aura-float-c') +
      wisp(242, 104, 0.78, 'aura-float-b') +
      petalDrop(36, 14, 5.6, 3.2, -24, '#FFD6E3', 'aura-float-b') +
      petalDrop(206, 12, 5.4, 3, 28, '#FFD6E3', 'aura-float') +
      sparkle4(22, 114, 6.4, '#FFF4C8', 'aura-twinkle', 0) +
      sparkle4(220, 110, 6.4, '#FFF4C8', 'aura-twinkle-b', 0) +
      sparkle4(198, 212, 5.2, '#C8F2FF', 'aura-twinkle-c', 0),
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
const propKey = (id) => (/^[a-zA-Z_$][\w$]*$/.test(id) ? id : `'${id}'`)
const entries = ORDER.map((id) => {
  const a = ART[id]
  return [
    `  ${propKey(id)}: {`,
    `    top: ${a.top},`,
    `    head: '${esc(a.head)}',`,
    `    body: '${esc(a.body)}',`,
    ...(a.back ? [`    back: '${esc(a.back)}',`] : []),
    ...(a.aura ? [`    aura: '${esc(a.aura)}',`] : []),
    ...(a.front ? [`    front: '${esc(a.front)}',`] : []),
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
  aura?: string
  front?: string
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
    ...(ART[id].aura ? { aura: ART[id].aura } : {}),
    ...(ART[id].front ? { front: ART[id].front } : {}),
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
