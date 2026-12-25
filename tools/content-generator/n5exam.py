"""Simulasi N5 (docs/arsip/Rancangan_Ujian_atum.md): soal bagian 1 Kosakata dan huruf, bagian 2 Tata bahasa dan membaca,
bagian 3 Mendengar, dan contoh soal.

Jalankan sendiri (`python3 tools/content-generator/n5exam.py`) atau lewat build.py; menulis
content/simulasi-n5.json. Pemeriksa di bawah menolak kanji yang belum diajarkan Paw 1 sampai 36, kata kunci yang
tidak ada di Paw yang disebut, pilihan ganda, dan huruf Latin. Bentuk salah di soal tulis kanji boleh memakai kanji
yang belum diajarkan, karena yang diuji mengenali bentuk yang benar.

Kunci teks soal sengaja `text`, bukan `jp`: bagian 1 dan 2 tidak diputar, jadi tidak ikut daftar klip suara.
Bagian 3 menyimpan rekamannya di `audio` (baris percakapan dengan pembicaranya) dan, untuk soal yang pilihannya
diucapkan, `spoken`; scripts/voice/texts.mjs mengambil klipnya dari sana. Teks rekaman ditulis dalam kana.
"""

import json
import os
import random
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..', 'content'))
LAST_PAW = 48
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
    {
        'id': 'mendengar',
        'minutes': 10,
        'kinds': {'tugas': 3, 'poin': 3, 'situasi': 3, 'tanggapan': 4},
    },
]
LISTEN_KINDS = ('tugas', 'poin', 'situasi', 'tanggapan')
# Pembicara rekaman: suara soal pelajaran (`guide`, petugas atau orang lain), keempat kucing, dan kucingmu (`me`).
SPEAKERS = ('guide', 'atum', 'miko', 'ace', 'mochi', 'me')
KANA_RE = re.compile(r'^[぀-ヿー、。？！ 　]+$')
STAR = '★'


def q(kind, text, choices, paws, mark=None, key=None, passage=None, order=None, audio=None, spoken=False):
    """Pilihan pertama selalu jawaban benar; urutannya diacak tetap saat ditulis. `passage` teks bacaan bersama
    (paragraf, teks pendek, jadwal); `order` urutan benar kepingan soal susun kalimat, hanya untuk pemeriksa.
    `audio` baris rekaman (pembicara, kana) dan `spoken` pilihan yang diucapkan (soal mendengar)."""
    return {'kind': kind, 'text': text, 'mark': mark, 'choices': choices, 'paws': paws, 'key': key,
            'passage': passage, 'order': order, 'audio': audio, 'spoken': spoken}


def dengar(kind, text, choices, paws, audio):
    """Soal mendengar dengan pilihan tertulis: pertanyaan tampil sebelum rekaman diputar."""
    return q(kind, text, choices, paws, audio=audio)


def ucap(kind, text, choices, paws, audio=None):
    """Soal mendengar yang pilihannya diucapkan kucingmu (`me`) dan tampil sebagai nomor 1 sampai 3."""
    return q(kind, text, choices, paws, audio=audio or [], spoken=True)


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
    q('tulis', 'あたらしい かばんを かいました。', ['新しい', '新らしい', '新い', '薪しい'], [7, 29], 'あたらしい', 'あたらしい'),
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
    susun('わたしは', ['しんかんせん', 'に', 'のった', 'ことが'], 'あります。', [15, 29]),
    susun('きのう デパートで', ['きれいで', 'やすい', 'ぼうし', 'を'], 'かいました。', [5, 7, 13, 17, 20]),
    susun('つくえの', ['うえ', 'に', 'ほん', 'が'], 'あります。', [3, 8, 9]),
    susun('こんばん', ['あたらしい', 'えいが', 'を', 'みに'], 'いきませんか。', [7, 11, 16, 26]),
    q('paragraf', '（１）', ['に あります', 'が います', 'を します', 'に います'], [8, 9], passage=PARAGRAPH),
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

