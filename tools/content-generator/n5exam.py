"""Simulasi N5 (docs/Rancangan_Ujian_atum.md): soal bagian 1 Kosakata dan huruf dan contoh soal.

Jalankan sendiri (`python3 tools/content-generator/n5exam.py`) atau lewat build.py; menulis
content/simulasi-n5.json. Pemeriksa di bawah menolak kanji yang belum diajarkan Paw 1 sampai 36, kata kunci yang
tidak ada di Paw yang disebut, pilihan ganda, dan huruf Latin. Bentuk salah di soal tulis kanji boleh memakai kanji
yang belum diajarkan, karena yang diuji mengenali bentuk yang benar.

Kunci teks soal sengaja `text`, bukan `jp`: bagian 1 dan 2 tidak diputar, jadi tidak ikut daftar klip suara.
"""

import json
import os
import random
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..', 'content'))
LAST_PAW = 36
KANJI_RE = re.compile(r'[一-鿿]')
LATIN_RE = re.compile(r'[A-Za-z]')

SECTIONS = [
    {
        'id': 'kosakata',
        'minutes': 10,
        'kinds': {'baca': 4, 'tulis': 3, 'konteks': 4, 'semakna': 2},
    },
]


def q(kind, text, choices, paws, mark=None, key=None):
    """Pilihan pertama selalu jawaban benar; urutannya diacak tetap saat ditulis."""
    return {'kind': kind, 'text': text, 'mark': mark, 'choices': choices, 'paws': paws, 'key': key}


# Set A bagian 1. `mark` bagian kalimat yang bergaris; `key` kata Paw (kana) yang diuji.
SET_A = [
    q('baca', '毎朝、コーヒーを のみます。', ['まいあさ', 'まいにち', 'まいばん', 'まいしゅう'], [11], '毎朝', 'まいあさ'),
    q('baca', '駅の 前で ともだちを まちます。', ['えき', 'いき', 'えぎ', 'いけ'], [14, 17], '駅', 'えき'),
    q('baca', '先生は 白い シャツを きて います。', ['しろい', 'くろい', 'しらい', 'しるい'], [13, 26], '白い', 'しろい'),
    q('baca', '火曜日に 山へ 行きます。', ['かようび', 'かいようび', 'ひようび', 'かよおび'], [12, 26], '火曜日', 'かようび'),
    q('tulis', 'でんしゃで がっこうへ いきます。', ['電車', '電東', '雷車', '電軍'], [15], 'でんしゃ', 'でんしゃ'),
    q('tulis', 'あたらしい かばんを かいました。', ['新しい', '親しい', '新い', '薪しい'], [7, 29], 'あたらしい', 'あたらしい'),
    q('tulis', 'まいにち にほんごを はなします。', ['話します', '語します', '読します', '話ます'], [21], 'はなします', 'はなします'),
    q('konteks', 'としょかんで ほんを（　）。', ['よみます', 'のみます', 'たべます', 'ききます'], [11, 14], key='よみます'),
    q('konteks', 'あついですから、つめたい みずを（　）。', ['のみます', 'のります', 'みます', 'ねます'], [6, 7], key='のみます'),
    q('konteks', 'さむいですから、まどを（　）。', ['しめます', 'あけます', 'けします', 'つけます'], [18, 23], key='しめます'),
    q('konteks', 'きのう ともだちに てがみを（　）。', ['おくりました', 'のりました', 'ねました', 'あいました'], [17, 25], key='おくりました'),
    q('semakna', 'この みせは やすいです。',
      ['この みせは たかくないです。', 'この みせは あたらしいです。', 'この みせは ちかくないです。', 'この みせは たかいです。'],
      [7, 19]),
    q('semakna', 'この へやは ひろくないです。',
      ['この へやは せまいです。', 'この へやは くらいです。', 'この へやは ひろいです。', 'この へやは あかるいです。'],
      [27]),
]

# Contoh soal: selalu terbuka, tanpa nilai. Butirnya tidak dipakai di set ujian.
SAMPLES = [
    q('baca', '今日は 天気が いいです。', ['てんき', 'でんき', 'てんけ', 'てんぎ'], [18], '天気', 'てんき'),
    q('tulis', 'やまに のぼりたいです。', ['山', '出', '川', '止'], [26], 'やま', 'やま'),
    q('konteks', 'あめが ふって いますから、（　）を もって いきます。', ['かさ', 'くつ', 'ぼうし', 'ふく'], [13, 18], key='かさ'),
    q('semakna', 'ちちは まいあさ しんぶんを よみます。',
      ['ちちは あさ いつも しんぶんを よみます。', 'ちちは よる いつも しんぶんを よみます。',
       'ちちは あさ ときどき しんぶんを よみます。', 'ちちは あさ しんぶんを よみません。'],
      [11, 25]),
    q('baca', '左の ドアから 入って ください。', ['はいって', 'いって', 'いりって', 'はって'], [9, 23], '入って', 'はいる'),
]


