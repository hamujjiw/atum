/**
 * Panggung halaman event: satu pemandangan per bulan, digambar kode dengan garis tepi cokelat tipis dan warna rata
 * seperti latar musim. Warnanya bagian dari gambar (seperti `setArtData.ts`), bukan warna antarmuka. Kanvas 560 x 250;
 * di HP hanya x 108 sampai 452 yang tampil, jadi benda penting harus ada di dalamnya.
 */
const LINE = '#5d4550'
const EDGE = `stroke="${LINE}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"`

const bean = (x: number, y: number, r: number, rot: number) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse rx="${r}" ry="${r * 0.82}" fill="#f6d596" ${EDGE}/><path d="M${-r * 0.5} ${r * 0.1}Q0 ${r * 0.45} ${r * 0.5} ${r * 0.1}" fill="none" stroke="#b27a35" stroke-width="1.2" stroke-linecap="round"/></g>`

const ume = (x: number, y: number, k: number, rot: number, tone = '#f7a8b8') =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">${[0, 72, 144, 216, 288]
    .map(
      (a) => `<circle cx="0" cy="-5.4" r="4.6" transform="rotate(${a})" fill="${tone}" ${EDGE}/>`,
    )
    .join('')}<circle r="5" fill="${tone}"/>${[36, 108, 180, 252, 324]
    .map(
      (a) =>
        `<path d="M0 0V-5" transform="rotate(${a})" stroke="#fff3d0" stroke-width="1.3" stroke-linecap="round"/>`,
    )
    .join('')}<circle r="1.9" fill="#ffd873"/></g>`

/** Bayangan kucing di balik pintu kertas. */
const shadowCat = (x: number, y: number, k: number, arm: string) =>
  `<g transform="translate(${x} ${y}) scale(${k})" fill="#d79a55"><path d="M-17 -16L-15 -34L-5 -27Q0 -29 5 -27L15 -34L17 -16Q24 2 11 7L15 30H-15L-11 7Q-24 2 -17 -16Z"/><path d="${arm}" fill="none" stroke="#d79a55" stroke-width="8" stroke-linecap="round"/></g>`

const setsubun = () => {
  const pane = (x: number) =>
    `<rect x="${x}" y="58" width="62" height="118" fill="url(#sb-shoji)" ${EDGE}/>`
  const grid = (x: number) =>
    `<path d="M${x + 20.6} 58V152M${x + 41.3} 58V152M${x} 82H${x + 62}M${x} 106H${x + 62}M${x} 130H${x + 62}M${x} 152H${x + 62}" fill="none" stroke="#9b6a48" stroke-width="2"/><rect x="${x}" y="152" width="62" height="24" fill="#c08a5c" ${EDGE}/>`
  return `<defs>
    <linearGradient id="sb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#45508a"/><stop offset=".55" stop-color="#8683b6"/><stop offset="1" stop-color="#f2c2ae"/></linearGradient>
    <linearGradient id="sb-shoji" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9ae"/><stop offset="1" stop-color="#ffcf7d"/></linearGradient>
    <radialGradient id="sb-glow"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".75"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="560" height="250" fill="url(#sb-sky)"/>
  ${[
    [214, 30],
    [262, 56],
    [300, 22],
    [398, 78],
    [446, 28],
    [505, 60],
    [236, 88],
  ]
    .map(
      ([x, y], i) =>
        `<circle cx="${x}" cy="${y}" r="${i % 2 ? 1.5 : 2.1}" fill="#fff4d6" opacity=".9"/>`,
    )
    .join('')}
  <circle cx="318" cy="46" r="40" fill="url(#sb-glow)"/><circle cx="318" cy="46" r="21" fill="#fff0c4" ${EDGE}/>
  <path d="M150 188Q220 128 300 162Q352 130 420 156Q490 128 560 160V250H150Z" fill="#a9a5cc"/>
  <path d="M150 200Q240 158 330 184Q430 156 560 186V250H150Z" fill="#cfcce3"/>
  <path d="M0 206Q140 188 280 200T560 198V250H0Z" fill="#f6f3f7"/>
  <path d="M392 214Q430 208 462 213M300 238Q330 233 356 237M216 214Q234 210 250 213" fill="none" stroke="#cbc6da" stroke-width="2.4" stroke-linecap="round"/>
  <ellipse cx="190" cy="206" rx="118" ry="26" fill="url(#sb-glow)"/>
  <rect x="0" y="40" width="196" height="146" fill="#ead3b6" ${EDGE}/>
  ${pane(4)}${pane(66)}${pane(128)}
  ${shadowCat(98, 128, 0.92, 'M12 10L24 -8')}${shadowCat(158, 134, 0.82, 'M12 10L26 -4')}
  ${grid(4)}${grid(66)}${grid(128)}
  <path d="M190 50H198V188H190Z" fill="#a8714b" ${EDGE}/>
  <path d="M0 24H206L222 46H0Z" fill="#7a6c8c" ${EDGE}/>
  <path d="M0 14Q30 6 60 13Q100 4 140 12Q180 6 206 18Q222 28 214 34Q204 40 196 32Q186 40 174 32Q160 38 148 31Q128 39 112 31Q92 38 78 31Q56 39 40 31Q18 38 0 31Z" fill="#ffffff" ${EDGE}/>
  <path d="M0 184H212V196H0Z" fill="#c98f60" ${EDGE}/><path d="M20 196V210M92 196V210M164 196V210M204 196V208" stroke="${LINE}" stroke-width="5" stroke-linecap="round"/>
  <path d="M560 30Q500 34 462 58Q424 84 388 86Q372 88 360 98M440 72Q430 46 406 38M494 42Q510 76 490 104M412 84Q418 108 400 120M462 58Q466 84 452 100" fill="none" stroke="${LINE}" stroke-width="9" stroke-linecap="round"/>
  <path d="M560 30Q500 34 462 58Q424 84 388 86Q372 88 360 98M440 72Q430 46 406 38M494 42Q510 76 490 104M412 84Q418 108 400 120M462 58Q466 84 452 100" fill="none" stroke="#94695f" stroke-width="5.4" stroke-linecap="round"/>
  ${ume(406, 38, 1.35, 10)}${ume(436, 70, 1.55, 30, '#f58fa5')}${ume(410, 88, 1.4, 0)}${ume(382, 88, 1.25, 40, '#f58fa5')}${ume(360, 99, 1.05, 12)}${ume(400, 121, 1.2, 25)}${ume(464, 52, 1.3, 50)}${ume(452, 101, 1.3, 5, '#f58fa5')}${ume(498, 44, 1.35, 20)}${ume(490, 104, 1.25, 45)}${ume(534, 34, 1.2, 0, '#f58fa5')}
  <circle cx="424" cy="52" r="4" fill="#f58fa5" ${EDGE}/><circle cx="416" cy="106" r="3.6" fill="#f7a8b8" ${EDGE}/><circle cx="480" cy="72" r="3.8" fill="#f7a8b8" ${EDGE}/>
  ${bean(214, 92, 5, 20)}${bean(236, 74, 4.4, -30)}${bean(222, 118, 4.2, 50)}
  ${bean(140, 226, 5.4, 10)}${bean(162, 236, 5, -30)}${bean(184, 224, 4.8, 40)}${bean(376, 228, 5.2, 20)}${bean(398, 238, 5, -10)}${bean(420, 226, 4.6, 60)}`
}

