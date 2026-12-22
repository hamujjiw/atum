import { hasKanji } from '@/domain/hints'
import { slowSpeechText } from '@/domain/slowSpeech'
import { isOneMora, isSilent, moraLetter, type VoiceSpeaker } from '@/domain/voice'
import type { AudioService, CueKind } from '../types'
import { kanaOf, plainOf, speechGlossary } from './contentService'
import { createMusic, type Music } from './music'
import { store } from './store'
import {
  clipBuffer,
  clipRawBytes,
  ensureVoiceBuckets,
  ensureVoiceIndex,
  hasAnyVoiceBucket,
  hasClip,
  isVoiceBucketsReady,
  isVoiceIndexReady,
  predecodeVoice,
  preloadVoice,
  readyClip,
  resetDecodedVoice,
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
let unlocked = false
let needsContextReset = false
let returnedFromBackground = false
let mediaSessionPrimed = false
let sessionEpoch = 0
let mediaPlayer: HTMLAudioElement | null = null
let mediaObjectUrl: string | null = null
let silentWavUrl: string | null = null

const RESUME_TIMEOUT_MS = 180

/** Dipicu tepat sebelum pemutaran dihentikan karena perpindahan aplikasi / reset AudioContext. */
export const AUDIO_INTERRUPTED_EVENT = 'atum:audio-interrupted'
/** Dipicu saat pemutaran audio gagal di semua jalur (Web Audio, elemen media, dan suara perangkat). */
export const AUDIO_FAILED_EVENT = 'atum:audio-failed'

function notifyInterrupted() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new Event(AUDIO_INTERRUPTED_EVENT))
}

function notifyPlaybackFailed() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new Event(AUDIO_FAILED_EVENT))
}

const isIosDevice = () =>
  typeof navigator !== 'undefined' &&
  (/iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))

/**
 * iOS sebelum 16.4 tidak punya `navigator.audioSession`: tombol hening ikut membisukan Web Audio kecuali ada elemen
 * audio yang masih memegang sumber. Di sana klip hening dipertahankan selama halaman terlihat dan baru dilepas
 * lewat `releaseMediaSession()` saat atum ditinggal.
 */
const holdsSilentClip = () => isIosDevice() && !('audioSession' in navigator)

// WAV PCM 8-bit mono hening (10 ms @ 8 kHz = 80 sampel 0x80): memutar sekali lewat <audio> (URL blob, sesuai
// CSP `media-src 'self' blob:`) memindah sesi audio iOS ke mode `playback` agar Web Audio tetap terdengar saat
// tombol hening (silent switch) aktif, termasuk di iOS < 17 dan WKWebView (TikTok/Instagram), sekaligus membuka
// izin pemutaran async pada elemen `mediaPlayer` cadangan.
const SILENT_WAV = (() => {
  const samples = 80
  const data = new Uint8Array(44 + samples)
  data.set([
    0x52, 0x49, 0x46, 0x46, 0x74, 0x00, 0x00, 0x00, 0x57, 0x41, 0x56, 0x45, 0x66, 0x6d, 0x74, 0x20,
    0x10, 0x00, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x40, 0x1f, 0x00, 0x00, 0x40, 0x1f, 0x00, 0x00,
    0x01, 0x00, 0x08, 0x00, 0x64, 0x61, 0x74, 0x61, 0x50, 0x00, 0x00, 0x00,
  ])
  data.fill(0x80, 44)
  return data
})()

function ensureMediaPlayer(): HTMLAudioElement | null {
  if (typeof Audio === 'undefined') return null
  if (!mediaPlayer) {
    mediaPlayer = new Audio()
    mediaPlayer.setAttribute('playsinline', '')
    ;(mediaPlayer as HTMLAudioElement & { playsInline?: boolean }).playsInline = true
  }
  return mediaPlayer
}

/**
 * Kosongkan elemen audio supaya iOS tidak menyimpan atum sebagai pemutar media: selama elemen masih memegang
 * sumber (termasuk klip hening pemancing), kartu pemutar "atum 0.00" tetap tampil di layar kunci dan Dynamic Island.
 */
