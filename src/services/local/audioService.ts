import { hasKanji } from '@/domain/hints'
import { slowSpeechText } from '@/domain/slowSpeech'
import { isOneMora, isSilent, moraLetter, type VoiceSpeaker } from '@/domain/voice'
import type { AudioService, CueKind } from '../types'
import { kanaOf, plainOf, speechGlossary } from './contentService'
import { createMusic, type Music } from './music'
import { store } from './store'
import {
  clipBuffer,
  ensureVoiceIndex,
  hasClip,
  isVoiceIndexReady,
  predecodeVoice,
  preloadVoice,
  readyClip,
  voiceSpeaker,
  type Clip,
  type ClipRef,
} from './voicePack'

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined
let context: AudioContext | null = null

const NATURAL = /natural|neural|online|network|enhanced|premium|siri|google/i
const PREFERRED = /nanami|keita|kyoko|o-ren|otoya|hattori/i
const LOW_QUALITY = /compact|espeak/i

let cachedVoice: SpeechSynthesisVoice | null = null

// Getar hanya saat selesai belajar, seperti Duolingo; menjawab soal cukup dengan bunyi. Vibration API
// tidak bisa mengatur kekuatan, jadi rasanya diatur lewat panjang dan jumlah denyut.
const VIBRATION: Partial<Record<CueKind, number[]>> = {
  tap: [12],
  done: [60, 70, 110],
  celebrate: [60, 60, 60, 60, 140],
}

// Bunyi lonceng lembut: nada saling menyambung dan meluruh pelan. Nada di bawah sekitar 300 Hz nyaris hilang
// di speaker HP, jadi bunyi "salah" tetap di atasnya.
const SOUND: Partial<Record<CueKind, { notes: number[]; step: number; ring: number }>> = {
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
let lastPreloaded: ClipRef[] = []
const speakingListeners = new Set<() => void>()
let music: Music | null = null
let musicWanted = false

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

/**
 * Tandai sesi audio sebagai `playback` tepat sebelum memutar suara atau musik, bukan pada ketukan pertama
 * di mana saja, supaya Safari iOS 17+ tidak menghentikan musik/podcast pengguna saat semua audio dimatikan.
 */
function claimPlaybackSession() {
  try {
    const session = (navigator as { audioSession?: { type: string } }).audioSession
    if (session && session.type !== 'playback') session.type = 'playback'
  } catch {
    // Safari lama atau browser tanpa AudioSession API.
  }
}

function audioContext(): AudioContext | null {
  try {
    if (!context || context.state === 'closed') {
      context = new AudioContext()
      sfxOut = null
      voiceOut = null
    }
    // Selain "suspended", iPhone memakai status "interrupted" setelah pindah aplikasi. Apa pun
    // selain "running" dicoba dinyalakan lagi supaya suara tidak mati diam-diam.
    if (context.state !== 'running') void context.resume().catch(() => undefined)
    return context
  } catch {
    return null
  }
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
    if (!ctx) return
    const activated = (navigator as { userActivation?: { hasBeenActive: boolean } }).userActivation
      ?.hasBeenActive
    // Jangan menumpuk efek suara yang dipicu saat mount sebelum ada gesture pengguna.
    if (ctx.state !== 'running' && activated === false) return
    claimPlaybackSession()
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

// Browser baru mengizinkan suara hanya di dalam gesture aktivasi yang sah (touchend, click, keydown), bukan
// pointerdown. Status `unlocked` baru dipasang setelah buffer hening dijalankan di gesture yang sah dan konteks
// benar-benar `running`, supaya ketukan pertama di iOS Safari tidak mengunci status sebelum audio terbuka.
// Saat halaman disembunyikan, musik latar dijeda agar tidak terus menjadwalkan nada di tab latar belakang.
const VALID_UNLOCK_EVENTS = ['touchend', 'click', 'keydown'] as const

if (webAudio) {
  let unlocked = false
  const wake = (event: Event) => {
    if (unlocked && context?.state === 'running') return
    const settings = store.getState().user?.settings
    if (settings && !settings.autoAudio && settings.sfx === false && settings.music === false)
      return
    if (!(VALID_UNLOCK_EVENTS as readonly string[]).includes(event.type)) return
    const ctx = audioContext()
    if (!ctx) return
    if (!unlocked) {
      try {
        const source = ctx.createBufferSource()
        source.buffer = ctx.createBuffer(1, 1, ctx.sampleRate)
        source.connect(ctx.destination)
        source.start()
      } catch {
        // Tanpa buffer hening resume() tetap dicoba.
      }
      const confirmRunning = () => {
        if (ctx.state !== 'running') return
        unlocked = true
        if (lastPreloaded.length > 0) predecodeVoice(ctx, lastPreloaded, 8)
      }
      confirmRunning()
      if (!unlocked && ctx.state !== 'closed') {
        void ctx
          .resume()
          .then(confirmRunning)
          .catch(() => undefined)
      }
    }
  }
  for (const type of VALID_UNLOCK_EVENTS)
    window.addEventListener(type, wake, { capture: true, passive: true })
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      if (musicWanted) music?.stop()
      return
    }
    if (context) audioContext()
    if (musicWanted && store.getState().user?.settings.music !== false) {
      claimPlaybackSession()
      try {
        music?.start()
      } catch {
        // Abaikan jika browser menolak memulai ulang musik di luar gesture.
      }
    }
  })
}

