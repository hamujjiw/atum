"""Suara huruf tunggal (tab Huruf dan kartu huruf): dipilih dari banyak rekaman, bukan direkam sekali.

Suara Nanami yang lama membaca satu huruf hanya sekitar 0,17 detik, dan versi pelannya ikut memanjangkan awal bunyinya,
jadi re terdengar seperti ne (laporan pengguna 26 Desember 2026). Suara Nanami DragonHD lebih jelas, tetapi hasilnya
berubah-ubah tiap direkam. Setiap huruf direkam puluhan kali, lalu dipilih rekaman yang:
- panjangnya wajar, tanpa bunyi kedua, dan vokalnya bersuara penuh,
- paling mirip dengan rekaman lain dari huruf yang sama, bukan dengan huruf lain,
- nada dan panjangnya dekat dengan huruf lainnya.
Versi pelan dibuat dari rekaman yang sama dengan memanjangkan vokalnya saja. Pengukuran tidak bisa menggantikan telinga:
dengarkan semua huruf pilihan sebelum dipasang.

Cara pakai (butuh curl, numpy, praat-parselmouth, AZURE_SPEECH_KEY, dan AZURE_SPEECH_REGION):
  python3 tools/voice/huruf.py rekam 30        # 30 rekaman per huruf, yang sudah ada tidak diulang
  python3 tools/voice/huruf.py rekam 50 れ ね   # tambahan untuk huruf tertentu
  python3 tools/voice/huruf.py pilih           # tulis pilihan ke node_modules/.cache/atum-voice-huruf/pilihan
  node scripts/voice/letters.mjs node_modules/.cache/atum-voice-huruf/pilihan
  npm run voice && python3 tools/voice/vokal.py
Untuk mengganti satu huruf saja, sisakan huruf itu di folder pilihan sebelum memasang.
"""
import collections
import glob
import json
import os
import subprocess
import sys
import wave
from concurrent.futures import ThreadPoolExecutor
from multiprocessing import Pool

import numpy as np
import parselmouth
from parselmouth.praat import call

VOICE = 'ja-JP-Nanami:DragonHDLatestNeural'
HOME = 'node_modules/.cache/atum-voice-huruf'
TAKES, CHOSEN = f'{HOME}/rekaman', f'{HOME}/pilihan'
RATE = 24000
STEP = 0.005
# Bunyinya sama persis, jadi memakai rekaman yang sama atau tidak dianggap tertukar.
SAME = {'ぢ': 'じ', 'づ': 'ず', 'を': 'お'}
SOURCE = {'を': 'お'}
FRAMES = 44
PITCH = 245
SLOW_SECONDS = 0.72


def letters():
    with open('content/kana.json', encoding='utf8') as file:
        kana = json.load(file)
    cells = [cell for group in kana['hira'].values() for row in group for cell in row]
    return list(dict.fromkeys(cell['kana'] for cell in cells if cell and cell.get('kana')))


def record(job):
    letter, take = job
    out = f'{TAKES}/{letter}_{take}.wav'
    if os.path.exists(out):
        return
    warmth = (0.3, 0.6, 0.9, 1.0)[take % 4]
    ssml = ('<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="ja-JP">'
            f'<voice name="{VOICE}" parameters="temperature={warmth}">{letter}ー。</voice></speak>')
    url = f"https://{os.environ['AZURE_SPEECH_REGION']}.tts.speech.microsoft.com/cognitiveservices/v1"
    for _ in range(6):
        status = subprocess.run(
            ['curl', '-sS', '-m', '15', '-w', '%{http_code}', '-o', f'{out}.t', url,
             '-H', f"Ocp-Apim-Subscription-Key: {os.environ['AZURE_SPEECH_KEY']}",
             '-H', 'Content-Type: application/ssml+xml', '-H', 'User-Agent: atum-voice',
             '-H', 'X-Microsoft-OutputFormat: riff-24khz-16bit-mono-pcm', '--data-binary', ssml],
            capture_output=True, text=True).stdout
        if status == '200':
            os.replace(f'{out}.t', out)
            return
    print(f'gagal merekam {letter} ke-{take} ({status})')


def loudness(samples):
    size = int(STEP * RATE)
    return np.array([20 * np.log10(np.sqrt((samples[at:at + 2 * size] ** 2).mean()) + 1e-6)
                     for at in range(0, len(samples) - 2 * size, size)])


def trimmed(path):
    """Potongan yang berbunyi saja, dengan ujung yang dihaluskan."""
    samples = parselmouth.Sound(path).values[0]
    level = loudness(samples)
    heard = np.where(level > level.max() - 32)[0]
    start = max(0, int((heard[0] * STEP - 0.02) * RATE))
    end = min(len(samples), int((heard[-1] * STEP + 0.05) * RATE))
    out = samples[start:end].copy()
    fade_in, fade_out = int(0.004 * RATE), int(0.03 * RATE)
    out[:fade_in] *= np.linspace(0, 1, fade_in)
    out[-fade_out:] *= np.linspace(1, 0, fade_out)
    return out


