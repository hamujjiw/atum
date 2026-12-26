from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-13',
    series='Fukuoka, Tahap 7: Hari-harimu',
    goals=[
        'menceritakan kebiasaan harian dengan 毎日, 毎朝, dan まいばん',
        'menggunakan kata kerja bangun (起きます) dan tidur (寝ます) dalam bentuk sopan',
        'menggabungkan kata kebiasaan dengan jam (毎朝六時に起きます)',
        'membaca dan menulis 3 kanji keseharian: 毎 朝 夜',
    ],
    warmup=[
        fill('たんじょうびは何月ですか', '何月', lead='Lengkapi:', hint='bulan apa'),
        fill('私ははたちです', 'はたち', lead='Lengkapi:', hint='dua puluh tahun'),
        fill('八時にばんごはんを食べます', 'に', lead='Isi partikel:', hint='jam delapan'),
    ],
    vocab=[
        ('Bagian hari dan rutinitas', ['morning-t', 'noon', 'night', 'every-day', 'every-morning', 'every-night']),
        ('Bangun, tidur, dan salam', ['wake-v', 'wake-masu', 'sleep-v', 'sleep-masu', 'good-night']),
    ],
    trace=['every-day', 'every-morning', 'wake-masu', 'sleep-masu'],
    trace_extra={'every-day': 1, 'wake-masu': 1},
    spell=['morning-t', 'noon', 'night', 'good-night'],
    patterns=[
        Pattern(
            'freq',
            '毎朝、まいばん＋Vます: menceritakan kebiasaan rutin',
            '毎朝 / まいばん / 毎日 (tanpa に) + (jam + に) + Vます',
            examples=['毎朝六時に起きます', '毎朝コーヒーを飲みます', 'まいばん十時に寝ます', '昼にカレーを食べます'],
            body='Kata kebiasaan seperti *毎朝* (setiap pagi), *まいばん* (setiap malam), dan *毎日* (setiap hari) ditaruh '
                 'di awal kalimat *tanpa partikel に*. Kalau kamu mau menambahkan jam pastinya, letakkan jam + *に* sesudah '
                 'kata kebiasaan itu: *毎朝六時に起きます* ("setiap pagi bangun jam enam"). '
                 'Kata *昼* (siang) boleh memakai *に*: *昼にカレーを食べます*.',
            tips=[
                'Jangan menambahkan に di belakang 毎朝 atau まいばん: ✗{毎朝に起きます} → 毎朝六時に起きます.',
                'Perhatikan bentuk sopan dari おきる adalah 起きます, dan dari ねる adalah 寝ます.',
            ],
            exercise=[
                fill('毎朝六時に起きます', '毎朝', hint='setiap pagi'),
                fill('まいばん十時に寝ます', 'に', hint='pada jam sepuluh'),
                fill('毎朝コーヒーを飲みます', '飲みます', hint='minum'),
                order('毎朝六時に起きます', ['毎朝', '六時', 'に', '起きます']),
                write('Tulis: "Setiap malam saya tidur jam sepuluh."', 'まいばん十時に寝ます'),
            ],
        ),
    ],
    kanji_words={
        '毎': [('毎日', 'まいにち', 'setiap hari'), ('毎朝', 'まいあさ', 'setiap pagi')],
        '朝': [('朝', 'あさ', 'pagi'), ('毎朝', 'まいあさ', 'setiap pagi')],
        '夜': [('夜', 'よる', 'malam')],
    },
    kanji_extra=1,
    dialog={
        'title': 'Rutinitas pagi dan malam',
        'intro': 'Tanaka dan Rina saling berbagi kebiasaan bangun, makan, minum kopi, dan tidur setiap hari.',
        'lines': [
            ('Tanaka', '毎朝六時に起きます'),
            ('Rina', '毎朝コーヒーを飲みます'),
            ('Tanaka', '父は毎朝コーヒーを飲みます'),
            ('Rina', '昼にカレーを食べます'),
            ('Tanaka', 'まいばん魚を食べます'),
            ('Rina', 'まいばん十時に寝ます'),
        ],
        'questions': [
            ask('Jam berapa Tanaka bangun setiap pagi?', 'Jam enam pagi (毎朝六時に起きます).'),
            ask('Siapa saja yang minum kopi setiap pagi?', 'Rina dan ayah Tanaka (父は毎朝コーヒーを飲みます).'),
            ask('Jam berapa Rina tidur setiap malam?', 'Jam sepuluh malam (まいばん十時に寝ます).'),
        ],
    },
    culture=[
        (
            'おやすみなさい sebelum tidur',
            'Di rumah atau asrama Jepang, anggota keluarga saling mengucap おやすみなさい sebelum masuk kamar tidur. '
            'Kata ini sopan sekaligus hangat, sedangkan ke teman dekat sering disingkat jadi おやすみ.',
        ),
        (
            'Bedanya よる dan ばん',
            'よる (夜) dipakai untuk menyebut waktu malam secara umum, sedangkan ばん muncul di gabungan seperti '
            'こんばん (malam ini), まいばん (setiap malam), dan ばんごはん (makan malam).',
        ),
    ],
    final=[
        read('毎朝六時に起きます'),
        read('昼にカレーを食べます'),
        write('Tulis: "Setiap pagi saya minum kopi."', '毎朝コーヒーを飲みます'),
        kanji_write(('まいにち', '毎日'), ('あさ', '朝'), ('よる', '夜')),
    ],
    can=[
        'menceritakan kebiasaan harian dengan 毎日, 毎朝, dan まいばん',
        'menggunakan 起きます dan 寝ます dengan jam yang tepat',
        'meletakkan kata kebiasaan di depan kalimat tanpa partikel に',
        'membaca dan menulis kanji 毎 朝 夜',
    ],
    minutes=35,
)
