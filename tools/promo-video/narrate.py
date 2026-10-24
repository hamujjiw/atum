"""Narasi bahasa Inggris video promosi dengan Kokoro (suara af_heart).

python narrate.py <model.onnx> <voice.bin> <folder keluaran>
Tiap baris ditulis sebagai <id>.wav (24 kHz). "atum" tidak dikenal kamus G2P, jadi fonemnya ditulis sendiri.
"""
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro
from misaki import en

LINES = {
    'meet': 'Meet atum.',
    'buddy': 'Learn Japanese from zero, with your own study buddy.',
    'journey': 'Your journey, one paw at a time.',
    'sentences': 'Build real sentences.',
    'kana': 'Master kana and kanji.',
    'words': 'Collect new words.',
    'chat': 'Then chat with Miko.',
    'grow': 'Your cat grows and dresses up as you learn.',
    'daily': 'Every day, a little at a time.',
    'free': 'atum. Free, with no subscription.',
}
# Nama yang tidak dikenal kamus G2P, dengan fonemnya sendiri.
NAMES = {'atum': 'ˈɑtum', 'Miko': 'mˈikO'}


def main(model_path, voice_path, out_dir):
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    voice = np.fromfile(voice_path, dtype=np.float32).reshape(-1, 1, 256)
    np.save(out / 'voice.npy', voice)
    kokoro = Kokoro(model_path, str(out / 'voice.npy'))
    g2p = en.G2P(trf=False, british=False, fallback=None)
    for key, text in LINES.items():
        names = [NAMES[word.strip('.,')] for word in text.split() if word.strip('.,') in NAMES]
        phonemes = g2p(text)[0]
        for name in names:
            phonemes = phonemes.replace('❓', name, 1)
        audio, rate = kokoro.create(phonemes, voice=voice, speed=0.95, is_phonemes=True)
        sf.write(out / f'{key}.wav', audio, rate, subtype='PCM_16')
        print(key, round(len(audio) / rate, 2), phonemes)


if __name__ == '__main__':
    main(*sys.argv[1:4])