def measure(path):
    """Ukuran satu rekaman, atau None kalau panjangnya tidak wajar, ada bunyi kedua, atau vokalnya berbisik."""
    sound = parselmouth.Sound(path)
    level = loudness(sound.values[0])
    heard = np.where(level > level.max() - 28)[0]
    start, end = heard[0] * STEP, (heard[-1] + 1) * STEP
    gap = longest = 0
    for at in range(heard[0], heard[-1]):
        gap = gap + 1 if level[at] < level.max() - 32 else 0
        longest = max(longest, gap)
    if not 0.2 <= end - start <= 0.55 or longest * STEP >= 0.04:
        return None
    pitch = parselmouth.Sound(trimmed(path), RATE).to_pitch(STEP, 120, 500).selected_array['frequency']
    voiced = (pitch[int(len(pitch) * 0.45):int(len(pitch) * 0.8)] > 0).mean()
    if voiced < 0.95:
        return None
    timbre = sound.to_mfcc(12, 0.02, STEP).to_array()
    times = np.arange(timbre.shape[1]) * STEP + 0.01
    timbre = timbre[1:, (times >= start - 0.03) & (times <= end)].T[:FRAMES]
    timbre = np.vstack([timbre, np.repeat(timbre[-1:], FRAMES - len(timbre), 0)])
    letter, take = os.path.basename(path)[:-4].rsplit('_', 1)
    return {'letter': letter, 'take': int(take), 'path': path, 'seconds': end - start,
            'pitch': float(np.median(pitch[pitch > 0])), 'timbre': timbre}


def distances(takes):
    timbre = np.array([take['timbre'] for take in takes])
    timbre = (timbre - timbre.mean((0, 1))) / timbre.std((0, 1))
    # Konsonannya (120 md pertama) lebih menentukan daripada vokalnya.
    weight = np.where(np.arange(FRAMES) < 24, 1.5, 1.0)[4:40, None]
    base = (timbre[:, 4:40] * weight).reshape(len(takes), -1)
    best = np.full((len(takes), len(takes)), np.inf)
    for shift in (-4, -2, 0, 2, 4):
        moved = (timbre[:, 4 + shift:40 + shift] * weight).reshape(len(takes), -1)
        square = (moved ** 2).sum(1)[:, None] + (base ** 2).sum(1)[None] - 2 * moved @ base.T
        best = np.minimum(best, np.sqrt(np.maximum(square, 0)))
    np.fill_diagonal(best, np.inf)
    return np.minimum(best, best.T)


def score(take):
    """Makin besar makin jelas hurufnya; nada dan panjang yang jauh dari huruf lain mengurangi nilai."""
    semitones = abs(12 * np.log2(take['pitch'] / PITCH))
    return min(take['margin'], 0.35) * 3 - max(0, semitones - 1.5) * 0.2 - max(0, abs(take['seconds'] - 0.33) - 0.04) * 4


def slowed(samples):
    """Vokalnya saja yang dipanjangkan; awal bunyi (konsonan) dan ujungnya tetap."""
    sound = parselmouth.Sound(samples, RATE)
    total = sound.duration
    start, end = 0.42 * total, total - 0.075
    factor = 1 + (SLOW_SECONDS - total) / (end - start)
    manipulation = call(sound, 'To Manipulation', STEP, 120, 500)
    tier = call('Create DurationTier', 'pelan', 0, total)
    for time, value in ((0, 1), (start, 1), (start + 0.02, factor), (end - 0.02, factor), (end, 1), (total, 1)):
        call(tier, 'Add point', time, value)
    call([manipulation, tier], 'Replace duration tier')
    return call(manipulation, 'Get resynthesis (overlap-add)').values[0]


def save(path, samples):
    with wave.open(path, 'wb') as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes((np.clip(samples / np.abs(samples).max() * 0.5, -1, 1) * 32767).astype('<i2').tobytes())


def choose():
    with Pool(2) as pool:
        takes = [take for take in pool.map(measure, sorted(glob.glob(f'{TAKES}/*.wav')), 16) if take]
    names = np.array([SAME.get(take['letter'], take['letter']) for take in takes])
    near = distances(takes)
    good = collections.defaultdict(list)
    for at, take in enumerate(takes):
        gaps = {name: float(np.sort(near[at, names == name])[:3].mean()) for name in set(names)}
        own = gaps.pop(names[at])
        take['margin'] = (min(gaps.values()) - own) / own
        if take['margin'] > 0:
            good[take['letter']].append(take)
    os.makedirs(CHOSEN, exist_ok=True)
    missing = []
    for letter in letters():
        found = sorted(good[SOURCE.get(letter, letter)], key=score, reverse=True)
        if not found:
            missing.append(letter)
            continue
        samples = trimmed(found[0]['path'])
        save(f'{CHOSEN}/{letter}.wav', samples)
        save(f'{CHOSEN}/{letter}_pelan.wav', slowed(samples))
        print(letter, f"rekaman ke-{found[0]['take']}", f"nilai {score(found[0]):.2f}", f'dari {len(found)} yang layak')
    if missing:
        print('Belum ada rekaman yang layak, rekam lagi:', *missing)
    return 1 if missing else 0


if __name__ == '__main__':
    if sys.argv[1:2] == ['rekam']:
        os.makedirs(TAKES, exist_ok=True)
        wanted = sys.argv[3:] or [letter for letter in letters() if letter not in SOURCE]
        with ThreadPoolExecutor(5) as pool:
            list(pool.map(record, [(letter, take) for take in range(int(sys.argv[2])) for letter in wanted]))
    elif sys.argv[1:2] == ['pilih']:
        sys.exit(choose())
    else:
        sys.exit(__doc__)
