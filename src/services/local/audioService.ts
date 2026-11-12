import { slowSpeechText } from '@/domain/slowSpeech'
import { isOneMora, isSilent, moraLetter, type VoiceSpeaker } from '@/domain/voice'
import type { AudioService, CueKind } from '../types'
import { kanaOf, plainOf, speechGlossary } from './contentService'
import { createMusic, type Music } from './music'
import { store } from './store'
import { clipBuffer, hasClip, preloadVoice, voiceSpeaker } from './voicePack'

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined
let context: AudioContext | null = null

const NATURAL = /natural|neural|online|network|enhanced|premium|siri|google/i
const PREFERRED = /nanami|keita|kyoko|o-ren|otoya|hattori/i
const LOW_QUALITY = /compact|espeak/i

let cachedVoice: SpeechSynthesisVoice | null = null

// Getar hanya saat selesai belajar, seperti Duolingo; menjawab soal cukup dengan bunyi. Vibration API
// tidak bisa mengatur kekuatan, jadi rasanya diatur lewat panjang dan jumlah denyut.
const VIBRATION: Partial<Record<CueKind, number[]>> = {
  done: [60, 70, 110],
  celebrate: [60, 60, 60, 60, 140],
}

// Bunyi lonceng lembut: nada saling menyambung dan meluruh pelan. Nada di bawah sekitar 300 Hz nyaris hilang
// di speaker HP, jadi bunyi "salah" tetap di atasnya.
const SOUND: Record<CueKind, { notes: number[]; step: number; ring: number }> = {
  correct: { notes: [784, 1175], step: 0.08, ring: 0.42 },
  wrong: { notes: [370, 311], step: 0.11, ring: 0.3 },
  done: { notes: [523, 659, 784, 1047], step: 0.09, ring: 0.7 },
  celebrate: { notes: [523, 659, 784, 1047, 1319], step: 0.085, ring: 0.9 },
  combo: { notes: [784, 988, 1175, 1568], step: 0.06, ring: 0.6 },
}

/** Puncak tiap nada. Nada tinggi terdengar lebih keras di telinga, jadi sedikit diturunkan. */
const NOTE_PEAK = 0.55
const loudness = (frequency: number) => Math.min(1.2, Math.max(0.7, (700 / frequency) ** 0.4))

const hapticsSupported = typeof navigator !== 'undefined' && 'vibrate' in navigator

const NORMAL_RATE = 0.95
const SLOW_RATE = 0.5

let current: SpeechSynthesisUtterance | null = null
let pendingSpeak: ReturnType<typeof setTimeout> | undefined
let currentSource: AudioBufferSourceNode | null = null
let playToken = 0
let speaking = false
const speakingListeners = new Set<() => void>()
let music: Music | null = null

function setSpeaking(value: boolean) {
  if (speaking === value) return
  speaking = value
  music?.duck(value)
  for (const listener of speakingListeners) listener()
}

function score(voice: SpeechSynthesisVoice) {
  return (
    (NATURAL.test(voice.name) ? 2 : 0) +
    (PREFERRED.test(voice.name) ? 1 : 0) +
    (voice.localService ? 0 : 1) -
    (LOW_QUALITY.test(voice.name) ? 3 : 0)
  )
}

function japaneseVoice() {
  if (cachedVoice) return cachedVoice
  const voices = (synth?.getVoices() ?? []).filter((voice) =>
    voice.lang.replace('_', '-').toLowerCase().startsWith('ja'),
  )
  cachedVoice = voices.sort((a, b) => score(b) - score(a))[0] ?? null
  return cachedVoice
}

const voicesListeners = new Set<() => void>()

synth?.addEventListener?.('voiceschanged', () => {
  cachedVoice = null
  for (const listener of voicesListeners) listener()
})

/** Suara Jepang perangkat yang cukup baik untuk jadi suara utama. */
function deviceVoice() {
  const voice = synth ? japaneseVoice() : null
  return voice && !LOW_QUALITY.test(voice.name) ? voice : null
}

/** Rekaman jadi suara utama; suara perangkat hanya kalau pengguna memilihnya dan perangkat punya suara Jepang. */
const preferDevice = () =>
  store.getState().user?.settings.voice === 'device' && deviceVoice() !== null

let sfxOut: GainNode | null = null
let voiceOut: AudioNode | null = null

