from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-38',
    series='Hiroshima · Tahap 7 · Bandingkan dan larangan',
    goals=[
        'mengubah kata kerja ke bentuk ない dasar (たべない, のまない, いかない, わすれない)',
        'menyampaikan permintaan larangan lembut dengan Vないでください',
        'mengenal kosakata musim semi dan perjalanan seperti さくら, はなみ, パスポート',
        'membaca dan menulis 3 kanji: 魚 花 子',
    ],
    warmup=[
        fill('しんかんせんはバスよりはやいです', 'より', lead='Lengkapi:', hint='daripada'),
        fill('電車のほうがずっとはやいです', 'ほうが', lead='Lengkapi:', hint='lebih ...'),
        fill('きせつの中で春がいちばんすきです', 'いちばん', lead='Lengkapi:', hint='paling'),
    ],
    vocab=[
        ('Bunga sakura dan persiapan', ['flower', 'sakura', 'hanami', 'passport', 'forget-v', 'worry-n', 'pay-v', 'return-obj']),
        ('Bentuk ない kata kerja', ['forget-nai', 'worry-nai', 'eat-nai', 'drink-nai', 'go-nai', 'touch-nai', 'take-photo-nai', 'remember-nai']),
    ],
    trace=['forget-nai', 'worry-nai', 'sakura'],
    spell=['passport', 'hanami', 'eat-nai', 'go-nai'],
    patterns=[
        Pattern(
            'naide',
            'Vないでください: larangan lembut ("tolong jangan ...")',
            'V bentuk ない + でください',
            examples=[
                'パスポートを忘れないでください',
                'しんぱいしないでください',
                'さくらの花にさわらないでください',
                '冷たい飲み物を飲まないでください',
            ],
            body='Untuk meminta seseorang agar *tidak* melakukan sesuatu dengan sopan ("tolong jangan lupa", "tolong '
                 'jangan khawatir"), ubah kata kerja ke *bentuk ない* lalu tambahkan *でください*. Pada Grup 2, lepas '
                 'る lalu tambah ない (*わすれない*, *たべない*, *おぼえない*). Pada Grup 1, ubah vokal う menjadi あ '
                 'lalu tambah ない (*のまない*, *いかない*, *さわらない*, *とらない*); jika berakhir う, ganti menjadi わ '
                 'sebelum ない. Pada Grup 3, する menjadi *しない*.',
            tips=[
                'Vないでください lebih lembut dan berupa permintaan/saran daripada larangan keras Vてはいけません.',
                'Jangan menempelkan でください ke bentuk ます: bukan ✗{わすれませんでください}, melainkan わすれない + でください.',
            ],
            exercise=[
                fill('パスポートを忘れないでください', '忘れないで', hint='jangan lupa'),
                fill('しんぱいしないでください', 'しないで', hint='jangan lakukan'),
                order('さくらの花にさわらないでください', ['さくらの', '花に', 'さわらないで', 'ください']),
                write('Tulis: "Tolong jangan memotret di sini."', 'ここで写真をとらないでください'),
            ],
        ),
    ],
    kanji_words={
        '魚': [('魚', 'さかな', 'ikan')],
        '花': [('花', 'はな', 'bunga'), ('花見', 'はなみ', 'melihat bunga sakura')],
        '子': [('子供', 'こども', 'anak'), ('男の子', 'おとこのこ', 'anak laki-laki')],
    },
    dialog={
        'title': 'Persiapan piknik melihat sakura',
        'intro': 'Tanaka mengingatkan beberapa hal penting sebelum Rina berangkat jalan-jalan musim semi.',
        'lines': [
            ('Tanaka', '電車とバスとどちらがはやいですか'),
            ('Rina', '電車のほうがずっとはやいです'),
            ('Tanaka', 'パスポートを忘れないでください'),
            ('Rina', 'しんぱいしないでください'),
            ('Tanaka', 'さくらの花にさわらないでください'),
            ('Tanaka', '冷たい飲み物を飲まないでください'),
        ],
        'questions': [
            ask('Benda apa yang diingatkan Tanaka agar tidak lupa dibawa?', 'Paspor (パスポート).'),
            ask('Bagaimana jawaban Rina untuk menenangkan Tanaka?', 'Jangan khawatir (しんぱいしないでください).'),
            ask('Dua larangan lembut apa lagi yang disampaikan Tanaka?', 'Jangan menyentuh bunga sakura dan jangan minum minuman dingin.'),
        ],
    },
    culture=[
        (
            'Tradisi はなみ di taman Hiroshima',
            'Setiap musim semi, warga Hiroshima menggelar tikar di bawah pohon さくら di sekitar sungai dan taman '
            'kastel untuk はなみ. Pengunjung selalu menjaga kebersihan dan tidak memetik atau menarik dahan 花.',
        ),
        (
            'Membawa パスポート saat wisata',
            'Di Jepang, wisatawan asing wajib selalu membawa パスポート saat bepergian keluar hotel, termasuk saat '
            'berbelanja bebas pajak atau menginap di kota lain.',
        ),
    ],
    final=[
        read('バスはタクシーよりずっと安いです'),
        read('冷たい飲み物を飲まないでください'),
        write('Tulis: "Tolong jangan lupa payungnya."', 'かさを忘れないでください'),
        kanji_write(('さかな', '魚'), ('はな', '花'), ('おとこのこ', '男の子')),
    ],
    can=[
        'membentuk kata kerja bentuk ない dasar',
        'menyampaikan permintaan larangan lembut dengan Vないでください',
        'membedakan nuansa Vないでください dan Vてはいけません',
        'membaca dan menulis kanji 魚 花 子',
    ],
)
