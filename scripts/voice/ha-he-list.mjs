// Daftar klip untuk tools/voice/ha_he.py: teks yang dikirim ke Azure tanpa (`base`) dan dengan (`sent`) ha-he.json.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import {
  haHeReading,
  katakanaHaHeTopic,
  needsKatakanaHaHe,
  particleReading,
  voiceOf,
} from './shared.mjs'

export const haHeList = () =>
  JSON.parse(readFileSync('scripts/voice/texts.json', 'utf8'))
    .filter((entry) => entry.speaker !== 'kana' && /[はへ一-龯々]/.test(entry.key))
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
  process.stdout.write(JSON.stringify(haHeList()))