function audioContext() {
  if (!context || context.state === 'closed') {
    // Safari iPhone membisukan Web Audio saat tombol senyap aktif, kecuali sesinya ditandai pemutaran.
    const session = (navigator as { audioSession?: { type: string } }).audioSession
    if (session) session.type = 'playback'
    context = new AudioContext()
    sfxOut = null
    voiceOut = null
  }
  // Selain "suspended", iPhone memakai status "interrupted" setelah pindah aplikasi. Apa pun
  // selain "running" dicoba dinyalakan lagi supaya suara tidak mati diam-diam.
  if (context.state !== 'running') void context.resume().catch(() => undefined)
  return context
}

/** Jalur keluaran: dikeraskan lalu dijaga kompresor supaya tidak pecah. */
function louder(ctx: AudioContext, level: number, threshold: number) {
  const compressor = ctx.createDynamicsCompressor()
  compressor.threshold.value = threshold
  compressor.ratio.value = 8
  compressor.attack.value = 0.003
  compressor.release.value = 0.2
  const gain = ctx.createGain()
  gain.gain.value = level
  gain.connect(compressor).connect(ctx.destination)
  return gain
}

function tone({ notes, step, ring }: { notes: number[]; step: number; ring: number }) {
  try {
    const ctx = audioContext()
    if (!sfxOut) {
      // Kompresor lembut menjaga nada yang saling menyambung supaya tidak pecah.
      const compressor = ctx.createDynamicsCompressor()
      compressor.threshold.value = -12
      compressor.ratio.value = 4
      sfxOut = ctx.createGain()
      sfxOut.connect(compressor).connect(ctx.destination)
    }
    const out = sfxOut
    const start = ctx.currentTime + 0.01
    notes.forEach((frequency, index) => {
      const at = start + index * step
      const last = index === notes.length - 1
      const end = at + (last ? ring : ring * 0.6)
      const peak = NOTE_PEAK * loudness(frequency)
      // Sinus dengan sedikit nada atas, seperti lonceng kecil: serangan cepat lalu meluruh.
      for (const [multiple, share] of [
        [1, 0.86],
        [2, 0.1],
        [3, 0.04],
      ] as const) {
        const oscillator = ctx.createOscillator()
        const gain = ctx.createGain()
        oscillator.type = 'sine'
        oscillator.frequency.value = frequency * multiple
        gain.gain.setValueAtTime(0.0001, at)
        gain.gain.exponentialRampToValueAtTime(peak * share, at + 0.006)
        gain.gain.exponentialRampToValueAtTime(0.0001, end)
        oscillator.connect(gain).connect(out)
        oscillator.start(at)
        oscillator.stop(end + 0.02)
      }
    })
  } catch {
    // Browser tanpa Web Audio: efek suara dilewati.
  }
}

/** Cadangan saat klip belum ada: mesin suara bawaan perangkat. */
function speak(text: string, slow: boolean, busy: boolean) {
  if (!synth) return
  const utterance = new SpeechSynthesisUtterance(slow ? slowSpeechText(text, speechGlossary) : text)
  utterance.lang = 'ja-JP'
  utterance.rate = slow ? SLOW_RATE : NORMAL_RATE
  utterance.volume = 1
  const voice = japaneseVoice()
  if (voice) utterance.voice = voice
  utterance.onstart = () => current === utterance && setSpeaking(true)
  utterance.onend = utterance.onerror = () => current === utterance && setSpeaking(false)
  // Disimpan supaya tidak dibersihkan browser sebelum selesai diucapkan.
  current = utterance
  // Di Chrome, bicara tepat setelah cancel bisa memotong awal suara. Beri jeda sebentar.
  if (busy) pendingSpeak = setTimeout(() => current && synth.speak(current), 90)
  else synth.speak(utterance)
}

function silence() {
  playToken += 1
  clearTimeout(pendingSpeak)
  current = null
  synth?.cancel()
  try {
    currentSource?.stop()
  } catch {
    // Klip sudah selesai.
  }
  currentSource = null
  setSpeaking(false)
}

const webAudio = typeof window !== 'undefined' && 'AudioContext' in window
if (webAudio) music = createMusic(audioContext)

// iPhone baru mengizinkan suara setelah ketukan pertama.
if (webAudio) {
  const unlock = () => {
    audioContext()
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
    if (session) session.type = 'playback'
  }
  window.addEventListener('pointerdown', unlock, { once: true, capture: true })
  // Setiap ketukan dan setiap kali halaman terlihat lagi, audio yang sempat terputus dinyalakan kembali.
  const wake = () => {
    if (context && context.state !== 'running') audioContext()
  }
  window.addEventListener('pointerdown', wake, { capture: true })
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') wake()
  })
}

