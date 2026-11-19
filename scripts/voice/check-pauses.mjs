// Memeriksa jeda tanda baca di rekaman klip Fukuoka (paket unit f-u1 sampai f-u16 beserta obrolan, cerita, dan surat
// di dalamnya, serta ujian tahapnya, termasuk versi pelan). Klip dibaca dari paket di src/assets/voice, jadi yang
// diperiksa persis yang diputar aplikasi. Pakai: `node scripts/voice/check-pauses.mjs [--json hasil.json] [--all]`
// (--all memeriksa semua paket). Jeda diukur sebagai hening di dalam rekaman (setelah hening ujung dipangkas).
// Aturan: jumlah jeda terdeteksi = jumlah tanda baca di tengah teks; jeda koma ≥ 220 ms; jeda titik, tanya,
// seru ≥ 450 ms dan lebih panjang dari jeda koma di klip yang sama; di versi pelan jeda asli minimal 1,3 kali
// jeda antarsuku kata atau antarkata buatan yang terpanjang.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { RATE } from './pack.mjs'

const OUT = 'src/assets/voice'
const FRAME = RATE / 100
const QUIET = 0.012 * 32768
const MIN_GAP_MS = 120
const COMMA_MIN = 220
const STOP_MIN = 450
const SLOW_RATIO = 1.3

const args = process.argv.slice(2)
const all = args.includes('--all')
const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : null

const course = JSON.parse(readFileSync('content/stages.json', 'utf8'))
const fukuokaPacks = new Set()
let order = 0
for (const stage of course.stages)
  for (const unit of stage.units) {
    order += 1
    if (stage.city === 'fukuoka') {
      fukuokaPacks.add(order)
      fukuokaPacks.add(100 + stage.id)
    }
  }

const texts = JSON.parse(readFileSync('scripts/voice/texts.json', 'utf8'))
const index = JSON.parse(readFileSync(`${OUT}/index.json`, 'utf8'))
const packs = new Map()
const packData = (id) => {
  if (!packs.has(id)) packs.set(id, readFileSync(`${OUT}/voice-${id}.bin`))
  return packs.get(id)
}

function decode(mp3) {
  const raw = execFileSync(
    'ffmpeg',
    ['-v', 'error', '-i', 'pipe:0', '-f', 's16le', '-ac', '1', '-ar', String(RATE), 'pipe:1'],
    { input: mp3, maxBuffer: 64 * 1024 * 1024 },
  )
  return new Int16Array(raw.buffer, raw.byteOffset, Math.floor(raw.length / 2))
}

/** Lama (ms) tiap hening di dalam rekaman, urut waktu. */
function gaps(samples) {
  const loud = []
  for (let at = 0; at + FRAME <= samples.length; at += FRAME) {
    let peak = 0
    for (let i = at; i < at + FRAME; i += 1) peak = Math.max(peak, Math.abs(samples[i]))
    loud.push(peak > QUIET)
  }
  const first = loud.indexOf(true)
  const last = loud.lastIndexOf(true)
  const found = []
  let run = 0
  for (let i = first; i <= last; i += 1) {
    if (loud[i]) {
      if (run * 10 >= MIN_GAP_MS) found.push(run * 10)
      run = 0
    } else run += 1
  }
  return found
}

const marksOf = (entry) => {
  const body = entry.text.replace(/[、，。？！\s]+$/, '').replace(/^[、，。？！\s]+/, '')
  return [...body].filter((char) => (entry.slow ? /[，。？！]/ : /[、，。？！]/).test(char))
}
const isComma = (char) => char === '、' || char === '，'
const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0)

function judge(entry, found) {
  const marks = marksOf(entry)
  const problems = []
  let commas = []
  let stops = []
  if (entry.slow) {
    // Jeda asli adalah yang terpanjang; sisanya jeda buatan antarsuku kata atau antarkata.
    const ranked = found.map((ms, at) => ({ ms, at })).sort((a, b) => b.ms - a.ms)
    const real = ranked.slice(0, marks.length)
    const fake = ranked.slice(marks.length)
    if (found.length < marks.length)
      problems.push(`jeda ${found.length} < tanda baca ${marks.length}`)
    const ordered = real.sort((a, b) => a.at - b.at)
    ordered.forEach((gap, i) => (isComma(marks[i] ?? '') ? commas : stops).push(gap.ms))
    const longestFake = Math.max(0, ...fake.map((gap) => gap.ms))
    if (real.length && Math.min(...real.map((gap) => gap.ms)) < SLOW_RATIO * longestFake)
      problems.push(`jeda asli tidak jelas lebih panjang dari jeda buatan (${longestFake} ms)`)
  } else {
    if (found.length !== marks.length)
      problems.push(`jeda ${found.length} ≠ tanda baca ${marks.length}`)
    found
      .slice(0, marks.length)
      .forEach((ms, i) => (isComma(marks[i] ?? '') ? commas : stops).push(ms))
  }
  if (commas.some((ms) => ms < COMMA_MIN)) problems.push(`jeda koma < ${COMMA_MIN} ms`)
  if (stops.some((ms) => ms < STOP_MIN)) problems.push(`jeda titik < ${STOP_MIN} ms`)
  if (commas.length && stops.length && Math.min(...stops) <= Math.max(...commas))
    problems.push('jeda titik tidak lebih panjang dari koma')
  return { problems, commas, stops, found }
}

const rows = []
let missing = 0
for (const entry of texts) {
  if (entry.speaker === 'kana') continue
  if (!all && !fukuokaPacks.has(entry.pack)) continue
  if (!marksOf(entry).length) continue
  const at = index.clips[entry.key]
  if (!at) {
    missing += 1
    rows.push({
      key: entry.key,
      text: entry.text,
      slow: entry.slow,
      speaker: entry.speaker,
      pack: entry.pack,
      problems: ['tanpa klip'],
      commas: [],
      stops: [],
    })
    continue
  }
  const [pack, offset, length] = at
  const result = judge(entry, gaps(decode(packData(pack).subarray(offset, offset + length))))
  rows.push({
    key: entry.key,
    text: entry.text,
    slow: entry.slow,
    speaker: entry.speaker,
    pack,
    ...result,
  })
}

const failed = rows.filter((row) => row.problems.length)
const commaAll = rows.flatMap((row) => row.commas)
const stopAll = rows.flatMap((row) => row.stops)
const summary = {
  scope: all ? 'semua paket' : 'Fukuoka',
  checked: rows.length,
  slow: rows.filter((row) => row.slow).length,
  failed: failed.length,
  missing,
  meanComma: Math.round(mean(commaAll)),
  meanStop: Math.round(mean(stopAll)),
}
console.log(JSON.stringify(summary))
for (const row of failed.slice(0, 15))
  console.log(`  ${row.slow ? '[pelan] ' : ''}${row.text}: ${row.problems.join('; ')}`)
if (jsonOut) writeFileSync(jsonOut, JSON.stringify({ summary, rows }, null, 1))
process.exit(failed.length ? 1 : 0)
