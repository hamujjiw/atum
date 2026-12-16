from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-25',
    series='Hiroshima · Tahap 1 · Kesukaan dan badan',
    goals=[
        'menyatakan suka dan tidak suka dengan pola Nがすきです・きらいです',
        'mengubah kata sifat い dan な ke bentuk negatif (〜くないです・〜じゃないです)',
        'bertanya alasan dengan どうして dan menjawab memakai 〜から',
        'membaca dan menulis kanji 木',
    ],
    warmup=[
        fill('きのうは雨でした', '雨でした', lead='Lengkapi:', hint='kemarin hujan'),
        fill('きのうは雨じゃなかったです', 'じゃなかった', lead='Isi bentuk negatif lampau:', hint='tidak hujan'),
        fill('天気はどうでしたか', 'どうでしたか', lead='Lengkapi:', hint='bagaimana cuacanya?'),
    ],
    vocab=[
        ('Alam dan Miyajima', ['tree', 'leaf', 'woods', 'deer', 'sea', 'island', 'shrine']),
        ('Khas Hiroshima dan kapal', ['okonomiyaki', 'momiji-manju', 'boat', 'ferry']),
        ('Suka, derajat, dan alasan', ['like-na', 'dislike-na', 'very', 'most', 'not-at-all', 'why', 'lovely', 'famous', 'separate']),
        ('Bentuk negatif sifat', ['not-tasty', 'not-spicy', 'not-expensive', 'not-good', 'not-quiet']),
    ],
    trace=['like-na', 'why'],
    spell=['sea', 'island', 'famous'],
    patterns=[
        Pattern(
            'suki',
            'Nがすきです・きらいです: menyatakan suka dan tidak suka',
            'topik + は + N + が + すきです / きらいです',
            examples=[
                '私はおこのみやきがすきです',
                '私はからい食べ物がきらいです',
                'おこのみやきがいちばんすきです',
            ],
            body='Kata *すき* (suka) dan *きらい* (tidak suka) adalah kata sifat な, sehingga hal yang disukai ditandai '
                 'partikel *が*, bukan を. Tambahkan *とても* ("sangat") atau *いちばん* ("paling").',
            tips=[
                'Pakai partikel が sebelum すき・きらい: おこのみやきがすきです, bukan ✗{おこのみやきをすきです}.',
            ],
            exercise=[
                fill('私はおこのみやきがすきです', 'が', hint='partikel kesukaan'),
                write('Tulis: "Saya suka okonomiyaki."', 'おこのみやきがすきです'),
            ],
        ),
        Pattern(
            'adj-neg',
            'いAくないです・なAじゃないです: negatif kata sifat',
            'sifat い: ganti い → くないです · sifat な: + じゃないです',
            examples=[
                'このカレーはからくないです',
                'この町は静かじゃないです',
            ],
            body='Untuk menyangkal sifat *い*, ganti い akhir menjadi *くないです* (からい → *からくないです*; '
                 'いい → *よくないです*). Untuk sifat *な*, tambah *じゃないです*. Kata *ぜんぜん* berpasangan dengan bentuk negatif.',
            tips=[
                'Negatif いい adalah よくないです (bukan ✗{いくないです}); sifat い tidak memakai ✗{じゃないです}.',
            ],
            exercise=[
                fill('このカレーはからくないです', 'からくない', hint='tidak pedas'),
                write('Tulis: "Cuaca hari ini tidak bagus."', '今日の天気はよくないです'),
            ],
        ),
        Pattern(
            'kara-why',
            'どうして・〜から: menanyakan dan memberi alasan',
            'どうして〜ですか · [alasan] + から (、[hasil])',
            examples=[
                'どうしておこのみやきがすきですか',
                'とてもおいしいですから',
                'おいしいですから、おこのみやきがすきです',
            ],
            body='Tanya alasan dengan *どうして* ("mengapa?"). Jawab dengan *から* di akhir alasan: '
                 '*とてもおいしいですから*. Dalam satu kalimat utuh, alasan ditaruh di depan sebelum hasil.',
            tips=[
                'から menempel di akhir klausa alasan (setelah です/ます), bukan di awal kalimat.',
            ],
            exercise=[
                fill('どうしておこのみやきがすきですか', 'どうして', hint='mengapa'),
                order('おいしいですから、おこのみやきがすきです', ['おいしい', 'ですから、', 'おこのみやき', 'が', 'すきです']),
            ],
        ),
    ],
    kanji_words={
        '木': [('木', 'き', 'pohon')],
    },
    dialog={
        'title': 'Makanan favorit di Hiroshima',
        'intro': 'Rina baru tiba di Hiroshima dan mengobrol dengan Tanaka soal makanan yang disukai.',
        'lines': [
            ('Tanaka', '私はもみじまんじゅうがとてもすきです'),
            ('Rina', 'おこのみやきがいちばんすきです'),
            ('Tanaka', 'どうしておこのみやきがすきですか'),
            ('Rina', 'とてもおいしいですから'),
            ('Rina', '私はからい食べ物がきらいです'),
        ],
        'questions': [
            ask('Apa makanan yang paling disukai Rina dan alasannya?', 'Okonomiyaki, karena sangat enak (とてもおいしいですから).'),
            ask('Makanan seperti apa yang tidak disukai Rina?', 'Makanan pedas (からい食べ物).'),
        ],
    },
    culture=[
        (
            'Okonomiyaki khas Hiroshima dan momiji manju',
            'おこのみやき gaya Hiroshima disusun berlapis dengan kol, mi, dan telur di atas plat besi panas. Sementara '
            'もみじまんじゅう adalah kue lembut berbentuk daun mapel, oleh-oleh paling terkenal dari pulau Miyajima.',
        ),
        (
            'Menyeberang ke pulau dengan feri',
            'Dari daratan Hiroshima, banyak orang naik フェリー sekitar sepuluh menit menuju pulau yang terkenal '
            'dengan じんじゃ di tepi うみ dan しか jinak yang berjalan bebas di dekat taman.',
        ),
    ],
    final=[
        read('公園に木とはっぱがあります'),
        read('安いですから'),
        write('Tulis: "Saya sangat suka kue momiji manju."', 'もみじまんじゅうがとてもすきです'),
        kanji_write(('き', '木')),
    ],
    can=[
        'menyatakan suka dan tidak suka memakai Nがすきです・きらいです',
        'membuat bentuk negatif kata sifat い dan な',
        'menanyakan alasan dengan どうして dan menjawab memakai 〜から',
        'membaca dan menulis kanji 木',
    ],
)
