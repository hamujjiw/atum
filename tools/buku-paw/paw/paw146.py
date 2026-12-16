from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-146',
    series='Nagoya · Tahap 1 · Tiba di Nagoya',
    goals=[
        'menyatakan kejadian sial yang terjadi tepat di saat tertentu ("justru saat ...") memakai Nにかぎって',
        'menyatakan cakupan luas ("bukan hanya N, tapi juga ...") dengan Nにかぎらず',
        'mengenal kosakata Kastil Nagoya, shachihoko, dan tingkatan',
        'membaca dan menulis 5 kanji N3: 程 限 鉄 吸 髪',
    ],
    warmup=[
        fill('名古屋の駅は開発にともなって大きくなりました', 'にともなって', lead='Lengkapi:', hint='seiring'),
        fill('ねんれいにおうじて料金が変わります', 'におうじて', lead='Lengkapi:', hint='sesuai'),
        fill('愛知県の人口は開発にともなって増えました', '人口', lead='Lengkapi:', hint='penduduk'),
    ],
    vocab=[
        ('Situasi dan tingkat', ['isoideiru', 'teido', 'kokkyou', 'kokuseki', 'zairyuu', 'imin', 'touroku']),
        ('Ikon Nagoya', ['shachihoko', 'nagoyajou', 'kokusai', 'kokumin', 'kibo', 'chuuou']),
    ],
    trace=['teido', 'nagoyajou'],
    spell=['shachihoko', 'isoideiru'],
    patterns=[
        Pattern(
            'ni-kagitte',
            'Nにかぎって: justru hanya saat N (biasanya kejadian sial)',
            'N (hari / saat) + にかぎって + kejadian sial tak terduga',
            examples=['急いでいるひにかぎって電車が遅れました', 'かさを忘れたひにかぎって雨が降る'],
            body='Gunakan *Nにかぎって* untuk mengeluhkan kejadian kurang beruntung yang seakan-akan sengaja muncul tepat di hari atau saat yang tidak diinginkan ("justru pas buru-buru, kereta telat", "justru pas lupa payung, hujan turun").',
            tips=[
                'Perhatikan bedanya: にかぎって ("justru di saat itu saja") vs にかぎらず ("tidak terbatas pada itu saja / bukan hanya").',
            ],
            exercise=[
                fill('急いでいるひにかぎって電車が遅れました', 'にかぎって', hint='justru di hari'),
                order('かさを忘れたひにかぎって雨が降る', ['かさを忘れたひ', 'にかぎって', '雨が', '降る']),
                write('Tulis: "Justru di hari ujian, saya kesiangan."', 'テストのひにかぎってねぼうしてしまいます'),
            ],
        ),
        Pattern(
            'ni-kagirazu',
            'Nにかぎらず: tidak terbatas pada N / bukan hanya N',
            'N + にかぎらず + N lain + も',
            examples=['名古屋城はにほんじんにかぎらず外国人にも人気があります', 'しゃちほこは名古屋城にかぎらず他のお城にもあります'],
            body='Pola *Nにかぎらず* berasal dari bentuk negatif kata kerja membatasi, artinya "bukan hanya terbatas pada N, melainkan berlaku luas juga untuk yang lain". Gaya bahasanya rapi dan resmi.',
            tips=[
                'Nにかぎらず menempel langsung pada kata benda (にほんじんにかぎらず, 名古屋城にかぎらず) dan selalu diikuti も di klausa lanjutan.',
            ],
            exercise=[
                fill('名古屋城はにほんじんにかぎらず外国人にも人気があります', 'にかぎらず', hint='bukan hanya'),
                order('しゃちほこは名古屋城にかぎらず他のお城にもあります', ['しゃちほこは', '名古屋城にかぎらず', '他のお城にも', 'あります']),
                write('Tulis: "Kastil Nagoya populer bukan hanya bagi orang Jepang, tapi juga orang asing."', '名古屋城はにほんじんにかぎらず外国人にも人気があります'),
            ],
        ),
    ],
    kanji_words={
        '程': [('程度', 'ていど', 'tingkat, kadar')],
        '限': [('制限', 'せいげん', 'batasan')],
        '鉄': [('地下鉄', 'ちかてつ', 'kereta bawah tanah')],
        '吸': [('吸わない', 'すわない', 'tidak mengisap')],
        '髪': [('髪', 'かみ', 'rambut')],
    },
    dialog={
        'title': 'Hari sial dan rencana ke Kastil Nagoya',
        'intro': 'Kenji dan Yuki saling mengeluh soal hari sial, lalu Yuki menyemangatinya dengan cerita tentang Kastil Nagoya.',
        'lines': [
            ('Kenji', '急いでいるひにかぎって電車が遅れました'),
            ('Yuki', 'かさを忘れたひにかぎって雨が降る'),
            ('Kenji', 'テストのひにかぎってねぼうしてしまいます'),
            ('Yuki', '明日晴れるといいですね'),
            ('Yuki', '名古屋城はにほんじんにかぎらず外国人にも人気があります'),
        ],
        'questions': [
            ask('Kejadian sial apa saja yang diceritakan Kenji dan Yuki dengan 〜にかぎって?', 'Kereta telat pas buru-buru, hujan pas lupa payung, dan kesiangan pas hari ujian.'),
            ask('Bagi siapa saja Kastil Nagoya populer menurut Yuki?', 'Bukan hanya bagi orang Jepang, tetapi juga orang asing (にほんじんにかぎらず外国人にも人気があります).'),
        ],
    },
    culture=[
        (
            'Sepasang しゃちほこ emas di atap 名古屋城',
            'しゃちほこ adalah makhluk mitologi berkepala harimau dan bertubuh ikan yang dipasang di bubungan atap kastil Jepang sebagai simbol penolak kebakaran. Sepasang しゃちほこ berlapis emas di 名古屋城 adalah ikon paling terkenal kota Nagoya.',
        ),
        (
            'Jaringan 地下鉄 Nagoya yang rapi',
            'Untuk berkeliling pusat kota Nagoya menuju Kastil Nagoya, Sakae, maupun Osu, 地下鉄 (kereta bawah tanah) seperti Jalur Meijo yang berbentuk lingkaran sangat praktis dan mudah dipahami pendatang.',
        ),
    ],
    final=[
        read('かさを忘れたひにかぎって雨が降る'),
        read('名古屋城はにほんじんにかぎらず外国人にも人気があります'),
        write('Tulis: "Justru di hari saya buru-buru, keretanya terlambat."', '急いでいるひにかぎって電車が遅れました'),
        kanji_write(('ていど', '程度'), ('せいげん', '制限'), ('ちかてつ', '地下鉄'), ('すわない', '吸わない'), ('かみ', '髪')),
    ],
    can=[
        'mengeluhkan kejadian sial tepat di momen tertentu memakai Nにかぎって',
        'menyatakan cakupan luas tanpa batas pada satu hal memakai Nにかぎらず',
        'membaca dan menulis kanji 程 限 鉄 吸 髪',
    ],
)