function emptyMediaElement() {
  if (!mediaPlayer || mediaObjectUrl) return
  if (holdsSilentClip()) mediaSessionPrimed = false
  try {
    mediaPlayer.onended = null
    mediaPlayer.pause()
    if (mediaPlayer.hasAttribute('src')) {
      mediaPlayer.removeAttribute('src')
      mediaPlayer.load()
    }
  } catch {
    // Abaikan jika elemen belum pernah dipakai.
  }
  try {
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = null
      navigator.mediaSession.playbackState = 'none'
    }
  } catch {
    // Browser tanpa Media Session API.
  }
}

function stopMediaElement() {
  if (mediaObjectUrl) {
    const url = mediaObjectUrl
    mediaObjectUrl = null
    if (mediaPlayer) {
      mediaPlayer.onended = null
      mediaPlayer.onerror = null
      try {
        mediaPlayer.pause()
      } catch {
        // Abaikan jika elemen belum sempat diputar.
      }
    }
    URL.revokeObjectURL(url)
    emptyMediaElement()
  }
}

function primeMediaElement() {
  if (mediaSessionPrimed || mediaObjectUrl) return
  try {
    const player = ensureMediaPlayer()
    if (!player) return
    silentWavUrl ??= URL.createObjectURL(new Blob([SILENT_WAV], { type: 'audio/wav' }))
    // Klip hening cukup diputar sekali untuk mengklaim sesi audio; setelah selesai elemennya dikosongkan lagi.
    player.onended = holdsSilentClip() ? null : () => emptyMediaElement()
    player.src = silentWavUrl
    const epoch = sessionEpoch
    const pending = player.play()
    if (pending && typeof pending.then === 'function') {
      void pending
        .then(() => {
          if (epoch === sessionEpoch) mediaSessionPrimed = true
        })
        .catch(() => {
          // Di luar gestur pengguna: akan dicoba ulang pada ketukan berikutnya.
        })
    } else {
      mediaSessionPrimed = true
    }
  } catch {
    // Abaikan jika browser memblokir Audio/Blob.
  }
}

function playViaMediaElement(
  rawBytes: ArrayBuffer,
  token: number,
  onDone?: () => void,
  onFail?: () => void,
) {
  if (token !== playToken) return
  const player = ensureMediaPlayer()
  if (!player) {
    onFail?.()
    return
  }
  stopMediaElement()
  try {
    const url = URL.createObjectURL(new Blob([rawBytes], { type: 'audio/mpeg' }))
    mediaObjectUrl = url
    const cleanup = () => {
      if (mediaObjectUrl !== url) return
      mediaObjectUrl = null
      player.onended = null
      player.onerror = null
      URL.revokeObjectURL(url)
      emptyMediaElement()
    }
    player.onended = () => {
      cleanup()
      if (token !== playToken) return
      if (onDone) onDone()
      else setSpeaking(false)
    }
    player.onerror = () => {
      cleanup()
      if (token !== playToken) return
      if (onFail) onFail()
      else setSpeaking(false)
    }
    player.src = url
    const epoch = sessionEpoch
    const pending = player.play()
    if (pending && typeof pending.then === 'function') {
      void pending
        .then(() => {
          if (token !== playToken) {
            stopMediaElement()
            return
          }
          if (epoch === sessionEpoch) mediaSessionPrimed = true
          setSpeaking(true)
        })
        .catch(() => {
          cleanup()
          if (token !== playToken) return
          if (onFail) onFail()
          else setSpeaking(false)
        })
    } else {
      mediaSessionPrimed = true
      setSpeaking(true)
    }
  } catch {
    stopMediaElement()
    if (token === playToken) {
      if (onFail) onFail()
      else setSpeaking(false)
    }
  }
}

/**
 * Tandai sesi audio sebagai `playback` tepat sebelum memutar suara atau musik, bukan pada ketukan pertama
 * di mana saja, supaya Safari iOS 17+ tidak menghentikan musik/podcast pengguna saat semua audio dimatikan.
 */
function claimPlaybackSession() {
  try {
    const session = (navigator as { audioSession?: { type: string } }).audioSession
    if (session) {
      // Di iOS 17+, setelah kembali dari aplikasi lain properti `type` kadang tetap terbaca `'playback'`
      // walau OS sudah menurunkannya ke `'ambient'`. Toggle singkat saat belum diprime memaksa aktivasi ulang.
      if (!mediaSessionPrimed && session.type === 'playback') session.type = 'auto'
      if (session.type !== 'playback' || !mediaSessionPrimed) session.type = 'playback'
    }
  } catch {
    // Safari lama atau browser tanpa AudioSession API.
  }
  primeMediaElement()
}