# Set A bagian 3. Rekaman diputar sekali; pertanyaan tampil lebih dulu. Teks rekaman dalam kana.
SET_A_3 = [
    dengar('tugas', 'ミコさんは 何時の 電車に のりますか。', ['九時四十分', '九時十分', '九時', '十時'], [10, 15, 26], [
        ('miko', 'すみません、くじじゅっぷんの でんしゃは ありますか。'),
        ('guide', 'くじじゅっぷんの でんしゃは もう ありません。くじよんじゅっぷんの でんしゃが あります。'),
        ('miko', 'じゃあ、くじよんじゅっぷんの でんしゃに のります。'),
    ]),
    dengar('tugas', 'エースさんは 何を かいますか。',
           ['パン ふたつと コーヒー ひとつ', 'パン ひとつと コーヒー ふたつ', 'パン ふたつと おちゃ ひとつ',
            'パン ひとつと おちゃ ふたつ'], [4, 5, 23], [
        ('ace', 'すみません、パンを ふたつ ください。'),
        ('guide', 'はい。のみものは？'),
        ('ace', 'コーヒーを ひとつ おねがいします。'),
    ]),
    dengar('tugas', 'モチさんは どこで まって いますか。', ['北口の まえ', '東口の まえ', '駅の 中', '北口の 中'],
           [9, 24, 25], [
        ('mochi', 'あした、えきの ひがしぐちで あいましょう。'),
        ('atum', 'ひがしぐちは ひとが おおいです。きたぐちは どうですか。'),
        ('mochi', 'いいですね。じゃあ、きたぐちの まえで まって います。'),
    ]),
    dengar('poin', 'エースさんは どうして 日曜日に 行きませんでしたか。',
           ['あめでしたから', '土曜日に 行きましたから', 'えいがが すきですから', 'つまらなかったですから'],
           [12, 18, 19, 26], [
        ('miko', 'エースさん、どようびと にちようびは なにを しましたか。'),
        ('ace', 'どようびは みやじまへ いきました。とても きれいでした。'),
        ('miko', 'にちようびも いきましたか。'),
        ('ace', 'いいえ。にちようびは あめでしたから、うちで えいがを みました。'),
    ]),
    dengar('poin', 'ミコさんは どうして じゅぎょうを 休みますか。',
           ['あたまが いたいですから', 'のどが いたいですから', 'じゅぎょうが ないですから', 'ねむいですから'],
           [11, 19, 20, 21], [
        ('atum', 'ミコさん、どうしましたか。'),
        ('miko', 'あたまが いたいです。ねつも あります。'),
        ('atum', 'たいへんですね。きょうの じゅぎょうは？'),
        ('miko', 'やすみます。くすりを のみます。'),
    ]),
    dengar('poin', 'モチさんは どこで 食べますか。', ['カレーの みせ', 'ラーメンの みせ', 'パンの みせ', 'きっさてん'],
           [6, 16, 27], [
        ('atum', 'ラーメンの みせと カレーの みせと、どちらが いいですか。'),
        ('mochi', 'ラーメンの みせは たかいです。カレーの みせの ほうが やすいです。'),
        ('mochi', 'じゃあ、カレーの みせで たべましょう。'),
    ]),
    ucap('situasi', 'みせで ねだんを ききたいです。', ['これは いくらですか。', 'これは なんですか。', 'どうぞ。'],
         [3, 5, 27]),
    ucap('situasi', 'びょうきの ともだちが うちへ かえります。', ['おだいじに。', 'おやすみなさい。', 'はじめまして。'],
         [1, 11, 20]),
    ucap('situasi', 'あさ、がっこうで 先生に あいました。', ['おはようございます。', 'こんばんは。', 'さようなら。'],
         [1, 2, 16]),
    ucap('tanggapan', '', ['のどが いたいです。', 'はい、そうです。', 'ありがとう。'], [1, 20],
         [('miko', 'どうしましたか。')]),
    ucap('tanggapan', '', ['いいですね。みましょう。', 'はい、みました。', 'いいえ、ちがいます。'], [16, 17],
         [('ace', 'あした いっしょに えいがを みませんか。')]),
    ucap('tanggapan', '', ['わたしのです。', 'かばんです。', 'あそこです。'], [2, 3, 9],
         [('atum', 'その かばんは だれのですか。')]),
    ucap('tanggapan', '', ['いいえ、まだです。', 'はい、おわります。', 'はい、わかりました。'], [12, 17, 26],
         [('mochi', 'しゅくだいは もう おわりましたか。')]),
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


def load_paws(last=LAST_PAW):
    taught, words = set(), {}
    for n in range(1, last + 1):
        with open(os.path.join(ROOT, f'paw-{n:02d}.json'), encoding='utf-8') as f:
            paw = json.load(f)
        taught.update(c['char'] for c in paw.get('carriers', []))
        words[n] = {w['jp'] for w in paw.get('words', [])}
    return taught, words


def check(question, where, taught, words, first=1, last=LAST_PAW):
    problems = []
    passage = question['passage'] or ''
    kanji = (set(KANJI_RE.findall(question['text'])) | set(KANJI_RE.findall(question['choices'][0]))
             | set(KANJI_RE.findall(passage)))
    if question['kind'] != 'tulis':
        for choice in question['choices']:
            kanji |= set(KANJI_RE.findall(choice))
    if kanji - taught:
        problems.append(f'{where}: kanji belum diajarkan {sorted(kanji - taught)}')
    count = 3 if question['spoken'] else 4
    if len(set(question['choices'])) != len(question['choices']) or len(question['choices']) != count:
        problems.append(f'{where}: pilihan harus {count} dan berbeda')
    audio = [line for _, line in question['audio'] or []]
    if any(LATIN_RE.search(s) for s in [question['text'], passage, *question['choices'], *audio]):
        problems.append(f'{where}: ada huruf Latin')
    if question['kind'] in LISTEN_KINDS:
        if not question['spoken'] and not audio:
            problems.append(f'{where}: soal mendengar tanpa rekaman')
        if question['kind'] == 'tanggapan' and (len(audio) != 1 or question['text']):
            problems.append(f'{where}: tanggapan cepat harus satu kalimat rekaman tanpa teks')
        if question['kind'] != 'tanggapan' and not question['text']:
            problems.append(f'{where}: soal mendengar tanpa pertanyaan')
        if any(who not in SPEAKERS for who, _ in question['audio'] or []):
            problems.append(f'{where}: pembicara tidak dikenal')
        for line in audio + (question['choices'] if question['spoken'] else []):
            if not KANA_RE.match(line):
                problems.append(f'{where}: rekaman harus kana: {line}')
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
    if any(not first <= p <= last for p in question['paws']):
        problems.append(f'{where}: Paw di luar {first} sampai {last}')
    if question['kind'] == 'penggunaan' and not question['text']:
        problems.append(f'{where}: soal pemakaian kata tanpa kata')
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
        order = order if len(question['choices']) == 4 else [j for j in order if j < len(question['choices'])]
        if question['audio']:
            entry['audio'] = [{'who': who, 'jp': line} for who, line in question['audio']]
        if question['spoken']:
            entry['spoken'] = True
        entry['choices'] = [question['choices'][j] for j in order]
        entry['answer'] = order.index(0)
        entry['paws'] = question['paws']
        out.append(entry)
    return out


def _remap_n5_questions(questions, words):
    from n5.split_n5_24 import OLD_TO_NEW
    out = []
    for question in questions:
        key = question['key']
        remapped = []
        for old_p in question['paws']:
            news = OLD_TO_NEW[old_p]
            if len(news) == 2 and key:
                matched = [n for n in news if key in words[n]]
                remapped.extend(matched or [news[-1]])
            else:
                remapped.append(news[-1])
        out.append({**question, 'paws': sorted(dict.fromkeys(remapped))})
    return out


def _question_fp(question):
    if question['kind'] in LISTEN_KINDS:
        audio = tuple((who, line) for who, line in question['audio'] or [])
        return ('listen', audio, question['text'], question['choices'][0])
    return ('text', question['passage'] or '', question['text'], question['mark'])


def build_simulation(sim_id, prefix_root, label, sections, raw_sets, samples, taught, words, first=1, last=LAST_PAW):
    problems = []
    seen_fps = {}
    seen_passages = {}
    rendered_sets = []
    for set_id, s1, s2, s3 in raw_sets:
        set_passages = set()
        parts = [(sections[0], s1), (sections[1], s2), (sections[2], s3)]
        for section, questions in parts:
            counts = {}
            for i, question in enumerate(questions, 1):
                where = f'set {set_id} {section["id"]} soal {i}'
                problems += check(question, where, taught, words, first, last)
                counts[question['kind']] = counts.get(question['kind'], 0) + 1
                fp = _question_fp(question)
                if fp in seen_fps:
                    problems.append(f'{where}: duplikat dengan {seen_fps[fp]}')
                else:
                    seen_fps[fp] = where
                if question['passage']:
                    set_passages.add(question['passage'])
            if counts != section['kinds']:
                problems.append(f'set {set_id} jumlah jenis soal {section["id"]} {counts}, seharusnya {section["kinds"]}')
        for passage in set_passages:
            if passage in seen_passages:
                problems.append(f'set {set_id}: teks bacaan sama dengan set {seen_passages[passage]}')
            else:
                seen_passages[passage] = set_id
        rendered_sets.append({
            'id': set_id,
            'sections': {
                'kosakata': render(s1, f'{prefix_root}-{set_id}-kosakata'),
                'tatabahasa': render(s2, f'{prefix_root}-{set_id}-tatabahasa'),
                'mendengar': render(s3, f'{prefix_root}-{set_id}-mendengar'),
            },
        })
    for i, question in enumerate(samples, 1):
        where = f'contoh {i}'
        problems += check(question, where, taught, words, first, last)
        if _question_fp(question) in seen_fps:
            problems.append(f'{where}: contoh soal tidak boleh sama dengan {seen_fps[_question_fp(question)]}')
    if problems:
        raise SystemExit(f'{label}:\n  ' + '\n  '.join(problems))
    return {
        'id': sim_id,
        'sections': [{'id': s['id'], 'minutes': s['minutes']} for s in sections],
        'sets': rendered_sets,
        'samples': [{**entry, 'section': 'kosakata'} for entry in render(samples, f'{prefix_root}-contoh')],
    }


def build():
    taught, words = load_paws()
    set_a = _remap_n5_questions(SET_A, words)
    set_a_2 = _remap_n5_questions(SET_A_2, words)
    set_a_3 = _remap_n5_questions(SET_A_3, words)
    samples = _remap_n5_questions(SAMPLES, words)
    from n5exam_bc import SET_B, SET_B_2, SET_B_3, SET_C, SET_C_2, SET_C_3
    return build_simulation(
        'simulasi-n5', 'n5', 'Simulasi N5', SECTIONS,
        [('a', set_a, set_a_2, set_a_3), ('b', SET_B, SET_B_2, SET_B_3), ('c', SET_C, SET_C_2, SET_C_3)],
        samples, taught, words, 1, LAST_PAW,
    )


def write(root=ROOT):
    with open(os.path.join(root, 'simulasi-n5.json'), 'w', encoding='utf-8') as f:
        json.dump(build(), f, ensure_ascii=False, indent=2)
        f.write('\n')


if __name__ == '__main__':
    write(sys.argv[1] if len(sys.argv) > 1 else ROOT)
    print('content/simulasi-n5.json ditulis')
