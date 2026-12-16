from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-11',
    series='Fukuoka · Tahap 6 · Jam dan tanggal',
    goals=[
        'menyebut jam dan menit dengan pola 〜時・〜分 serta setengah dengan 〜時半',
        'menanyakan jam dengan 何時ですか dan waktu kegiatan dengan 何時にVますか',
        'membedakan waktu jam yang memakai に dan kata waktu seperti 今日・明日 tanpa に',
        'membaca dan menulis 3 kanji waktu: 時 分 半',
    ],
    warmup=[
        fill('つくえの上に本があります', 'に', lead='Isi partikel:', hint='di atas meja'),
        fill('トイレは左にあります', '左', lead='Lengkapi:', hint='kiri'),
        fill('出口はどこですか', 'どこ', lead='Lengkapi:', hint='di mana'),
    ],
    vocab=[
        ('Jam dan menit', ['hour-o', 'minute', 'clock', 'ichiji', 'ippun', 'ichijihan', 'gofun', 'nanji']),
        ('Hari dan bagian', ['today', 'tomorrow', 'yesterday', 'tonight', 'one-day', 'half-part']),
    ],
    trace=['clock', 'today', 'tomorrow'],
    trace_extra={'today': 1, 'tomorrow': 1},
    spell=['yesterday', 'tonight', 'nanji', 'half-part'],
    patterns=[
        Pattern(
            'ji',
            '〜時・〜分: menyebut jam dan menit',
            'angka + 時 (じ) + angka + 分 (ふん / ぷん) + です · 何時ですか',
            examples=['何時ですか', '一時です', '六時半です', '十時五分です'],
            body='Tambahkan *時* (じ) di belakang angka untuk menyebut jam dan *分* (ふん atau ぷん) untuk menit. '
                 'Untuk setengah jam (lewat 30 menit), cukup tambahkan *半* (はん) tepat sesudah 時. '
                 'Ingat bedanya dengan bahasa Indonesia: *六時半* berarti *jam 6 lewat 30* (setengah tujuh), bukan setengah enam.',
            tips=[
                '一時半 adalah jam 1.30 (setengah dua), bukan 12.30. Dalam bahasa Jepang, 半 selalu "lewat 30 menit" dari jam di depannya.',
                '1 menit dibaca いっぷん (一分), sedangkan 5 menit dibaca ごふん (五分).',
            ],
            exercise=[
                fill('何時ですか', '何時', hint='jam berapa'),
                fill('六時半です', '半', hint='lewat 30 menit'),
                order('十時五分です', ['十時', '五分', 'です']),
                write('Tulis: "Jam setengah empat."', '三時半です'),
            ],
        ),
        Pattern(
            'when',
            '〜時にVます: menyebut waktu kegiatan',
            'jam + に + kegiatan · 今日 / 明日 (tanpa に) + kegiatan',
            examples=['六時に食べます', '何時に食べますか', '八時にばんごはんを食べます', '今日コーヒーを飲みます', '明日カレーを食べます'],
            body='Saat menyebut jam pasti sebuah kegiatan, tempelkan partikel *に* tepat setelah jamnya (*六時に食べます*). '
                 'Namun kata waktu relatif seperti *今日* (hari ini) dan *明日* (besok) *tidak memakai に* sebelum kata kerja.',
            tips=[
                'Jangan menaruh に di belakang 今日 atau 明日: ✗{明日にカレーを食べます} → 明日カレーを食べます.',
                'Jam spesifik wajib memakai に: 六時に食べます ("makan pada jam enam").',
            ],
            exercise=[
                fill('六時に食べます', 'に', hint='pada jam'),
                fill('何時に食べますか', '何時', hint='jam berapa'),
                order('八時にばんごはんを食べます', ['八時', 'に', 'ばんごはん', 'を', '食べます']),
                write('Tulis: "Besok saya makan kari."', '明日カレーを食べます'),
            ],
        ),
    ],
    kanji_words={
        '時': [('一時', 'いちじ', 'jam satu'), ('何時', 'なんじ', 'jam berapa')],
        '分': [('一分', 'いっぷん', 'satu menit'), ('五分', 'ごふん', 'lima menit')],
        '半': [('一時半', 'いちじはん', 'jam setengah dua'), ('半分', 'はんぶん', 'separuh')],
    },
    kanji_extra=1,
    dialog={
        'title': 'Menanyakan jam makan',
        'intro': 'Tanaka dan Rina sedang mengecek jam dan rencana makan mereka hari ini dan besok.',
        'lines': [
            ('Rina', '何時ですか'),
            ('Tanaka', '十時五分です'),
            ('Tanaka', '何時に食べますか'),
            ('Rina', '六時に食べます'),
            ('Tanaka', '八時にばんごはんを食べます'),
            ('Rina', '明日カレーを食べます'),
        ],
        'questions': [
            ask('Sekarang jam berapa menurut Tanaka?', 'Jam sepuluh lewat lima (十時五分です).'),
            ask('Jam berapa Rina makan dan jam berapa Tanaka makan malam?', 'Rina makan jam enam; Tanaka makan malam jam delapan.'),
            ask('Kenapa di kalimat 明日カレーを食べます tidak ada partikel に?', 'Karena 明日 adalah kata waktu relatif, bukan jam pasti, jadi tidak memakai に.'),
        ],
    },
    culture=[
        (
            'Ketepatan waktu di Jepang',
            'Jadwal kereta, bus, dan pertemuan di Jepang sangat tepat sampai ke hitungan menit (*一分*, *五分*). Datang '
            'lima menit lebih awal dianggap kebiasaan yang baik saat janjian.',
        ),
        (
            'Cara membaca setengah jam (半)',
            'Di Indonesia "setengah tujuh" artinya 6.30, tetapi di Jepang patokannya selalu jam yang sudah lewat: 六時半 '
            '(jam enam lewat setengah = 6.30) dan 一時半 (jam satu lewat setengah = 1.30). Perhatikan juga bacaan menit '
            'seperti 一分 (いっぷん) dan 五分 (ごふん).',
        ),
    ],
    final=[
        read('六時半です'),
        read('今日コーヒーを飲みます'),
        write('Tulis: "Jam dua."', '二時です'),
        kanji_write(('いちじ', '一時'), ('ごふん', '五分'), ('いちじはん', '一時半')),
    ],
    can=[
        'menyebut jam, menit, dan setengah jam dengan 〜時・〜分・〜時半',
        'menanyakan jam dengan 何時ですか dan waktu kegiatan dengan 何時にVますか',
        'membedakan waktu jam (pakai に) dan kata waktu relatif seperti 今日・明日 (tanpa に)',
        'membaca dan menulis kanji 時 分 半',
    ],
    minutes=40,
)
