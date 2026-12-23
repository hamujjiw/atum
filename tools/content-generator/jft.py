"""Contoh soal JFT-Basic (docs/Rancangan_JFT_atum.md): satu soal untuk tiap dari sebelas jenis soal resmi, di empat
bagian. Semua soal buatan atum; tidak ada yang diambil dari contoh soal resmi.

Bahan hanya dari Paw 1 sampai 96. Kanji di luar itu ditolak, dan setiap soal menyebut kata Paw yang diujinya.
Seperti tes aslinya, pertanyaan soal mendengar dan membaca ditulis dalam bahasa pengguna (`ask`), pilihannya bahasa
Jepang, atau gambar untuk soal mendengar. Pilihan pertama selalu jawaban benar; urutannya diacak tetap saat ditulis. Menulis content/contoh-jft.json.
"""

import json
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from n5exam import KANA_RE, KANJI_RE, LATIN_RE, ROOT, load_paws  # noqa: E402

LAST_PAW = 96
# Bagian dan jenis soal resmi, berurutan.
SECTIONS = [
    ('kosakata', ['artiKata', 'konteks', 'baca', 'kanjiPas']),
    ('percakapan', ['pilih', 'ungkapan']),
    ('mendengar', ['obrolan', 'layanan', 'pengumuman']),
    ('membaca', ['pesan', 'info']),
]
PICTURES = ('tidur',)
LISTENING = ('obrolan', 'layanan', 'pengumuman')


def soal(kind, choices, paws, keys, why, text='', mark=None, passage=None, ask=None, audio=None, picture=None,
         look=None):
    """`choices`: teks Jepang, atau (emoji, keterangan) untuk soal mendengar, yang di tes aslinya dijawab lewat gambar.
    `picture`: nama di PICTURES, atau emoji dengan keterangan `look` untuk pembaca layar."""
    labels = [label for _, label in choices] if isinstance(choices[0], tuple) else None
    return {'kind': kind, 'choices': [choice[0] for choice in choices] if labels else choices, 'labels': labels,
            'paws': paws, 'keys': keys, 'why': why, 'text': text, 'mark': mark, 'passage': passage, 'ask': ask,
            'audio': audio, 'picture': picture, 'pictureLabel': look}


def dua(id_, en):
    return {'id': id_, 'en': en}


