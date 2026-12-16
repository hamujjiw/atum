from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-50',
    series='Okayama · Tahap 1 · Tiba dan minta tolong',
    goals=[
        'membuka pertanyaan atau permintaan secara halus dengan 〜んですが、〜',
        'menyatakan kemampuan melakukan sesuatu memakai bentuk potensial V(potensial)ます dan partikel が',
        'menyebut hal-hal yang bisa dilakukan seperti membaca huruf, memasak, dan bermain musik',
        'membaca dan menulis 4 kanji: 乗 降 作 料',
    ],
    warmup=[
        fill('岡山ははじめてなんです', 'なんです', lead='Lengkapi:', hint='pertama kali'),
        fill('どうしたんですか', 'んですか', lead='Lengkapi:', hint='ada apa?'),
        order('おなかが空いたんです', ['おなか', 'が', '空いた', 'んです']),
    ],
    vocab=[
        ('Bertanya di stasiun', ['ekiin', 'sou-adv', 'noritai', 'oritai', 'oshiete-kudasai']),
        ('Bisa makan dan membaca', ['taberaremasu', 'taberaremasen', 'yomemasu', 'yomemasen']),
        ('Keahlian lainnya', ['tsukuremasu', 'oyogemasu', 'utaemasu', 'hikemasu']),
    ],
    trace=['ekiin', 'yomemasu'],
    spell=['noritai', 'oritai', 'tsukuremasu'],
    patterns=[
        Pattern(
            'ndesuga',
            '〜んですが、〜: membuka pertanyaan atau permintaan dengan halus',
            'keadaan / keinginan (bentuk biasa) + んですが、 + pertanyaan / permintaan',
            examples=[
                '後楽園へ行きたいんですが、乗り場はどこですか',
            ],
            body='Sebelum langsung bertanya atau meminta tolong kepada orang yang belum dikenal, berikan dulu latar '
                 'belakangnya dengan *〜んですが、* ("Begini, saya ingin..., jadi..."). Kalimat pembuka ini membuat '
                 'permintaan terdengar jauh lebih sopan di stasiun maupun di toko.',
            tips=[
                'が di akhir 〜んですが bukan berarti "tetapi" yang keras, melainkan penyambung halus sebelum masuk ke inti permintaan.',
                'Setelah 〜んですが、 kamu bisa menyambung pertanyaan (乗り場はどこですか) atau permintaan (ちずをおしえてください).',
            ],
            exercise=[
                fill('後楽園へ行きたいんですが、乗り場はどこですか', 'んですが', hint='pembuka halus'),
                order('後楽園へ行きたいんですが、乗り場はどこですか', ['後楽園', 'へ', '行きたい', 'んですが、', '乗り場', 'は', 'どこ', 'ですか']),
                write('Tulis: "Saya tersesat di jalan, tolong tunjukkan di peta."', '道にまよったんですが、ちずをおしえてください'),
            ],
        ),
        Pattern(
            'kanou',
            'V(potensial)ます・Nが〜: menyatakan "bisa melakukan ..."',
            'objek + が + V(potensial)ます',
            examples=[
                'かんじが少し読めます',
                'ひらがなとカタカナが読めます',
                'ピアノがひけます',
            ],
            body='Bentuk potensial menyatakan kemampuan. Untuk kata kerja golongan I, bunyi *i* sebelum ます berubah '
                 'menjadi *e* (*読みます → 読めます*, *作る → 作れます*, *ひきます → ひけます*). Untuk golongan II, '
                 'ganti ます menjadi *られます* (*食べます → 食べられます*). Objeknya ditandai dengan partikel *が*.',
            tips=[
                'Objek pada bentuk potensial umumnya memakai が (ピアノがひけます), bukan ✗{ピアノをひけます}.',
                'Kalau membandingkan atau memberi penekanan topik ("kalau daging ayam dan sapi, bisa"), が bisa diganti は: とりにくとぎゅうにくは食べられます.',
            ],
            exercise=[
                fill('かんじが少し読めます', '読めます', hint='bisa membaca'),
                order('ピアノがひけます', ['ピアノ', 'が', 'ひけます']),
                write('Tulis: "Saya bisa membaca hiragana dan katakana."', 'ひらがなとカタカナが読めます'),
            ],
        ),
    ],
    kanji_words={
        '乗': [('乗る', 'のる', 'naik kendaraan'), ('乗ります', 'のります', 'naik (sopan)')],
        '降': [('降りる', 'おりる', 'turun kendaraan'), ('降ります', 'おります', 'turun (sopan)')],
        '作': [('作る', 'つくる', 'membuat'), ('作りました', 'つくりました', 'membuat (lampau)')],
        '料': [('料', 'りょう', 'bahan / biaya (dalam りょうり)')],
    },
    dialog={
        'title': 'Bertanya arah ke Korakuen di Stasiun Okayama',
        'intro': 'Rina bertanya kepada Tanaka tentang tempat naik bus ke Korakuen dan mengobrol soal kemampuan membaca huruf Jepang.',
        'lines': [
            ('Rina', '後楽園へ行きたいんですが、乗り場はどこですか'),
            ('Tanaka', 'どうしたんですか'),
            ('Rina', 'かんじが少し読めます'),
            ('Rina', 'ひらがなとカタカナが読めます'),
            ('Tanaka', 'そうなんですか'),
            ('Rina', 'そうなんです'),
        ],
        'questions': [
            ask('Ke mana Rina ingin pergi?', 'Ke Korakuen (後楽園へ行きたいんです).'),
            ask('Huruf Jepang apa saja yang sudah bisa dibaca Rina?', 'Hiragana, katakana, dan sedikit kanji.'),
            ask('Ungkapan apa yang dipakai Tanaka untuk merespons dengan hangat?', 'そうなんですか ("Oh, begitu ya?").'),
        ],
    },
    culture=[
        (
            'Bertanya kepada えきいん di stasiun Jepang',
            'Petugas stasiun (えきいん) di dekat pintu tiket biasanya siap membantu penunjuk peron atau halte bus. '
            'Membuka kalimat dengan 〜んですが membuat mereka langsung menangkap tujuanmu dengan nyaman.',
        ),
        (
            'Trem Okaden dan bus menuju pusat Okayama',
            'Di depan Stasiun Okayama terdapat halte bus dan jalur trem listrik (Okaden) yang unik karena sebagian '
            'keretanya bertema kucing dan karakter lokal. Mengetahui cara naik (乗る) dan turun (降りる) sangat berguna.',
        ),
    ],
    final=[
        read('後楽園へ行きたいんですが、乗り場はどこですか'),
        read('ひらがなとカタカナが読めます'),
        write('Tulis: "Kalau daging ayam dan sapi, saya bisa makan."', 'とりにくとぎゅうにくは食べられます'),
        kanji_write(('のる', '乗る'), ('おりる', '降りる'), ('つくる', '作る')),
    ],
    can=[
        'membuka pertanyaan atau permintaan secara halus dengan 〜んですが、〜',
        'mengubah kata kerja ke bentuk potensial dan memakai partikel が',
        'membaca dan menulis kanji 乗 降 作 料',
    ],
)
