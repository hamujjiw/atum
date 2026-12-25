"""Pemeriksa vokal: deret vokal dibaca langsung dari rekaman lalu dicocokkan dengan ejaan kananya.

nada.py hanya membandingkan dua rekaman, dan bedanya nada bisa menutupi satu suku kata yang salah: おねえさん yang
dikirim sebagai お姉さん terdengar "owanesan" tetapi lolos (laporan pengguna 25 Desember 2026). Di sini setiap huruf harus
kebagian vokalnya sendiri, jadi vokal yang tidak ada di ejaan (atau hilang) ketahuan tanpa rekaman pembanding.
Huruf tunggal (tab Huruf) diperiksa dari vokal akhirnya: デ pernah terdengar "di" dan ダ "de".

Cara pakai: python3 tools/voice/vokal.py mendengar semua huruf dan menulis scripts/voice/vokal.json (sidik huruf yang
lulus, dicocokkan check-sound.mjs).
"""
import json
import os
import subprocess
import sys
from multiprocessing import Pool

import jaconv
import numpy as np
import parselmouth

RATE = 24000
ROWS = {
    'a': 'あかさたなはまやらわがざだばぱゃぁゎ',
    'i': 'いきしちにひみりぎじぢびぴぃ',
    'u': 'うくすつぬふむゆるぐずづぶぷゅぅゔ',
    'e': 'えけせてねへめれげぜでべぺぇ',
    'o': 'おこそとのほもよろをごぞどぼぽょぉ',
}
VOWEL = {kana: vowel for vowel, row in ROWS.items() for kana in row}
# Vokal i dan u bisa tidak bersuara (です, つき) dan ん mengikuti huruf sesudahnya, jadi boleh tidak terdengar.
QUIET = 'iuN'
# Vokal yang wajar terdengar mirip karena huruf di sebelahnya.
NEAR = {'i': 'iu', 'u': 'uio', 'e': 'ei', 'o': 'ou', 'a': 'a', 'N': 'iueo'}


def bark(hertz):
    return 7 * np.arcsinh(np.asarray(hertz, float) / 650)


CENTER = {vowel: bark(pair) for vowel, pair in
          {'a': (900, 1650), 'i': (320, 2650), 'u': (370, 1600), 'e': (550, 2300), 'o': (520, 1080)}.items()}


def vowels_of(kana):
    out = []
    for char in jaconv.kata2hira(kana):
        if char in 'ゃゅょぁぃぅぇぉ' and out:
            out[-1] = VOWEL[char]
        elif char == 'ー' and out:
            out.append(out[-1])
        elif char == 'ん':
            out.append('N')
        elif char in VOWEL:
            out.append(VOWEL[char])
    return out


# Pelacak formant sering terkecoh di dekat ん dan ま. Bunyi baru dianggap salah kalau ketiga pelacak sepakat.
CEILINGS = (4600, 5200, 5800)


def formants(samples, ceiling):
    """Dua formant pertama tiap 10 md (Bark), NaN di bagian yang tidak bersuara."""
    sound = parselmouth.Sound(np.asarray(samples, float) / 32768, RATE)
    track = sound.to_formant_burg(maximum_formant=ceiling, time_step=0.01)
    pitch = sound.to_pitch_ac(0.01, 75, 550)
    loud = sound.to_intensity(time_step=0.01)
    raw = np.array([
        (track.get_value_at_time(1, t), track.get_value_at_time(2, t))
        if not np.isnan(pitch.get_value_at_time(t)) and (loud.get_value(t) or 0) > 68 else (np.nan, np.nan)
        for t in np.arange(0.03, sound.duration - 0.03, 0.01)
    ])
    smooth = raw.copy()
    for at in range(len(raw)):
        if not np.isnan(raw[at, 0]):
            smooth[at] = np.nanmedian(raw[max(0, at - 2):at + 3], 0)
    return bark(smooth)


def far_from(frame, vowels):
    """Jarak ke vokal terdekat; 1,2 Bark pertama dianggap wajar."""
    return max(0.0, min(abs(frame[0] - CENTER[v][0]) + 0.5 * abs(frame[1] - CENTER[v][1]) for v in vowels) - 1.2)