QUESTIONS = [
    soal('artiKata', ['ねて います', 'よんで います', 'まって います'], [34], ['ねます'],
         dua('ねて います artinya "sedang tidur". Bentuk て います dipakai untuk yang sedang berlangsung.',
             'ねて います means "is sleeping". て います describes something happening now.'),
         picture='tidur'),
    soal('konteks', ['おくれる', 'むかえる', 'えらぶ'], [78], ['おくれる'],
         dua('仕事に おくれる artinya "telat kerja". Kata lainnya memakai を, bukan に.',
             '仕事に おくれる means "to be late for work". The other words take を, not に.'),
         text='仕事に（　）ときは、電話して ください。'),
    soal('baca', ['でぐち', 'でくち', 'いりぐち'], [10], ['でぐち'],
         dua('出口 dibaca でぐち, artinya "pintu keluar". Pintu masuk itu 入口（いりぐち）.',
             '出口 is read でぐち and means "exit". The entrance is 入口（いりぐち）.'),
         text='すみません、出口は どこですか。', mark='出口'),
    soal('kanjiPas', ['洗って', '飲んで', '送って'], [14, 42], ['あらう'],
         dua('手を 洗って ください artinya "tolong cuci tangan". 洗 itu kanji untuk mencuci.',
             '手を 洗って ください means "please wash your hands". 洗 is the kanji for washing.'),
         text='ごはんの 前に、手を（　）ください。'),
    soal('pilih', ['おすと', 'おすのに', 'おすために', 'おしながら'], [45], ['おす'],
         dua('Kata kerja + と: kalau ditekan, pintunya pasti terbuka. Cocok untuk cara kerja mesin.',
             'Verb + と: press it and the door always opens. It fits how machines work.'),
         ask=dua('Ace dan Miko di depan pintu. Pilih yang masuk ke kurung.',
                 'Ace and Miko are at a door. Choose what fits the brackets.'),
         passage='エース：ドアが あきません。\nミコ：この ボタンを（　）、あきますよ。'),
    soal('ungkapan', ['おだいじに', 'おかげさまで', 'おじゃまします'], [27], ['おだいじに'],
         dua('おだいじに diucapkan ke orang yang sakit, seperti "semoga cepat sembuh".',
             'おだいじに is what you say to someone who is sick, like "get well soon".'),
         ask=dua('Ace izin pulang ke Miko. Pilih ungkapan yang pas.',
                 'Ace asks Miko to leave early. Choose the best expression.'),
         passage='エース：かぜを ひいて、ねつが あります。\nミコ：（　）。ゆっくり 休んで ください。'),
    soal('obrolan', [('📦', dua('bantu pindahan', 'help with a move')), ('🎣', dua('mancing', 'go fishing')),
                     ('🛋️', dua('santai di rumah', 'rest at home'))], [65, 71], ['ひっこし'],
         dua('Miko bilang ともだちの ひっこしを てつだう, jadi ajakan mancingnya ditolak.',
             'Miko says ともだちの ひっこしを てつだう, so the fishing trip is off.'),
         ask=dua('Mochi mengajak Miko pergi. Miko ngapain hari Minggu?',
                 'Mochi invites Miko out. What is Miko doing on Sunday?'),
         audio=[('mochi', 'ミコさん、にちようびに つりに いきませんか。'),
                ('miko', 'すみません。にちようびは ともだちの ひっこしを てつだうんです。'),
                ('mochi', 'そうですか。じゃあ、らいしゅう いきましょう。')]),
    soal('layanan', [('🔵', dua('biru', 'blue')), ('⚫', dua('hitam', 'black')), ('⚪', dua('putih', 'white'))], [59, 78],
         ['しか'],
         dua('Ukuran besarnya cuma ada putih dan biru （しろと あおしか ありません）, lalu Ace pilih biru.',
             'The large size only comes in white and blue （しろと あおしか ありません）, and Ace picks blue.'),
         ask=dua('Ace beli kemeja di toko. Ace beli warna apa?', 'Ace is buying a shirt. Which color does Ace buy?'),
         audio=[('ace', 'この くろい シャツは、おおきい サイズが ありますか。'),
                ('guide', 'すみません。おおきい サイズは、しろと あおしか ありません。'),
                ('ace', 'じゃあ、あおを おねがいします。')]),
    soal('pengumuman', [('📦', dua('menata barang', 'arrange goods')), ('🧹', dua('bersih-bersih', 'clean')),
                        ('🚚', dua('kirim barang', 'send goods'))], [53, 62], ['ならべて'],
         dua('Pagi bersih-bersih di luar. Sorenya （ごごは） menata barang di dalam toko.',
             'Cleaning outside is for the morning. In the afternoon （ごごは） they arrange goods inside the shop.'),
         ask=dua('Kamu dengar ini di tempat kerja. Sore ini ngapain?',
                 'You hear this at work. What will you do this afternoon?'),
         audio=[('guide', 'みなさん、おはようございます。'),
                ('guide', 'きょうは ごごから あめが ふるそうです。'),
                ('guide', 'そとの そうじは ごぜんに して ください。'),
                ('guide', 'ごごは みせの なかで にもつを ならべて ください。')]),
    soal('pesan', ['店長に 電話する', '五時に 店へ 行く', '四時まで 待つ'], [15, 48], ['かいぎ'],
         dua('これを 読んだら、電話して ください: habis baca pesannya, telepon dulu.',
             'これを 読んだら、電話して ください: once you have read this, call first.'),
         ask=dua('Ada pesan buat Ace. Ace harus apa dulu?', 'Ace got a message. What should Ace do first?'),
         passage='\n'.join([
             '店長から エースさんへ',
             'あしたは 五時からです。',
             '四時まで かいぎが あります。',
             'これを 読んだら、電話して ください。',
         ])),
    soal('info', ['金曜日の 朝', '金曜日の 夜', '木曜日の 朝'], [39, 74, 75], ['びん'],
         dua('Botol kaca （びん） hari Jumat, dan harus keluar sebelum jam 8 pagi （朝 八時までに）.',
             'Glass bottles （びん） go out on Friday, before 8 in the morning （朝 八時までに）.'),
         ask=dua('Kamu mau buang botol kaca. Kapan?', 'You want to throw away glass bottles. When?'),
         passage='\n'.join([
             'ごみの 出しかた',
             'もえる ごみ： 月曜日と 木曜日',
             'もえない ごみ： 水曜日',
             'びんと かん： 金曜日',
             '※ 朝 八時までに 出して ください。',
         ])),
]


