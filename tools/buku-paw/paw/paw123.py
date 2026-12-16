from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-123',
    series='Kyoto · Tahap 2 · Rumah kayu',
    goals=[
        'menyatakan syarat mutlak urutan ("kalau belum ..., tidak bisa ...") dengan V(て)からでないと',
        'menyatakan lega karena tidak perlu melakukan hal merepotkan memakai V(ない)ずにすむ',
        'mengenal kosakata aturan rumah, melepas sepatu, dan rutinitas harian',
        'membaca dan menulis 5 kanji N3: 産 交 資 認 信',
    ],
    warmup=[
        fill('バスが来ないから歩くしかありません', 'しかありません', lead='Lengkapi:', hint='terpaksa'),
        fill('説明書のとおりに作りました', 'とおりに', lead='Lengkapi:', hint='sesuai'),
        fill('終電がないからタクシーに乗るしかありません', '乗る', lead='Lengkapi:', hint='naik'),
    ],
    vocab=[
        ('Syarat dan larangan rumah', ['nuide', 'hairemasen', 'kimeraremasen', 'kami-hair', 'shuuri', 'zairyou-n3', 'yoshuu']),
        ('Bentuk tanpa perlu (〜ずに)', ['kawakasazuni', 'kakezuni', 'matazuni', 'nisemono', 'fukushuu', 'youten']),
    ],
    trace=['nuide', 'kami-hair'],
    spell=['matazuni', 'kakezuni'],
    patterns=[
        Pattern(
            'te-kara-denai-to',
            'V(て)からでないと: kalau belum ..., tidak bisa ...',
            'V(て) + からでないと + bentuk negatif',
            examples=['説明書を読んでからでないと使えません', '靴をぬいでからでないと、入れません'],
            body='Gunakan *V(て)からでないと* untuk menekankan syarat mutlak: langkah di depan harus selesai dulu sebelum hal di belakang dapat dilakukan. Klausa belakangnya selalu berbentuk *negatif* (*使えません*, *入れません*).',
            tips=[
                'Jangan pasangkan からでないと dengan kalimat positif di belakang seperti ✗{読んでからでないと使えます}; selalu akhiri dengan negatif.',
            ],
            exercise=[
                fill('説明書を読んでからでないと使えません', 'からでないと', hint='kalau belum'),
                order('説明書を読んでからでないと使えません', ['説明書を', '読んで', 'からでないと', '使えません']),
                write('Tulis: "Kalau belum membaca buku petunjuk, tidak bisa memakainya."', '説明書を読んでからでないと使えません'),
            ],
        ),
        Pattern(
            'zuni-sumu',
            'V(ない)ずにすむ: tidak perlu sampai ... (lega)',
            'V(akar ない) + ずにすみます / ずにすみました',
            examples=['友達が来てくれたので待たずにすみました', 'かさがあったから、かみをかわかさずにすみました'],
            body='Gabungkan *ずに* ("tanpa") dengan *すむ* ("cukup/beres") untuk mengungkapkan rasa lega karena akhirnya tidak perlu melakukan hal yang merepotkan atau memakan waktu (*待たずにすみました* = tidak perlu menunggu).',
            tips=[
                'Pola ini khusus untuk hal yang untungnya bisa dihindari (menunggu, mengunci, mengeringkan), bukan untuk keberhasilan yang diinginkan.',
            ],
            exercise=[
                fill('友達が来てくれたので待たずにすみました', 'ずにすみました', hint='tidak perlu sampai'),
                order('かさがあったから、かみをかわかさずにすみました', ['かさがあったから、', 'かみを', 'かわかさずに', 'すみました']),
                write('Tulis: "Karena pemilik rumah ada, saya tidak perlu mengunci."', '大家さんがいますからかぎをかけずにすみます'),
            ],
        ),
    ],
    kanji_words={
        '産': [('不動産屋', 'ふどうさんや', 'agen properti')],
        '交': [('交通', 'こうつう', 'transportasi')],
        '資': [('資料', 'しりょう', 'bahan, dokumen')],
        '認': [('確認する', 'かくにんする', 'memeriksa ulang')],
        '信': [('信号', 'しんごう', 'lampu lalu lintas')],
    },
    dialog={
        'title': 'Mengenal alat rumah di rumah sewa',
        'intro': 'Yuki berkunjung ke rumah kayu Rina di Kyoto dan mereka membahas peralatan rumah tangga serta hal-hal yang untungnya tidak merepotkan hari itu.',
        'lines': [
            ('Rina', '説明書を読んでからでないと使えません'),
            ('Yuki', '地図に書いてあるとおりに歩きます'),
            ('Rina', '友達が来てくれたので待たずにすみました'),
            ('Yuki', 'かさがあったから、かみをかわかさずにすみました'),
        ],
        'questions': [
            ask('Apa yang harus dilakukan Rina sebelum memakai alat baru di rumahnya?', 'Ia harus membaca buku petunjuknya dulu (説明書を読んでからでないと使えません).'),
            ask('Kenapa Rina tidak perlu menunggu dan Yuki tidak perlu mengeringkan rambut?', 'Teman Rina sudah datang, dan Yuki membawa payung (かさがあったから).'),
        ],
    },
    culture=[
        (
            'Melepas sepatu dan sandal di rumah kayu Kyoto',
            'Di rumah tradisional Jepang serta banyak kuil dan penginapan di Kyoto, melepas sepatu di pintu masuk dan menggantinya dengan sandal dalam ruangan—atau tanpa alas kaki di atas tatami—adalah tata krama wajib.',
        ),
        (
            'Pentingnya せつめいしょ di rumah sewa Jepang',
            'Alat rumah di Jepang seperti pemanas air kamar mandi, mesin cuci, dan remote AC memiliki banyak tombol kanji. Pemilik rumah biasanya meninggalkan map berisi せつめいしょ yang sangat berguna untuk dibaca lebih dulu.',
        ),
    ],
    final=[
        read('説明書を読んでからでないと使えません'),
        read('かさがあったから、かみをかわかさずにすみました'),
        write('Tulis: "Teman datang, jadi saya tidak perlu menunggu."', '友達が来てくれたので待たずにすみました'),
        kanji_write(('ふどうさんや', '不動産屋'), ('こうつう', '交通'), ('しりょう', '資料'), ('かくにんする', '確認する'), ('しんごう', '信号')),
    ],
    can=[
        'menyatakan syarat urutan mutlak memakai V(て)からでないと',
        'menyatakan tidak perlu melakukan hal merepotkan memakai V(ない)ずにすむ',
        'membaca dan menulis kanji 産 交 資 認 信',
    ],
)