def stray_vowel(samples, kana):
    """Jarak terbesar selama 50 md antara bunyi rekaman dan vokal yang seharusnya di tempat itu (0 = cocok)."""
    vowels = vowels_of(kana)
    tracks = [formants(samples, ceiling) for ceiling in CEILINGS]
    frames = tracks[0]
    if not vowels or len(frames) < len(vowels):
        return 0.0
    # Setiap huruf minimal 50 md, jadi huruf yang ada di ejaan tidak bisa dilompati diam-diam.
    hold = min(5, len(frames) // len(vowels))
    states = len(vowels) * hold
    cost = np.min([[[0.0 if np.isnan(frame[0]) else far_from(frame, NEAR[v]) for v in vowels] for frame in track]
                   for track in tracks], 0)
    total, back = np.full(states, 1e9), np.zeros((len(frames), states), int)
    total[0] = cost[0, 0]
    if vowels[0] in QUIET and len(vowels) > 1:
        total[hold] = cost[0, 1] + 1
    index = np.arange(states)
    for at in range(1, len(frames)):
        stay = np.where(index % hold == hold - 1, total, 1e9)
        best, source = np.concatenate([[1e9], total[:-1]]), index - 1
        source = np.where(stay < best, index, source)
        best = np.minimum(stay, best)
        for v in range(2, len(vowels)):
            skipped = total[(v - 1) * hold - 1] + 1
            if vowels[v - 1] in QUIET and skipped < best[v * hold]:
                best[v * hold], source[v * hold] = skipped, (v - 1) * hold - 1
        total, back[at] = best + np.repeat(cost[at], hold), source
    ends = [states - 1] + ([states - 1 - hold] if len(vowels) > 1 and vowels[-1] in QUIET else [])
    state = min(ends, key=lambda end: total[end])
    path = []
    for at in range(len(frames) - 1, -1, -1):
        path.append(cost[at, state // hold])
        state = back[at, state]
    return float(np.convolve(path, np.ones(5) / 5, 'valid').max()) if len(path) >= 5 else float(max(path))


OUT = 'scripts/voice/vokal.json'


def last_vowel(samples):
    """Formant (Bark) di bagian akhir satu huruf menurut tiap pelacak, atau None kalau tidak ada vokal bersuara."""
    sound = parselmouth.Sound(np.asarray(samples, float) / 32768, RATE)
    pitch, loud = sound.to_pitch_ac(0.005, 75, 550), sound.to_intensity(time_step=0.005)
    voiced = [t for t in np.arange(0, sound.duration, 0.005)
              if not np.isnan(pitch.get_value_at_time(t)) and (loud.get_value(t) or 0) > 55]
    tail = voiced[int(len(voiced) * 0.7):int(len(voiced) * 0.95)]
    if len(voiced) < 6 or not tail:
        return None
    tracks = [sound.to_formant_burg(maximum_formant=ceiling, time_step=0.005) for ceiling in CEILINGS]
    return bark([[np.nanmedian([track.get_value_at_time(n, t) for t in tail]) for n in (1, 2)] for track in tracks])


def letter_job(entry):
    import ha_he
    return entry, last_vowel(ha_he.clip_samples(entry['key']))


def main():
    import ha_he
    with open('src/assets/voice/index.json', encoding='utf8') as file:
        ha_he.CLIPS = json.load(file)['clips']
    letters = json.loads(subprocess.run(['node', 'scripts/voice/check-sound.mjs', '--huruf'], capture_output=True,
                                        check=True).stdout)
    with Pool(min(4, os.cpu_count() or 1)) as pool:
        heard = pool.map(letter_job, letters, 8)
    want = lambda entry: vowels_of(entry['text'])[-1]  # noqa: E731
    # Pusat tiap vokal diambil dari huruf-huruf itu sendiri, jadi mengikuti suara pembacanya.
    center = {vowel: np.median([found for entry, found in heard if found is not None and want(entry) == vowel], 0)
              for vowel in 'aiueo'}
    bad, passed = [], []
    for entry, found in heard:
        if want(entry) == 'N':
            passed.append(entry['sidik'])
            continue
        if found is None:
            bad.append((entry['key'], 'vokalnya tidak terdengar'))
            continue
        gaps = [{vowel: float(np.abs(track - spot[at]).sum()) for vowel, spot in center.items()}
                for at, track in enumerate(found)]
        nearest = [min(gap, key=gap.get) for gap in gaps]
        # Salah hanya kalau semua pelacak sepakat vokalnya lain.
        if all(near != want(entry) and gap[want(entry)] - gap[near] > 1.2 for near, gap in zip(nearest, gaps)):
            bad.append((entry['key'], f'berakhir "{nearest[1]}"'))
        else:
            passed.append(entry['sidik'])
    with open(OUT, 'w', encoding='utf8') as file:
        json.dump({'lulus': sorted(set(passed))}, file, ensure_ascii=False, indent=0)
        file.write('\n')
    print(f'{len(bad)} huruf salah dari {len(heard)}', bad)
    return 1 if bad else 0


if __name__ == '__main__':
    sys.path.insert(0, 'tools/voice')
    sys.exit(main())
