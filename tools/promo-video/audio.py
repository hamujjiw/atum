"""Musik, efek suara, dan suara kucing untuk video promosi, disusun mengikuti timeline.json.

python audio.py <timeline.json> <folder suara> <keluaran.wav>
Folder suara berisi jf_alpha/<klip>.wav (Atum) dan jf_gongitsune/<klip>.wav (Miko), dibuat scripts/voice/kokoro.py.
Musiknya disintesis di sini (120 BPM, C - G - Am - F), jadi tidak ada sampel atau lagu berlisensi.
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 44100
BEAT = 0.5
VOICE_DIR = {'atum': 'jf_alpha', 'miko': 'jf_gongitsune'}
# Miko sedikit lebih tinggi supaya kedua kucing terdengar beda.
VOICE_RATE = {'atum': 1.0, 'miko': 1.06}


def env(n, attack=0.005, release=0.3):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(attack, 1e-4)) * np.exp(-t / release)


def tone(freq, length, kind='sine', attack=0.005, release=0.3, glide=None):
    n = int(length * SR)
    t = np.arange(n) / SR
    f = freq if glide is None else freq * (glide / freq) ** (t / length)
    phase = 2 * np.pi * np.cumsum(np.broadcast_to(f, t.shape)) / SR
    if kind == 'sine':
        wave = np.sin(phase) + 0.18 * np.sin(2 * phase)
    elif kind == 'tri':
        wave = 2 / np.pi * np.arcsin(np.sin(phase))
    elif kind == 'square':
        wave = np.tanh(3 * np.sin(phase)) * 0.6
    else:
        wave = np.sin(phase)
    return wave * env(n, attack, release)


def noise(length, release=0.08, color=0.0, seed=0):
    n = int(length * SR)
    rng = np.random.default_rng(seed)
    x = rng.standard_normal(n)
    if color:
        x = np.cumsum(x)
        x -= np.convolve(x, np.ones(64) / 64, mode='same')
    return x / (np.abs(x).max() + 1e-9) * env(n, 0.001, release)


def layer(*sounds):
    out = np.zeros(max(len(sound) for sound in sounds))
    for sound in sounds:
        out[: len(sound)] += sound
    return out


def note(name):
    names = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
    return 440 * 2 ** ((names[name[0]] + 12 * (int(name[1:]) - 4) - 9) / 12)


class Track:
    def __init__(self, length):
        self.buf = np.zeros(int(length * SR) + SR)

    def add(self, at, sound, gain=1.0):
        start = int(at * SR)
        end = min(len(self.buf), start + len(sound))
        if start < len(self.buf):
            self.buf[start:end] += sound[: end - start] * gain


def music(length):
    track = Track(length)
    bars = [('C', ['C4', 'E4', 'G4']), ('G', ['B3', 'D4', 'G4']), ('A', ['C4', 'E4', 'A4']), ('F', ['C4', 'F4', 'A4'])]
    melody = ['E5', 'G5', 'A5', 'G5', 'E5', 'D5', 'C5', 'D5', 'E5', 'G5', 'C6', 'A5', 'G5', 'E5', 'D5', 'C5']
    beats = int(length / BEAT)
    for b in range(beats):
        at = b * BEAT
        bar = bars[(b // 4) % 4]
        quiet = 14.0 <= at < 23.8
        drop = 11.35 <= at < 11.6 or at >= 30.6
        if drop:
            continue
        drums = at >= 1.0
        if drums and (not quiet or b % 2 == 0):
            track.add(at, tone(140, 0.25, 'pure', 0.001, 0.09, glide=45), 0.9 if not quiet else 0.5)
        if drums and b % 2 == 1:
            track.add(at, noise(0.2, 0.07, seed=b), 0.25 if not quiet else 0.12)
        if drums:
            for half in (0, 0.25):
                track.add(at + half, noise(0.05, 0.015, seed=1000 + b * 2 + int(half * 4)), 0.07)
        root = note(bar[0] + '2')
        track.add(at + 0.25, tone(root, 0.24, 'tri', 0.005, 0.12), 0.35)
        if b % 2 == 1:
            for name in bar[1]:
                track.add(at, tone(note(name), 0.3, 'square', 0.004, 0.1), 0.05 if not quiet else 0.03)
        if 3.2 <= at < 14.0 or 23.8 <= at < 30.6:
            name = melody[b % len(melody)]
            track.add(at, tone(note(name), 0.45, 'sine', 0.003, 0.22), 0.16)
    track.add(30.6, sum(tone(note(n), 1.6, 'sine', 0.005, 0.7) for n in ['C4', 'E4', 'G4', 'C5']), 0.22)
    return track.buf


def sfx(kind, seed):
    if kind == 'step':
        return tone(220, 0.12, 'pure', 0.001, 0.04, glide=120) * 0.5
    if kind == 'stamp':
        return layer(tone(110, 0.5, 'pure', 0.001, 0.18, glide=40), noise(0.2, 0.04, seed=seed) * 0.5)
    if kind == 'sparkle':
        return sum(tone(f, 0.5, 'sine', 0.002, 0.15) * 0.4 for f in [1568, 2093, 2637, 3136][: 4]) * 0.5
    if kind == 'whoosh':
        n = int(0.35 * SR)
        x = noise(0.35, 0.3, color=1.0, seed=seed)
        return x * np.sin(np.linspace(0, np.pi, n)) * 0.6
    if kind == 'pop':
        return tone(900, 0.12, 'pure', 0.001, 0.05, glide=420) * 0.7
    if kind == 'tap':
        return tone(1400, 0.05, 'pure', 0.0005, 0.012) * 0.6
    if kind == 'tick':
        return tone(1800, 0.06, 'sine', 0.0005, 0.02) * 0.5
    if kind == 'correct':
        a = tone(880, 0.5, 'sine', 0.002, 0.25)
        b = np.concatenate([np.zeros(int(0.09 * SR)), tone(1320, 0.6, 'sine', 0.002, 0.3)])
        out = np.zeros(len(b))
        out[: len(a)] += a
        return (out + b) * 0.5
    if kind in ('combo', 'celebrate'):
        names = ['C5', 'E5', 'G5', 'C6', 'E6'] if kind == 'combo' else ['G4', 'C5', 'E5', 'G5', 'C6']
        out = np.zeros(int(1.0 * SR))
        for i, name in enumerate(names):
            s = tone(note(name), 0.6, 'sine', 0.002, 0.25)
            start = int(i * 0.06 * SR)
            out[start : start + len(s)] += s[: len(out) - start]
        return out * 0.45
    raise ValueError(kind)


def load_voice(path, rate):
    audio, sr = sf.read(path)
    if audio.ndim > 1:
        audio = audio.mean(axis=1)
    step = sr * rate / SR
    positions = np.arange(0, len(audio) - 1, step)
    out = np.interp(positions, np.arange(len(audio)), audio)
    return out / (np.abs(out).max() + 1e-9) * 0.9


def main(timeline_path, voice_dir, out_path):
    timeline = json.loads(Path(timeline_path).read_text())
    length = timeline['duration']
    bed = music(length)
    effects = Track(length)
    for index, cue in enumerate(timeline['sfx']):
        effects.add(cue['at'], sfx(cue['kind'], index), 0.55)
    voices = Track(length)
    talking = np.zeros(len(voices.buf))
    for cue in timeline['voices']:
        clip = load_voice(Path(voice_dir) / VOICE_DIR[cue['who']] / f"{cue['clip']}.wav", VOICE_RATE[cue['who']])
        voices.add(cue['at'], clip, 1.0)
        start = int(cue['at'] * SR)
        talking[start : start + len(clip)] = 1
    # Musik turun saat kucing bicara, naik pelan sesudahnya.
    smooth = np.convolve(talking, np.ones(int(0.12 * SR)) / int(0.12 * SR), mode='same')
    duck = 1 - 0.6 * np.clip(smooth * 1.5, 0, 1)
    n = int(length * SR)
    fade = np.ones(n)
    fade[: int(0.3 * SR)] = np.linspace(0, 1, int(0.3 * SR))
    fade[-int(0.8 * SR) :] = np.linspace(1, 0, int(0.8 * SR))
    mix = (bed[:n] * 0.55 * duck[:n] + effects.buf[:n] + voices.buf[:n] * 1.15) * fade
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)
    mix = mix / (np.abs(mix).max() + 1e-9) * 0.89
    stereo = np.stack([mix, mix], axis=1)
    sf.write(out_path, stereo, SR, subtype='PCM_16')
    print(f'{out_path}: {length} detik')


if __name__ == '__main__':
    main(*sys.argv[1:4])