// Klip rekaman diputar lewat Web Audio supaya bisa dikeraskan. Klip yang sudah didekode langsung dimulai saat
// konteks sudah `running`, tanpa menunggu janji apa pun.
function playClip(text: string, slow: boolean, speaker?: VoiceSpeaker) {
  claimPlaybackSession()
  const ctx = audioContext()
  if (!ctx) {
    if (speaker !== 'kana') speak(kanaOf(text), slow, false)
    return
  }
  const ready = readyClip(text, slow, speaker)
  if (ready) {
    startClip(ctx, ready)
    return
  }
  const token = playToken
  void clipBuffer(ctx, text, slow, speaker).then((clip) => {
    if (token !== playToken) return
    if (clip) startClip(ctx, clip)
    else if (speaker !== 'kana') speak(kanaOf(text), slow, false)
  })
}

function startClip(ctx: AudioContext, { buffer, start }: Clip, onDone?: () => void) {
  if (currentSource) {
    try {
      currentSource.stop()
    } catch {
      // Klip sebelumnya sudah selesai.
    }
    currentSource = null
  }
  const token = playToken
  voiceOut ??= louder(ctx, 1.4, -8)
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.connect(voiceOut)
  source.onended = () => {
    if (currentSource !== source) return
    currentSource = null
    if (onDone) onDone()
    else setSpeaking(false)
  }
  const safeStart = Math.min(start, Math.max(0, buffer.duration - 0.01))
  const begin = () => {
    if (token !== playToken || ctx.state !== 'running') {
      if (token === playToken) setSpeaking(false)
      return
    }
    try {
      source.start(0, safeStart)
      currentSource = source
      setSpeaking(true)
    } catch {
      if (token === playToken) setSpeaking(false)
    }
  }
  if (ctx.state === 'running') {
    begin()
    return
  }
  void ctx
    .resume()
    .then(begin)
    .catch(() => {
      if (token === playToken) setSpeaking(false)
    })
}

/** Pecah teks multi-kalimat (mis. dialog 2 baris dipisah `。`/`？`/`！`) menjadi potongan berklip. */
function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[。？！?!])\s*/u)
    .map((part) => part.replace(/。$/u, '').trim())
    .filter(Boolean)
}

/**
 * Jika dialog gabungan tidak punya satu klip tunggal, tetapi tiap baris penyusunnya punya rekaman sendiri,
 * kembalikan urutan klip tiap baris agar bisa diputar berurutan tanpa jatuh ke suara perangkat.
 */
function clipPartsFor(original: string, slow: boolean, own?: VoiceSpeaker): ClipRef[] | null {
  const parts = splitSentences(original)
  if (parts.length < 2) return null
  const refs: ClipRef[] = []
  for (const part of parts) {
    const found = clipFor(part, slow, own)
    if (typeof found !== 'object') return null
    refs.push(found)
  }
  return refs
}

const PART_GAP_MS = 220

