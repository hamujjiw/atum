from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-124',
    series='Kyoto · Tahap 2 · Rumah kayu',
    goals=[
        'menyatakan fokus atau titik pusat suatu tempat/kegiatan memakai Nをちゅうしんに',
        'menyebut contoh utama dari sekumpulan hal sejenis dengan Nをはじめ',
        'mengenal kosakata kuil Kiyomizudera, Arashiyama, budaya, dan penelitian',
        'membaca dan menulis 5 kanji N3: 文 化 研 究 記',
    ],
    warmup=[
        fill('説明書を読んでからでないと使えません', 'からでないと', lead='Lengkapi:', hint='kalau belum'),
        fill('友達が来てくれたので待たずにすみました', '待たずに', lead='Lengkapi:', hint='tanpa menunggu'),
        fill('大家さんがいますからかぎをかけずにすみます', 'かぎ', lead='Lengkapi:', hint='kunci'),
    ],
    vocab=[
        ('Wisata bersejarah Kyoto', ['kiyomizudera', 'arashiyama', 'kinen', 'shuumatsu', 'kako', 'genzai', 'kodai', 'hozon']),
        ('Budaya dan kajian', ['bunka', 'kenkyuu', 'osake', 'engeki', 'haiyuu', 'kantoku']),
    ],
    trace=['bunka', 'kinen'],
    spell=['kenkyuu', 'shuumatsu'],
    patterns=[
        Pattern(
            'wo-chuushin-ni',
            'Nをちゅうしんに: berpusat / berfokus pada N',
            'N + をちゅうしんに + kegiatan / sebaran',
            examples=['きよみずでらをちゅうしんに歩きます', '京都の歴史をちゅうしんに勉強しています'],
            body='Gunakan *Nをちゅうしんに* untuk menandai titik pusat secara geografis ("di sekitar kuil") maupun fokus utama suatu kajian atau pembicaraan ("berfokus pada budaya Jepang").',
            tips=[
                'Partikel di depan ちゅうしんに adalah を (きよみずでらをちゅうしんに), bukan ✗{きよみずでらにちゅうしんに}.',
            ],
            exercise=[
                fill('京都の歴史をちゅうしんに勉強しています', 'をちゅうしんに', hint='berfokus pada'),
                order('きよみずでらをちゅうしんに歩きます', ['きよみずでらを', 'ちゅうしんに', '歩きます']),
                write('Tulis: "Saya meneliti dengan fokus pada budaya Jepang."', 'にほんの文化をちゅうしんに研究をします'),
            ],
        ),
        Pattern(
            'wo-hajime',
            'Nをはじめ: mulai dari N (sebagai contoh utama)',
            'N (contoh utama) + をはじめ + kelompok hal sejenis',
            examples=['あらしやまをはじめきれいな所が多いです'],
            body='Pakai *Nをはじめ* untuk mengangkat satu contoh paling terkenal atau paling mewakili dari banyak hal lain dalam kategori yang sama ("mulai dari Arashiyama, banyak tempat indah lainnya").',
            tips=[
                'N di depan をはじめ harus berupa contoh yang paling menonjol atau mewakili, bukan contoh kecil yang kurang dikenal.',
            ],
            exercise=[
                fill('あらしやまをはじめきれいな所が多いです', 'をはじめ', hint='mulai dari'),
                order('あらしやまをはじめきれいな所が多いです', ['あらしやまを', 'はじめ', 'きれいな所が', '多いです']),
                write('Tulis: "Banyak tempat indah, mulai dari Arashiyama."', 'あらしやまをはじめきれいな所が多いです'),
            ],
        ),
    ],
    kanji_words={
        '文': [('文化', 'ぶんか', 'budaya')],
        '化': [('文化', 'ぶんか', 'budaya')],
        '研': [('研究', 'けんきゅう', 'penelitian')],
        '究': [('研究', 'けんきゅう', 'penelitian')],
        '記': [('記念', 'きねん', 'kenangan, peringatan')],
    },
    dialog={
        'title': 'Merencanakan wisata akhir pekan di Kyoto',
        'intro': 'Sato dan Rina menyusun rencana jalan-jalan akhir pekan berkeliling kuil dan kawasan wisata di Kyoto.',
        'lines': [
            ('Sato', 'あらしやまをはじめきれいな所が多いです'),
            ('Rina', 'きよみずでらをちゅうしんに歩きます'),
            ('Sato', 'きんかくじをはじめ有名なお寺に行きました'),
            ('Rina', '京都の歴史をちゅうしんに勉強しています'),
        ],
        'questions': [
            ask('Kawasan wisata mana yang dijadikan fokus jalan-jalan Rina?', 'Kawasan sekitar Kiyomizudera (きよみずでら).'),
            ask('Tempat indah mana yang disebut Sato sebagai contoh utama di Kyoto?', 'Arashiyama (あらしやま).'),
        ],
    },
    culture=[
        (
            'Panggung kayu きよみずでら tanpa paku',
            'きよみずでら (Kiyomizudera) di lereng timur Kyoto terkenal dengan panggung kayu raksasa yang dibangun menggunakan teknik sambungan kayu tradisional tanpa paku logam, menghadap lembah pepohonan yang memukau setiap musim.',
        ),
        (
            'Hutan bambu dan Jembatan Togetsukyo di あらしやま',
            'あらしやま di sisi barat Kyoto menjadi tempat wisata favorit sejak zaman bangsawan Heian, terkenal dengan jalan setapak hutan bambu, perahu sungai, dan pemandangan pegunungan.',
        ),
    ],
    final=[
        read('きよみずでらをちゅうしんに歩きます'),
        read('あらしやまをはじめきれいな所が多いです'),
        write('Tulis: "Saya belajar dengan fokus pada sejarah Kyoto."', '京都の歴史をちゅうしんに勉強しています'),
        kanji_write(('ぶんか', '文化'), ('ぶんか', '文化'), ('けんきゅう', '研究'), ('けんきゅう', '研究'), ('きねん', '記念')),
    ],
    can=[
        'menandai pusat lokasi atau topik utama memakai Nをちゅうしんに',
        'menyebut contoh perwakilan utama memakai Nをはじめ',
        'membaca dan menulis kanji 文 化 研 究 記',
    ],
)
