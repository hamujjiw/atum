from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-10',
    series='Fukuoka · Tahap 5 · Sekitarmu',
    goals=[
        'menjelaskan letak benda dengan pola TempatにNがあります / います',
        'menyebut posisi suatu benda atau orang dengan NはTempatにあります / います',
        'menanyakan lokasi dengan どこですか dan menjawab ここ・そこ・あそこ',
        'membaca dan menulis 5 kanji arah dan posisi: 上 下 中 右 左',
    ],
    warmup=[
        fill('いぬがいますか', 'いますか', lead='Lengkapi:', hint='apakah ada anjing?'),
        fill('ねこがいます', 'が', lead='Isi partikel:', hint='ada kucing'),
        fill('テレビがあります', 'あります', lead='Lengkapi:', hint='ada TV'),
    ],
    vocab=[
        ('Posisi dasar', ['top', 'under', 'inside', 'outside', 'front', 'behind', 'right', 'left']),
        ('Posisi dekat', ['beside', 'next-door', 'by', 'near', 'far-side']),
        ('Penunjuk tempat', ['here', 'there-p', 'yonder', 'where']),
        ('Gedung dan pintu', ['building', 'way-in', 'way-out', 'first-floor', 'elevator']),
    ],
    trace=['top', 'under', 'inside'],
    trace_extra={'top': 1, 'under': 1, 'inside': 1},
    spell=['front', 'behind', 'right', 'left'],
    patterns=[
        Pattern(
            'ni-ga',
            'TempatにNがあります / います: di tempat X ada Y',
            'benda acuan + の + posisi + に + N + が + あります / います',
            examples=['つくえの上に本があります', 'いすの下にねこがいます', 'テレビのよこにテーブルがあります', '家の後ろににわがあります'],
            body='Untuk menjelaskan "di atas meja ada buku", susun lokasi dulu dengan *の*: *つくえの上* ("atasnya meja"), '
                 'tandai tempatnya dengan partikel *に*, lalu sebut bendanya dengan *が*. Tetap bedakan *あります* (benda) '
                 'dan *います* (orang/hewan).',
            tips=[
                'Urutan posisi selalu "benda + の + posisi": つくえの上 ("atas meja"), bukan ✗{上のつくえ}.',
            ],
            exercise=[
                fill('つくえの上に本があります', 'に', hint='di'),
                order('家の後ろににわがあります', ['家の後ろ', 'に', 'にわ', 'が', 'あります']),
                write('Tulis: "Ada dompet di dalam tas."', 'かばんの中にさいふがあります'),
            ],
        ),
        Pattern(
            'wa-ni',
            'NはTempatにあります / います: Y ada di tempat X',
            'N + は + tempat + に + あります / います',
            examples=['ねこは部屋にいます', 'トイレは左にあります', 'だいどころは右にあります', 'エレベーターは入口の近くにあります'],
            body='Kalau benda atau orangnya sudah jadi topik pembicaraan, taruh di depan dengan *は*, lalu sebut tempatnya '
                 'dengan *に*. Bandingkan: *つくえの上に本があります* (fokus ke apa yang ada) dan *トイレは左にあります* '
                 '(fokus ke di mana toiletnya).',
            tips=[
                'Topik di depan memakai は, tempat tetap memakai に: トイレは左にあります.',
            ],
            exercise=[
                fill('ねこは部屋にいます', '部屋', hint='kamar'),
                order('だいどころは右にあります', ['だいどころ', 'は', '右', 'に', 'あります']),
                write('Tulis: "Temanku ada di luar."', '友だちは外にいます'),
            ],
        ),
        Pattern(
            'doko',
            'Nはどこですか: bertanya "di mana?"',
            'N + は + どこですか · ここ / そこ / あそこ + です',
            examples=['トイレはどこですか', 'あそこです', '出口はどこですか', 'ここです', 'エレベーターはどこですか'],
            body='Tanya lokasi dengan *どこですか*. Jawaban singkatnya memakai seri dekat-jauh yang sama dengan これ・それ・あれ: '
                 '*ここ* (di sini), *そこ* (di situ, dekat lawan bicara), dan *あそこ* (di sana, jauh dari berdua).',
            tips=[
                'Untuk tempat pakai ここ・そこ・あそこ, bukan ✗{これです} saat menjawab どこですか.',
            ],
            exercise=[
                fill('トイレはどこですか', 'どこ', hint='di mana'),
                order('エレベーターはどこですか', ['エレベーター', 'は', 'どこ', 'ですか']),
                write('Tulis: "Di situ."', 'そこです'),
            ],
        ),
    ],
    kanji_words={
        '上': [('上', 'うえ', 'atas'), ('つくえの上', 'つくえのうえ', 'di atas meja')],
        '下': [('下', 'した', 'bawah'), ('いすの下', 'いすのした', 'di bawah kursi')],
        '中': [('中', 'なか', 'dalam'), ('かばんの中', 'かばんのなか', 'di dalam tas')],
        '右': [('右', 'みぎ', 'kanan')],
        '左': [('左', 'ひだり', 'kiri')],
    },
    dialog={
        'title': 'Mencari lift di gedung',
        'intro': 'Rina baru pertama kali masuk gedung kampus dan bertanya letak fasilitas ke Tanaka.',
        'lines': [
            ('Rina', 'エレベーターはどこですか'),
            ('Tanaka', 'エレベーターは入口の近くにあります'),
            ('Rina', 'トイレはどこですか'),
            ('Tanaka', 'エレベーターのむこうにトイレがあります'),
            ('Rina', '出口はどこですか'),
            ('Tanaka', 'あそこです'),
        ],
        'questions': [
            ask('Di mana letak liftnya?', 'Di dekat pintu masuk gedung (入口の近く).'),
            ask('Di mana letak toiletnya?', 'Di seberang lift (エレベーターのむこう).'),
            ask('Pintu keluarnya dekat atau jauh dari Rina dan Tanaka? Dari kata apa kamu tahu?', 'Jauh dari berdua. Tanaka menjawab あそこです.'),
        ],
    },
    culture=[
        (
            'Hitungan lantai gedung di Jepang',
            'Lantai dasar di Jepang disebut いっかい (lantai 1), sama seperti di Indonesia. Papan penunjuk di stasiun dan '
            'gedung besar sering memakai kanji 上, 下, 右, 左, serta tanda 出口 (pintu keluar).',
        ),
        (
            'Bedanya よこ, となり, dan そば',
            'となり dipakai untuk dua hal sejenis yang bersebelahan (misalnya dua toko atau dua orang), sedangkan よこ untuk '
            'sisi samping benda apa saja, dan そば untuk sesuatu yang sangat dekat.',
        ),
    ],
    final=[
        read('にわにいぬがいます'),
        read('テレビのよこにテーブルがあります'),
        write('Tulis: "Tokonya ada di lantai satu."', '店はいっかいにあります'),
        kanji_write(('うえ', '上'), ('した', '下'), ('なか', '中'), ('みぎ', '右'), ('ひだり', '左')),
    ],
    can=[
        'menjelaskan letak dengan TempatにNがあります / います',
        'menyebut posisi dengan NはTempatにあります / います',
        'bertanya lokasi dengan どこですか dan menjawab ここ・そこ・あそこ',
        'membaca dan menulis kanji 上 下 中 右 左',
    ],
)
