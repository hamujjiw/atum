"""Musik latar, efek suara, narasi, dan suara kucing untuk video promosi, disusun mengikuti timeline.json.

python audio.py <timeline.json> <folder suara> <keluaran.wav> [--musik-saja]
Folder suara berisi narrator/<klip>.wav (Aoi, suara kucingmu di app), atum/<klip>.wav (Masaru), dan
miko/<klip>.wav (Shiori), semuanya dari narrate.mjs (Azure, suara yang sama dengan di app). Musiknya disintesis di sini: satu groove pop yang tenang di F mayor (120 BPM,
F - C - Dm - Bb) dengan electric piano, bass, drum lembut, dan glockenspiel, jadi tidak ada sampel berlisensi.
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 44100
BEAT = 0.5
BAR = 4 * BEAT
# Bar pertama mulai di detik 1, jadi potongan besar (3, 11, 27) jatuh di awal bar.
GRID = 1.0
VOICE_DIR = {'narrator': 'narrator', 'me': 'narrator', 'atum': 'atum', 'miko': 'miko'}
VOICE_RATE = {'narrator': 1.0, 'me': 1.0, 'atum': 1.0, 'miko': 1.0}
VOICE_GAIN = {'narrator': 1.2, 'me': 1.0, 'atum': 0.95, 'miko': 0.95}

# Akor dengan perpindahan nada sedekat mungkin supaya terdengar mulus: (bass, nada piano).
CHORDS = [('F2', ['A3', 'C4', 'E4']), ('C2', ['G3', 'C4', 'E4']), ('D2', ['A3', 'D4', 'F4']), ('A#1', ['A3', 'D4', 'F4'])]
# Melodi glockenspiel dua bar, nada pentatonik F supaya selalu cocok dengan akornya.
MELODY = [('C5', 0), ('A4', 1), ('C5', 1.5), ('D5', 2), ('C5', 3), ('F5', 4), ('E5', 5), ('C5', 5.5), ('D5', 6), ('C5', 7)]


def note(name):
    names = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
    pitch, octave = (name[:2], name[2:]) if name[1:2] == '#' else (name[:1], name[1:])
    return 440 * 2 ** ((names[pitch] + 12 * (int(octave) - 4) - 9) / 12)


def times(length):
    return np.arange(int(length * SR)) / SR


def env(n, attack=0.005, release=0.3):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(attack, 1e-4)) * np.exp(-t / release)


def phase_of(freq, length, glide=None):
    t = times(length)
    f = np.full(t.shape, freq) if glide is None else freq * (glide / freq) ** (t / length)
    return 2 * np.pi * np.cumsum(f) / SR


def spectral(x, lo=None, hi=None):
    """Saring lewat FFT dengan tepi lembut (tanpa scipy)."""
    n = len(x)
    spec = np.fft.rfft(x, axis=0)
    f = np.fft.rfftfreq(n, 1 / SR)
    mask = np.ones_like(f)
    if lo:
        mask *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi:
        mask *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(spec * (mask if x.ndim == 1 else mask[:, None]), n, axis=0)


def noise(length, seed=0, lo=None, hi=None):
    x = np.random.default_rng(seed).standard_normal(int(length * SR))
    if lo or hi:
        x = spectral(x, lo, hi)
    return x / (np.abs(x).max() + 1e-9)


def layer(*sounds):
    out = np.zeros(max(len(sound) for sound in sounds))
    for sound in sounds:
        out[: len(sound)] += sound
    return out


def delayed(sound, seconds):
    return np.concatenate([np.zeros(int(seconds * SR)), sound])


def fade_tail(sound, seconds=0.05):
    n = min(len(sound), int(seconds * SR))
    sound[-n:] *= np.linspace(1, 0, n)
    return sound


# Instrumen

def epiano(freq, length=1.6, decay=0.9):
    """Electric piano: nada dasar bulat, sedikit oktaf, dan denting 'tine' singkat di awal."""
    t = times(length)
    body = np.sin(2 * np.pi * freq * t) + 0.22 * np.sin(4 * np.pi * freq * t) * np.exp(-t / 0.4)
    tine = 0.12 * np.sin(2 * np.pi * freq * 7.0 * t) * np.exp(-t / 0.04)
    tremolo = 1 + 0.08 * np.sin(2 * np.pi * 4.5 * t)
    return fade_tail((body + tine) * tremolo * env(len(t), 0.004, decay))


def glock(freq, length=1.2, decay=0.45):
    t = times(length)
    partials = [(1, 1.0, 1.0), (2.76, 0.25, 0.4), (5.4, 0.08, 0.2)]
    out = sum(a * np.sin(2 * np.pi * freq * r * t) * np.exp(-t / (decay * d)) for r, a, d in partials)
    return fade_tail(out * np.minimum(1, t / 0.001))


def kick(gain=1.0):
    t = times(0.4)
    body = np.sin(phase_of(120, 0.4, glide=48)) * np.exp(-t / 0.13)
    return fade_tail(body) * gain


def snap(seed):
    """Jentik jari lembut di ketukan 2 dan 4."""
    return layer(noise(0.12, seed, 1500, 6000) * env(int(0.12 * SR), 0.001, 0.03),
                 np.sin(phase_of(1800, 0.05)) * env(int(0.05 * SR), 0.0005, 0.01) * 0.3) * 0.5


def hat(seed):
    return noise(0.04, seed, lo=8000) * env(int(0.04 * SR), 0.0005, 0.012)


def bass(freq, length):
    t = times(length)
    wave = np.sin(2 * np.pi * freq * t) + 0.15 * np.sin(4 * np.pi * freq * t)
    shape = np.minimum(1, t / 0.008) * np.exp(-t / 1.2) * np.minimum(1, (length - t) / 0.04).clip(0)
    return wave * shape


class Track:
    def __init__(self, length):
        self.buf = np.zeros((int(length * SR) + 4 * SR, 2))

    def add(self, at, sound, gain=1.0, pan=0.0):
        start = int(at * SR)
        if start >= len(self.buf) or start < 0:
            return
        if sound.ndim == 1:
            sound = np.stack([sound * (1 - max(pan, 0)), sound * (1 + min(pan, 0))], axis=1)
        end = min(len(self.buf), start + len(sound))
        self.buf[start:end] += sound[: end - start] * gain


def reverb(x, seconds=2.0, mix=0.2, seed=3):
    """Gaung lewat konvolusi dengan derau yang meluruh, kiri dan kanan beda supaya lebar."""
    n = int(seconds * SR)
    t = np.arange(n) / SR
    out = np.zeros_like(x)
    size = 1 << int(np.ceil(np.log2(len(x) + n)))
    for side in range(2):
        ir = np.random.default_rng(seed + side).standard_normal(n) * np.exp(-t / (seconds / 6))
        ir = spectral(ir, 250, 5000)
        ir /= np.sqrt((ir**2).sum())
        out[:, side] = np.fft.irfft(np.fft.rfft(x[:, side], size) * np.fft.rfft(ir, size), size)[: len(x)]
    return x + out * mix


# Bagian lagu dalam detik video. Groove tetap sama; yang berubah hanya drumnya, supaya tidak terasa melompat-lompat.
CHAT = (25, 31)
LIFT = 37
DROP = 39
END = 41


def part(at):
    if at < 3:
        return 'intro'
    if CHAT[0] <= at < CHAT[1]:
        return 'chat'
    if LIFT <= at < DROP:
        return 'lift'
    if at >= END:
        return 'end'
    return 'groove'


def music(length):
    keys = Track(length)
    bells = Track(length)
    low = Track(length)
    drums = Track(length)

    # Pembuka: akor F tertahan dan tiga nada glockenspiel naik.
    for name in CHORDS[0][1]:
        keys.add(0.0, epiano(note(name), 2.6, 1.4), 0.5)
    for i, name in enumerate(['C5', 'F5', 'A5']):
        bells.add(1.15 + i * 0.18, glock(note(name)), 0.22)

    bar = 0
    while GRID + bar * BAR < END:
        start = GRID + bar * BAR
        name = part(start)
        root, voicing = CHORDS[bar % 4]
        soft = 0.75 if name == 'chat' else 1.0
        # Pola piano: ketukan 1, "dan" setelah ketukan 2, dan ketukan 4.
        for offset, velocity, decay in [(0, 1.0, 1.0), (1.5 * BEAT, 0.55, 0.5), (3 * BEAT, 0.5, 0.5)]:
            if bar == 0 and offset == 0:
                continue
            for i, pitch in enumerate(voicing):
                keys.add(start + offset + i * 0.006, epiano(note(pitch), 1.4, decay), 0.32 * velocity * soft)
        if bar > 0:
            low.add(start, bass(note(root), 1.5 * BEAT), 0.55)
            low.add(start + 2 * BEAT, bass(note(root), 1.5 * BEAT), 0.45)
            low.add(start + 3.5 * BEAT, bass(note(root) * 1.5, 0.5 * BEAT), 0.3)
        for beat in range(4):
            at = start + beat * BEAT
            if name == 'groove':
                if beat in (0, 2):
                    drums.add(at, kick(0.8))
                else:
                    drums.add(at, snap(bar * 4 + beat), 0.6)
                for half in (0, 0.5):
                    drums.add(at + half * BEAT, hat(bar * 8 + beat * 2), 0.05 if half else 0.08, pan=0.25)
            elif name == 'chat':
                if beat == 0:
                    drums.add(at, kick(0.5))
                drums.add(at, hat(bar * 8 + beat), 0.05, pan=0.25)
            elif name == 'lift':
                # Hi-hat makin rapat dan makin keras menjelang logo.
                steps = 2 if at < LIFT + 1 else 4
                for k in range(steps):
                    t = at + k * BEAT / steps
                    drums.add(t, hat(bar * 16 + beat * 4 + k), 0.04 + 0.05 * (t - LIFT))
        if start >= DROP and name == 'groove':
            for pitch, beat in MELODY:
                at = start + (beat - 4 * (bar % 2)) * BEAT
                if start <= at < start + BAR:
                    bells.add(at, glock(note(pitch)), 0.2, pan=0.15)
        bar += 1

    # Penutup: akor F panjang dan glockenspiel turun.
    low.add(END, bass(note('F2'), 1.4), 0.5)
    for name in CHORDS[0][1] + ['A4']:
        keys.add(END, epiano(note(name), 2.5, 1.2), 0.38)
    for i, name in enumerate(['A5', 'F5', 'C5']):
        bells.add(END + 0.2 + i * 0.2, glock(note(name), 1.6, 0.6), 0.18)

    keys.buf = reverb(keys.buf, 1.8, 0.22)
    bells.buf = reverb(bells.buf, 2.2, 0.35, seed=7)
    drums.buf = reverb(drums.buf, 0.8, 0.06, seed=11)
    return keys.buf + bells.buf + low.buf + drums.buf


def sfx(kind, seed, n=0):
    """Efek suara dibuat sedikit dan senada dengan lagu (F mayor)."""
    if kind == 'step':
        return np.sin(phase_of(240, 0.1, glide=150)) * env(int(0.1 * SR), 0.001, 0.03) * 0.35
    if kind == 'tap':
        return np.sin(phase_of(1400, 0.04)) * env(int(0.04 * SR), 0.0005, 0.01) * 0.3
    if kind == 'correct':
        return layer(glock(note('A5')), delayed(glock(note('C6'), 1.2, 0.5), 0.09)) * 0.35
    if kind == 'pop':
        return glock(note('C6'), 0.5, 0.12) * 0.18
    if kind in ('sparkle', 'shimmer'):
        return glock(note('F6'), 0.8, 0.3) * 0.12
    if kind in ('swoosh', 'comet'):
        length = 0.4
        t = times(length)
        return noise(length, seed, 600, 5000) * np.sin(np.pi * t / length) ** 2 * (0.12 if kind == 'swoosh' else 0.07)
    if kind in ('burst', 'hit'):
        return layer(kick(0.5), glock(note('F5'), 1.2, 0.5) * 0.25)
    if kind == 'count':
        return np.zeros(1)
    if kind == 'chime':
        scale = ['C5', 'D5', 'F5', 'A5', 'C6']
        return glock(note(scale[n]), 1.0, 0.4) * 0.3
    if kind == 'riser':
        length = 0.6
        t = times(length)
        return noise(length, seed, 2000, 9000) * (t / length) ** 2 * 0.12
    if kind == 'boom':
        sub = np.sin(phase_of(80, 1.6, glide=40)) * env(int(1.6 * SR), 0.003, 0.5)
        return layer(sub * 0.6, layer(*[glock(note(p), 1.8, 0.7) for p in ['F5', 'A5', 'C6']]) * 0.15)
    raise ValueError(kind)


def load_voice(path, rate):
    audio, sr = sf.read(path)
    if audio.ndim > 1:
        audio = audio.mean(axis=1)
    # Rekaman Azure punya hening di awal dan akhir; dipangkas supaya klip jatuh tepat di detiknya.
    loud = np.flatnonzero(np.abs(audio) > np.abs(audio).max() * 0.02)
    if loud.size:
        audio = audio[max(0, loud[0] - int(0.02 * sr)):loud[-1] + int(0.08 * sr)]
    step = sr * rate / SR
    positions = np.arange(0, len(audio) - 1, step)
    out = np.interp(positions, np.arange(len(audio)), audio)
    out = spectral(out, lo=80)
    # Kompresi ringan supaya narasi dan suara kucing terdengar sama keras.
    rms = np.sqrt(np.convolve(out**2, np.ones(1024) / 1024, mode='same')) + 1e-6
    out *= np.minimum(1, (0.12 / rms) ** 0.5)
    return out / (np.abs(out).max() + 1e-9) * 0.9


def main(timeline_path, voice_dir, out_path, *flags):
    timeline = json.loads(Path(timeline_path).read_text())
    length = timeline['duration']
    only_music = '--musik-saja' in flags
    n = int(length * SR)
    bed = music(length)[:n]
    effects = Track(length)
    voices = Track(length)
    talking = np.zeros(len(voices.buf))
    if not only_music:
        for index, cue in enumerate(timeline['sfx']):
            effects.add(cue['at'], sfx(cue['kind'], index, cue.get('n', 0)), 0.8)
        for cue in timeline['voices']:
            who = cue['who']
            clip = load_voice(Path(voice_dir) / VOICE_DIR[who] / f"{cue['clip']}.wav", VOICE_RATE[who])
            voices.add(cue['at'], clip, VOICE_GAIN[who], pan=0.0 if who == 'narrator' else (-0.12 if who == 'miko' else 0.12))
            start = int(cue['at'] * SR)
            talking[start : start + len(clip)] = 1
    # Musik turun saat ada suara bicara, naik pelan sesudahnya.
    width = int(0.3 * SR)
    smooth = np.convolve(talking, np.ones(width) / width, mode='same')
    duck = 1 - 0.7 * np.clip(smooth * 1.6, 0, 1)
    fade = np.ones(n)
    fade[: int(0.1 * SR)] = np.linspace(0, 1, int(0.1 * SR))
    fade[-int(1.0 * SR) :] = np.linspace(1, 0, int(1.0 * SR))
    mix = bed * 0.5 * duck[:n, None] + effects.buf[:n] + voices.buf[:n] * 1.2
    mix *= fade[:, None]
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)
    mix = mix / (np.abs(mix).max() + 1e-9) * 0.89
    sf.write(out_path, mix, SR, subtype='PCM_16')
    print(f'{out_path}: {length} detik')


if __name__ == '__main__':
    main(*sys.argv[1:])
