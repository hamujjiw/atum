// Jalankan semua sesi pratinjau seperti pengguna: node telusuri.mjs <berkas.html> <folder foto> <lebar> <tinggi>
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'

// `hanya` (Nada, Hanzi, Paw) dan `mulai`/`akhir` (nomor sesi) membagi kerjanya supaya bisa dijalankan bersamaan.
const [berkas, folder, lebar, tinggi, hanya, mulai = 0, akhir = 9] = process.argv.slice(2)
mkdirSync(folder, { recursive: true })
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const page = await browser.newPage({
  viewport: { width: +lebar, height: +tinggi },
  reducedMotion: 'reduce',
})
page.setDefaultTimeout(4000)
const galat = []
page.on('pageerror', (e) => galat.push(e.message))
page.on('console', (m) => m.type() === 'error' && galat.push(m.text()))
await page.goto(`file://${berkas}`)
await page.waitForSelector('h1')
const ukur = async (nama) => {
  const [x, y] = await page.evaluate(() => [
    document.documentElement.scrollWidth - innerWidth,
    document.documentElement.scrollHeight - innerHeight,
  ])
  if (x > 0 || y > 0) console.log('meluap', nama, x, y)
  // Lembar jawaban tidak menutupi pilihan, ubin, atau kotak tulis; di desktop bloknya di tengah layar.
  const [tutup, geser] = await page.evaluate(() => {
    const kotak = (e) => e.getBoundingClientRect()
    const isi = [
      ...document.querySelectorAll(
        'button[class*="choice"], [class*="_line"], svg[class*="traceCanvas"]',
      ),
    ]
    const lembar = document.querySelector('section[class*="feedback"]')
    const bilah = document.querySelector('main > [class*="top"], main > [class*="_end"]')
    const bawah = document.querySelector('main > [class*="dock"], main > [class*="foot"]')
    return [
      lembar ? Math.max(0, ...isi.map((e) => kotak(e).bottom - kotak(lembar).top)) : 0,
      bilah && bawah && innerWidth >= 1024
        ? Math.abs(kotak(bilah).top - (innerHeight - kotak(bawah).bottom))
        : 0,
    ]
  })
  if (tutup > 0) console.log('tertutup', nama, Math.round(tutup))
  if (geser > 12) console.log('tidak di tengah', nama, Math.round(geser))
  await page.screenshot({ path: `${folder}/${nama}.png` })
}
await ukur('00-awal')
if (hanya && hanya !== 'Nada') {
  await page.getByRole('radio', { name: 'Hanzi' }).click({ force: true })
  await ukur('00-kunci')
  await page.getByRole('button', { name: /^Buka langsung/ }).click()
}
const ingat = new Map()
const tulis = async () => {
  const titik = await page.evaluate(() => {
    const svg = document.querySelector('svg[class*="traceCanvas"]')
    const m = svg.getScreenCTM()
    return [...svg.querySelectorAll('path[class*="traceBase"]')].map((p) => {
      const n = p.getTotalLength()
      return Array.from({ length: 13 }, (_, i) => {
        const q = p.getPointAtLength((n * i) / 12).matrixTransform(m)
        return [q.x, q.y]
      })
    })
  })
  for (const garis of titik) {
    await page.mouse.move(...garis[0])
    await page.mouse.down()
    for (const p of garis.slice(1)) await page.mouse.move(...p)
    await page.mouse.up()
    await page.waitForTimeout(30)
  }
}
const sesi = async (tab, ke, foto) => {
  await page.getByRole('radio', { name: tab }).click()
  await page.locator('button[class*="tile"]').nth(ke).click()
  for (let n = 0; n < 40; n += 1) {
    await page.waitForTimeout(40)
    const tag = `${tab.replace(' ', '')}${ke}-${String(n).padStart(2, '0')}`
    const judul =
      (await page
        .locator('h1')
        .first()
        .textContent()
        .catch(() => '', { timeout: 100 })) ?? ''
    if (/^(Selesai|Lulus|Belum lulus)/.test(judul)) {
      if (foto) await ukur(tag)
      const lulus = judul !== 'Belum lulus'
      await page.locator('div[class*="foot"] button').last().click()
      return lulus
    }
    if (foto) await ukur(tag)
    const kaki = page.locator('div[class*="foot"] button')
    if (await page.locator('svg[class*="traceCanvas"]').count()) {
      await tulis()
    } else if ((await kaki.textContent()) !== 'Periksa') {
      await kaki.click()
      continue
    } else if (await page.locator('div[class*="bank"]').count()) {
      const kunci = judul + (await page.locator('p').first().textContent())
      const semua = page.locator('div[class*="bank"] button')
      for (const kata of ingat.get(kunci) ?? [await semua.first().textContent()])
        await page.locator('div[class*="bank"] button', { hasText: kata }).first().click()
      await kaki.click()
      const benar = await page
        .locator('section [class*="fbDetail"] span[lang="zh-CN"]')
        .textContent()
      const ubin = await page.locator('div[class*="bank"] button').allTextContents()
      const polos = (s) => s.replace(/[^\u4e00-\u9fff]/g, '')
      ingat.set(
        kunci,
        ubin
          .filter((u) => polos(benar).includes(polos(u)))
          .sort((a, b) => polos(benar).indexOf(polos(a)) - polos(benar).indexOf(polos(b))),
      )
    } else {
      const kunci =
        judul +
        ((await page.locator('[data-kunci]').count())
          ? await page.locator('[data-kunci]').getAttribute('data-kunci')
          : '') +
        ((await page.locator('div[class*="kanaCard"]').count())
          ? await page.locator('div[class*="kanaCard"]').textContent()
          : '')
      const opsi = page.locator('button[class*="choice"]')
      const teks = await opsi.allTextContents()
      await opsi.nth(Math.max(0, teks.indexOf(ingat.get(kunci)))).click()
      await kaki.click()
      const jawab = await page.locator('button[class*="correct"] > span').first().textContent()
      ingat.set(kunci, jawab)
    }
    await page.locator('section[class*="feedback"]').waitFor()
    if (foto) await ukur(`${tag}b`)
    await page.waitForTimeout(420)
    await page.locator('section[class*="feedback"] button').last().click()
  }
  throw new Error(`Sesi ${tab} ${ke} tidak selesai`)
}
let jumlah = 0
for (const [tab, banyak] of [
  ['Nada', 4],
  ['Hanzi', 3],
  ['Paw 1', 5],
])
  for (let i = 0; i < banyak; i += 1) {
    if ((hanya && !tab.startsWith(hanya)) || i < mulai || i > akhir) continue
    let lulus = await sesi(tab, i, true)
    if (!lulus) lulus = await sesi(tab, i, false)
    if (!lulus) console.log('tidak lulus', tab, i)
    jumlah += 1
  }
await ukur('99-akhir')
console.log(`${lebar}x${tinggi}: ${jumlah} sesi selesai, galat ${galat.length}`, galat.slice(0, 3))
await browser.close()
