/**
 * Musik latar jazz pelan untuk obrolan kucing, dibuat langsung dengan Web Audio: piano elektrik yang
 * mengiringi pola ii-V-I di F mayor, bass berjalan, simbal ride bersapu, dan sesekali nada vibrafon.
 * Iramanya diayun (swing) dan dijadwalkan sedikit ke depan supaya tetap rapi walau timer browser meleset.
 */

const BPM = 88
const BEAT = 60 / BPM
/** Ketukan "dan" yang diayun: dua pertiga ketukan. */
const SWING = 2 / 3
const LOOKAHEAD = 0.35
const TICK_MS = 90
const LEVEL = 0.3
/** Volume saat kalimat Jepang sedang dibacakan, supaya suaranya tetap jelas. */
const DUCKED = 0.07

interface Bar {
  root: number
  third: number
  voicing: number[]
}

// Fmaj7 · Dm7 · Gm7 · C7 · Am7 · D7 · Gm7 · C7, voicing tanpa akar di sekitar C tengah.
const BARS: Bar[] = [
  { root: 41, third: 4, voicing: [57, 60, 64, 67] },
  { root: 38, third: 3, voicing: [53, 57, 60, 64] },
  { root: 43, third: 3, voicing: [53, 57, 58, 62] },
  { root: 36, third: 4, voicing: [52, 58, 62, 69] },
  { root: 45, third: 3, voicing: [55, 60, 64, 67] },
  { root: 38, third: 4, voicing: [54, 59, 60, 64] },
  { root: 43, third: 3, voicing: [53, 57, 58, 62] },
  { root: 36, third: 4, voicing: [52, 58, 62, 69] },
]

/** Pola iringan piano per birama: [ketukan, panjang dalam ketukan]. */
const COMPS: [number, number][][] = [
  [
    [0, 0.8],
    [1 + SWING, 0.7],
  ],
  [[0, 1.6]],
  [
    [SWING, 0.5],
    [2 + SWING, 0.9],
  ],
  [
    [0, 0.6],
    [2, 0.6],
    [3 + SWING, 0.4],
  ],
]

const hz = (note: number) => 440 * 2 ** ((note - 69) / 12)

export interface Music {
  start(): void
  stop(): void
  duck(on: boolean): void
}

