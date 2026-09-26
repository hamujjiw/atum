import { slowSpeechText } from '@/domain/slowSpeech'
import { isOneMora } from '@/domain/voice'
import type { AudioService, CueKind } from '../types'
import { kanaOf, speechGlossary } from './contentService'
import { store } from './store'
import { clipBuffer, hasClip, preloadVoice, voiceSpeaker } from './voicePack'

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined
let context: AudioContext | null = null

const NATURAL = /natural|neural|online|network|enhanced|premium|siri|google/i
const PREFERRED = /nanami|keita|kyoko|o-ren|otoya|hattori/i
const LOW_QUALITY = /compact|espeak/i

let cachedVoice: SpeechSynthesisVoice | null = null

// Vibration API tidak bisa mengatur kekuatan getar; kuatnya terasa dari durasi. Setiap denyut dibuat
// hampir sama panjang supaya getarannya terasa rata, bedanya hanya di jumlah denyut.
const VIBRATION: Record<CueKind, number[]> = {
  correct: [80],
  wrong: [90, 60, 90],
  done: [80, 60, 80, 60, 110],
  celebrate: [80, 50, 80, 50, 80, 50, 120],
  tap: [60],
}

// Nada di bawah sekitar 300 Hz nyaris hilang di speaker HP, jadi nada "salah" tidak dibuat terlalu rendah.
const SOUND: Record<CueKind, { notes: number[]; step: number } | null> = {
  correct: { notes: [660, 880], step: 0.13 },
  wrong: { notes: [392, 311], step: 0.17 },
  done: { notes: [523, 659, 784, 1047], step: 0.12 },
  celebrate: { notes: [523, 659, 784, 1047, 1319], step: 0.11 },
  tap: { notes: [880], step: 0.1 },
}

/** Puncak tiap nada sama keras. Nada tinggi terdengar lebih keras di telinga, jadi sedikit diturunkan. */
const NOTE_PEAK = 0.95
const loudness = (frequency: number) => Math.min(1.15, Math.max(0.75, (600 / frequency) ** 0.35))

const hapticsSupported = typeof navigator !== 'undefined' && 'vibrate' in navigator

const NORMAL_RATE = 0.95
const SLOW_RATE = 0.5

let current: SpeechSynthesisUtterance | null = null
let pendingSpeak: ReturnType<typeof setTimeout> | undefined
let currentSource: AudioBufferSourceNode | null = null
let playToken = 0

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

synth?.addEventListener?.('voiceschanged', () => {
  cachedVoice = null
})

let sfxOut: GainNode | null = null
let voiceOut: AudioNode | null = null

function audioContext() {
  if (!context || context.state === 'closed') {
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

function tone(frequencies: number[], step: number) {
  try {
    const ctx = audioContext()
    // Tanpa kompresor: nada tidak saling menumpuk, jadi kerasnya sama untuk setiap jenis bunyi.
    if (!sfxOut) {
      sfxOut = ctx.createGain()
      sfxOut.connect(ctx.destination)
    }
    const out = sfxOut
    const start = ctx.currentTime + 0.01
    frequencies.forEach((frequency, index) => {
      const at = start + index * step
      const last = index === frequencies.length - 1
      const end = at + (last ? step * 2.2 : step * 0.98)
      const peak = NOTE_PEAK * loudness(frequency)
      // Nada utama segitiga ditambah oktaf atas supaya jelas di speaker HP.
      for (const [type, multiple, share] of [
        ['triangle', 1, 0.78],
        ['sine', 2, 0.22],
      ] as const) {
        const oscillator = ctx.createOscillator()
        const gain = ctx.createGain()
        oscillator.type = type
        oscillator.frequency.value = frequency * multiple
        gain.gain.setValueAtTime(0.0001, at)
        gain.gain.exponentialRampToValueAtTime(peak * share, at + 0.01)
        gain.gain.setValueAtTime(peak * share, at + Math.min(0.05, step * 0.4))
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
}

const webAudio = typeof window !== 'undefined' && 'AudioContext' in window

// iPhone baru mengizinkan suara setelah ketukan pertama. Saat itu juga paket suara mulai diunduh.
if (webAudio) {
  const unlock = () => {
    audioContext()
    preloadVoice()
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

const canPlay = (text: string) => !isOneMora(kanaOf(text))

export const audioService: AudioService = {
  supported: Boolean(synth) || (webAudio && voiceSpeaker !== null),
  hapticsSupported,
  voiceCredit: voiceSpeaker,

  canPlay,

  play(text, options) {
    const slow = options?.slow ?? false
    const busy = Boolean(synth && (synth.speaking || synth.pending))
    silence()
    if (!canPlay(text)) return
    if (!webAudio || !hasClip(text, slow)) {
      speak(text, slow, busy)
      return
    }
    // Klip rekaman diputar lewat Web Audio supaya bisa dikeraskan.
    const token = playToken
    const ctx = audioContext()
    void clipBuffer(ctx, text, slow).then((buffer) => {
      if (token !== playToken) return
      if (!buffer) {
        speak(text, slow, false)
        return
      }
      voiceOut ??= louder(ctx, 1.4, -8)
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.connect(voiceOut)
      source.start()
      currentSource = source
    })
  },

  stop() {
    silence()
  },

  cue(kind) {
    const settings = store.getState().user?.settings
    const sound = SOUND[kind]
    // Getar dulu, supaya tidak ikut terlambat kalau audio sedang dinyalakan ulang.
    if (settings?.haptics && hapticsSupported) navigator.vibrate(VIBRATION[kind])
    if (settings?.sfx && sound) tone(sound.notes, sound.step)
  },
}
