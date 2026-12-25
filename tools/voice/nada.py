"""Pemeriksa nada: kalimat yang dikirim ke Azure serba hiragana sering dipenggal salah, sehingga nadanya ikut salah
walau hurufnya benar (いくらですか sesudah わ terdengar "waikura", 二時 bernada 虹). Kalimat yang tulisan kanjinya
diketahui dikirim dengan kanji itu.

Tulisan kanji hanya dipakai kalau rekamannya berbunyi sama dengan klip yang sudah lulus ha_he.py (suku katanya
dibandingkan, nadanya tidak) dan vokalnya cocok dengan ejaan kana (vokal.py), jadi kanji yang dibaca lain oleh Azure
(明日 dibaca あす) tidak lolos.

Keluaran scripts/voice/nada.json: `kirim` (teks -> tulisan yang dikirim, dipakai shared.mjs) dan `lulus` (sidik kunci
dan teks kirim yang sudah didengar, dicocokkan check-sound.mjs).

Cara pakai: pip install praat-parselmouth, lalu python3 tools/voice/nada.py, node scripts/voice/synth.mjs, dan
python3 tools/voice/nada.py --dengar (memastikan klip di paket memang rekaman tulisan itu).
"""
import ctypes
import glob
import json
import os
import re
import subprocess
import sys
from multiprocessing import Pool

import jaconv
import numpy as np
import parselmouth

sys.path.insert(0, 'tools/voice')
import ha_he  # noqa: E402
import vokal  # noqa: E402
from particles import KANJI, WRITTEN, strip_punct, tagger  # noqa: E402

MARK = re.compile(r'[、，。？！?!\s・「」『』（）()…〜～]')


def only_wrong_choices():
    """Tulisan yang hanya muncul sebagai pilihan salah soal tulisan kanji: 貝物 terbaca かいもの, padahal bukan kata."""
    wrong, elsewhere = set(), []

    def walk(node):
        if isinstance(node, dict):
            choices, answer = node.get('choices'), node.get('answer')
            for name, value in node.items():
                if name == 'choices' and node.get('kind') == 'tulis':
                    wrong.update(c for at, c in enumerate(choices) if at != answer and isinstance(c, str))
                    walk(choices[answer])
                else:
                    walk(value)
        elif isinstance(node, list):
            for value in node:
                walk(value)
        elif isinstance(node, str):
            elsewhere.append(node)

    for path in sorted(glob.glob('content/**/*.json', recursive=True)):
        if 'i18n' not in path:
            with open(path, encoding='utf8') as file:
                walk(json.load(file))
    rest = '\n'.join(elsewhere)
    return {word for word in wrong if KANJI.search(word) and word not in rest}


WRONG = only_wrong_choices()
WRITTEN = {kana: kept for kana, forms in WRITTEN.items() if (kept := [form for form in forms if form not in WRONG])}


def tokens(written):
    """(tulisan, bacaan hiragana, partikel は/へ) tiap kata, atau None kalau ada kata tanpa bacaan."""
    out = []
    for part in re.split(MARK, written):
        if not part:
            continue
        for word in tagger(part):
            kana = word.feature.kana
            if kana in (None, '*'):
                if not re.fullmatch(r'[ぁ-ゖァ-ヺー]+', word.surface):
                    return None
                kana = word.surface
            out.append((word.surface, jaconv.kata2hira(kana),
                        word.feature.pos1 == '助詞' and word.surface in ('は', 'へ')))
    return out


def merge(text, written, spelled_particles):
    """Tulisan kanji dengan tanda baca dan jeda dari teks kirim; None kalau bacaannya tidak cocok huruf per huruf."""
    words = tokens(written)
    if words is None:
        return None
    letters = jaconv.kata2hira(text)
    out, at = [], 0
    for surface, kana, particle in words:
        while at < len(text) and MARK.match(text[at]):
            out.append(text[at])
            at += 1
        start, left = at, kana
        broken = False
        while left:
            if at >= len(text):
                return None
            if MARK.match(text[at]):
                broken = True
            elif letters[at] == left[0]:
                left = left[1:]
            else:
                return None
            at += 1
        piece = text[start:at] if broken else surface
        out.append({'は': 'わ', 'へ': 'え'}[surface] if particle and spelled_particles else piece)
    rest = text[at:]
    return ''.join(out) + rest if not strip_punct(rest) else None


def stands_alone(word):
    return word.feature.pos1 in ('名詞', '副詞') and word.feature.pos2 not in ('数詞', '助数詞可能')