/**
 * Lepas sesi media saat halaman ditinggal: tanpa ini iOS menganggap atum masih memutar sesuatu dan menampilkan
 * logonya di Dynamic Island atau layar kunci setelah aplikasi diusap keluar. Ketukan berikutnya (`wake()`)
 * menyalakan semuanya lagi.
 */
function releaseMediaSession() {
  stopMediaElement()
  emptyMediaElement()
  try {
    const session = (navigator as { audioSession?: { type: string } }).audioSession
    if (session && session.type !== 'auto') session.type = 'auto'
  } catch {
    // Safari lama atau browser tanpa AudioSession API.
  }
  if (context && context.state === 'running') void context.suspend().catch(() => undefined)
}

function resetAudioContext() {
  const old = context
  context = null
  sfxOut = null
  voiceOut = null
  unlocked = false
  mediaSessionPrimed = false
  sessionEpoch += 1
  needsContextReset = false
  notifyInterrupted()
  silence()
  if (musicWanted) music?.stop()
  resetDecodedVoice()
  if (old && old.state !== 'closed') {
    void old.close().catch(() => undefined)
  }
}

function audioContext(): AudioContext | null {
  try {
    if (!context || context.state === 'closed') {
      const created = new AudioContext()
      context = created
      sfxOut = null
      voiceOut = null
      needsContextReset = false
      // Di iOS, keluar ke aplikasi lain / panggilan memindahkan AudioContext ke `'interrupted'` yang sering
      // tidak pulih dengan resume() saja. Tandai agar gestur berikutnya membuat konteks baru yang segar.
      created.addEventListener?.('statechange', () => {
        if (context !== created) return
        const state = created.state as string
        if (state === 'interrupted' || state === 'closed') {
          needsContextReset = true
          unlocked = false
          mediaSessionPrimed = false
          sessionEpoch += 1
        }
      })
    }
    // Jangan panggil resume() pada konteks `'interrupted'` di luar gestur: di WebKit panggilan itu bisa
    // menggantung permanen dan akan diganti konteks baru di `wake()` saat pengguna mengetuk.
    const state = context.state as string
    if (state === 'suspended') void context.resume().catch(() => undefined)
    return context
  } catch {
    return null
  }
}

/**
 * Jalur suara: kompresor halus merapatkan bagian pelan dan keras, lalu dikeraskan dan dijaga limiter supaya puncaknya
 * di bawah 0 dB. Diukur di Chromium pada 41 klip: rata-rata suara sekitar -10 dB, puncak tertinggi -1 dB, tanpa
 * sampel terpotong (setelan lama, penguat 1,4 dan satu kompresor, terpotong di puncak karena penguat otomatis
 * kompresor).
 */
function louder(ctx: AudioContext) {
  const smooth = ctx.createDynamicsCompressor()
  smooth.threshold.value = -24
  smooth.ratio.value = 4
  smooth.knee.value = 12
  smooth.attack.value = 0.003
  smooth.release.value = 0.2
  const boost = ctx.createGain()
  boost.gain.value = 2
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = -6
  limiter.ratio.value = 20
  limiter.knee.value = 0
  limiter.attack.value = 0.001
  limiter.release.value = 0.1
  const ceiling = ctx.createGain()
  ceiling.gain.value = 0.95
  smooth.connect(boost).connect(limiter).connect(ceiling).connect(ctx.destination)
  return smooth
}

const isUsableContext = (ctx: AudioContext | null): ctx is AudioContext =>
  Boolean(
    ctx &&
    ctx === context &&
    !needsContextReset &&
    ctx.state !== 'closed' &&
    (ctx.state as string) !== 'interrupted',
  )

