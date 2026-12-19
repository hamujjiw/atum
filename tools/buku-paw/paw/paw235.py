from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-235',
    series='Tokyo · Tahap 10 · Opini kritis',
    goals=[
        'menyatakan keraguan kritis ("belum tentu selalu ...") memakai 〜ともかぎらない',
        'menyatakan kemungkinan yang tetap terbuka ("bukan tidak mungkin") memakai 〜ないともかぎらない',
        'mengenal kosakata logika, argumen, bantahan, dan sudut pandang objektif',
        'membaca dan menulis 5 kanji N2: 矛 盾 根 拠 偏',
    ],
    warmup=[
        fill('処罰なしで規律をまもれないものでしょうか', 'ものでしょうか', lead='Lengkapi:', hint='tidak bisakah ya'),
        fill('反省せずにうそをつくものではありません', 'ものではありません', lead='Lengkapi:', hint='tidak sepantasnya'),
        fill('皆が道徳を守るようにならないものでしょうか', 'ものでしょうか', lead='Lengkapi:', hint='tidak bisakah ya'),
    ],
    vocab=[
        ('Logika dan argumen', ['mujun', 'konkyo', 'shuchou', 'ronri', 'zentei', 'hanron', 'ronten']),
        ('Sudut pandang dan persuasi', ['henken', 'surudoi', 'shiten', 'kyakkanteki', 'omoikomi', 'settoku']),
    ],
    trace=['ronri', 'shiten'],
    spell=['mujun', 'zentei'],
    patterns=[
        Pattern(
            'to-mo-kagiranai',
            '〜ともかぎらない: belum tentu selalu ...',
            'V・いA(biasa) / なA・N(だ) + ともかぎらない',
            examples=['じっさいのけっかが論理どおりだともかぎりません', '高いものがいつも本物だともかぎりません'],
            body='Pola *〜ともかぎらない* menyangkal anggapan umum yang dianggap selalu benar ("tidak selalu begitu"). Kamu memakainya untuk mengajak pendengar berpikir kritis dan melihat kemungkinan adanya pengecualian.',
            tips=[
                'Setelah kata benda, だ sering muncul sebelum ともかぎりません (本物だともかぎりません, 論理どおりだともかぎりません).',
                'Sangat sering dipasangkan dengan kata いつも untuk menegaskan bahwa penyangkalan ditujukan pada kata "selalu".',
            ],
            exercise=[
                fill('じっさいのけっかが論理どおりだともかぎりません', 'ともかぎりません', hint='belum tentu'),
                order('高いものがいつも本物だともかぎりません', ['高いものが', 'いつも', '本物だ', 'ともかぎりません']),
                write('Tulis: "Barang mahal belum tentu selalu barang asli."', '高いものがいつも本物だともかぎりません'),
            ],
        ),
        Pattern(
            'nai-tomo-kagiranai',
            '〜ないともかぎらない: bukan tidak mungkin ...',
            'V(ない) / いA(くない) / なA・N(ではない) + ともかぎらない',
            examples=['値段が明日からあがらないともかぎりません', '仮説に矛盾がでないともかぎりません'],
            body='Jika bentuk negatif *ない* digabung dengan *ともかぎらない*, jadilah negasi ganda yang berarti "ada kemungkinan kecil itu tetap terjadi". Polanya hampir selalu dipakai untuk mewaspadai hal yang kurang diharapkan.',
            tips=[
                'Hati-hati dengan artinya: ない + ともかぎらない = "bisa saja terjadi" (bukan "tidak akan terjadi").',
                'Biasa dipakai sebagai peringatan bijak soal risiko seperti harga naik (あがらないともかぎりません) atau muncul masalah.',
            ],
            exercise=[
                fill('値段が明日からあがらないともかぎりません', 'ないともかぎりません', hint='bukan tidak mungkin'),
                order('仮説に矛盾がでないともかぎりません', ['仮説に', '矛盾が', 'でない', 'ともかぎりません']),
                write('Tulis: "Bukan tidak mungkin muncul kontradiksi di hipotesis."', '仮説に矛盾がでないともかぎりません'),
            ],
        ),
    ],
    kanji_words={
        '矛': [('矛盾', 'むじゅん', 'kontradiksi')],
        '盾': [('矛盾', 'むじゅん', 'kontradiksi')],
        '根': [('根拠', 'こんきょ', 'dasar argumen')],
        '拠': [('根拠', 'こんきょ', 'dasar argumen')],
        '偏': [('偏見', 'へんけん', 'prasangka')],
    },
    dialog={
        'title': 'Membaca kolom opini sambil minum kopi',
        'intro': 'Di sebuah kedai kopi dekat Jinbocho, Rina dan Tanaka membaca artikel opini harian lalu saling menguji argumen dan kemungkinan risiko secara kritis.',
        'lines': [
            ('Tanaka', '根拠のあるしゅちょうでもいつもただしいともかぎりません'),
            ('Rina', 'じっさいのけっかが論理どおりだともかぎりません'),
            ('Tanaka', '仮説に矛盾がでないともかぎりません'),
            ('Rina', '偏見が大きな問題をおこさないともかぎりません'),
            ('Tanaka', '高いものがいつも本物だともかぎりません'),
        ],
        'questions': [
            ask('Apa catatan kritis Tanaka terhadap argumen yang berdasar?', 'Argumen berdasar pun belum tentu selalu benar (根拠のあるしゅちょうでもいつもただしいともかぎりません).'),
            ask('Risiko apa yang diwaspadai Rina dari prasangka?', 'Bukan tidak mungkin prasangka memicu masalah besar (偏見が大きな問題をおこさないともかぎりません).'),
        ],
    },
    culture=[
        (
            'Kantor surat kabar nasional dan kolom opini Tokyo',
            'Pusat redaksi banyak surat kabar nasional Jepang berada di distrik Otemachi dan Tsukiji, 東京. Kolom opini singkat di halaman depan terkenal ringkas namun kaya 論理, sehingga kerap dipakai pelajar melatih analisis bacaan.',
        ),
        (
            'Menyampaikan kritik halus dalam diskusi Jepang',
            'Dalam rapat atau seminar di Jepang, pembicara jarang menolak pendapat secara mentah-mentah. Pola seperti ともかぎりません dan ないともかぎりません membantu menjaga suasana santun sambil tetap menyoroti celah atau 矛盾.',
        ),
    ],
    final=[
        read('根拠のあるしゅちょうでもいつもただしいともかぎりません'),
        read('偏見が大きな問題をおこさないともかぎりません'),
        write('Tulis: "Bukan tidak mungkin harga naik mulai besok."', '値段が明日からあがらないともかぎりません'),
        kanji_write(('むじゅん', '矛盾'), ('こんきょ', '根拠'), ('へんけん', '偏見')),
    ],
    can=[
        'menyatakan keraguan kritis terhadap generalisasi memakai 〜ともかぎらない',
        'mewaspadai kemungkinan yang tetap terbuka memakai 〜ないともかぎらない',
        'membaca dan menulis kanji 矛 盾 根 拠 偏',
    ],
)
