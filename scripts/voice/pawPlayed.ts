// Teks Paw 1 sampai 36 yang benar-benar diputar aplikasi, dari pembangun soal yang sama dengan pemutar: soal dengar
// (dan tombol pelannya), prompt yang diputar otomatis, kalimat soal baca, kartu kata (dan tombol pelannya), contoh kartu pola, dan
// pilihan Jepang yang bersuara saat diketuk. Dipakai scripts/voice/texts.mjs lewat Vite.
import type { Question } from '@/domain/content'
import { speaksChoices } from '@/domain/exerciseAudio'
import { paw01, pawWords } from '@/domain/paw01'
import { paw02, paw02Words } from '@/domain/paw02'
import { coursePawWords } from '@/domain/pawCourse'
import { pawCourseFull as pawCourse } from '@/domain/pawCourseFull'
import { pawExams } from '@/screens/lesson/pawExam'
import { sentenceTiles, tileSpeech } from '@/services/local/contentService'
import { coursePawQuestions, paw01Questions, paw02Questions } from '@/screens/lesson/pawQuestions'

export interface PlayedText {
  paw: number
  text: string
  slow: boolean
  /** Kalimat soal baca: dapat klip kalau belum ada, tapi tidak memindahkan klip yang sudah ada ke paket lain. */
  fallback?: boolean
}

export function pawPlayedTexts(): PlayedText[] {
  const out: PlayedText[] = []
  const say = (paw: number, text: string | undefined, slow = false, fallback = false) => {
    if (text) out.push({ paw, text, slow, ...(fallback && { fallback }) })
  }
  const questions = (paw: number, list: Question[]) => {
    for (const q of list) {
      if (q.type === 'L02') {
        say(paw, q.audioText)
        say(paw, q.audioText, true)
        continue
      }
      if (q.type === 'L01' || q.type === 'L04') say(paw, q.prompt.jp)
      // Soal baca punya tombol dengar (juga di ujian), jadi kalimatnya perlu klip sendiri.
      if (q.type === 'L03' && !q.sign && q.showAudio !== false)
        say(paw, q.prompt.audioText ?? q.prompt.jp, false, true)
      if ('audioText' in q && typeof q.audioText === 'string') say(paw, q.audioText)
      // Soal susun arti memutar kalimat Jepangnya otomatis (dan lewat tombol dengar).
      if (q.type === 'L06' && 'jp' in q.prompt) {
        say(paw, q.prompt.audioText ?? q.prompt.jp)
        say(paw, q.prompt.audioText ?? q.prompt.jp, true)
      }
      // Ubin susun kalimat Jepang (L06) dibacakan saat diketuk, termasuk ubin pengecoh.
      if (q.type === 'L06') {
        const tiles = sentenceTiles(q.tokens)
        for (const token of [...q.tokens, ...(q.distractors ?? [])])
          if (/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(token))
            say(paw, tileSpeech(token, tiles))
      }
      if ('choices' in q && Array.isArray(q.choices) && speaksChoices(q))
        for (const choice of q.choices) if (typeof choice === 'string') say(paw, choice)
    }
  }
  // Kartu kata Paw 1 dan 2 juga punya tombol dengar dan pelan.
  const cardWords = (paw: number, words: Record<string, { jp: string }>, cards: object[]) => {
    for (const card of cards)
      if ('words' in card)
        for (const key of card.words as string[]) {
          say(paw, words[key]?.jp)
          say(paw, words[key]?.jp, true)
        }
  }
  for (const step of paw01.steps) {
    questions(1, paw01Questions(step))
    cardWords(1, pawWords, step.cards)
  }
  for (const step of paw02.steps) {
    questions(2, paw02Questions(step))
    cardWords(2, paw02Words, step.cards)
  }
  for (const paw of pawCourse) {
    const n = Number(paw.id.slice(4))
    for (const step of paw.steps) {
      questions(n, coursePawQuestions(paw, step))
      for (const card of step.cards) {
        if ('words' in card)
          for (const key of card.words) {
            say(n, coursePawWords[key]?.jp)
            say(n, coursePawWords[key]?.jp, true)
          }
        if ('examples' in card) for (const example of card.examples) say(n, example.jp)
      }
    }
  }
  // Soal dengar dan baca di ujian tahap/kota (termasuk fallback L06→L03 di N5/N4) juga butuh klip rekaman.
  for (const exam of Object.values(pawExams)) {
    for (const q of exam.questions) {
      const paw = Number(q.id.split(':')[0]?.replace('paw-', '')) || 1
      if (q.type === 'L02') {
        say(paw, q.audioText)
        say(paw, q.audioText, true)
      } else if (q.type === 'L03' && !q.sign) {
        say(paw, q.prompt.audioText ?? q.prompt.jp, false, true)
      }
    }
  }
  return out
}
