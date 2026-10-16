"""Membuat klip suara dengan Kokoro (suara jf_alpha) dan memeriksa tiap klip dari bunyi aneh.

Dipanggil scripts/voice/synth.mjs: python kokoro.py <model.onnx> <voice.bin> <jobs.json> <folder keluaran>.
jobs.json berisi [{"id", "text", "words", "slow"}]; tiap klip langsung ditulis sebagai <id>.wav (16-bit, 24 kHz) beserta
laporan pemeriksaannya di <id>.json, jadi pekerjaan yang sudah selesai tidak hilang kalau proses terhenti.

Kokoro kadang menambah bunyi yang tidak ada di teks, misalnya dengung pendek setelah "s" di akhir ねこが すきです.
Setiap klip diperiksa dari sinyalnya: dengung setelah desis akhir, desah setelah vokal akhir, potongan bunyi
terpisah di ujung, dan panjang yang tidak wajar untuk jumlah suku katanya. Klip yang bermasalah dibuat ulang
dengan kecepatan sedikit berbeda; kalau masih bermasalah, ujung yang berlebih dipotong atau klipnya ditandai
untuk didengar manual.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro
from misaki import ja

RATE = 24000
FRAME = RATE // 100
PUNCT = {'。': '.', '、': ',', '？': '?', '！': '!', '?': '?', '!': '!'}
VOWELS = set('aeiouɯɨ')
SPEEDS = {False: [1.0, 0.95, 1.05, 0.9, 1.1], True: [0.75, 0.72, 0.78, 0.7, 0.8]}
SMALL = set('ゃゅょぁぃぅぇぉャュョァィゥェォ')
BRACKETS = r'[()（）「」『』〈〉【】]'
# Ujung yang boleh dipotong paling panjang 0,35 detik: desah atau dengung tambahan selalu pendek, jadi titik potong
# yang lebih jauh berarti deteksinya salah (misalnya desis し di awal kata dikira desis akhir).
MAX_CUT = 35

g2p = ja.JAG2P()
kokoro = voice = vocab = None


def devoice(ps):
    """す di akhir です, ます, ですか dibisikkan seperti ucapan sehari-hari: desɨ → des, masɨ ka → mas ka."""
    result = []
    i = 0
    while i < len(ps):
        if ps.startswith('sɨ', i) and i > 0 and ps[i - 1] in VOWELS:
            rest = ps[i + 2:].lstrip(' ')
            if not rest or rest[0] in '.,?!' or rest.startswith('ka'):
                result.append('s')
                i += 2
                continue
        result.append(ps[i])
        i += 1
    return ''.join(result)


def broken_at(text):
    """Posisi (tanpa spasi) kata MeCab yang diawali huruf kecil, misalnya じし + ょ yang membuat ょ terbaca "yo"."""
    at = 0
    for word in g2p.cutlet.tagger(text):
        if word.surface[:1] in SMALL:
            return at
        at += len(word.surface)
    return None


def mended(part, hint):
    """Kata yang terpotong MeCab ditulis katakana (ジショ terbaca benar); batas katanya diambil dari glosarium.
    Bagian lain tetap dipotong MeCab, karena glosarium kadang salah memotong (はなにを jadi はな・に・を)."""
    chars = [c for c in part if not c.isspace()]
    spans, at = [], 0
    for word in hint.split():
        spans.append((at, at + len(word)))
        at += len(word)
    if at != len(chars):
        spans = [(0, len(chars))]
    for _ in range(len(spans)):
        pos = broken_at(''.join(chars))
        if pos is None:
            break
        start, end = next(span for span in spans if span[0] <= pos < span[1])
        if all('ァ' <= c <= 'ヿ' for c in chars[start:end]):
            break
        chars[start:end] = katakana(chars[start:end])
    return ''.join(chars)


# Vokal panjang ditulis ー supaya katakana tetap terbaca panjang (リュウガク jadi リューガク, ɾʲɨː, bukan ɾʲɨɯ).
LONG_U = set('ウクグスズツヅヌフブプムユュルゥオコゴソゾトドノホボポモヨョロォ')
LONG_I = set('エケゲセゼテデネヘベペメレェ')


def katakana(chars):
    out = []
    for c in chars:
        c = chr(ord(c) + 0x60) if 'ぁ' <= c <= 'ゖ' else c
        if out and ((c == 'ウ' and out[-1] in LONG_U) or (c == 'イ' and out[-1] in LONG_I)):
            c = 'ー'
        out.append(c)
    return out


def phonemes(text, slow, words=None):
    chunks = []
    # Tanda kutip dan kurung, misalnya (い)かった di kartu pola, tidak dibaca.
    parts = re.split(r'([。、？！?!])', re.sub(BRACKETS, ' ', text))
    hints = re.split(r'([。、？！?!])', re.sub(BRACKETS, ' ', words or text))
    if len(hints) != len(parts):
        hints = parts
    for part, hint in zip(parts, hints):
        if part in PUNCT:
            if chunks:
                chunks[-1] += PUNCT[part]
        elif part.strip():
            chunks.append(g2p(mended(part.strip(), hint))[0])
    ps = ' '.join(chunks).strip()
    if not ps:
        raise ValueError(f'{text}: tidak ada bunyi')
    missing = sorted({c for c in ps if vocab is not None and c not in vocab})
    if missing:
        raise ValueError(f'{text}: {ps} memakai bunyi di luar kosakata model {missing}')
    # Versi pelan dibaca per suku kata dengan semua vokal bersuara supaya tiap bunyi terdengar jelas.
    return ps.replace('ɨ', 'ɯ') if slow else devoice(ps)


def moras(text):
    kana = [c for c in text if 'ぁ' <= c <= 'ヿ' and c not in SMALL]
    return max(1, len(kana))


def frames(audio):
    count = len(audio) // FRAME
    blocks = audio[: count * FRAME].reshape(count, FRAME)
    db = 20 * np.log10(np.maximum(np.sqrt((blocks ** 2).mean(axis=1)), 1e-6))
    zcr = (np.abs(np.diff(np.sign(blocks), axis=1)) > 0).mean(axis=1)
    return db, zcr


def inspect(audio, ps, text, slow):
    """Daftar masalah di klip, beserta titik potong kalau masalahnya bisa diperbaiki dengan memotong ujung."""
    problems = []
    cut = None
    if len(audio) < FRAME * 5 or np.abs(audio).max() < 0.05:
        return ['sunyi'], None
    db, zcr = frames(audio)
    loud = np.where(db > -40)[0]
    end = int(loud[-1])
    voiced = (db > -36) & (zcr < 0.25)
    hiss = (db > -45) & (zcr > 0.4)
    last = ps.rstrip(' .,?!')[-1:]

    if last == 's':
        # Setelah desis terakhir tidak boleh ada bunyi bersuara (dengung seperti "desu-n").
        start = max(0, end - MAX_CUT)
        hisses = np.where(hiss[start: end + 1])[0]
        if len(hisses):
            tail_start = start + int(hisses[-1]) + 1
            tail = voiced[tail_start: end + 1]
            if tail.sum() >= 4:
                problems.append('dengung')
                cut = tail_start
        else:
            problems.append('tanpa-desis')
    elif last in VOWELS or last in 'ːɴ':
        # Setelah vokal terakhir tidak boleh ada desah panjang.
        voices = np.where(voiced[: end + 1])[0]
        if len(voices):
            after = int(voices[-1]) + 1
            if (hiss[after: end + 1]).sum() >= 6:
                problems.append('desah')
                if end - after <= MAX_CUT:
                    cut = after + 3

    # Potongan bunyi pendek yang terpisah jeda panjang di ujung klip.
    quiet = db < -50
    run = 0
    for i in range(end, -1, -1):
        if quiet[i]:
            run += 1
        elif run:
            break
    if run == 0:
        tail_len = 0
        i = end
        while i >= 0 and not quiet[i]:
            tail_len += 1
            i -= 1
        gap = 0
        while i >= 0 and quiet[i]:
            gap += 1
            i -= 1
        if gap >= 20 and tail_len <= 12 and i > 0 and ',' not in ps[-4:]:
            problems.append('potongan-akhir')

    per_mora = len(audio) / RATE / moras(text)
    low, high = (0.12, 0.9) if slow else (0.06, 0.32)
    if not low <= per_mora <= high:
        problems.append(f'panjang {per_mora:.2f} dtk/suku kata')
    return problems, cut


def trimmed(audio, frame):
    """Potong di batas frame dengan pudar 15 ms supaya tidak berbunyi klik."""
    clip = audio[: frame * FRAME].copy()
    fade = min(len(clip), RATE * 15 // 1000)
    clip[len(clip) - fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
    return clip


def make(job):
    ps = phonemes(job['text'], job['slow'], job.get('words'))
    attempts = []
    for speed in SPEEDS[job['slow']]:
        audio, _ = kokoro.create(ps, voice=voice, speed=speed, is_phonemes=True)
        problems, cut = inspect(audio, ps, job['text'], job['slow'])
        attempts.append((speed, problems, cut, audio))
        if not problems:
            status = 'bersih' if speed == SPEEDS[job['slow']][0] else 'diulang'
            return ps, attempts, (audio, speed, [], status)
    # Potongan hanya dipakai kalau hasilnya lolos pemeriksaan, termasuk panjangnya.
    for speed, problems, cut, audio in attempts:
        if cut is None or not set(problems) <= {'dengung', 'desah'}:
            continue
        fixed = trimmed(audio, cut)
        if not inspect(fixed, ps, job['text'], job['slow'])[0]:
            return ps, attempts, (fixed, speed, [], 'dipotong')
    speed, problems, _, audio = attempts[0]
    return ps, attempts, (audio, speed, problems, 'periksa')


def main(model_path, voice_path, jobs_path, out_dir):
    global kokoro, voice, vocab
    out = Path(out_dir)
    voice = np.fromfile(voice_path, dtype=np.float32).reshape(-1, 1, 256)
    # Kokoro membaca daftar suara lewat np.load, sedangkan berkas suara dari npm berupa angka mentah.
    np.save(out / 'voice.npy', voice)
    kokoro = Kokoro(model_path, str(out / 'voice.npy'))
    vocab = set(kokoro.tokenizer.vocab)
    jobs = json.loads(Path(jobs_path).read_text())
    for index, job in enumerate(jobs):
        try:
            ps, attempts, (audio, speed, problems, status) = make(job)
        except Exception as error:  # noqa: BLE001 - satu teks yang gagal tidak boleh menghentikan semuanya
            result = {'id': job['id'], 'text': job['text'], 'status': 'gagal', 'problems': [str(error)]}
            (out / f"{job['id']}.json").write_text(json.dumps(result, ensure_ascii=False))
            continue
        sf.write(out / f"{job['id']}.wav", audio, RATE, subtype='PCM_16')
        result = {'id': job['id'], 'text': job['text'], 'phonemes': ps, 'speed': speed,
                  'status': status, 'problems': problems, 'tried': [[a[0], a[1]] for a in attempts]}
        (out / f"{job['id']}.json").write_text(json.dumps(result, ensure_ascii=False))
        if (index + 1) % 50 == 0:
            print(f'{index + 1}/{len(jobs)}', file=sys.stderr, flush=True)


if __name__ == '__main__':
    if sys.argv[1] == '--fonem':
        # Cetak fonem tiap teks di jobs.json tanpa memuat model, untuk memeriksa bacaan.
        for job in json.loads(Path(sys.argv[2]).read_text()):
            print(job['text'], '|', phonemes(job['text'], job['slow'], job.get('words')))
    else:
        main(*sys.argv[1:5])
