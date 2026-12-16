from bukukit import Book, Pattern, ask, fill, order, read, write

BOOK = Book(
    'paw-22',
    series='Fukuoka · Tahap 11 · Tawaran dan cerita',
    goals=[
        'mengubah kata kerja sopan ます menjadi bentuk lampau ました ("sudah dilakukan")',
        'menceritakan kegiatan yang sudah dilakukan kemarin memakai きのう + Vました',
        'mengenal kosakata wisata, foto, hotel, dan oleh-oleh (おみやげ)',
        'menyusun cerita singkat tentang perjalanan dan kegiatan kemarin',
    ],
    warmup=[
        fill('駅で会いましょうか', '会いましょうか', lead='Lengkapi:', hint='bagaimana kalau bertemu?'),
        fill('パンとたまごを食べます', 'と', lead='Isi partikel:', hint='roti dan telur'),
        fill('コーヒーかジュースを飲みます', 'か', lead='Isi partikel:', hint='kopi atau jus'),
    ],
    vocab=[
        ('Wisata dan tempat', ['travel', 'foreign', 'airport', 'hotel', 'photo', 'souvenir']),
        ('Kata kerja dasar', ['stay-v', 'take-photo', 'send-v', 'make-v']),
        ('Bentuk lampau ました', ['go-mashita', 'eat-mashita', 'buy-mashita', 'take-mashita', 'stay-mashita', 'make-mashita', 'send-mashita', 'travel-mashita']),
    ],
    trace=['go-mashita', 'eat-mashita', 'souvenir', 'photo'],
    trace_extra={'go-mashita': 1, 'souvenir': 1},
    spell=['airport', 'travel', 'buy-mashita', 'make-mashita'],
    patterns=[
        Pattern(
            'mashita',
            'Vました: menceritakan kegiatan yang sudah terjadi',
            '(きのう) + keterangan / objek + kata kerja ました',
            examples=['きのう空港に行きました', 'きのうラーメンを食べました', 'おみやげを買いました', 'ホテルにとまりました', 'カレーを作りました'],
            body='Untuk menceritakan kegiatan yang *sudah selesai dilakukan*, cukup ganti akhiran *ます* menjadi *ました*. '
                 'Polanya seragam untuk semua kata kerja: *行きます → 行きました* (sudah pergi), *食べます → 食べました* '
                 '(sudah makan), *買います → 買いました* (sudah membeli), dan *つくる → 作りました* (sudah membuat). '
                 'Sama seperti 今日 dan 明日, kata *きのう* (kemarin) tidak memakai partikel に.',
            tips=[
                'Semua kata kerja sopan lampau berakhir ました: jangan menambah です di belakangnya (✗{行きましたです} → 行きました).',
                'Perhatikan dua kata yang bunyinya sama とまる: di Paw 19 artinya "berhenti" (bus), di Paw 22 artinya "menginap" (ホテルにとまりました).',
            ],
            exercise=[
                fill('きのう空港に行きました', '行きました', hint='pergi (lampau)'),
                fill('きのうラーメンを食べました', '食べました', hint='makan (lampau)'),
                fill('ホテルにとまりました', 'に', hint='di (tempat menginap)'),
                order('おみやげを買いました', ['おみやげ', 'を', '買いました']),
                write('Tulis: "Saya mengambil foto."', '写真をとりました'),
            ],
        ),
    ],
    kanji_words={},
    dialog={
        'title': 'Cerita perjalanan kemarin',
        'intro': 'Rina menceritakan kegiatannya kemarin saat berwisata kepada Tanaka.',
        'lines': [
            ('Rina', 'きのう空港に行きました'),
            ('Tanaka', 'ひこうきでにほんに行きます'),
            ('Rina', 'ホテルにとまりました'),
            ('Rina', 'きのうラーメンを食べました'),
            ('Rina', 'おみやげを買いました'),
            ('Tanaka', 'カレーを作りました'),
        ],
        'questions': [
            ask('Ke mana Rina pergi kemarin dan di mana ia menginap?', 'Rina pergi ke bandara (空港) dan menginap di hotel (ホテル).'),
            ask('Apa yang dimakan dan dibeli Rina?', 'Rina makan ramen (ラーメン) dan membeli oleh-oleh (おみやげ).'),
            ask('Apa yang sudah dibuat Tanaka?', 'Tanaka sudah membuat kari (カレーを作りました).'),
        ],
    },
    culture=[
        (
            'Budaya oleh-oleh おみやげ',
            'Saat pulang dari perjalanan wisata (*りょこう*), orang Jepang hampir selalu membawa おみやげ, biasanya '
            'berupa kue khas daerah yang dikemas satuan kecil agar mudah dibagikan ke teman kelas, tetangga, atau rekan kerja.',
        ),
        (
            'Menulis ulang bentuk ます → ました',
            'Kelebihan bahasa Jepang adalah bentuk lampau sopan *ました* tidak punya pengecualian sama sekali: begitu kamu '
            'tahu bentuk ます sebuah kata kerja, kamu langsung tahu bentuk lampaunya.',
        ),
    ],
    final=[
        read('きのう空港に行きました'),
        read('おみやげを買いました'),
        write('Tulis: "Saya membuat kari."', 'カレーを作りました'),
        write('Tulis: "Kemarin saya makan ramen."', 'きのうラーメンを食べました'),
    ],
    can=[
        'mengubah kata kerja ます menjadi bentuk lampau ました',
        'menceritakan kegiatan kemarin memakai きのう tanpa partikel に',
        'menggunakan kosakata perjalanan seperti 空港, ホテル, しゃしん, dan おみやげ',
        'memahami empat bentuk dasar ます: ます, ません, ましょう, dan ました',
    ],
    minutes=35,
)