def lexicon():
    """Kata kana -> tulisan kanjinya di konten; kata yang punya dua tulisan (はし) atau berubah bentuk dilewati."""
    found = {}
    for sentences in WRITTEN.values():
        for sentence in sentences:
            for part in re.split(MARK, sentence):
                for word in tagger(part) if part else ():
                    kana = word.feature.kana
                    if kana not in (None, '*') and KANJI.search(word.surface) and stands_alone(word):
                        found.setdefault(jaconv.kata2hira(kana), set()).add(word.surface)
    return {kana: next(iter(forms)) for kana, forms in found.items() if len(kana) > 2 and len(forms) == 1}


LEXICON = lexicon()
# 曜日 selalu menempel ke kata lain; sendirian ia mengubah どようび jadi ど曜日.
LEXICON.pop('ようび', None)
# Sudah terbukti salah baca kalau ditulis kanji: お姉さん terdengar "owanesan" (laporan 25 Desember 2026).
KEEP_KANA = {'おねえさん'}


def rewritten(sentence):
    """Kalimat kana dengan kata bendanya ditulis kanji, untuk kalimat yang di konten tidak punya tulisan kanji."""
    words = list(tagger(sentence))
    # だ + 医者 dari だいしゃ: kata tidak pernah diawali kata bantu, jadi penggalannya salah.
    if words and words[0].feature.pos1 == '助動詞':
        return sentence
    noun = [word.feature.pos1 in ('名詞', '接頭辞', '接尾辞') for word in words]
    out = []
    for at, word in enumerate(words):
        # Potongan kata majemuk (きん dari きんようび) bukan kata yang sama.
        joined = (at and noun[at - 1]) or (at + 1 < len(words) and noun[at + 1])
        out.append(LEXICON.get(word.surface, word.surface) if stands_alone(word) and not joined else word.surface)
    return ''.join(out)


def options_of(entry):
    key = entry['key'].split('|', 1)[-1]
    whole = [key] if KANJI.search(key) else []
    whole += WRITTEN.get(jaconv.kata2hira(strip_punct(entry['text'])), [])
    if whole:
        return whole
    out = []
    for sentence in re.split(r'(?<=[。？！])', entry['text']):
        written = WRITTEN.get(jaconv.kata2hira(strip_punct(sentence)))
        out.append(strip_punct(written[0]) if written else rewritten(strip_punct(sentence)))
    return [''.join(out)]


def opens_with_particle(written):
    words = tokens(written)
    return bool(words) and words[0][2]


def written_forms(entry):
    """Tulisan yang boleh dicoba, partikelnya apa adanya lebih dulu, lalu ditulis わ/え."""
    found = []
    for spelled in (False, True):
        for option in options_of(entry):
            text = merge(entry['text'], option, spelled)
            if text and text[0] in 'はへ' and opens_with_particle(option):
                # Potongan kalimat (は形からして): tanpa kata di depannya, partikel は dibaca "ha".
                text = {'は': 'わ', 'へ': 'え'}[text[0]] + text[1:]
            if text and KANJI.search(text) and text not in found:
                found.append(text)
    return found


OUT = 'scripts/voice/nada.json'
# Bagian kalimat yang nadanya meleset lebih dari 4 semiton dari versi kanji; di bawah ini dianggap sama.
OFF_PITCH = 0.15
# Jarak bunyi terbesar sepanjang satu suku kata; di atas ini kanjinya dibaca lain. Dikalibrasi 24 Desember 2026:
# pasangan sebunyi rata-rata 1,6, beda satu partikel rata-rata 3,1.
SAME_SOUND = 2.3
# Vokal yang tidak ada di ejaan (vokal.py) boleh bertambah paling banyak segini dari klip kana-nya: お姉さん 0,98.
STRAY = 0.9
# Kanji berbacaan ganda yang bunyinya mirip: bacaan lain itu dibandingkan langsung.
READINGS = {'何': 'なに なん', '七': 'しち なな', '四': 'し よん よ', '九': 'く きゅう', '私': 'わたし わたくし',
            '日本': 'にほん にっぽん', '開い': 'あい ひらい', '開き': 'あき ひらき', '辛い': 'からい つらい',
            '家': 'いえ うち', '他': 'ほか た', '後': 'あと のち ご', '方': 'かた ほう', '間': 'あいだ ま',
            '人': 'ひと にん じん', '明日': 'あした あす', '昨日': 'きのう さくじつ', '今日': 'きょう こんにち'}
