from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-92',
    series='Kobe · Tahap 10 · Kafe dan kebiasaan',
    goals=[
        'menyatakan aturan atau kebiasaan pribadi yang sengaja dijaga memakai V(kamus/ない)ことにしています',
        'membedakan NみたいなN ("mirip / seperti ...") dan Nらしい ("khas / benar-benar seperti ...")',
        'mengenal kawasan bersejarah Kitano (きたの) dan rumah bergaya Eropa (いじんかん) di Kobe',
        'membaca dan menulis 4 kanji: 歌 春 夏 秋',
    ],
    warmup=[
        fill('早く寝ようとしましたが、ねむれませんでした', '寝よう', lead='Lengkapi:', hint='mencoba tidur'),
        fill('映画を見るとしたら、洋画がいいです', 'としたら', lead='Lengkapi:', hint='seandainya'),
        order('写真をとろうとしましたが、雨が降り出しました', ['写真', 'を', 'とろう', 'としましたが、', '雨', 'が', '降り出しました']),
    ],
    vocab=[
        ('Kebiasaan pribadi dan hiburan', ['kotonishiteimasu', 'karaoke']),
        ('Kawasan Kitano dan perbandingan', ['kitano', 'ijinkan', 'yooroppa', 'mitaina', 'rashii-khas', 'ningyou']),
    ],
    trace=[],
    spell=['kitano', 'karaoke'],
    patterns=[
        Pattern(
            'koto-ni-shiteiru',
            'V(kamus/ない)ことにしています: aturan dan kebiasaan pribadi',
            'V(kamus) / V(ない) + ことにしています ("saya membiasakan diri ...")',
            examples=[
                '毎日歩くことにしています',
                '夜はコーヒーを飲まないことにしています',
            ],
            body='Pola *ことにしています* adalah kelanjutan dari ことにしました (Paw 73): bukan hanya keputusan sekali, '
                 'melainkan *aturan pribadi yang secara konsisten terus kamu jalankan* (*毎日歩くことにしています*, '
                 '*夜はコーヒーを飲まないことにしています*, *日曜日は映画を見ることにしています*).',
            tips=[
                'Beda ようにしています vs ことにしています: ようにしています menekankan "berusaha rutin", sedangkan ことにしています terasa lebih tegas sebagai aturan yang sudah kamu tetapkan sendiri.',
                'Untuk aturan melarang diri sendiri, gunakan bentuk ない sebelum ことにしています (飲まないことにしています).',
            ],
            exercise=[
                fill('毎日歩くことにしています', 'ことにしています', hint='membiasakan diri'),
                order('日曜日は映画を見ることにしています', ['日曜日', 'は', '映画', 'を', '見る', 'ことにしています']),
                write('Tulis: "Demi kesehatan, saya membiasakan diri jalan kaki setiap hari."', 'けんこうのために毎日歩くことにしています'),
            ],
        ),
        Pattern(
            'mitaina-rashii',
            'NみたいなN・Nらしい: "mirip ..." dan "khas ..."',
            'N1 + みたいな + N2 ("N2 yang mirip N1") · N + らしい + N2 ("khas / sangat N")',
            examples=[
                '北野にはヨーロッパみたいな建物が多いです',
                '神戸らしい景色です',
            ],
            body='Keduanya menggambarkan kemiripan, tetapi maknanya berbeda: *NみたいなN* dipakai ketika *benda A '
                 'sebenarnya bukan B, tetapi tampak mirip B* (misalnya bangunan bergaya *ヨーロッパ* + *みたいな* + *建物*, '
                 'atau baju mirip *にんぎょう*). Sebaliknya, *Nらしい* dipakai ketika benda itu *memang benar-benar N* '
                 'dan menunjukkan sifat khasnya dengan baik (*春らしい天気です* = cuaca yang benar-benar khas musim semi).',
            tips=[
                'Jangan tertukar: みたいな = "mirip (padahal bukan)", sedangkan らしい = "khas (memang betul-betul itu)".',
                'Di depan kata benda, みたい butuh な (みたいな + kata benda), sedangkan らしい langsung menempel (春らしい天気です).',
            ],
            exercise=[
                fill('春らしい天気です', 'らしい', hint='khas musim semi'),
                order('春らしい天気です', ['春', 'らしい', '天気', 'です']),
                ask('Apa perbedaan makna antara みたいな dan らしい saat menggambarkan suatu tempat atau musim?', 'みたいな berarti "mirip" (benda aslinya bukan itu), sedangkan らしい berarti "khas / benar-benar mencerminkan" (memang betul-betul hal itu).'),
            ],
        ),
    ],
    kanji_words={
        '歌': [('歌', 'うた', 'lagu'), ('歌う', 'うたう', 'bernyanyi')],
        '春': [('春', 'はる', 'musim semi')],
        '夏': [('夏', 'なつ', 'musim panas'), ('夏休み', 'なつやすみ', 'libur musim panas')],
        '秋': [('秋', 'あき', 'musim gugur')],
    },
    dialog={
        'title': 'Kebiasaan sehat dan rencana akhir pekan',
        'intro': 'Rina dan Tanaka mengobrol tentang rutinitas sehat sehari-hari serta rencana karaoke bersama teman.',
        'lines': [
            ('Rina', '毎日歩くことにしています'),
            ('Tanaka', '夜はコーヒーを飲まないことにしています'),
            ('Rina', 'カラオケで歌うとしたら、有名な歌がいいです'),
            ('Tanaka', '写真をとろうとしましたが、雨が降り出しました'),
        ],
        'questions': [
            ask('Apa kebiasaan pribadi yang dijaga Rina dan yang dijaga Tanaka?', 'Rina membiasakan diri jalan kaki tiap hari (毎日歩くことにしています), sedangkan Tanaka membiasakan diri tidak minum kopi malam hari.'),
            ask('Lagu seperti apa yang dipilih Rina seandainya bernyanyi di karaoke?', 'Lagu yang terkenal (有名な歌がいいです).'),
        ],
    },
    culture=[
        (
            'きたの いじんかん, lereng bersejarah di Kobe',
            'Di lereng bukit きたの (sekitar 15 menit jalan kaki dari Stasiun Sannomiya, Kobe) berdiri deretan いじんかん '
            '— bekas rumah tinggal warga asing era Meiji yang bergaya ヨーロッパ dan kini menjadi ikon wisata Kobe.',
        ),
        (
            'カラオケ sebagai tempat berkumpul teman',
            'Di Jepang, カラオケ disewa per ruang privat sehingga teman maupun keluarga bisa bernyanyi santai, memesan '
            'minuman, dan mengobrol nyaman. Menyanyikan 有名な歌 (lagu populer) biasanya paling seru untuk bernyanyi bersama.',
        ),
    ],
    final=[
        read('毎日歩くことにしています'),
        read('夜はコーヒーを飲まないことにしています'),
        write('Tulis: "Cuacanya khas musim semi."', '春らしい天気です'),
        kanji_write(('うた', '歌'), ('はる', '春'), ('なつ', '夏'), ('あき', '秋')),
    ],
    can=[
        'menyatakan aturan atau kebiasaan pribadi yang dijaga dengan Vことにしています',
        'membedakan NみたいなN ("mirip") dan Nらしい ("khas")',
        'membaca dan menulis kanji 歌 春 夏 秋',
    ],
)
