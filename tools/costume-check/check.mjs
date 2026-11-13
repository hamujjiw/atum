// Pemeriksaan otomatis sambungan kostum (docs/PRD_Kostum_Set_atum.md bagian 4.7).
//
// Untuk tiap set, kucing, dan suasana hati, semua animasi CSS rig asli (src/components/ui/CatRig.module.css)
// dihentikan tiap 50 ms sepanjang satu siklus, lalu setiap frame dirender tiga kali:
//   ln  garis maskot (lapisan ol rig) dan garis tepi tebal baju (.olx, atau garis 3,6 warna garis maskot di
//       set-body) diganti magenta;
//   fur isian dan corak bulu badan, lengan, dan ekor diganti hijau;
//   mk  hanya topeng siluet baju (elemen .mk: badan baju dan tabung lengan baju), putih di atas hitam;
//   seam jahitan bahu (.seam) sian, garis siluet merah: per sisi satu komponen terhubung, ujungnya menyentuh
//       siluet, dan kiri-kanan cerminan di frame pertama (hanya diam dan jalan, SEAM_MOODS).
// Piksel magenta atau hijau di dalam topeng yang dikikis 2 px harus nol. Telapak di ujung manset dan kaki di
// bawah kelim ada di luar topeng, jadi boleh terlihat.
//
// Pakai: node tools/costume-check/check.mjs <sets.json> [folder-keluaran]
// sets.json: [{ id, name, head, body, back?, fill? }] dengan markup SVG di koordinat rig remaja; `fill: true`
// berarti set-body punya tempat salinan lengan (data-arm, data-arm-ol) yang diisi dari rig.
// Butuh Playwright (Chromium bawaan lingkungan, atau PW_CHROMIUM).

import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..')
const [setsPath, outDir = 'costume-check-out'] = process.argv.slice(2)
if (!setsPath) {
  console.error('Pakai: node tools/costume-check/check.mjs <sets.json> [folder-keluaran]')
  process.exit(1)
}
const sets = JSON.parse(fs.readFileSync(setsPath, 'utf8'))
const CATS = (process.env.CATS ?? 'atum,miko').split(',')
const MOODS = (process.env.MOODS ?? 'idle,walk,cheer,wave').split(',')
// Satu siklus penuh per suasana hati (detik), termasuk gerak diam terpanjang per kucing.
const CYCLE = { idle: 9, walk: 0.56, cheer: 1.5, wave: 1.2 }
const STEP = Number(process.env.STEP ?? 0.05)
const BOX = '44 150 152 86'
const SCALE = 3
const CELL_W = 152 * SCALE
const CELL_H = 86 * SCALE

const rigs = Object.fromEntries(
  CATS.map((c) => [
    c,
    fs.readFileSync(path.join(root, `src/assets/cat/rig/${c}-remaja.svg`), 'utf8'),
  ]),
)
const tokens = fs.readFileSync(path.join(root, 'src/styles/tokens.css'), 'utf8')
const rigCss = fs
  .readFileSync(path.join(root, 'src/components/ui/CatRig.module.css'), 'utf8')
  .replace(/:global\(([^)]*)\)/g, '$1')

const page = `<!doctype html><html><head><meta charset="utf-8"><style>
${tokens}
${rigCss}
body { margin: 0; background: #000; }
#grid { display: grid; grid-template-columns: repeat(6, ${CELL_W}px); gap: 0; }
.cell { width: ${CELL_W}px; height: ${CELL_H}px; overflow: hidden; background: #000; }
.cell .rig, .cell svg { width: ${CELL_W}px; height: ${CELL_H}px; }
.v-ln .ol path, .v-ln .ol *, .v-ln .olx,
.v-ln .set-body [stroke="#4B4146"][stroke-width="3.6"] { stroke: #ff00ff !important; }
.v-fur .whole > .body > path, .v-fur .whole > .body > ellipse,
.v-fur .whole > .body > .arm-l g[transform] > path, .v-fur .whole > .body > .arm-r g[transform] > path,
.v-fur [data-arm] path { fill: #00ff00 !important; }
.v-fur .arm-mark *, .v-fur .whole > .tail path { stroke: #00ff00 !important; }
.v-mk svg * { visibility: hidden; }
.v-mk svg .mk { visibility: visible; fill: #fff !important; stroke: none !important; }
/* Telapak yang menyembul di atas baju boleh terlihat: salinan lengan (sebelum tabung) dikeluarkan dari topeng. */
.v-mk svg [data-arm] * { visibility: visible; fill: #000 !important; stroke: #000 !important; }
/* Isi clipPath tidak digambar langsung, tapi harus tetap terlihat supaya potongannya bekerja. */
.v-mk svg clipPath, .v-mk svg clipPath * { visibility: visible; }
/* Jahitan bahu (.seam) sian; garis siluet, garis maskot, dan kepala merah. */
.v-seam .seam { stroke: #00ffff !important; }
.v-seam .olx, .v-seam .ol path, .v-seam .ol * { stroke: #ff0000 !important; }
/* Siluet kepala juga dihitung sebagai siluet: ujung jahitan boleh masuk ke bawah kepala. */
.v-seam .whole > .head path { fill: #ff0000 !important; }
.v-mk .shadow { display: none; }
</style></head><body><div id="grid"></div></body></html>`

