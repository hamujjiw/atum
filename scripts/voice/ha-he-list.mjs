// Daftar klip untuk tools/voice/ha_he.py: teks yang dikirim ke Azure tanpa (`base`) dan dengan (`sent`) ha-he.json.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import {
  haHeReading,
  katakanaHaHeTopic,
  nadaReading,
  needsKatakanaHaHe,
  particleReading,
  voiceOf,
} from './shared.mjs'

/** Klip bertulisan kanji dari nada.json didengar tools/voice/nada.py, jadi hanya ikut kalau `all`. */
export const haHeList = (all = false) =>
  JSON.parse(readFileSync('scripts/voice/texts.json', 'utf8'))
    .filter((entry) => entry.speaker !== 'kana')
    .filter((entry) => all || (/[はへ一-龯々]/.test(entry.key) && !nadaReading(entry)))
    .map((entry) => ({
      key: entry.key,
      text: entry.text,
      slow: Boolean(entry.slow),
      voice: voiceOf(entry),
      // Kata tunggal yang sudah dikirim dalam Katakana tidak bisa salah baca.
      base: needsKatakanaHaHe(entry)
        ? null
        : (particleReading(entry) ?? katakanaHaHeTopic(entry) ?? entry.text),
      sent: haHeReading(entry),
    }))

if (import.meta.url === pathToFileURL(process.argv[1]).href)
  process.stdout.write(JSON.stringify(haHeList(process.argv.includes('--semua'))))