def check(question, where, taught, words):
    problems = []
    texts = [question['text'], question['passage'] or '', *question['choices']]
    audio = [line for _, line in question['audio'] or []]
    choices = question['choices']
    # Sama dengan contoh soal resmi: tata bahasa empat pilihan, jenis lain tiga, dan soal mendengar bergambar.
    count = 4 if question['kind'] == 'pilih' else 3
    if len(choices) != count or len(set(choices)) != count:
        problems.append(f'{where}: harus {count} pilihan berbeda')
    if bool(question['labels']) != (question['kind'] in LISTENING):
        problems.append(f'{where}: pilihan bergambar hanya untuk soal mendengar')
    if question['labels'] and any(len(label[lang]) > 18 for label in question['labels'] for lang in ('id', 'en')):
        problems.append(f'{where}: keterangan gambar terlalu panjang')
    if not question['labels'] and max(map(len, choices)) > 1.6 * min(map(len, choices)) + 1:
        problems.append(f'{where}: panjang pilihan timpang')
    for text in texts + audio:
        if LATIN_RE.search(text):
            problems.append(f'{where}: huruf Latin di {text}')
        new = [char for char in KANJI_RE.findall(text) if char not in taught]
        if new:
            problems.append(f'{where}: kanji belum diajarkan {"".join(new)} di {text}')
    for line in audio:
        if not KANA_RE.match(line):
            problems.append(f'{where}: rekaman harus kana: {line}')
    if question['mark'] and question['mark'] not in question['text']:
        problems.append(f'{where}: bagian bergaris tidak ada di kalimat')
    if question['kind'] in ('konteks', 'kanjiPas', 'pilih', 'ungkapan'):
        if '（　）' not in question['text'] + (question['passage'] or ''):
            problems.append(f'{where}: tidak ada kurung kosong')
    if question['kind'] in LISTENING and not (audio and question['ask']):
        problems.append(f'{where}: soal mendengar butuh rekaman dan pertanyaan')
    if question['kind'] in ('pesan', 'info') and not (question['passage'] and question['ask']):
        problems.append(f'{where}: soal membaca butuh teks dan pertanyaan')
    if question['kind'] == 'artiKata' and question['picture'] not in PICTURES and not question['pictureLabel']:
        problems.append(f'{where}: gambar tidak dikenal')
    if any(not 1 <= paw <= LAST_PAW for paw in question['paws']):
        problems.append(f'{where}: Paw di luar 1 sampai {LAST_PAW}')
    for key in question['keys']:
        if not any(key in words[paw] for paw in range(1, LAST_PAW + 1)):
            problems.append(f'{where}: kata {key} belum diajarkan')
    for field in ('why', 'ask', 'pictureLabel'):
        if question[field] and not all(question[field].get(lang, '').strip() for lang in ('id', 'en')):
            problems.append(f'{where}: {field} harus ada dalam dua bahasa')
    return problems


def render(questions, prefix, seed, taught, words):
    """Memeriksa dan menulis soal; urutan pilihan diacak tetap per `seed`. Hasil: (soal siap tulis, masalah)."""
    problems, rendered = [], []
    rng = random.Random(seed)
    for number, question in enumerate(questions, 1):
        problems += check(question, f'{prefix} {number} ({question["kind"]})', taught, words)
        order = list(range(len(question['choices'])))
        rng.shuffle(order)
        entry = {'id': f'{prefix}-{number:02d}', 'kind': question['kind'], 'text': question['text']}
        for field in ('mark', 'passage', 'ask', 'picture', 'pictureLabel'):
            if question[field]:
                entry[field] = question[field]
        if question['audio']:
            entry['audio'] = [{'who': who, 'jp': line} for who, line in question['audio']]
        entry['choices'] = [question['choices'][at] for at in order]
        if question['labels']:
            entry['labels'] = [question['labels'][at] for at in order]
        entry['answer'] = order.index(0)
        entry['paws'] = question['paws']
        entry['why'] = question['why']
        rendered.append(entry)
    return rendered, problems


def build():
    taught, words = load_paws(LAST_PAW)
    rendered, problems = render(QUESTIONS, 'jft-contoh', 'contoh-jft', taught, words)
    kinds = [question['kind'] for question in QUESTIONS]
    if kinds != [kind for _, group in SECTIONS for kind in group]:
        problems.append(f'urutan jenis soal {kinds} tidak sama dengan SECTIONS')
    if problems:
        raise SystemExit('Contoh JFT:\n  ' + '\n  '.join(problems))
    return {'id': 'contoh-jft',
            'sections': [{'id': id_, 'questions': [entry for entry in rendered if entry['kind'] in group]}
                         for id_, group in SECTIONS]}


def write(root=ROOT):
    with open(os.path.join(root, 'contoh-jft.json'), 'w', encoding='utf-8') as f:
        json.dump(build(), f, ensure_ascii=False, indent=2)
        f.write('\n')


if __name__ == '__main__':
    write(sys.argv[1] if len(sys.argv) > 1 else ROOT)
    print('content/contoh-jft.json ditulis')
