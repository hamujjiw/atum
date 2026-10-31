// Narasi video promosi dengan Azure Speech, suara yang sama dengan di app: Aoi (kucingmu) sebagai pencerita
// dalam bahasa Jepang, Masaru untuk Atum, dan Shiori untuk Miko. Teks artinya tampil di video (Promo.tsx).
// node tools/promo-video/narrate.mjs <folder keluaran>   (kunci dari AZURE_SPEECH_KEY dan AZURE_SPEECH_REGION)
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const LINES = {
  narrator: {
    meet: 'こんにちは！',
    buddy: 'わたしの ねこ、かわいい？',
    journey: 'いっぽずつ、いこう！',
    sentences: 'ひらがなから、はじめよう！',
    kana: 'かんじも、だいじょうぶ！',
    words: 'ことば、あつめよう！',
    chat: 'はなそう！',
    grow: 'ねこが そだつよ！',
    daily: 'まいにち、すこしずつ。',
    free: 'アトゥム！むりょうだよ！',
    iine: 'ええ、いいですね！',
  },
  atum: { kore: 'これは ほんです。' },
  miko: { eiga: 'いっしょに えいがを みませんか？' },
}
const VOICES = {
  narrator: 'ja-JP-AoiNeural',
  atum: 'ja-JP-MasaruMultilingualNeural',
  miko: 'ja-JP-ShioriNeural',
}

const key = process.env.AZURE_SPEECH_KEY
const region = process.env.AZURE_SPEECH_REGION
const out = process.argv[2]
if (!key || !region || !out)
  throw new Error('Pakai: node narrate.mjs <folder>, dengan AZURE_SPEECH_KEY dan REGION')

for (const [who, lines] of Object.entries(LINES)) {
  mkdirSync(join(out, who), { recursive: true })
  for (const [id, text] of Object.entries(lines)) {
    const ssml =
      `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="ja-JP">` +
      `<voice name="${VOICES[who]}">${text}</voice></speak>`
    const response = await fetch(
      `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`,
      {
        method: 'POST',
        headers: {
          'Ocp-Apim-Subscription-Key': key,
          'Content-Type': 'application/ssml+xml',
          'X-Microsoft-OutputFormat': 'riff-24khz-16bit-mono-pcm',
          'User-Agent': 'atum-promo',
        },
        body: ssml,
      },
    )
    if (!response.ok) throw new Error(`Azure gagal (${response.status}) untuk ${who}/${id}`)
    writeFileSync(join(out, who, `${id}.wav`), Buffer.from(await response.arrayBuffer()))
  }
}
console.log('Narasi selesai.')
