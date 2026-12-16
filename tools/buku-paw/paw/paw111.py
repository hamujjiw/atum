from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-111',
    series='Osaka · Tahap 8 · Rencana dan rapat',
    goals=[
        'menyatakan sikap atau tindakan yang ditujukan ke seseorang/hal memakai Nにたいして',
        'menyatakan topik bahasan secara lebih resmi dengan Nにかんして',
        'mengenal kosakata rapat kantor, keluhan pelanggan, dokumen, dan presentasi',
        'membaca dan menulis 5 kanji N3: 然 葉 形 好 頭',
    ],
    warmup=[
        fill('心配することはありません', 'ありません', lead='Lengkapi:', hint='tidak perlu'),
        fill('ちいきによって方言が違います', 'によって', lead='Lengkapi:', hint='tergantung'),
        fill('あせることはありません', 'あせる', lead='Lengkapi:', hint='panik'),
    ],
    vocab=[
        ('Etika dan keluhan', ['kujou', 'teinei', 'meue', 'henji', 'kadai', 'taisaku', 'risuku', 'kouka']),
        ('Rapat dan presentasi', ['anken', 'shiryou', 'happyou', 'chousa', 'hanashiaimasu', 'hanashiai', 'ketsuron', 'kettei']),
    ],
    trace=['teinei', 'shiryou'],
    spell=['henji', 'chousa'],
    patterns=[
        Pattern(
            'nitaishite',
            'Nにたいして: terhadap N (sasaran sikap atau tindakan)',
            'N + にたいして + sikap / tindakan',
            examples=['お客さんにたいしてていねいに話します', '目上の人にたいしてていねいな言葉を使います'],
            body='Gunakan *Nにたいして* untuk menunjukkan siapa atau apa yang menjadi sasaran sikap, perilaku, atau balasan kita ("terhadap pelanggan", "terhadap keluhan").',
            tips=[
                'Bedakan Nにとって (menurut sudut pandang N) dengan Nにたいして (sikap/tindakan yang diarahkan kepada N).',
            ],
            exercise=[
                fill('お客さんにたいしてていねいに話します', 'にたいして', hint='terhadap'),
                order('目上の人にたいしてていねいな言葉を使います', ['目上の人に', 'たいして', 'ていねいな言葉を', '使います']),
                write('Tulis: "Terhadap keluhan, seharusnya kita cepat membalas."', 'くじょうにたいして早く返事をするべきです'),
            ],
        ),
        Pattern(
            'nikanshite',
            'Nにかんして: mengenai / berkenaan dengan N',
            'N + にかんして + bahasan / dokumen / pertanyaan',
            examples=['このあんけんにかんしてしりょうを送りました', 'おおさかのれきしにかんしてはっぴょうをします'],
            body='Pola *Nにかんして* artinya mirip *について* ("tentang"), tetapi terasa lebih formal dan mencakup lingkup topik yang lebih luas. Cocok untuk rapat kantor, laporan, survei, dan presentasi.',
            tips=[
                'Kata benda langsung menempel di depan にかんして (このあんけんにかんして, ちょうさにかんして), dan di depan kata benda lain bisa dihubungkan dengan の.',
            ],
            exercise=[
                fill('このあんけんにかんしてしりょうを送りました', 'にかんして', hint='mengenai'),
                order('おおさかのれきしにかんしてはっぴょうをします', ['おおさかの', 'れきしにかんして', 'はっぴょうを', 'します']),
                write('Tulis: "Saya punya pertanyaan mengenai survei."', 'ちょうさにかんして質問があります'),
            ],
        ),
    ],
    kanji_words={
        '然': [('全然', 'ぜんぜん', 'sama sekali (+negatif)')],
        '葉': [('言葉', 'ことば', 'kata, bahasa')],
        '形': [('人形', 'にんぎょう', 'boneka')],
        '好': [('好き', 'すき', 'suka')],
        '頭': [('頭', 'あたま', 'kepala')],
    },
    dialog={
        'title': 'Persiapan rapat tim Osaka',
        'intro': 'Sebelum rapat kantor dimulai, Tanaka dan Rina mengecek bahan presentasi dan tata cara menanggapi keluhan pelanggan.',
        'lines': [
            ('Rina', 'このあんけんにかんしてしりょうを送りました'),
            ('Tanaka', 'くじょうにたいして早く返事をするべきです'),
            ('Tanaka', 'お客さんにたいしてていねいに話します'),
            ('Rina', '目上の人にたいしてていねいな言葉を使います'),
            ('Rina', 'おおさかのれきしにかんしてはっぴょうをします'),
        ],
        'questions': [
            ask('Bagaimana sikap yang seharusnya diambil terhadap keluhan menurut Tanaka?', 'Seharusnya cepat membalas (早く返事をするべきです).'),
            ask('Rina akan melakukan presentasi mengenai topik apa?', 'Mengenai sejarah Osaka (おおさかのれきし).'),
        ],
    },
    culture=[
        (
            'Prinsip hou-ren-sou dalam rapat kerja Jepang',
            'Dalam kerja tim di perusahaan Jepang, karyawan diajarkan melapor (houkoku), menghubungi (renraku), dan berkonsultasi (soudan) secepat mungkin—terutama saat menangani くじょう pelanggan atau mengirim しりょう rapat.',
        ),
        (
            'Penggunaan bahasa sopan terhadap めうえ',
            'Di kantor Jepang, membedakan gaya bicara kepada めうえ (senior atau atasan) dan pelanggan dengan bahasa yang ていねい adalah dasar kepercayaan kerja, bahkan di kota yang santai seperti Osaka.',
        ),
    ],
    final=[
        read('目上の人にたいしてていねいな言葉を使います'),
        read('このあんけんにかんしてしりょうを送りました'),
        write('Tulis: "Saya bicara dengan sopan terhadap pelanggan."', 'お客さんにたいしてていねいに話します'),
        kanji_write(('ぜんぜん', '全然'), ('ことば', '言葉'), ('にんぎょう', '人形'), ('すき', '好き'), ('あたま', '頭')),
    ],
    can=[
        'menyatakan sasaran sikap atau tindakan memakai Nにたいして',
        'menyebut topik bahasan resmi memakai Nにかんして',
        'membaca dan menulis kanji 然 葉 形 好 頭',
    ],
)