function tone({ notes, step, ring }: { notes: number[]; step: number; ring: number }) {
  try {
    const ctx = audioContext()
    if (!isUsableContext(ctx)) return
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
  if (!synth) {
    setSpeaking(false)
    notifyPlaybackFailed()
    return
  }
  const utterance = new SpeechSynthesisUtterance(slow ? slowSpeechText(text, speechGlossary) : text)
  utterance.lang = 'ja-JP'
  utterance.rate = slow ? SLOW_RATE : NORMAL_RATE
  utterance.volume = 1
  const voice = japaneseVoice()
  if (voice) utterance.voice = voice
  utterance.onstart = () => current === utterance && setSpeaking(true)
  utterance.onend = () => current === utterance && setSpeaking(false)
  utterance.onerror = (event) => {
    if (current !== utterance) return
    setSpeaking(false)
    if (event.error !== 'canceled' && event.error !== 'interrupted') notifyPlaybackFailed()
  }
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
  stopMediaElement()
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
  const markBackgrounded = () => {
    unlocked = false
    mediaSessionPrimed = false
    sessionEpoch += 1
    returnedFromBackground = true
    notifyInterrupted()
    silence()
    if (musicWanted) music?.stop()
    releaseMediaSession()
  }
  const wake = (event: Event) => {
    if (!(VALID_UNLOCK_EVENTS as readonly string[]).includes(event.type)) return
    const wasReturning = returnedFromBackground || needsContextReset
    const rawState = context ? (context.state as string) : null
    if (
      context &&
      (needsContextReset ||
        rawState === 'interrupted' ||
        rawState === 'closed' ||
        (returnedFromBackground && isIosDevice()))
    ) {
      resetAudioContext()
    }
    returnedFromBackground = false
    if (unlocked && context?.state === 'running' && !wasReturning) return
    const ctx = audioContext()
    if (!ctx) return
    const restartMusicIfWanted = () => {
      if (wasReturning && musicWanted && store.getState().user?.settings.music !== false) {
        claimPlaybackSession()
        try {
          music?.start()
        } catch {
          // Abaikan jika browser menolak memulai ulang musik.
        }
      }
    }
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
        if (context !== ctx || ctx.state !== 'running') return
        unlocked = true
        if (lastPreloaded.length > 0) predecodeVoice(ctx, lastPreloaded, 8)
        restartMusicIfWanted()
      }
      confirmRunning()
      if (!unlocked && ctx.state !== 'closed') {
        void ctx
          .resume()
          .then(confirmRunning)
          .catch(() => {
            if (context === ctx) needsContextReset = true
          })
      }
    } else {
      restartMusicIfWanted()
    }
  }
  for (const type of VALID_UNLOCK_EVENTS)
    window.addEventListener(type, wake, { capture: true, passive: true })
  window.addEventListener('pagehide', markBackgrounded)
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) markBackgrounded()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      markBackgrounded()
      return
    }
    // Di iOS atau saat konteks sedang `interrupted`, jangan panggil resume() di luar gestur karena
    // bisa membekukan AudioContext; `wake()` akan membuatnya ulang bersih pada ketukan pertama.
    const rawState = context ? (context.state as string) : null
    if (needsContextReset || rawState === 'interrupted' || isIosDevice()) return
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

function fallbackToMediaOrSpeech(
  text: string,
  slow: boolean,
  speaker: VoiceSpeaker | undefined,
  token: number,
  onDone?: () => void,
  onSpeechFallback?: () => void,
) {
  const speech = () => {
    if (token !== playToken) return
    if (onSpeechFallback) onSpeechFallback()
    else if (speaker !== 'kana' && synth && japaneseVoice()) speak(kanaOf(text), slow, false)
    else {
      setSpeaking(false)
      notifyPlaybackFailed()
    }
  }
  void clipRawBytes(text, slow, speaker).then((raw) => {
    if (token !== playToken) return
    if (raw) playViaMediaElement(raw, token, onDone, speech)
    else speech()
  })
}

// Klip rekaman diputar lewat Web Audio supaya bisa dikeraskan. Klip yang sudah didekode langsung dimulai saat
// konteks sudah `running`, tanpa menunggu janji apa pun. Jika AudioContext tertahan atau gagal dekode (mis.
// WKWebView TikTok/Instagram atau iOS setelah pindah aplikasi), jatuh ke HTMLAudioElement ber-blob URL.
function playClip(text: string, slow: boolean, speaker?: VoiceSpeaker) {
  claimPlaybackSession()
  const token = playToken
  const onFallback = () => fallbackToMediaOrSpeech(text, slow, speaker, token)
  const ctx = audioContext()
  if (!ctx) {
    onFallback()
    return
  }
  const epoch = sessionEpoch
  if (!isUsableContext(ctx)) {
    onFallback()
    return
  }
  const ready = readyClip(text, slow, speaker)
  if (ready) {
    startClip(ctx, ready, undefined, onFallback)
    return
  }
  void clipBuffer(ctx, text, slow, speaker).then((clip) => {
    if (token !== playToken) return
    if (clip && epoch === sessionEpoch) startClip(ctx, clip, undefined, onFallback)
    else onFallback()
  })
}