export function createMusic(context: () => AudioContext | null): Music {
  let ctx: AudioContext | null = null
  let master: GainNode | null = null
  let noise: AudioBuffer | null = null
  let timer = 0
  let nextTime = 0
  let beat = 0
  let ducked = false
  let comp: [number, number][] = COMPS[0] ?? []

  const random = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)] as T

  function noiseBuffer(audio: AudioContext) {
    if (noise && ctx === audio) return noise
    const buffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1
    noise = buffer
    return buffer
  }

  function envelope(
    audio: AudioContext,
    at: number,
    peak: number,
    attack: number,
    length: number,
  ): GainNode {
    const gain = audio.createGain()
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(peak, at + attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
    return gain
  }

  /** Piano elektrik: sinus lembut dengan sedikit denting di nada atasnya. */
  function keys(audio: AudioContext, out: AudioNode, note: number, at: number, length: number) {
    const ring = length + 0.35
    for (const [multiple, share, type] of [
      [1, 0.09, 'sine'],
      [2, 0.025, 'sine'],
      [4, 0.006, 'triangle'],
    ] as const) {
      const oscillator = audio.createOscillator()
      oscillator.type = type
      oscillator.frequency.value = hz(note) * multiple
      oscillator.detune.value = (Math.random() - 0.5) * 6
      const gain = envelope(audio, at, share, 0.012, ring)
      oscillator.connect(gain).connect(out)
      oscillator.start(at)
      oscillator.stop(at + ring + 0.05)
    }
  }

  /** Bass: segitiga rendah ditambah oktaf atasnya supaya tetap terdengar di speaker HP. */
  function bass(audio: AudioContext, out: AudioNode, note: number, at: number) {
    for (const [multiple, share, type] of [
      [1, 0.28, 'triangle'],
      [2, 0.07, 'sine'],
    ] as const) {
      const oscillator = audio.createOscillator()
      oscillator.type = type
      oscillator.frequency.value = hz(note) * multiple
      const gain = envelope(audio, at, share, 0.015, BEAT * 0.95)
      oscillator.connect(gain).connect(out)
      oscillator.start(at)
      oscillator.stop(at + BEAT)
    }
  }

  function cymbal(audio: AudioContext, out: AudioNode, at: number, peak: number, length: number) {
    const source = audio.createBufferSource()
    source.buffer = noiseBuffer(audio)
    const filter = audio.createBiquadFilter()
    filter.type = 'highpass'
    filter.frequency.value = length > 0.1 ? 6500 : 8500
    const gain = envelope(audio, at, peak, 0.003, length)
    source.connect(filter).connect(gain).connect(out)
    source.start(at, Math.random() * 0.5)
    source.stop(at + length + 0.05)
  }

  function vibes(audio: AudioContext, out: AudioNode, note: number, at: number) {
    const oscillator = audio.createOscillator()
    oscillator.type = 'sine'
    oscillator.frequency.value = hz(note)
    const gain = envelope(audio, at, 0.05, 0.01, 1.2)
    oscillator.connect(gain).connect(out)
    oscillator.start(at)
    oscillator.stop(at + 1.3)
  }

  function playBeat(audio: AudioContext, out: AudioNode, index: number, at: number) {
    const bar = BARS[Math.floor(index / 4) % BARS.length] as Bar
    const next = BARS[(Math.floor(index / 4) + 1) % BARS.length] as Bar
    const step = index % 4

    if (step === 0) {
      comp = random(COMPS)
      // Kadang ada frasa pendek vibrafon dari nada akor, diayun.
      if (Math.random() < 0.45) {
        const notes = bar.voicing.map((note) => note + 12)
        const start = random([1, 2])
        const count = random([2, 3])
        for (let i = 0; i < count; i += 1) {
          const offset = start + Math.floor(i / 2) + (i % 2 ? SWING : 0)
          vibes(audio, out, random(notes), at + offset * BEAT)
        }
      }
    }
    for (const [offset, length] of comp) {
      if (Math.floor(offset) !== step) continue
      const when = at + (offset - step) * BEAT
      for (const note of bar.voicing) keys(audio, out, note, when, length * BEAT)
    }

    // Bass berjalan: akar, terts, kuin, lalu nada pendekat setengah langkah ke akar birama berikutnya.
    const walk = [
      bar.root,
      bar.root + bar.third,
      bar.root + 7,
      next.root + (Math.random() < 0.5 ? -1 : 1),
    ]
    bass(audio, out, walk[step] ?? bar.root, at)

    cymbal(audio, out, at, step % 2 ? 0.05 : 0.065, 0.32)
    if (step % 2) {
      cymbal(audio, out, at + SWING * BEAT, 0.03, 0.2)
      cymbal(audio, out, at, 0.035, 0.05)
    }
  }

  function schedule() {
    const audio = ctx
    const out = master
    if (!audio || !out || audio.state === 'closed') return
    // Setelah halaman sempat tersembunyi, jadwal disusulkan ke waktu sekarang supaya tidak menumpuk.
    if (nextTime < audio.currentTime) nextTime = audio.currentTime + 0.05
    while (nextTime < audio.currentTime + LOOKAHEAD) {
      playBeat(audio, out, beat, nextTime)
      nextTime += BEAT
      beat += 1
    }
  }

  return {
    start() {
      if (timer) return
      const audio = context()
      if (!audio || audio.state === 'closed') return
      if (ctx !== audio) noise = null
      ctx = audio
      const warm = audio.createBiquadFilter()
      warm.type = 'lowpass'
      warm.frequency.value = 5200
      const compressor = audio.createDynamicsCompressor()
      compressor.threshold.value = -18
      compressor.ratio.value = 3
      master = audio.createGain()
      master.gain.setValueAtTime(0.0001, audio.currentTime)
      master.gain.exponentialRampToValueAtTime(ducked ? DUCKED : LEVEL, audio.currentTime + 1.6)
      master.connect(warm).connect(compressor).connect(audio.destination)
      nextTime = audio.currentTime + 0.1
      beat = 0
      schedule()
      timer = window.setInterval(schedule, TICK_MS)
    },

    stop() {
      if (!timer) return
      window.clearInterval(timer)
      timer = 0
      const audio = ctx
      const out = master
      master = null
      if (!audio || !out || audio.state === 'closed') return
      try {
        out.gain.cancelScheduledValues(audio.currentTime)
        out.gain.setTargetAtTime(0.0001, audio.currentTime, 0.15)
      } catch {
        // Konteks sudah ditutup saat berpindah aplikasi.
      }
      window.setTimeout(() => {
        try {
          out.disconnect()
        } catch {
          // Abaikan jika node sudah terlepas.
        }
      }, 900)
    },

    duck(on) {
      ducked = on
      const audio = ctx
      if (!audio || !master || audio.state === 'closed') return
      try {
        master.gain.cancelScheduledValues(audio.currentTime)
        master.gain.setTargetAtTime(on ? DUCKED : LEVEL, audio.currentTime, on ? 0.06 : 0.35)
      } catch {
        // Abaikan jika konteks baru saja ditutup.
      }
    },
  }
}
