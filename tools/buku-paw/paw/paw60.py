from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-60',
    series='Okayama · Tahap 6 · Supaya dan menabung',
    goals=[
        'menceritakan perkembangan kemampuan dari belum bisa menjadi bisa dengan Vようになりました',
        'menyatakan tujuan usaha dengan 〜ために dan kegunaan suatu alat dengan Vのに',
        'membahas target belajar, aplikasi, dan menabung untuk perjalanan ke Kurashiki',
        'membaca dan menulis 4 kanji: 強 使 貯 通',
    ],
    warmup=[
        fill('おみやげなら、きびだんごがおすすめです', 'なら', lead='Lengkapi:', hint='kalau soal'),
        fill('忘れないように、ノートに書きます', 'ように', lead='Lengkapi:', hint='supaya tidak lupa'),
        order('はっきり聞こえるように、大きいこえで話します', ['はっきり', '聞こえる', 'ように、', '大きい', 'こえ', 'で', '話します']),
    ],
    vocab=[
        ('Belajar dan percakapan', ['hatsuon', 'kaiwa', 'hanaseru', 'kayou-v', 'kayotteimasu', 'naruhodone']),
        ('Target, aplikasi, dan tabungan', ['apuri', 'chokin', 'chokinshiteimasu', 'goukaku', 'mokuhyou', 'shourai', 'yakunitachimasu']),
    ],
    trace=['mokuhyou', 'kaiwa'],
    spell=['hatsuon', 'apuri', 'shourai'],
    patterns=[
        Pattern(
            'youni-narimashita',
            'V(potensial/kamus)ようになりました: sekarang sudah bisa',
            'V(potensial / kamus) + ようになりました',
            examples=[
                'かんじが読めるようになりました',
                '発音になれるようになりました',
            ],
            body='Pola *ようになりました* menyatakan perubahan kemampuan atau kebiasaan yang *tadinya belum bisa, '
                 'sekarang sudah bisa* (*読めるようになりました*, *話せるようになりました*). Di depannya biasanya '
                 'dipakai kata kerja bentuk potensial.',
            tips=[
                'Gunakan bentuk kamus potensial (読める, 話せる) sebelum ようになりました, bukan bentuk ます (✗{読めますようになりました}).',
                'Bandingkan: 読めるように (tujuan: "supaya bisa baca") vs 読めるようになりました (hasil: "sekarang sudah bisa baca").',
            ],
            exercise=[
                fill('かんじが読めるようになりました', 'ようになりました', hint='sekarang sudah bisa'),
                order('かんじが読めるようになりました', ['かんじ', 'が', '読める', 'ように', 'なりました']),
                write('Tulis: "Sekarang saya mulai terbiasa dengan pelafalannya."', '発音になれるようになりました'),
            ],
        ),
        Pattern(
            'tameni-noni',
            'V(kamus)ために・Nのために・V(kamus)のに: "demi ..." & kegunaan',
            'V(kamus) / Nの + ために、usaha · benda + は + V(kamus) + のに + 便利 / 使います',
            examples=[
                'くらしきの旅行のために、貯金しています',
                'このアプリはかんじを習うのに便利です',
            ],
            body='Gunakan *ために* untuk tujuan yang dicapai lewat usaha sengaja (kata benda butuh *の*: *旅行のために*, '
                 '*ごうかくのために*). Sementara itu, *V(kamus)のに* dipakai untuk menilai atau menjelaskan *kegunaan* '
                 'suatu benda/alat (*かんじを習うのに便利です*).',
            tips=[
                'Kata benda sebelum ために wajib memakai の: くらしきの旅行のために, bukan ✗{くらしきの旅行ために}.',
                'Beda ために dan ように: ために untuk tujuan kendali diri (旅行のために), sedangkan ように untuk tujuan yang berupa kemampuan/keadaan (読めるように).',
            ],
            exercise=[
                fill('このアプリはかんじを習うのに便利です', 'のに', hint='untuk (kegunaan alat)'),
                order('くらしきの旅行のために、貯金しています', ['くらしき', 'の', '旅行', 'のために、', '貯金しています']),
                write('Tulis: "Demi target masa depan, saya sedang menabung."', 'しょうらいのもくひょうのために、貯金しています'),
            ],
        ),
    ],
    kanji_words={
        '強': [('勉強', 'べんきょう', 'belajar'), ('勉強する', 'べんきょうする', 'belajar (kata kerja)')],
        '使': [('使う', 'つかう', 'menggunakan')],
        '貯': [('貯金', 'ちょきん', 'menabung, tabungan')],
        '通': [('通う', 'かよう', 'pulang-pergi rutin (ke sekolah/kerja)')],
    },
    dialog={
        'title': 'Perkembangan belajar dan tabungan wisata',
        'intro': 'Rina berbagi kabar gembira tentang kemajuan bahasa Jepangnya dan rencananya menabung bersama Tanaka.',
        'lines': [
            ('Rina', 'かんじが読めるようになりました'),
            ('Tanaka', 'ほんとうにすごいと思います'),
            ('Rina', '発音になれるようになりました'),
            ('Rina', 'このアプリはかんじを習うのに便利です'),
            ('Tanaka', 'くらしきの旅行のために、貯金しています'),
        ],
        'questions': [
            ask('Dua kemajuan apa yang kini dirasakan Rina?', 'Sudah bisa membaca kanji dan mulai terbiasa dengan pelafalannya.'),
            ask('Menurut Rina, aplikasi yang ia pakai praktis untuk apa?', 'Untuk belajar kanji (かんじを習うのに便利です).'),
            ask('Untuk apa Tanaka sedang menabung?', 'Demi perjalanan ke Kurashiki (くらしきの旅行のために).'),
        ],
    },
    culture=[
        (
            'Kebiasaan 貯金 untuk tujuan kecil maupun besar',
            'Di Jepang, menabung (貯金) untuk target spesifik seperti perjalanan wisata atau ujian sering dilakukan '
            'dengan celengan khusus koin 500 yen atau rekening terpisah supaya progresnya terasa nyata.',
        ),
        (
            'Belajar bahasa sambil tinggal di daerah seperti Okayama',
            'Banyak balai warga dan kampus di kota-kota daerah seperti Okayama menyediakan kelas percakapan '
            '(きょうしつへ通っています) yang ramah bagi pelajar asing, tempat bagus untuk melatih はつおん dan 会話 langsung.',
        ),
    ],
    final=[
        read('かんじが読めるようになりました'),
        read('このアプリはかんじを習うのに便利です'),
        write('Tulis: "Demi perjalanan ke Kurashiki, saya sedang menabung."', 'くらしきの旅行のために、貯金しています'),
        kanji_write(('べんきょうする', '勉強する'), ('つかう', '使う'), ('ちょきん', '貯金'), ('かよう', '通う')),
    ],
    can=[
        'menceritakan kemampuan baru yang sudah dikuasai memakai Vようになりました',
        'membedakan tujuan usaha (ために) dan kegunaan alat (のに)',
        'membaca dan menulis kanji 強 使 貯 通',
    ],
)
