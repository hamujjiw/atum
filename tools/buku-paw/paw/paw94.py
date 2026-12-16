from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-94',
    series='Kobe · Tahap 11 · Kitano dan nabe',
    goals=[
        'menyatakan melakukan sesuatu selagi kondisi belum berubah memakai 〜うちに',
        'menyatakan pengganti benda, orang, atau kegiatan memakai Nのかわりに dan V(kamus)かわりに',
        'mengenal kosakata memasak hidangan panci hangat なべ bersama teman',
        'membaca dan menulis 4 kanji dapur: 菜 切 飯 持',
    ],
    warmup=[
        fill('あの人は先生に見えます', 'に見えます', lead='Lengkapi:', hint='kelihatan seperti'),
        fill('妹は北野へ行きたがっています', '行きたがっています', lead='Lengkapi:', hint='ingin pergi'),
        order('妹は写真をとりたがっています', ['妹は', '写真', 'を', 'とりたがっています']),
    ],
    vocab=[
        ('Selagi masih (〜うちに)', ['nabe', 'shinsen', 'uchini', 'samenai', 'kaerimashou', 'tsukurimashou']),
        ('Pengganti dan bahan masak', ['kawarini', 'toufu', 'udon', 'iremashita', 'cut-v', 'kirimasu', 'araimasu']),
    ],
    trace=['nabe', 'uchini'],
    spell=['shinsen', 'toufu', 'kawarini'],
    patterns=[
        Pattern(
            'uchi-ni',
            'Aうちに・Vないうちに: "selagi masih ... / sebelum ..."',
            'いA / なAな / Vない + うちに + tindakan sebelum kondisi berubah',
            examples=[
                '熱いうちに食べましょう',
                'なべが冷めないうちに食べてください',
            ],
            body='Pola *〜うちに* dipakai ketika ada *kondisi baik yang segera berubah* (makanan masih panas, hari masih '
                 'terang, sayur masih segar), sehingga kita ingin bertindak *selagi masih begitu* (*熱いうちに食べましょう*, '
                 '*明るいうちに帰りましょう*). Dengan bentuk *ない*, artinya menjadi *"sebelum ..."* (*冷めないうちに* = sebelum dingin).',
            tips=[
                'Perhatikan sambungan kata sifat な: しんせん butuh な sebelum うちに (野菜がしんせんなうちに作りましょう).',
                'Beda 間に (fokus rentang waktu netral) vs うちに (ada rasa sayang kalau terlambat sebelum keadaan berubah).',
            ],
            exercise=[
                fill('熱いうちに食べましょう', 'うちに', hint='selagi panas'),
                order('明るいうちに帰りましょう', ['明るい', 'うちに', '帰りましょう']),
                write('Tulis: "Ayo masak selagi sayurnya masih segar."', '野菜がしんせんなうちに作りましょう'),
            ],
        ),
        Pattern(
            'kawari-ni',
            'Nのかわりに・V(kamus)かわりに: "sebagai ganti ..."',
            'N + のかわりに · V(kamus) + かわりに',
            examples=[
                '肉のかわりにとうふを入れます',
                '友だちのかわりに私が切ります',
            ],
            body='Pola *かわりに* dipakai untuk *menggantikan satu hal, orang, atau peran dengan yang lain*: mengganti '
                 'bahan masakan (*肉のかわりにとうふを入れます*, *ご飯のかわりにうどんを入れました*), menggantikan orang '
                 '(*友だちのかわりに私が切ります*), atau bertukar tugas (*野菜を切るかわりにさらを洗います*).',
            tips=[
                'Setelah kata benda wajib memakai の (肉のかわりに, 友だちのかわりに), sedangkan setelah kata kerja bentuk kamus langsung menempel (切るかわりに).',
            ],
            exercise=[
                fill('肉のかわりにとうふを入れます', 'のかわりに', hint='sebagai ganti'),
                order('ご飯のかわりにうどんを入れました', ['ご飯', 'の', 'かわりに', 'うどん', 'を', '入れました']),
                write('Tulis: "Sebagai ganti memotong sayur, saya mencuci piring."', '野菜を切るかわりにさらを洗います'),
            ],
        ),
    ],
    kanji_words={
        '菜': [('野菜', 'やさい', 'sayuran')],
        '切': [('切る', 'きる', 'memotong'), ('親切', 'しんせつ', 'ramah, baik hati')],
        '飯': [('ご飯', 'ごはん', 'nasi, makan'), ('朝ご飯', 'あさごはん', 'sarapan')],
        '持': [('持つ', 'もつ', 'membawa, memegang'), ('持っています', 'もっています', 'punya, membawa')],
    },
    dialog={
        'title': 'Masak なべ hangat bersama di apartemen',
        'intro': 'Pada malam musim dingin di Kobe, Rina dan Tanaka memasak panci hangat なべ bersama di ruang makan.',
        'lines': [
            ('Rina', '友だちのかわりに私が切ります'),
            ('Tanaka', '肉のかわりにとうふを入れます'),
            ('Rina', '熱いうちに食べましょう'),
            ('Tanaka', 'なべが冷めないうちに食べてください'),
        ],
        'questions': [
            ask('Apa peran yang diambil Rina saat menyiapkan bahan?', 'Ia yang memotong bahan, menggantikan temannya (友だちのかわりに私が切ります).'),
            ask('Bahan apa yang dimasukkan Tanaka sebagai pengganti daging?', 'Tahu (とうふ).'),
            ask('Kenapa mereka mengajak segera makan?', 'Selagi masih panas dan sebelum nabe-nya menjadi dingin (熱いうちに / 冷めないうちに).'),
        ],
    },
    culture=[
        (
            'Kehangatan pesta なべ di musim dingin Jepang',
            'なべ (hidangan satu panci di atas kompor meja) adalah menu favorit kumpul teman di musim dingin. Semua '
            'berbagi 野菜 (sayuran), とうふ, dan kuah hangat, lalu di akhir kuah sisa sering ditambah うどん atau ご飯 agar tak bersisa.',
        ),
        (
            'Fleksibilitas bahan di rumah dengan 〜のかわりに',
            'Saat masak bersama teman yang punya pantangan makan (seperti tidak makan daging tertentu), mengganti '
            'bahan (肉のかわりにとうふを入れます) membuat semua orang tetap bisa menikmati satu panci なべ bersama.',
        ),
    ],
    final=[
        read('なべが冷めないうちに食べてください'),
        read('肉のかわりにとうふを入れます'),
        write('Tulis: "Ayo makan selagi panas."', '熱いうちに食べましょう'),
        kanji_write(('やさい', '野菜'), ('きる', '切る'), ('ごはん', 'ご飯'), ('もつ', '持つ')),
    ],
    can=[
        'menyatakan tindakan sebelum keadaan berubah memakai 〜うちに dan Vないうちに',
        'menyatakan pengganti bahan, orang, atau tugas memakai Nのかわりに dan Vかわりに',
        'membaca dan menulis kanji 菜 切 飯 持',
    ],
)