C_PATH = r'''
#include <stdlib.h>
#define c(i,j) C[(size_t)(i)*(Q+1)+(j)]
void path(const float*D,int N,int Q,float*dist,float*at){
  float*C=malloc(sizeof(float)*(size_t)(N+1)*(Q+1)),*n=calloc((size_t)N,sizeof(float));
  for(int i=0;i<=N;i++)for(int j=0;j<=Q;j++)c(i,j)=1e9; c(0,0)=0;
  for(int i=0;i<N;i++)for(int j=0;j<Q;j++){float m=c(i,j);if(c(i,j+1)<m)m=c(i,j+1);if(c(i+1,j)<m)m=c(i+1,j);c(i+1,j+1)=m+D[(size_t)i*Q+j];}
  for(int k=0;k<N;k++)dist[k]=at[k]=0;
  for(int i=N,j=Q;i>0&&j>0;){dist[i-1]+=D[(size_t)(i-1)*Q+j-1];at[i-1]+=j-1;n[i-1]+=1;
    float a=c(i-1,j-1),b=c(i-1,j),d=c(i,j-1);if(a<=b&&a<=d){i--;j--;}else if(b<=d)i--;else j--;}
  for(int k=0;k<N;k++)if(n[k]>0){dist[k]/=n[k];at[k]/=n[k];} free(C);free(n);}
'''
PATH = None


def load_path():
    source, library = f'{ha_he.CACHE}/path.c', os.path.abspath(f'{ha_he.CACHE}/path.so')
    with open(source, 'w') as file:
        file.write(C_PATH)
    subprocess.run(['gcc', '-O3', '-shared', '-fPIC', source, '-o', library], check=True, capture_output=True)
    return ctypes.CDLL(library)


def align(a, b):
    """Jarak tiap potongan `a` ke pasangannya di `b`, dan letak pasangannya."""
    grid = np.sqrt(np.maximum((a ** 2).sum(1)[:, None] + (b ** 2).sum(1)[None] - 2 * a @ b.T, 0) / a.shape[1])
    grid = np.ascontiguousarray(grid, np.float32)
    out = np.zeros((2, len(a)), np.float32)
    pointer = ctypes.c_void_p
    PATH.path(grid.ctypes.data_as(pointer), *grid.shape, out[0].ctypes.data_as(pointer), out[1].ctypes.data_as(pointer))
    return out


def pitch(samples, frames):
    """Nada (semiton) di tengah tiap potongan `ha_he.features`; NaN kalau tidak bersuara."""
    loud = np.nonzero(np.abs(samples.astype(float) / 32768) > 0.004)[0]
    sound = parselmouth.Sound(samples[loud[0]:loud[-1] + 1].astype(float) / 32768, ha_he.RATE)
    track = sound.to_pitch_ac(time_step=0.01, pitch_floor=75, pitch_ceiling=550)
    values = np.array([track.get_value_at_time((k * 192 + 256) / ha_he.RATE) for k in range(frames)])
    return 12 * np.log2(values / 200)


def off_pitch(old, new):
    a, b = ha_he.features(old), ha_he.features(new)
    at = align(a, b)[1]
    first, second = pitch(old, len(a)), pitch(new, len(b))
    gap = first - second[np.clip(np.round(at).astype(int), 0, len(b) - 1)]
    gap = gap[~np.isnan(gap)]
    return float((np.abs(gap - np.median(gap)) > 4).mean()) if len(gap) > 5 else 0.0


def farthest(a, b):
    return float(np.convolve(align(a, b)[0], np.ones(10) / 10, 'same').max())


def misread(text, kana):
    """Versi yang salah baca: partikel dibaca ha/he, kata dibaca wa/e, dan bacaan lain dari kanji berbacaan ganda."""
    flips = {'は': 'ハ', 'へ': 'ヘ', 'わ': 'ハ', 'え': 'ヘ'}
    found = {text[:at] + flips[char] + text[at + 1:] for at, char in enumerate(text)
             if char in ('はへ' if at else '') or (char in 'わえ' and at and KANJI.match(text[at - 1]))}
    for written, readings in READINGS.items():
        if written in text:
            found |= {text.replace(written, reading, 1) for reading in readings.split()
                      if reading not in kana}
    return sorted(found)[:6]


def fingerprint(entry, sent):
    return ha_he.fingerprint({**entry, 'sent': sent}, sent)


def first_pass(job):
    entry, voice, form = job
    return entry, off_pitch(ha_he.clip_samples(entry['key']), np.load(ha_he.reference((voice, form, False))))


