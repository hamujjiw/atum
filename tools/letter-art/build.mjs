// Bangun gambar surat Tegami per kota: node --experimental-strip-types tools/letter-art/build.mjs
import { writeFileSync } from 'node:fs'
import { PAPERS } from './cityPaper.ts'

const folder = new URL('../../src/assets/surat/', import.meta.url)
const svg = (box, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box}">${body.replace(/\s*\n\s*/g, '')}</svg>\n`

for (const [city, { stamp, scene }] of Object.entries(PAPERS)) {
  writeFileSync(new URL(`${city}-perangko.svg`, folder), svg('56 68', stamp))
  writeFileSync(new URL(`${city}.svg`, folder), svg('480 180', scene))
}
