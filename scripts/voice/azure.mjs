// Uji suara Azure Speech: membuat contoh MP3 untuk dibandingkan dengan klip Kokoro yang sekarang.
//   node scripts/voice/texts.mjs   (sekali, untuk teks berjeda versi pelan dan hitungan karakter)
//   AZURE_SPEECH_KEY=... AZURE_SPEECH_REGION=southeastasia node scripts/voice/azure.mjs <folder keluaran> [daftar contoh]
// Kunci hanya dibaca dari variabel lingkungan dan tidak pernah dicetak. Di sesi cloud, kunci bisa dipasang sebagai
// "network secret" (header Ocp-Apim-Subscription-Key untuk host Azure): proxy yang menambahkannya, jadi AZURE_SPEECH_KEY
// boleh kosong. Daftar contoh bawaan: azure-samples.json.
// Keluaran: <folder>/<suara>/<id>.mp3, klip Kokoro pembanding di <folder>/kokoro/, dan <folder>/index.html untuk
// mendengarkan berdampingan. Biaya mengikuti jumlah karakter; skrip mencetak jumlahnya untuk dikalikan dengan tarif.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const [outDir, samplesPath = join(here, 'azure-samples.json')] = process.argv.slice(2)
if (!outDir) throw new Error('Pakai: node azure.mjs <folder keluaran> [daftar contoh.json]')

const key = process.env.AZURE_SPEECH_KEY
const region = process.env.AZURE_SPEECH_REGION ?? 'southeastasia'
const endpoint = `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`
// Sama dengan kecepatan pertama versi pelan di kokoro.py, supaya perbandingannya adil.
const SLOW_RATE = 0.75

const samples = JSON.parse(readFileSync(samplesPath, 'utf8'))
const textsPath = join(here, 'texts.json')
if (!existsSync(textsPath)) throw new Error('Jalankan dulu: node scripts/voice/texts.mjs')
const texts = new Map(
  JSON.parse(readFileSync(textsPath, 'utf8')).map((entry) => [entry.key, entry]),
)
const voiceDir = join(here, '../../src/assets/voice')
const kokoroIndex = JSON.parse(readFileSync(join(voiceDir, 'index.json'), 'utf8'))

// Sama dengan voiceKey di src/domain/voice.ts.
const voiceKey = (text, slow) => {
  const clean = text.replace(/\s+/g, '').replace(/[。．.！!]+$/, '')
  return slow ? `slow:${clean}` : clean
}
const escape = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** SSML satu ucapan. `say` menentukan bacaan lewat <sub alias> (kanji tunggal yang bacaannya tidak pasti). */
function ssml(voice, text, say, rate) {
  const body = say ? `<sub alias="${escape(say)}">${escape(text)}</sub>` : escape(text)
  return (
    `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="ja-JP">` +
    `<voice name="${voice}"><prosody rate="${rate}">${body}</prosody></voice></speak>`
  )
}

/** Versi pelan memakai teks berjeda yang sama dengan rekaman Kokoro (ここ、は、…), bukan teks aslinya. */
const spoken = (group, item) => {
  if (group !== 'slow') return item.text
  const entry = texts.get(voiceKey(item.text, true))
  if (!entry) throw new Error(`${item.id}: tidak ada versi pelan untuk ${item.text} di texts.json`)
  return entry.text
}

const packs = new Map()
function kokoroClip(group, item) {
  const clip = kokoroIndex.clips[voiceKey(item.text, group === 'slow')]
  if (!clip) return undefined
  const [pack, offset, length] = clip
  if (!packs.has(pack)) packs.set(pack, readFileSync(join(voiceDir, `voice-${pack}.bin`)))
  const folder = join(outDir, 'kokoro')
  mkdirSync(folder, { recursive: true })
  writeFileSync(join(folder, `${item.id}.mp3`), packs.get(pack).subarray(offset, offset + length))
  return `kokoro/${item.id}.mp3`
}

let sent = 0
let refused
async function synth(voice, text, say, rate, id) {
  if (refused) return { error: refused }
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      ...(key ? { 'Ocp-Apim-Subscription-Key': key } : {}),
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      'User-Agent': 'atum-uji-suara',
    },
    body: ssml(voice, text, say, rate),
  })
  if (!response.ok) {
    const error = `${response.status} ${response.statusText}`
    // Kunci atau region salah: permintaan berikutnya pasti gagal juga.
    if (response.status === 401 || response.status === 403) refused = error
    console.error(`${voice}/${id}: ${error}`)
    return { error }
  }
  sent += (say ?? text).length
  const folder = join(outDir, voice)
  mkdirSync(folder, { recursive: true })
  writeFileSync(join(folder, `${id}.mp3`), Buffer.from(await response.arrayBuffer()))
  console.log(`${voice}/${id}.mp3`)
  return { file: `${voice}/${id}.mp3` }
}