/** Pinus bersalju; (0, 0) di kaki batang. */
const pine = (x: number, y: number, k: number) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-5 0V-18H5V0Z" fill="#a8714b" ${EDGE}/><path d="M-34 -14Q-22 -22 -18 -36Q-26 -34 -28 -36Q-16 -46 -12 -60Q-18 -58 -20 -60Q-8 -70 0 -86Q8 -70 20 -60Q18 -58 12 -60Q16 -46 28 -36Q26 -34 18 -36Q22 -22 34 -14Q18 -8 0 -12Q-18 -8 -34 -14Z" fill="#7fae95" ${EDGE}/><path d="M-10 -72Q-4 -78 0 -86Q4 -78 10 -72Q6 -66 2 -71Q-3 -64 -10 -72ZM-20 -46Q-16 -51 -13 -58Q-2 -50 13 -58Q16 -51 20 -46Q12 -39 6 -46Q0 -38 -7 -46Q-14 -39 -20 -46ZM-28 -20Q-22 -26 -18 -35Q0 -26 18 -35Q22 -26 28 -20Q20 -13 12 -20Q6 -12 -2 -20Q-10 -12 -16 -20Q-22 -14 -28 -20Z" fill="#ffffff"/></g>`

/** Kadomatsu, hiasan bambu dan pinus di depan pintu; (0, 0) di dasarnya. */
const kadomatsu = (x: number, y: number, k: number) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-20 -26L-34 -40M-20 -30L-32 -50M20 -26L34 -40M20 -30L32 -50M-12 -34L-24 -58M12 -34L24 -58" stroke="#5f9a78" stroke-width="5" stroke-linecap="round"/>${[
    [-11, 56],
    [11, 56],
    [0, 72],
  ]
    .map(
      ([dx, h]) =>
        `<path d="M${dx! - 6} -20V-${h! - 10}L${dx! + 6} -${h}V-20Z" fill="#a9cf8b" ${EDGE}/><path d="M${dx! - 6} -${h! - 10}L${dx! + 6} -${h}L${dx! + 6} -${h! - 7}L${dx! - 6} -${h! - 14 + 1}Z" fill="#f4f0cf" ${EDGE}/><path d="M${dx! - 6} -38H${dx! + 6}" stroke="#6f9d62" stroke-width="1.6"/>`,
    )
    .join(
      '',
    )}<path d="M-19 -28H19L16 0H-16Z" fill="#e6c48e" ${EDGE}/><path d="M-18.4 -20H18.4M-17 -10H17" stroke="#e2543f" stroke-width="4"/><circle cx="-14" cy="-31" r="4.4" fill="#f0604f" ${EDGE}/><circle cx="13" cy="-32" r="4.4" fill="#f0604f" ${EDGE}/></g>`

const oshogatsu = () =>
  `<defs>
    <linearGradient id="og-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ccdf0"/><stop offset=".5" stop-color="#d9e6f1"/><stop offset=".8" stop-color="#ffdcc0"/></linearGradient>
    <radialGradient id="og-glow"><stop offset="0" stop-color="#fff2c4" stop-opacity=".95"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="560" height="250" fill="url(#og-sky)"/>
  <circle cx="196" cy="136" r="86" fill="url(#og-glow)"/><circle cx="196" cy="136" r="25" fill="#ffb98a" ${EDGE}/>
  <path d="M286 62Q290 50 302 52Q308 40 322 46Q334 42 338 54Q348 56 344 64Q316 68 286 62ZM88 48Q92 38 102 40Q110 30 120 38Q130 38 130 48Q108 54 88 48Z" fill="#ffffff" opacity=".92"/>
  <path d="M0 158Q70 118 150 146Q230 112 320 150Q380 132 440 150V250H0Z" fill="#c3d3e8"/>
  <path d="M0 178Q90 146 190 170Q300 146 420 176V250H0Z" fill="#dfe8f4"/>
  ${pine(70, 192, 0.92)}${pine(136, 186, 0.66)}
  <path d="M0 200Q140 182 280 196T560 194V250H0Z" fill="#f8fafd"/>
  <rect x="410" y="74" width="160" height="124" fill="#f1dcc0" ${EDGE}/>
  <path d="M424 104H486V194H424Z" fill="#c08a5c" ${EDGE}/><path d="M429 109H453V176H429ZM457 109H481V176H457Z" fill="#fffaf0" stroke="#9b6a48" stroke-width="1.8"/><path d="M441 109V176M469 109V176M429 131H481M429 153H481" stroke="#c9a27c" stroke-width="1.6"/>
  <rect x="500" y="106" width="64" height="50" rx="4" fill="#ffe9ae" ${EDGE}/><path d="M514 150Q514 140 530 140T546 150Q546 154 530 154T514 150Z" fill="#fff" ${EDGE}/><path d="M519 141Q519 133 530 133T541 141Q541 144 530 144T519 141Z" fill="#fff" ${EDGE}/><circle cx="530" cy="128" r="5.4" fill="#ffa53c" ${EDGE}/>
  <path d="M392 78L420 44H560V78Z" fill="#7a6c8c" ${EDGE}/>
  <path d="M388 74Q398 56 416 36Q444 26 474 33Q510 24 560 32V62Q548 74 534 64Q520 76 504 65Q488 77 472 66Q454 78 438 67Q424 80 410 70Q396 82 388 74Z" fill="#ffffff" ${EDGE}/>
  <path d="M414 196Q470 186 560 192V206Q470 212 414 196Z" fill="#ffffff"/>
  ${kadomatsu(404, 212, 0.82)}
  <path d="M112 226Q150 218 186 224M318 236Q350 230 380 234M240 214Q262 210 280 213" fill="none" stroke="#cdd9e8" stroke-width="2.4" stroke-linecap="round"/>
  ${[
    [160, 40, 3],
    [232, 32, 2.4],
    [268, 88, 2.8],
    [360, 84, 3],
    [374, 28, 2.4],
    [120, 92, 2.6],
    [310, 118, 2.4],
    [60, 60, 3],
    [244, 140, 2.6],
    [366, 142, 2.6],
  ]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`)
    .join('')}`

export const EVENT_SCENES: Partial<Record<string, () => string>> = { oshogatsu, setsubun }

/** Isi kotak cap yang sudah terkumpul, satu benda per tema. Kanvas 32 x 32. */
export const EVENT_STAMPS: Partial<Record<string, string>> = {
  oshogatsu: `<ellipse cx="16" cy="18" rx="11" ry="9.6" fill="#ffa53c" stroke="${LINE}" stroke-width="2"/><path d="M9.6 14.6Q11 11.8 14 11.2" fill="none" stroke="#ffdca6" stroke-width="2.2" stroke-linecap="round"/><path d="M16 9.4Q17.6 3.4 24 4.2Q23 9.6 16 9.4Z" fill="#7fae95" stroke="${LINE}" stroke-width="1.8" stroke-linejoin="round"/>`,
  setsubun: `<ellipse cx="16" cy="16.5" rx="12" ry="9.8" transform="rotate(-18 16 16.5)" fill="#f6d596" stroke="${LINE}" stroke-width="2"/><path d="M10 18.6Q16 22.6 21.6 16.4" fill="none" stroke="#b27a35" stroke-width="2" stroke-linecap="round"/><path d="M9.5 12.8Q12 9.8 15.6 9.4" fill="none" stroke="#fff6dc" stroke-width="2.2" stroke-linecap="round"/>`,
}