function dressSource() {
  // Dijalankan di halaman: merakit rig dengan set, sama seperti lembar gaya dan setArt.ts.
  return `
  window.dress = (rigSvg, set, box) => {
    const parser = new DOMParser()
    const doc = parser.parseFromString(rigSvg, 'image/svg+xml')
    const root = doc.documentElement
    const frag = (markup) => [...parser.parseFromString('<svg xmlns="http://www.w3.org/2000/svg">' + markup + '</svg>', 'image/svg+xml').documentElement.childNodes].map((c) => doc.importNode(c, true))
    const whole = root.querySelector(':scope > .whole')
    const body = whole.querySelector(':scope > .body')
    const headMove = whole.querySelector(':scope > .head .head-move')
    if (set.back) whole.insertBefore(frag('<g class="set-back body">' + set.back + '</g>')[0], whole.firstChild)
    frag('<g class="set-body">' + set.body + '</g>').forEach((n) => body.append(n))
    frag('<g class="set-head">' + set.head + '</g>').forEach((n) => headMove.append(n))
    if (set.fill) {
      for (const side of ['l', 'r']) {
        const fill = whole.querySelector(':scope > .body > .arm-' + side + ' g[transform]')
        const ol = whole.querySelector(':scope > .ol .arm-' + side + ' g[transform]')
        const fs = whole.querySelector('[data-arm="' + side + '"]')
        const os = whole.querySelector('[data-arm-ol="' + side + '"]')
        if (fill && fs) for (const c of [...fill.children]) fs.append(c.cloneNode(true))
        if (ol && os) for (const c of [...ol.children]) os.append(c.cloneNode(true))
      }
    }
    root.setAttribute('viewBox', box)
    let svg = new XMLSerializer().serializeToString(root)
    const p = 'i' + Math.random().toString(36).slice(2, 8)
    return svg.replace(/id="([^"]+)"/g, 'id="' + p + '-$1"').replace(/url\\(#([^)]+)\\)/g, 'url(#' + p + '-$1)')
  }`
}

const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
)
const ctx = await browser.newContext({
  viewport: { width: CELL_W * 6, height: 2000 },
  deviceScaleFactor: 1,
})
const tab = await ctx.newPage()
await tab.setContent(page)
await tab.addScriptTag({ content: dressSource() })
fs.mkdirSync(outDir, { recursive: true })