const GROUPS = [
  ['sentences', 'Kalimat', 1],
  ['slow', 'Versi pelan', SLOW_RATE],
  ['kana', 'Huruf tunggal', 1],
  ['kanji', 'Kanji tunggal', 1],
]
mkdirSync(outDir, { recursive: true })
const rows = []
for (const [group, title, rate] of GROUPS)
  for (const item of samples[group] ?? []) {
    const text = spoken(group, item)
    const cells = []
    for (const voice of samples.voices)
      cells.push(await synth(voice, text, item.say, rate, item.id))
    rows.push({ group, title, item, text, cells, kokoro: kokoroClip(group, item) })
  }

const all = [...texts.values()]
const length = (list) => list.reduce((sum, entry) => sum + [...entry.text].length, 0)
const totals = {
  texts: all.length,
  characters: length(all),
  normal: length(all.filter((entry) => !entry.slow)),
  slow: length(all.filter((entry) => entry.slow)),
}

const cell = (result) =>
  result.file
    ? `<audio controls preload="none" src="${result.file}"></audio>`
    : `<span class="miss">gagal: ${escape(result.error)}</span>`
const sections = GROUPS.map(([group, title]) => {
  const list = rows.filter((row) => row.group === group)
  if (!list.length) return ''
  const body = list
    .map(
      (row) =>
        `<tr><td><span lang="ja" class="jp">${escape(row.item.text)}</span>` +
        (row.text !== row.item.text
          ? `<br><small lang="ja">dikirim: ${escape(row.text)}</small>`
          : '') +
        (row.item.say ? `<br><small lang="ja">bacaan: ${escape(row.item.say)}</small>` : '') +
        `<br><small>${escape(row.item.label ?? '')}</small></td>` +
        row.cells.map((result) => `<td>${cell(result)}</td>`).join('') +
        `<td>${row.kokoro ? `<audio controls preload="none" src="${row.kokoro}"></audio>` : '<span class="miss">tanpa suara</span>'}</td></tr>`,
    )
    .join('\n')
  return `<h2>${title}</h2><table><tr><th>Teks</th>${samples.voices
    .map((voice) => `<th>${voice.replace(/^ja-JP-|Neural$/g, '')}</th>`)
    .join('')}<th>Kokoro (sekarang)</th></tr>\n${body}</table>`
}).join('\n')

writeFileSync(
  join(outDir, 'index.html'),
  `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Uji suara Azure</title><style>
body{font-family:system-ui,sans-serif;margin:16px;max-width:1100px;background:#fff;color:#222}
table{border-collapse:collapse;width:100%;margin-bottom:24px}td,th{border:1px solid #ddd;padding:6px;text-align:left;vertical-align:top}
.jp{font-size:20px}small{color:#666}.miss{color:#a33}audio{width:180px;max-width:100%}
@media(prefers-color-scheme:dark){body{background:#111;color:#eee}td,th{border-color:#444}small{color:#aaa}}
</style></head><body><h1>Uji suara Azure vs Kokoro</h1>
<p>Region ${escape(region)}. Kalimat dikirim seperti tertulis di konten (kanji dibaca Azure sendiri). Versi pelan memakai teks berjeda yang sama dengan Kokoro, kecepatan ${SLOW_RATE}. Huruf dan kanji tunggal tidak punya klip Kokoro karena kebijakan <code>isSilent</code>.</p>
<p>Seluruh teks aplikasi (texts.json): ${totals.texts} teks, ${totals.characters} karakter (${totals.normal} biasa, ${totals.slow} versi pelan). Cek tarif per karakter dan cara menghitung karakter di halaman harga Azure.</p>
${refused ? `<p class="miss">Azure menolak permintaan (${escape(refused)}). Periksa kunci dan region.</p>` : ''}
${sections}</body></html>
`,
)

console.log(`Halaman: ${join(outDir, 'index.html')}`)
console.log(`Karakter contoh yang dikirim ke Azure: ${sent}.`)
console.log(
  `Seluruh teks aplikasi: ${totals.texts} teks, ${totals.characters} karakter ` +
    `(${totals.normal} biasa, ${totals.slow} versi pelan). Kalikan dengan tarif di halaman harga Azure.`,
)
if (refused) {
  console.error(
    `Azure menolak permintaan (${refused}). Periksa AZURE_SPEECH_KEY dan AZURE_SPEECH_REGION.`,
  )
  process.exitCode = 1
}
