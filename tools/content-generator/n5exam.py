"""Simulasi N5 (docs/Rancangan_Ujian_atum.md): soal bagian 1 Kosakata dan huruf, bagian 2 Tata bahasa dan membaca,
dan contoh soal.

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
    {
        'id': 'tatabahasa',
        'minutes': 20,
        'kinds': {'pilih': 7, 'susun': 4, 'paragraf': 4, 'teks': 3, 'info': 2},
    },
]
STAR = '★'


def q(kind, text, choices, paws, mark=None, key=None, passage=None, order=None):
    """Pilihan pertama selalu jawaban benar; urutannya diacak tetap saat ditulis. `passage` teks bacaan bersama
    (paragraf, teks pendek, jadwal); `order` urutan benar kepingan soal susun kalimat, hanya untuk pemeriksa."""
    return {'kind': kind, 'text': text, 'mark': mark, 'choices': choices, 'paws': paws, 'key': key,
            'passage': passage, 'order': order}


def susun(before, pieces, after, paws, star=2):
    """Susun kalimat: empat kepingan dalam urutan benar; yang di posisi ★ adalah jawabannya."""
    slots = ' '.join(STAR if i == star else '＿＿' for i in range(len(pieces)))
    choices = [pieces[star], *[p for i, p in enumerate(pieces) if i != star]]
    return q('susun', f'{before} {slots} {after}', choices, paws, order=pieces)


PARAGRAPH = '\n'.join([
    'きのう 新しい 店へ 行きました。',
    '店は 駅の ちかく（１）。',
    'とても しずかな 店（２）。',
    'わたしは コーヒーを（３）。',
    'また 行き（４）。',
])
MEMO = '水曜日は 休みです。\n木曜日は 十時から 七時までです。'
MESSAGE = 'あしたは あめですから、こうえんへ 行きません。\nうちで えいがを みましょう。'
SCHEDULE = '\n'.join([
    'はかた → ひろしま',
    '① 8:00 → 9:30　9,800円',
    '② 8:30 → 10:10　8,500円',
    '③ 9:00 → 10:20　9,800円',
    '④ 9:30 → 11:20　8,500円',
])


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

# Set A bagian 2. Pola dan kata dari Paw 1 sampai 36; kanji hanya kanji pembawa Paw.
SET_A_2 = [
    q('pilih', '駅（　）ともだちを まちました。', ['で', 'に', 'を', 'へ'], [15, 17]),
    q('pilih', 'まいあさ 七時（　）おきます。', ['に', 'で', 'を', 'が'], [10, 11]),
    q('pilih', 'この りんごは あまくて おいしい（　）。', ['です', 'でした', 'ます', 'ました'], [7, 20]),
    q('pilih', 'きのうは とても さむ（　）。', ['かったです', 'いです', 'くて', 'いでした'], [18, 20]),
    q('pilih', 'わたしは あたらしい くつが（　）です。', ['ほしい', 'ほしく', 'ほしくて', 'ほしけれ'], [13, 26]),
    q('pilih', 'まどを（　）ください。', ['あけて', 'あける', 'あけます', 'あけた'], [23]),
    q('pilih', '日本語を（　）ことが できます。', ['はなす', 'はなします', 'はなして', 'はなした'], [21, 29]),
    susun('あした', ['しんかんせん', 'で', 'ひろしま', 'へ'], 'いきます。', [15, 26]),
    susun('きのう', ['デパート', 'で', 'あかい', 'ぼうしを'], 'かいました。', [5, 13, 17]),
    susun('つくえの', ['うえ', 'に', 'ほん', 'が'], 'あります。', [3, 8, 9]),
    susun('こんばん', ['いっしょに', 'えきの', 'ちかくの', 'レストランで'], 'たべませんか。', [9, 14, 16]),
    q('paragraf', '（１）', ['に あります', 'が います', 'を します', 'で です'], [8, 9], passage=PARAGRAPH),
    q('paragraf', '（２）', ['でした', 'ました', 'かったです', 'ません'], [7, 17], passage=PARAGRAPH),
    q('paragraf', '（３）', ['のみました', 'のみます', 'のみたい', 'のんで'], [6, 17], passage=PARAGRAPH),
    q('paragraf', '（４）', ['たいです', 'たいでした', 'たくです', 'たいます'], [26], passage=PARAGRAPH),
    q('teks', 'みせは いつ あきますか。', ['木曜日の 十時', '水曜日の 十時', '木曜日の 七時', '水曜日の 七時'], [10, 12, 23],
      passage=MEMO),
    q('teks', '木曜日は 何時に しまりますか。', ['七時', '十時', '九時', '六時'], [10, 12], passage=MEMO),
    q('teks', 'あしたは 何を しますか。',
      ['うちで えいがを みます。', 'こうえんへ 行きます。', 'こうえんで えいがを みます。', 'うちで ねます。'],
      [11, 16, 18], passage=MESSAGE),
    q('info', '10時半までに つきたいです。お金は 9,000円です。どれに のりますか。', ['②', '①', '③', '④'], [10, 15, 28],
      passage=SCHEDULE),
    q('info', '9時に はかたを でます。ひろしまに 何時に つきますか。', ['10:20', '9:30', '10:10', '11:20'], [10, 14],
      passage=SCHEDULE),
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
    passage = question['passage'] or ''
    kanji = (set(KANJI_RE.findall(question['text'])) | set(KANJI_RE.findall(question['choices'][0]))
             | set(KANJI_RE.findall(passage)))
    if question['kind'] != 'tulis':
        for choice in question['choices']:
            kanji |= set(KANJI_RE.findall(choice))
    if kanji - taught:
        problems.append(f'{where}: kanji belum diajarkan {sorted(kanji - taught)}')
    if len(set(question['choices'])) != len(question['choices']) or len(question['choices']) != 4:
        problems.append(f'{where}: pilihan harus 4 dan berbeda')
    if any(LATIN_RE.search(s) for s in [question['text'], passage, *question['choices']]):
        problems.append(f'{where}: ada huruf Latin')
    if question['mark'] is not None and question['mark'] not in question['text']:
        problems.append(f'{where}: bagian bergaris tidak ada di kalimat')
    if question['kind'] == 'konteks' and '（　）' not in question['text']:
        problems.append(f'{where}: soal konteks tanpa kurung')
    if question['kind'] in ('pilih',) and '（　）' not in question['text']:
        problems.append(f'{where}: soal tata bahasa tanpa kurung')
    if question['kind'] == 'susun':
        order = question['order'] or []
        if sorted(order) != sorted(question['choices']) or question['text'].count(STAR) != 1:
            problems.append(f'{where}: kepingan susun kalimat tidak cocok dengan pilihan')
    if question['kind'] in ('paragraf', 'teks', 'info') and not passage:
        problems.append(f'{where}: soal bacaan tanpa teks')
    if question['kind'] == 'paragraf' and question['text'] not in passage:
        problems.append(f'{where}: nomor kurung tidak ada di paragraf')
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
        if question['passage']:
            entry['passage'] = question['passage']
        entry['choices'] = [question['choices'][j] for j in order]
        entry['answer'] = order.index(0)
        entry['paws'] = question['paws']
        out.append(entry)
    return out


def build():
    taught, words = load_paws()
    problems = []
    parts = [(SECTIONS[0], SET_A), (SECTIONS[1], SET_A_2)]
    for section, questions in parts:
        counts = {}
        for i, question in enumerate(questions, 1):
            problems += check(question, f'set a {section["id"]} soal {i}', taught, words)
            counts[question['kind']] = counts.get(question['kind'], 0) + 1
        if counts != section['kinds']:
            problems.append(f'jumlah jenis soal {section["id"]} {counts}, seharusnya {section["kinds"]}')
    for i, question in enumerate(SAMPLES, 1):
        problems += check(question, f'contoh {i}', taught, words)
    used = {(question['text'], question['mark']) for question in SET_A + SET_A_2}
    if any((question['text'], question['mark']) in used for question in SAMPLES):
        problems.append('contoh soal tidak boleh sama dengan soal ujian')
    if problems:
        raise SystemExit('Simulasi N5:\n  ' + '\n  '.join(problems))
    return {
        'id': 'simulasi-n5',
        'sections': [{'id': s['id'], 'minutes': s['minutes']} for s in SECTIONS],
        'sets': [{'id': 'a', 'sections': {
            'kosakata': render(SET_A, 'n5-a-kosakata'),
            'tatabahasa': render(SET_A_2, 'n5-a-tatabahasa'),
        }}],
        'samples': [{**entry, 'section': 'kosakata'} for entry in render(SAMPLES, 'n5-contoh')],
    }


def write(root=ROOT):
    with open(os.path.join(root, 'simulasi-n5.json'), 'w', encoding='utf-8') as f:
        json.dump(build(), f, ensure_ascii=False, indent=2)
        f.write('\n')


if __name__ == '__main__':
    write(sys.argv[1] if len(sys.argv) > 1 else ROOT)
    print('content/simulasi-n5.json ditulis')