// Klip rekaman diputar lewat Web Audio supaya bisa dikeraskan.
function playClip(text: string, slow: boolean, speaker?: VoiceSpeaker) {
  const token = playToken
  const ctx = audioContext()
  void clipBuffer(ctx, text, slow, speaker).then((buffer) => {
    if (token !== playToken) return
    if (!buffer) {
      speak(text, slow, false)
      return
    }
    voiceOut ??= louder(ctx, 1.4, -8)
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.connect(voiceOut)
    source.onended = () => currentSource === source && setSpeaking(false)
    source.start()
    currentSource = source
    setSpeaking(true)
  })
}

export const audioService: AudioService = {
  supported: Boolean(synth) || (webAudio && voiceSpeaker !== null),
  hapticsSupported,
  voiceCredit: voiceSpeaker,

  // hasVoice tetap false untuk satu suku kata dan kanji tunggal (isSilent), jadi soal dengar tidak dibuat untuknya.
  hasLetter: (kana) => hasClip(kana, false, 'kana'),

  hasVoice: (text) =>
    !isSilent(kanaOf(text)) &&
    (hasClip(text) || hasClip(plainOf(text)) || hasClip(kanaOf(text)) || deviceVoice() !== null),

  deviceVoiceName: () => deviceVoice()?.name ?? null,

  onVoicesChange(listener) {
    voicesListeners.add(listener)
    return () => voicesListeners.delete(listener)
  },

  preload(texts) {
    if (webAudio && !preferDevice()) preloadVoice(texts)
  },

  play(original, options) {
    const slow = options?.slow ?? false
    const busy = Boolean(synth && (synth.speaking || synth.pending))
    silence()
    const letter = options?.speaker === 'kana'
    const reading = kanaOf(original)
    if (!letter && isOneMora(reading)) {
      // Kata satu suku kata diputar lewat klip hurufnya, dengan bunyi partikel (は menjadi わ). Klip huruf tidak
      // punya versi pelan dan tidak pernah jatuh ke suara perangkat.
      const sound = moraLetter(reading, true)
      if (webAudio && hasClip(sound, false, 'kana')) playClip(sound, false, 'kana')
      return
    }
    // Huruf tunggal hanya diputar dari klip hurufnya; tanpa klip tetap diam, tidak jatuh ke suara perangkat.
    if (letter ? !hasClip(original, false, 'kana') : isSilent(reading)) return
    // Kata berkanji yang tidak punya rekaman sendiri, misalnya versi pelan 学校, memakai rekaman bacaannya.
    // Kalimat yang katanya baru ditulis kanji (今日 dari きょう) memakai rekaman teks kana aslinya.
    // Suara kucing yang bicara didahulukan; kalau tidak ada, dipakai suara soal pelajaran.
    const candidates = [original, plainOf(original), kanaOf(original)]
    const own = options?.speaker
    const ownText = own && candidates.find((candidate) => hasClip(candidate, slow, own))
    const speaker = ownText ? own : undefined
    const text =
      ownText || candidates.find((candidate) => hasClip(candidate, slow)) || kanaOf(original)
    // Teks tanpa rekaman, atau pengguna memilih suara perangkat, dibacakan mesin suara perangkat.
    if (!webAudio || !hasClip(text, slow, speaker) || (preferDevice() && !letter)) {
      if (!letter) speak(kanaOf(original), slow, busy)
      return
    }
    playClip(text, slow, speaker)
  },

  stop() {
    silence()
  },

  cue(kind) {
    const settings = store.getState().user?.settings
    const sound = SOUND[kind]
    const pattern = VIBRATION[kind]
    // Getar dulu, supaya tidak ikut terlambat kalau audio sedang dinyalakan ulang.
    if (settings?.haptics && hapticsSupported && pattern) navigator.vibrate(pattern)
    if (settings?.sfx) tone(sound)
  },

  startMusic() {
    if (store.getState().user?.settings.music === false) return
    try {
      music?.start()
    } catch {
      // Browser tanpa Web Audio lengkap: obrolan tetap jalan tanpa musik.
    }
  },

  stopMusic() {
    music?.stop()
  },

  isSpeaking: () => speaking,

  onSpeakingChange(listener) {
    speakingListeners.add(listener)
    return () => speakingListeners.delete(listener)
  },
}