def second_pass(job):
    """Alasan tulisan ini ditolak, atau None."""
    entry, voice, form = job
    load = lambda text: ha_he.features(np.load(ha_he.reference((voice, text, False))))  # noqa: E731
    old, samples = ha_he.clip_samples(entry['key']), np.load(ha_he.reference((voice, form, False)))
    clip, new = ha_he.features(old), load(form)
    far = max(farthest(clip, new), farthest(new, clip))
    if far > SAME_SOUND:
        return entry, form, f'bunyi {far:.1f}'
    if not KANJI.search(entry['text']):
        kana = strip_punct(entry['text'])
        stray = vokal.stray_vowel(samples, kana) - vokal.stray_vowel(old, kana)
        if stray > STRAY:
            return entry, form, f'vokal {stray:.1f}'
    for wrong in misread(form, entry['text']):
        if ha_he.leaning(new, clip, load(wrong)) > 0:
            return entry, form, f'mirip {wrong}'
    return entry, form, None


def listen(job):
    entry, voice, form = job
    clip = ha_he.features(ha_he.clip_samples(entry['key']))
    return entry, form, farthest(clip, ha_he.features(np.load(ha_he.reference((voice, form, False)))))


def main():
    global PATH
    listing = json.loads(subprocess.run(['node', 'scripts/voice/ha-he-list.mjs', '--semua'], capture_output=True,
                                        check=True).stdout)
    with open('src/assets/voice/index.json', encoding='utf8') as file:
        ha_he.CLIPS = json.load(file)['clips']
    state = {'kirim': {}, 'lulus': []}
    if os.path.exists(OUT):
        with open(OUT, encoding='utf8') as file:
            state = json.load(file)
    os.makedirs(ha_he.CACHE, exist_ok=True)
    ha_he.DTW, PATH = ha_he.load_dtw(), load_path()
    known = {entry['text'] for entry in listing}
    chosen = {text: form for text, form in state['kirim'].items() if text in known}
    entries = [entry for entry in listing if not entry['slow'] and entry['key'] in ha_he.CLIPS]
    if '--dengar' in sys.argv:
        jobs = [(entry, entry['voice'], chosen[entry['text']]) for entry in entries if entry['text'] in chosen]
        ha_he.record_all([(voice, form, False) for _, voice, form in jobs])
        with Pool(min(4, os.cpu_count() or 1)) as pool:
            heard = list(pool.imap_unordered(listen, jobs, 16))
        bad = [(entry['key'], round(far, 1)) for entry, _, far in heard if far > SAME_SOUND]
        state = {'kirim': chosen, 'lulus': sorted({fingerprint(e, form) for e, form, far in heard if far <= SAME_SOUND})}
        print(f'{len(heard)} klip didengar, {len(bad)} bukan rekaman tulisannya', bad[:20])
    else:
        fresh = [entry for entry in entries if entry['text'] not in chosen and len(strip_punct(entry['text'])) > 3
                 and strip_punct(entry['text']) not in KEEP_KANA]
        forms = {entry['key']: found for entry in fresh if (found := written_forms(entry))}
        jobs = [(entry, entry['voice'], forms[entry['key']][0]) for entry in fresh if entry['key'] in forms]
        print(f'{len(jobs)} kalimat dibandingkan dengan tulisan kanjinya', flush=True)
        ha_he.record_all([(voice, form, False) for _, voice, form in jobs])
        with Pool(min(4, os.cpu_count() or 1)) as pool:
            pitches = list(pool.imap_unordered(first_pass, jobs, 16))
            left = [entry for entry, off in pitches if off > OFF_PITCH]
            print(f'{len(left)} nadanya meleset', flush=True)
            accepted, reasons = {}, {}
            for turn in (0, 1):
                tries = [(e, e['voice'], forms[e['key']][turn]) for e in left if len(forms[e['key']]) > turn]
                ha_he.record_all([(voice, text, False) for e, voice, form in tries
                                  for text in (form, *misread(form, e['text']))])
                left = []
                for entry, form, reason in pool.imap_unordered(second_pass, tries, 16):
                    if reason:
                        left.append(entry)
                        reasons[entry['key']] = (form, reason)
                    else:
                        accepted.setdefault(entry['text'], set()).add(form)
        # Satu teks bisa dibaca beberapa suara; tulisannya dipakai kalau semua suara menerima tulisan yang sama.
        refused = {entry['text'] for entry in left}
        chosen |= {text: min(found) for text, found in accepted.items() if text not in refused and len(found) == 1}
        with open('node_modules/.cache/nada-tolak.json', 'w', encoding='utf8') as file:
            json.dump({e['key']: reasons[e['key']] for e in left if e['key'] in reasons}, file, ensure_ascii=False, indent=0)
        state = {'kirim': dict(sorted(chosen.items())), 'lulus': state['lulus']}
        print(f'{len(accepted)} teks diterima, {len(left)} klip ditolak')
    with open(OUT, 'w', encoding='utf8') as file:
        json.dump(state, file, ensure_ascii=False, indent=0)
        file.write('\n')


if __name__ == '__main__':
    main()