function playClipSequence(refs: ClipRef[], fallbackText: string, slow: boolean) {
  claimPlaybackSession()
  const ctx = audioContext()
  if (!ctx) {
    if (fallbackText && refs[0]?.speaker !== 'kana') speak(fallbackText, slow, false)
    return
  }
  const token = playToken
  const step = (at: number) => {
    if (token !== playToken) return
    const ref = refs[at]
    if (!ref) {
      setSpeaking(false)
      return
    }
    const next = () => {
      if (token !== playToken) return
      if (at + 1 >= refs.length) {
        setSpeaking(false)
        return
      }
      pendingSpeak = setTimeout(() => step(at + 1), PART_GAP_MS)
    }
    const ready = readyClip(ref.text, ref.slow ?? false, ref.speaker)
    if (ready) {
      startClip(ctx, ready, next)
      return
    }
    void clipBuffer(ctx, ref.text, ref.slow ?? false, ref.speaker).then((clip) => {
      if (token !== playToken) return
      if (clip) {
        startClip(ctx, clip, next)
        return
      }
      const remaining = refs
        .slice(at)
        .filter((item) => item.speaker !== 'kana')
        .map((item) => kanaOf(item.text))
        .join('。')
      const spoken = remaining || (at === 0 ? fallbackText : '')
      if (spoken && refs[at]?.speaker !== 'kana') speak(spoken, slow, false)
      else setSpeaking(false)
    })
  }
  step(0)
}

/**
 * Rekaman yang diputar untuk teks ini: `silent` kalau sengaja tanpa suara, `device` kalau tidak ada rekamannya
 * (dibacakan suara perangkat). Dipakai `play` dan `preload`, jadi preload mengambil klip yang memang akan diputar.
 */
function clipFor(
  original: string,
  slow: boolean,
  own?: VoiceSpeaker,
): ClipRef | 'silent' | 'device' {
  const letter = own === 'kana'
  const reading = kanaOf(original)
  if (!letter && isOneMora(reading)) {
    // Kata satu suku kata berkanji (misalnya 歯 → は) dibaca sebagai kata, bukan partikel (は → わ).
    // Klip huruf tidak punya versi pelan dan tidak pernah jatuh ke suara perangkat.
    const sound = moraLetter(reading, !hasKanji(original))
    return hasClip(sound, false, 'kana') ? { text: sound, speaker: 'kana' } : 'silent'
  }
  // Huruf tunggal hanya diputar dari klip hurufnya; tanpa klip tetap diam, tidak jatuh ke suara perangkat.
  if (letter)
    return hasClip(original, false, 'kana') ? { text: original, speaker: 'kana' } : 'silent'
  if (isSilent(reading)) return 'silent'
  // Kata berkanji yang tidak punya rekaman sendiri, misalnya versi pelan 学校, memakai rekaman bacaannya.
  // Kalimat yang katanya baru ditulis kanji (今日 dari きょう) memakai rekaman teks kana aslinya.
  // Suara kucing yang bicara didahulukan; kalau tidak ada, dipakai suara soal pelajaran.
  const candidates = [original, plainOf(original), kanaOf(original)]
  const ownText = own && candidates.find((candidate) => hasClip(candidate, slow, own))
  if (ownText) return { text: ownText, slow, speaker: own }
  const text = candidates.find((candidate) => hasClip(candidate, slow))
  return text ? { text, slow } : 'device'
}

export function hasRecordedVoice(text: string): boolean {
  return typeof clipFor(text, false) === 'object' || clipPartsFor(text, false) !== null
}

/** Sumber suara untuk teks ini: rekaman, sengaja diam, atau suara perangkat. Untuk pemeriksaan cakupan rekaman. */
export function voiceSource(text: string, speaker?: VoiceSpeaker): 'clip' | 'silent' | 'device' {
  const clip = clipFor(text, false, speaker)
  if (typeof clip === 'object') return 'clip'
  if (clip === 'device' && clipPartsFor(text, false, speaker) !== null) return 'clip'
  return clip
}

/** Referensi klip yang dipilih untuk teks ini. Dipakai pemeriksaan regresi pelafalan. */
export function resolveVoiceClip(
  text: string,
  slow = false,
  speaker?: VoiceSpeaker,
): ClipRef | 'silent' | 'device' {
  return clipFor(text, slow, speaker)
}