function startClip(
  ctx: AudioContext,
  { buffer, start }: Clip,
  onDone?: () => void,
  onFallback?: () => void,
) {
  if (currentSource) {
    try {
      currentSource.stop()
    } catch {
      // Klip sebelumnya sudah selesai.
    }
    currentSource = null
  }
  const token = playToken
  if (ctx.state === 'closed' || ctx !== context) {
    if (onFallback) onFallback()
    else setSpeaking(false)
    return
  }
  let source: AudioBufferSourceNode
  try {
    voiceOut ??= louder(ctx)
    source = ctx.createBufferSource()
    source.buffer = buffer
    source.connect(voiceOut)
  } catch {
    if (onFallback) onFallback()
    else setSpeaking(false)
    return
  }
  source.onended = () => {
    if (currentSource !== source) return
    currentSource = null
    if (onDone) onDone()
    else setSpeaking(false)
  }
  const safeStart = Math.min(start, Math.max(0, buffer.duration - 0.01))
  const begin = () => {
    if (token !== playToken) return
    if (ctx.state !== 'running' || ctx !== context) {
      if (onFallback) onFallback()
      else setSpeaking(false)
      return
    }
    try {
      stopMediaElement()
      source.start(0, safeStart)
      currentSource = source
      setSpeaking(true)
    } catch {
      if (onFallback) onFallback()
      else setSpeaking(false)
    }
  }
  if (ctx.state === 'running') {
    begin()
    return
  }
  if (!isUsableContext(ctx)) {
    if (onFallback) onFallback()
    else setSpeaking(false)
    return
  }
  // Di iOS Safari/WKWebView, ctx.resume() di luar gestur sentuh bisa menggantung tanpa pernah selesai;
  // batasi tunggunya agar segera jatuh ke HTMLAudioElement cadangan dan menandai konteks untuk dibuat ulang.
  let settled = false
  const finish = (timedOut: boolean) => {
    if (settled) return
    settled = true
    if (timedOut && ctx === context && ctx.state !== 'running') {
      needsContextReset = true
      unlocked = false
      mediaSessionPrimed = false
    }
    begin()
  }
  const timer = window.setTimeout(() => finish(true), RESUME_TIMEOUT_MS)
  void ctx
    .resume()
    .then(() => {
      window.clearTimeout(timer)
      finish(false)
    })
    .catch(() => {
      window.clearTimeout(timer)
      finish(false)
    })
}

