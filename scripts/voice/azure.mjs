// Uji suara Azure Speech: membuat contoh MP3 untuk dibandingkan dengan klip Kokoro yang sekarang.
//   AZURE_SPEECH_KEY=... AZURE_SPEECH_REGION=southeastasia node scripts/voice/azure.mjs <folder keluaran> [daftar contoh]
// Kunci hanya dibaca dari variabel lingkungan dan tidak pernah dicetak. Di sesi cloud, kunci bisa dipasang sebagai
// "network secret" (header Ocp-Apim-Subscription-Key untuk host Azure): proxy yang menambahkannya, jadi AZURE_SPEECH_KEY
// boleh kosong. Daftar contoh bawaan: azure-samples.json.
// Biaya mengikuti jumlah karakter; skrip mencetak jumlahnya supaya bisa dikalikan dengan tarif Azure.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const [outDir, samplesPath = join(dirname(fileURLToPath(import.meta.url)), 'azure-samples.json')] =
  process.argv.slice(2)
if (!outDir) throw new Error('Pakai: node azure.mjs <folder keluaran> [daftar contoh.json]')

const key = process.env.AZURE_SPEECH_KEY
const region = process.env.AZURE_SPEECH_REGION ?? 'southeastasia'

const samples = JSON.parse(readFileSync(samplesPath, 'utf8'))
const endpoint = `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** SSML satu ucapan. `rate` 1 = normal; `say` mengganti bacaan kalau mesin salah menebak (kanji tunggal). */
function ssml(voice, item, rate = 1) {
  const body = item.say
    ? `<sub alias="${escape(item.say)}">${escape(item.text)}</sub>`
    : escape(item.text)
  return (
    `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="ja-JP">` +
    `<voice name="${voice}"><prosody rate="${rate}">${body}</prosody></voice></speak>`
  )
}

let characters = 0
async function synth(voice, item, rate, name) {
  const body = ssml(voice, item, rate)
  characters += item.text.length
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      ...(key ? { 'Ocp-Apim-Subscription-Key': key } : {}),
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      'User-Agent': 'atum-uji-suara',
    },
    body,
  })
  if (!response.ok)
    throw new Error(`${voice} ${item.id}: ${response.status} ${response.statusText}`)
  const folder = join(outDir, voice)
  mkdirSync(folder, { recursive: true })
  writeFileSync(join(folder, `${name}.mp3`), Buffer.from(await response.arrayBuffer()))
  console.log(`${voice}/${name}.mp3`)
}

const groups = [
  ['sentences', 1, ''],
  ['slow', 0.6, ''],
  ['kana', 1, ''],
  ['kanji', 1, ''],
]
for (const voice of samples.voices)
  for (const [group, rate] of groups)
    for (const item of samples[group] ?? []) await synth(voice, item, rate, item.id)

console.log(
  `Selesai. Karakter yang dikirim: ${characters} (cek tarif per karakter di halaman Azure).`,
)