const VARIANTS = ['ln', 'fur', 'mk', 'plain', 'seam']
const SEAM_MOODS = (process.env.SEAM_MOODS ?? 'idle,walk').split(',')
const results = []
for (const mood of MOODS) {
  // Satu sel per set x kucing x varian, semua dalam satu kisi supaya satu tangkapan layar per titik waktu.
  const cells = []
  for (const set of sets)
    for (const cat of CATS) for (const v of VARIANTS) cells.push({ set: set.id, cat, v })
  await tab.evaluate(
    ({ cells, sets, rigs, mood, BOX }) => {
      const grid = document.getElementById('grid')
      grid.innerHTML = ''
      for (const c of cells) {
        const set = sets.find((s) => s.id === c.set)
        const el = document.createElement('div')
        el.className = 'cell v-' + c.v
        el.innerHTML = `<span class="rig" data-cat="${c.cat}" data-mood="${mood}">${window.dress(rigs[c.cat], set, BOX)}</span>`
        grid.append(el)
      }
    },
    { cells, sets, rigs, mood, BOX },
  )
  const frames = Math.round(CYCLE[mood] / STEP)
  const fails = new Map()
  for (let f = 0; f < frames; f++) {
    const t = f * STEP * 1000
    await tab.evaluate((t) => {
      for (const a of document.getAnimations()) {
        a.pause()
        a.currentTime = t
      }
    }, t)
    const shot = await tab.locator('#grid').screenshot()
    if (process.env.DEBUG && f === 0) fs.writeFileSync(path.join(outDir, `grid-${mood}.png`), shot)
    const counts = await tab.evaluate(
      async ({ b64, n, W, H, VARIANTS, debug, ER, seamCheck, first }) => {
        const img = await createImageBitmap(
          await (await fetch('data:image/png;base64,' + b64)).blob(),
        )
        const cv = new OffscreenCanvas(img.width, img.height)
        const cx = cv.getContext('2d')
        cx.drawImage(img, 0, 0)
        const data = cx.getImageData(0, 0, img.width, img.height).data
        const px = (x, y) => (y * img.width + x) * 4
        const out = []
        for (let g = 0; g < n; g++) {
          const cellAt = (vi) => {
            const k = g * VARIANTS.length + vi
            return [(k % 6) * W, Math.floor(k / 6) * H]
          }
          const [mx, my] = cellAt(VARIANTS.indexOf('mk'))
          const mask = new Uint8Array(W * H)
          for (let y = 0; y < H; y++)
            for (let x = 0; x < W; x++) mask[y * W + x] = data[px(mx + x, my + y)] > 128 ? 1 : 0
          // Kikis ER px (bawaan 2).
          const er = new Uint8Array(W * H)
          for (let y = ER; y < H - ER; y++)
            for (let x = ER; x < W - ER; x++) {
              let ok = 1
              for (let dy = -ER; dy <= ER && ok; dy++)
                for (let dx = -ER; dx <= ER; dx++)
                  if (!mask[(y + dy) * W + x + dx]) {
                    ok = 0
                    break
                  }
              er[y * W + x] = ok
            }
          const count = (vi, test) => {
            const [ox, oy] = cellAt(vi)
            let c = 0
            for (let y = 0; y < H; y++)
              for (let x = 0; x < W; x++)
                if (er[y * W + x]) {
                  const i = px(ox + x, oy + y)
                  if (test(data[i], data[i + 1], data[i + 2])) c++
                }
            return c
          }
          const item = {
            line: count(VARIANTS.indexOf('ln'), (r, gg, b) => r > 180 && b > 180 && gg < 90),
            fur: count(VARIANTS.indexOf('fur'), (r, gg, b) => gg > 180 && r < 90 && b < 90),
          }
          if (seamCheck) {
            // Jahitan: per sisi tepat satu komponen terhubung, ujungnya menyentuh garis siluet (merah dalam 2 px),
            // dan di frame pertama (tanpa rotasi badan) kiri dan kanan cerminan satu sama lain.
            const [sx, sy] = cellAt(VARIANTS.indexOf('seam'))
            const cyan = new Uint8Array(W * H)
            const red = new Uint8Array(W * H)
            for (let y = 0; y < H; y++)
              for (let x = 0; x < W; x++) {
                const i = px(sx + x, sy + y)
                const r = data[i],
                  gg = data[i + 1],
                  b = data[i + 2]
                if (r < 90 && gg > 180 && b > 180) cyan[y * W + x] = 1
                if (r > 180 && gg < 90 && b < 90) red[y * W + x] = 1
              }
            const half = W / 2
            const side = (lo, hi) => {
              const seen = new Uint8Array(W * H)
              let comps = 0
              let touch = false
              for (let y = 0; y < H; y++)
                for (let x = lo; x < hi; x++) {
                  const k = y * W + x
                  if (!cyan[k] || seen[k]) continue
                  let size = 0
                  const st = [k]
                  seen[k] = 1
                  while (st.length) {
                    const q = st.pop()
                    size++
                    const qx = q % W,
                      qy = (q - qx) / W
                    for (let dy = -2; dy <= 2; dy++)
                      for (let dx = -2; dx <= 2; dx++) {
                        const nx = qx + dx,
                          ny = qy + dy
                        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue
                        const nk = ny * W + nx
                        if (red[nk]) touch = true
                        if (
                          Math.abs(dx) <= 1 &&
                          Math.abs(dy) <= 1 &&
                          nx >= lo &&
                          nx < hi &&
                          cyan[nk] &&
                          !seen[nk]
                        ) {
                          seen[nk] = 1
                          st.push(nk)
                        }
                      }
                  }
                  if (size >= 4) comps++
                }
              return { comps, touch }
            }
            const L = side(0, half)
            const R = side(half, W)
            let inter = 0,
              uni = 0
            for (let y = 0; y < H; y++)
              for (let x = 0; x < half; x++) {
                const a = cyan[y * W + x],
                  b = cyan[y * W + (W - 1 - x)]
                if (a || b) uni++
                if (a && b) inter++
              }
            const sym = uni ? 1 - inter / uni : 0
            const any = L.comps + R.comps > 0
            item.seam = {
              compL: L.comps,
              compR: R.comps,
              touchL: L.touch,
              touchR: R.touch,
              sym: +sym.toFixed(3),
            }
            item.seamFail =
              any &&
              (L.comps !== 1 || R.comps !== 1 || !L.touch || !R.touch || (first && sym > 0.25))
          }
          if (debug && g === 0) {
            // Peta piksel terhitung (sian) di atas sel garis, untuk mencari sumber kegagalan.
            const [ox, oy] = cellAt(VARIANTS.indexOf('ln'))
            const dc = new OffscreenCanvas(W, H)
            const dx = dc.getContext('2d')
            const im = dx.createImageData(W, H)
            for (let y = 0; y < H; y++)
              for (let x = 0; x < W; x++) {
                const i = px(ox + x, oy + y)
                const o = (y * W + x) * 4
                const hit = er[y * W + x] && data[i] > 180 && data[i + 2] > 180 && data[i + 1] < 90
                im.data[o] = hit ? 0 : data[i] * (er[y * W + x] ? 1 : 0.4)
                im.data[o + 1] = hit ? 255 : data[i + 1] * (er[y * W + x] ? 1 : 0.4)
                im.data[o + 2] = hit ? 255 : data[i + 2] * (er[y * W + x] ? 1 : 0.4)
                im.data[o + 3] = 255
              }
            dx.putImageData(im, 0, 0)
            const blob = await dc.convertToBlob()
            const buf = new Uint8Array(await blob.arrayBuffer())
            let bin = ''
            for (const b of buf) bin += String.fromCharCode(b)
            item.debug = btoa(bin)
          }
          out.push(item)
        }
        return out
      },
      {
        b64: shot.toString('base64'),
        n: sets.length * CATS.length,
        W: CELL_W,
        H: CELL_H,
        VARIANTS,
        debug: !!process.env.DEBUG && f === 0,
        ER: Number(process.env.ERODE ?? 2),
        seamCheck: SEAM_MOODS.includes(mood),
        first: f === 0,
      },
    )
    if (counts[0].debug)
      fs.writeFileSync(
        path.join(outDir, `debug-${mood}.png`),
        Buffer.from(counts[0].debug, 'base64'),
      )
    let g = 0
    for (const set of sets)
      for (const cat of CATS) {
        const c = counts[g++]
        if (c.line || c.fur || c.seamFail) {
          const key = `${set.id}|${cat}`
          const list = fails.get(key) ?? []
          list.push({ t: +(t / 1000).toFixed(2), ...c })
          fails.set(key, list)
          if (list.length <= 2) {
            const k = (g - 1) * VARIANTS.length + VARIANTS.indexOf('plain')
            await tab
              .locator('#grid .cell')
              .nth(k)
              .screenshot({
                path: path.join(
                  outDir,
                  `fail-${set.id}-${cat}-${mood}-${(t / 1000).toFixed(2)}.png`,
                ),
              })
          }
        }
      }
  }
  for (const set of sets)
    for (const cat of CATS) {
      const list = fails.get(`${set.id}|${cat}`) ?? []
      results.push({
        set: set.id,
        name: set.name,
        cat,
        mood,
        frames,
        failed: list.length,
        maxLine: Math.max(0, ...list.map((x) => x.line)),
        maxFur: Math.max(0, ...list.map((x) => x.fur)),
        seamFailed: list.filter((x) => x.seamFail).length,
        seamSample: list.find((x) => x.seamFail)?.seam ?? null,
        times: list.slice(0, 12).map((x) => x.t),
      })
    }
}
await browser.close()
fs.writeFileSync(path.join(outDir, 'results.json'), JSON.stringify(results, null, 1))
const failed = results.reduce((n, r) => n + r.failed, 0)
const total = results.reduce((n, r) => n + r.frames, 0)
console.log(`${failed} dari ${total} frame gagal`)
for (const r of results)
  if (r.failed)
    console.log(
      `  ${r.set} ${r.cat} ${r.mood}: ${r.failed}/${r.frames} frame, garis ${r.maxLine} px, bulu ${r.maxFur} px, jahitan ${r.seamFailed} frame ${r.seamSample ? JSON.stringify(r.seamSample) : ''}`,
    )
process.exit(failed ? 2 : 0)