/** Pecah teks multi-kalimat (mis. dialog 2 baris dipisah `。`/`？`/`！`) menjadi potongan berklip. */
export function splitSentences(text: string): string[] {
  // Hindari regex lookbehind agar Safari < 16.4 tidak gagal parse modul (SyntaxError).
  return (text.match(/[^。？！?!]+[。？！?!]?|[。？！?!]/gu) ?? [])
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
    const speechFallback = () => {
      const remaining = refs
        .slice(at)
        .filter((item) => item.speaker !== 'kana')
        .map((item) => kanaOf(item.text))
        .join('。')
      const spoken = remaining || (at === 0 ? fallbackText : '')
      if (spoken && ref.speaker !== 'kana' && synth && japaneseVoice()) speak(spoken, slow, false)
      else {
        setSpeaking(false)
        notifyPlaybackFailed()
      }
    }
    const onFallback = () =>
      fallbackToMediaOrSpeech(ref.text, ref.slow ?? false, ref.speaker, token, next, speechFallback)
    const stepCtx = context ?? ctx
    if (!isUsableContext(stepCtx)) {
      onFallback()
      return
    }
    const ready = readyClip(ref.text, ref.slow ?? false, ref.speaker)
    if (ready) {
      startClip(stepCtx, ready, next, onFallback)
      return
    }
    const stepEpoch = sessionEpoch
    void clipBuffer(stepCtx, ref.text, ref.slow ?? false, ref.speaker).then((clip) => {
      if (token !== playToken) return
      if (clip && stepEpoch === sessionEpoch) {
        startClip(stepCtx, clip, next, onFallback)
        return
      }
      onFallback()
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
    // Kata satu suku kata memakai klip huruf versi biasa dan tidak pernah jatuh ke suara perangkat.
    const sound = moraLetter(reading, !hasKanji(original))
    return hasClip(sound, false, 'kana') ? { text: sound, speaker: 'kana' } : 'silent'
  }
  // Huruf tunggal hanya diputar dari klip hurufnya (versi pelan untuk tombol kura-kura di soal dengar huruf);
  // tanpa klip tetap diam, tidak jatuh ke suara perangkat.
  if (letter) {
    if (slow && hasClip(original, true, 'kana')) return { text: original, slow, speaker: 'kana' }
    return hasClip(original, false, 'kana') ? { text: original, speaker: 'kana' } : 'silent'
  }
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
  if (clip === 'silent') {
    if (options?.speaker === 'kana' && !isVoiceBucketsReady(['core'])) notifyPlaybackFailed()
    return
  }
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
    const prioritize = options?.prioritize ?? false
    if (!isVoiceIndexReady() && !hasAnyVoiceBucket()) {
      if (prioritize) {
        const allKana = list.every((entry) => typeof entry !== 'string' && entry.speaker === 'kana')
        const load = allKana ? ensureVoiceBuckets(['core']) : ensureVoiceIndex()
        void load.then(() => {
          if (hasAnyVoiceBucket()) audioService.preload(list, options)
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
    if (clips.length === 0) return
    const limit = prioritize ? 10 : 8
    lastPreloaded = clips.slice(0, limit)
    preloadVoice(clips, prioritize)
    if (isUsableContext(context)) predecodeVoice(context, lastPreloaded, limit)
  },

  play(original, options) {
    const busy = Boolean(synth && (synth.speaking || synth.pending))
    silence()
    if (!original.trim()) return
    const slow = options?.slow ?? false
    const kanaOnly = options?.speaker === 'kana' || isOneMora(kanaOf(original))
    if (webAudio && (kanaOnly || !preferDevice())) {
      const clip = clipFor(original, slow, options?.speaker)
      const parts = clip === 'device' ? clipPartsFor(original, slow, options?.speaker) : null
      const own = options?.speaker && options.speaker !== 'kana' ? options.speaker : undefined
      const missingOwn =
        Boolean(own) &&
        ((typeof clip === 'object' && clip.speaker !== own) ||
          (parts !== null && parts.some((part) => part.speaker !== own && part.speaker !== 'kana')))
      const found = (typeof clip === 'object' || parts !== null) && !missingOwn
      const needsLoad = kanaOnly
        ? !found && !isVoiceBucketsReady(['core'])
        : !found && clip !== 'silent' && !isVoiceIndexReady()
      if (needsLoad) {
        claimPlaybackSession()
        audioContext()
        const token = playToken
        const load = kanaOnly ? ensureVoiceBuckets(['core']) : ensureVoiceIndex()
        void load.then(() => {
          if (token !== playToken) return
          playResolved(original, options, false)
        })
        return
      }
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
    const activated = hapticsSupported
      ? (navigator as { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive
      : undefined
    // Getar dulu, supaya tidak ikut terlambat kalau audio sedang dinyalakan ulang.
    // Nilai kosong/lama dianggap menyala, selaras dengan Pengaturan dan `music`.
    // Lewati sebelum ada interaksi pengguna agar Chromium tidak mencatat peringatan intervensi;
    // browser tanpa `userActivation` (seperti Safari 15.4–16.3) bernilai undefined dan tetap diizinkan.
    if (settings?.haptics !== false && hapticsSupported && pattern && activated !== false) {
      navigator.vibrate(pattern)
    }
    if (settings?.sfx !== false && sound) tone(sound)
  },

  startMusic() {
    if (store.getState().user?.settings.music === false) return
    musicWanted = true
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
    if (needsContextReset || (context && (context.state as string) === 'interrupted')) return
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