function playResolved(
  original: string,
  options: { slow?: boolean; speaker?: VoiceSpeaker } | undefined,
  busy: boolean,
) {
  const slow = options?.slow ?? false
  const clip = clipFor(original, slow, options?.speaker)
  if (clip === 'silent') return
  const letter = clip !== 'device' && clip.speaker === 'kana'
  // Teks tanpa rekaman, atau pengguna memilih suara perangkat, dibacakan mesin suara perangkat. Klip huruf tidak.
  if (webAudio && clip !== 'device' && (letter || !preferDevice())) {
    playClip(clip.text, clip.slow ?? false, clip.speaker)
    return
  }
  if (webAudio && clip === 'device' && !preferDevice()) {
    const parts = clipPartsFor(original, slow, options?.speaker)
    if (parts) {
      playClipSequence(parts, kanaOf(original), slow)
      return
    }
  }
  if (!letter) speak(kanaOf(original), slow, busy)
}

export const audioService: AudioService = {
  get supported() {
    return Boolean(synth) || (webAudio && voiceSpeaker !== null)
  },
  hapticsSupported,
  get voiceCredit() {
    return voiceSpeaker
  },

  // hasVoice tetap false untuk satu suku kata dan kanji tunggal (isSilent), jadi soal dengar tidak dibuat untuknya.
  hasLetter: (kana) => hasClip(kana, false, 'kana'),

  hasVoice: (text) =>
    !isSilent(kanaOf(text)) &&
    (hasClip(text) ||
      hasClip(plainOf(text)) ||
      hasClip(kanaOf(text)) ||
      clipPartsFor(text, false) !== null ||
      deviceVoice() !== null),

  deviceVoiceName: () => deviceVoice()?.name ?? null,

  onVoicesChange(listener) {
    voicesListeners.add(listener)
    return () => voicesListeners.delete(listener)
  },

  preload(entries, options) {
    if (!webAudio) return
    const list = [...entries]
    if (list.length === 0) return
    if (!isVoiceIndexReady()) {
      if (options?.prioritize) {
        void ensureVoiceIndex().then(() => {
          if (isVoiceIndexReady()) audioService.preload(list, options)
        })
      }
      return
    }
    const device = preferDevice()
    const clips: ClipRef[] = []
    for (const entry of list) {
      const { text, slow = false, speaker } = typeof entry === 'string' ? { text: entry } : entry
      const clip = clipFor(text, slow, speaker)
      if (typeof clip === 'object' && (clip.speaker === 'kana' || !device)) {
        clips.push(clip)
      } else if (clip === 'device' && !device) {
        const parts = clipPartsFor(text, slow, speaker)
        if (parts) clips.push(...parts)
      }
    }
    const prioritize = options?.prioritize ?? false
    const limit = prioritize ? 10 : 8
    lastPreloaded = clips.slice(0, limit)
    preloadVoice(clips, prioritize)
    if (context && context.state !== 'closed') predecodeVoice(context, lastPreloaded, limit)
  },

  play(original, options) {
    const busy = Boolean(synth && (synth.speaking || synth.pending))
    silence()
    if (!original.trim()) return
    if (webAudio && !isVoiceIndexReady() && (options?.speaker === 'kana' || !preferDevice())) {
      claimPlaybackSession()
      audioContext()
      const token = playToken
      void ensureVoiceIndex().then(() => {
        if (token !== playToken) return
        playResolved(original, options, false)
      })
      return
    }
    playResolved(original, options, busy)
  },

  stop() {
    silence()
  },

  cue(kind) {
    const settings = store.getState().user?.settings
    const sound = SOUND[kind]
    const pattern = VIBRATION[kind]
    // Getar dulu, supaya tidak ikut terlambat kalau audio sedang dinyalakan ulang.
    // Nilai kosong/lama dianggap menyala, selaras dengan Pengaturan dan `music`.
    if (settings?.haptics !== false && hapticsSupported && pattern) navigator.vibrate(pattern)
    if (settings?.sfx !== false && sound) tone(sound)
  },

  startMusic() {
    if (store.getState().user?.settings.music === false) return
    musicWanted = true
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
    claimPlaybackSession()
    try {
      music?.start()
    } catch {
      // Browser tanpa Web Audio lengkap: obrolan tetap jalan tanpa musik.
    }
  },

  stopMusic() {
    musicWanted = false
    music?.stop()
  },

  isSpeaking: () => speaking,

  onSpeakingChange(listener) {
    speakingListeners.add(listener)
    return () => speakingListeners.delete(listener)
  },
}
