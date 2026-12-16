from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-05',
    series='Fukuoka · Tahap 3 · Satuan dan pesan makan',
    goals=[
        'memilih satuan hitung sesuai bentuk benda seperti まい dan 本',
        'mengingat perubahan bunyi pada 一本 (いっぽん) dan 三本 (さんぼん)',
        'menghitung orang dengan 一人 (ひとり), 二人 (ふたり), dan 〜人 (にん)',
        'membaca dan menulis 4 kanji angka lanjutan: 五 六 七 八',
    ],
    warmup=[
        fill('はこはいくつですか', 'いくつ', lead='Lengkapi:', hint='berapa buah'),
        fill('はこは三つです', '三つ', lead='Lengkapi:', hint='tiga buah'),
        fill('コップは二つです', '二つ', lead='Lengkapi:', hint='dua buah'),
    ],
    vocab=[
        ('Satuan bentuk benda', ['mai', 'hon-counter', 'ippon', 'sanbon', 'ko', 'dai', 'hiki', 'hai-counter', 'satsu']),
        ('Hitung orang', ['nin', 'hitori', 'futari']),
        ('Angka besar dan jumlah', ['hundred', 'thousand', 'ten-thousand', 'half', 'many', 'little', 'gram']),
    ],
    trace=['ippon', 'sanbon', 'hitori'],
    trace_extra={'hitori': 1},
    spell=['futari', 'hundred', 'thousand', 'many'],
    patterns=[
        Pattern(
            'counter',
            '〜まい・〜本: satuan sesuai bentuk benda',
            'benda + は + angka + まい / 本 + です',
            examples=['かみは二まいです', 'ペンは一本です', 'えんぴつは三本です'],
            body='Bahasa Jepang memakai satuan hitung sesuai bentuk bendanya. Benda tipis seperti kertas memakai *まい* '
                 '(*二まい* = dua lembar), sedangkan benda panjang seperti pena atau pensil memakai *本* (ほん). '
                 'Perhatikan perubahan bunyi pada angka tertentu: 1 batang adalah *いっぽん* (一本) dan 3 batang adalah *さんぼん* (三本).',
            tips=[
                '1 batang pena adalah いっぽん (一本), bukan ✗{いちほん}. 3 batang adalah さんぼん (三本), bukan ✗{さんほん}.',
                'Kanji 本 bisa berarti "buku" (ほん) sekaligus satuan benda panjang (一本, 三本).',
            ],
            exercise=[
                fill('かみは二まいです', '二まい', hint='dua lembar'),
                fill('ペンは一本です', '一本', hint='satu batang'),
                order('えんぴつは三本です', ['えんぴつ', 'は', '三本', 'です']),
                write('Tulis: "Kertasnya dua lembar."', 'かみは二まいです'),
            ],
        ),
        Pattern(
            'people',
            '一人・二人・〜人: menghitung orang',
            'orang + は + 一人 / 二人 / 〜人 + です',
            examples=['先生は一人です', '学生は二人です', '友だちは三人です'],
            body='Untuk menghitung orang, 1 orang dan 2 orang punya bacaan khusus: *ひとり* (一人) dan *ふたり* (二人). '
                 'Mulai dari 3 orang ke atas, cukup angka + *にん* (人), misalnya *さんにん* (三人).',
            tips=[
                'Jangan bilang ✗{いちにん} atau ✗{ににん} untuk 1 dan 2 orang: selalu ひとり (一人) dan ふたり (二人).',
            ],
            exercise=[
                fill('先生は一人です', '一人', hint='satu orang'),
                fill('学生は二人です', '二人', hint='dua orang'),
                order('友だちは三人です', ['友だち', 'は', '三人', 'です']),
                write('Tulis: "Temannya dua orang."', '友だちは二人です'),
            ],
        ),
    ],
    kanji_words={
        '五': [('五', 'ご', 'lima'), ('五つ', 'いつつ', 'lima buah')],
        '六': [('六', 'ろく', 'enam'), ('六つ', 'むっつ', 'enam buah')],
        '七': [('七', 'なな', 'tujuh'), ('七つ', 'ななつ', 'tujuh buah')],
        '八': [('八', 'はち', 'delapan'), ('八つ', 'やっつ', 'delapan buah')],
    },
    kanji_extra=1,
    dialog={
        'title': 'Membagi alat tulis di kelas',
        'intro': 'Rina dan Tanaka mengecek kertas, alat tulis, dan jumlah peserta sebelum kerja kelompok.',
        'lines': [
            ('Tanaka', 'かみは二まいです'),
            ('Rina', 'ペンは一本です'),
            ('Tanaka', 'えんぴつは三本です'),
            ('Rina', '先生は一人です'),
            ('Tanaka', '学生は二人です'),
            ('Rina', '友だちは三人です'),
        ],
        'questions': [
            ask('Berapa lembar kertas dan berapa batang pensil yang ada?', 'Dua lembar kertas dan tiga batang pensil.'),
            ask('Kenapa kertas memakai まい sedangkan pensil memakai 本?', 'まい dipakai untuk benda tipis dan datar, sedangkan 本 untuk benda panjang.'),
            ask('Bagaimana cara membaca 一人 dan 二人 saat menghitung orang?', '一人 dibaca ひとり dan 二人 dibaca ふたり.'),
        ],
    },
    culture=[
        (
            'Satuan hitung yang paling sering dipakai',
            'Selain まい (tipis) dan 本 (panjang), kamu akan sering melihat こ untuk benda kecil bulat, だい untuk mesin '
            'atau kendaraan, ひき untuk hewan kecil, はい untuk gelas/mangkuk, dan さつ untuk buku.',
        ),
        (
            'Angka まん (10.000) sebagai patokan besar',
            'Kalau bahasa Indonesia mengelompokkan angka besar per ribuan, bahasa Jepang mengelompokkannya per 10.000 (*まん*). '
            'Konsep ini nanti sangat membantu saat membaca harga di toko Jepang.',
        ),
    ],
    final=[
        read('えんぴつは三本です'),
        read('友だちは三人です'),
        write('Tulis: "Penanya satu batang."', 'ペンは一本です'),
        kanji_write(('ご', '五'), ('ろく', '六'), ('なな', '七'), ('はち', '八')),
    ],
    can=[
        'memakai まい untuk benda tipis dan 本 (いっぽん, さんぼん) untuk benda panjang',
        'menghitung orang dengan 一人, 二人, dan 〜人',
        'mengenal satuan hitung umum dan angka besar seperti ひゃく, せん, dan まん',
        'membaca dan menulis kanji 五 六 七 八',
    ],
    minutes=40,
)