def load_paws():
    taught, words = set(), {}
    for n in range(1, LAST_PAW + 1):
        with open(os.path.join(ROOT, f'paw-{n:02d}.json'), encoding='utf-8') as f:
            paw = json.load(f)
        taught.update(c['char'] for c in paw.get('carriers', []))
        words[n] = {w['jp'] for w in paw.get('words', [])}
    return taught, words


def check(question, where, taught, words):
    problems = []
    kanji = set(KANJI_RE.findall(question['text'])) | set(KANJI_RE.findall(question['choices'][0]))
    if question['kind'] != 'tulis':
        for choice in question['choices']:
            kanji |= set(KANJI_RE.findall(choice))
    if kanji - taught:
        problems.append(f'{where}: kanji belum diajarkan {sorted(kanji - taught)}')
    if len(set(question['choices'])) != len(question['choices']) or len(question['choices']) != 4:
        problems.append(f'{where}: pilihan harus 4 dan berbeda')
    if any(LATIN_RE.search(s) for s in [question['text'], *question['choices']]):
        problems.append(f'{where}: ada huruf Latin')
    if question['mark'] is not None and question['mark'] not in question['text']:
        problems.append(f'{where}: bagian bergaris tidak ada di kalimat')
    if question['kind'] == 'konteks' and '（　）' not in question['text']:
        problems.append(f'{where}: soal konteks tanpa kurung')
    if any(not 1 <= p <= LAST_PAW for p in question['paws']):
        problems.append(f'{where}: Paw di luar 1 sampai {LAST_PAW}')
    key = question['key']
    if key and not any(key in words[p] for p in range(1, max(question['paws']) + 1)):
        problems.append(f'{where}: kata {key} belum diajarkan sampai Paw {max(question["paws"])}')
    return problems


def render(questions, prefix):
    rng = random.Random(prefix)
    out = []
    for i, question in enumerate(questions, 1):
        order = list(range(4))
        rng.shuffle(order)
        entry = {
            'id': f'{prefix}-{i:02d}',
            'kind': question['kind'],
            'text': question['text'],
        }
        if question['mark']:
            entry['mark'] = question['mark']
        entry['choices'] = [question['choices'][j] for j in order]
        entry['answer'] = order.index(0)
        entry['paws'] = question['paws']
        out.append(entry)
    return out


def build():
    taught, words = load_paws()
    problems = []
    for i, question in enumerate(SET_A, 1):
        problems += check(question, f'set a soal {i}', taught, words)
    for i, question in enumerate(SAMPLES, 1):
        problems += check(question, f'contoh {i}', taught, words)
    counts = {}
    for question in SET_A:
        counts[question['kind']] = counts.get(question['kind'], 0) + 1
    if counts != SECTIONS[0]['kinds']:
        problems.append(f'jumlah jenis soal bagian 1 {counts}, seharusnya {SECTIONS[0]["kinds"]}')
    used = {(question['text'], question['mark']) for question in SET_A}
    if any((question['text'], question['mark']) in used for question in SAMPLES):
        problems.append('contoh soal tidak boleh sama dengan soal ujian')
    if problems:
        raise SystemExit('Simulasi N5:\n  ' + '\n  '.join(problems))
    return {
        'id': 'simulasi-n5',
        'sections': [{'id': s['id'], 'minutes': s['minutes']} for s in SECTIONS],
        'sets': [{'id': 'a', 'sections': {'kosakata': render(SET_A, 'n5-a-kosakata')}}],
        'samples': [{**entry, 'section': 'kosakata'} for entry in render(SAMPLES, 'n5-contoh')],
    }


def write(root=ROOT):
    with open(os.path.join(root, 'simulasi-n5.json'), 'w', encoding='utf-8') as f:
        json.dump(build(), f, ensure_ascii=False, indent=2)
        f.write('\n')


if __name__ == '__main__':
    write(sys.argv[1] if len(sys.argv) > 1 else ROOT)
    print('content/simulasi-n5.json ditulis')
