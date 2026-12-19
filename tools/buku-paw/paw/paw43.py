from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-43',
    series='Hiroshima · Tahap 10 · Bentuk biasa dan penjelas',
    goals=[
        'menggunakan bentuk biasa kata kerja (kamus, ない, た) saat mengobrol santai',
        'menggunakan bentuk biasa kata sifat い, sifat な, dan kata benda (だ・だった・じゃない)',
        'bertanya jawab secara santai tanpa か dengan うん dan ううん',
        'membaca dan menulis kanji 手',
    ],
    warmup=[
        fill('ばんごはんを食べてから、薬を飲みます', '食べてから', lead='Lengkapi:', hint='setelah makan'),
        fill('春はあたたかくなります', 'あたたかく', lead='Lengkapi:', hint='menjadi hangat'),
    ],
    vocab=[
        ('Obrolan santai dan warung', ['hand', 'yatai', 'plushie', 'cute', 'awesome', 'again-adv', 'later-adv', 'cas-yes', 'cas-no']),
        ('Bentuk biasa kata kerja', ['watch-ta', 'buy-ta', 'drink-ta', 'speak-ta', 'do-ta', 'come-nai', 'come-ta']),
        ('Bentuk biasa sifat dan kopula', ['copula-da', 'copula-datta', 'copula-janai', 'was-interesting', 'was-tasty', 'not-busy', 'not-free']),
    ],
    trace=['yatai', 'cute'],
    spell=['awesome', 'later-adv', 'cas-yes'],
    patterns=[
        Pattern(
            'futsuu-v',
            'Bentuk biasa kata kerja: gaya santai bersama teman dekat',
            'positif: bentuk kamus · negatif: Vない · lampau: Vた',
            examples=[
                'かわいいぬいぐるみを買った',
                'ううん、来ない',
            ],
            body='Dengan teman akrab atau keluarga, akhiran ます diganti *bentuk biasa* (kamus, Vない, Vた seperti '
                 '*かった*, *のんだ*, *はなした*, *した*, *こない*). Partikel *よ* atau *ね* membuat nada tetap hangat.',
            tips=[
                'Pakai bentuk biasa hanya kepada teman akrab atau keluarga; kepada guru/atasan tetap pakai です/ます.',
            ],
            exercise=[
                fill('かわいいぬいぐるみを買った', '買った', hint='beli (lampau biasa)'),
                write('Tulis: "Mengobrol dengan teman."', '友だちと話した'),
            ],
        ),
        Pattern(
            'futsuu-adj',
            'Bentuk biasa sifat dan benda: lepas です, pakai だ・だった・じゃない',
            'sifat い: lepas です · sifat な / kata benda: だ / じゃない / だった',
            examples=[
                'きのうのラーメンは美味しかった',
                'きのうは雨だった',
            ],
            body='Sifat *い* cukup lepas です (*かわいい*, *おいしかった*, *いそがしくない*). Sifat *な* dan benda '
                 'memakai *だ*, *じゃない*, dan *だった*.',
            tips=[
                'Jangan tempel だ di belakang sifat い: bukan ✗{かわいいだ}, cukup かわいい.',
            ],
            exercise=[
                fill('きのうは雨だった', 'だった', hint='lampau biasa'),
                order('きのうのラーメンは美味しかった', ['きのうの', 'ラーメンは', '美味しかった']),
            ],
        ),
        Pattern(
            'futsuu-q',
            'Tanya jawab santai: tanpa か, jawab うん / ううん',
            'kalimat biasa + ？ (nada naik) · うん (iya) / ううん (nggak)',
            examples=[
                '明日、ひま？',
                'うん、ひまだ',
                '明日、やたいへ行く？',
            ],
            body='Pertanyaan santai melepas か (dan だ) lalu menaikkan nada ujung (*明日、ひま？*). Jawab "iya" dengan '
                 '*うん* dan "nggak" dengan *ううん*.',
            tips=[
                'うん (singkat) = "iya"; ううん (panjang dua ketukan) = "nggak".',
            ],
            exercise=[
                fill('明日、やたいへ行く？', '行く', hint='pergi (bentuk biasa)'),
                write('Tulis: "Kemarin ngapain?"', 'きのうなにをした？'),
            ],
        ),
    ],
    kanji_words={
        '手': [('手', 'て', 'tangan')],
    },
    dialog={
        'title': 'Janjian ke warung tenda',
        'intro': 'Tanaka mengajak Rina mampir ke warung tenda dengan gaya bahasa santai antar teman akrab.',
        'lines': [
            ('Tanaka', '明日、ひま？'),
            ('Rina', 'うん、ひまだ'),
            ('Tanaka', '明日、やたいへ行く？'),
            ('Rina', 'うん、行く'),
        ],
        'questions': [
            ask('Apakah Rina senggang besok?', 'Ya, senggang (うん、ひまだ).'),
            ask('Ke mana Tanaka mengajak Rina pergi besok?', 'Ke warung tenda (やたい).'),
        ],
    },
    culture=[
        (
            'Kapan beralih ke bentuk biasa?',
            'Di Jepang, menjaga jarak sopan dengan です/ます di awal perkenalan sangat penting. Biasanya orang baru '
            'beralih ke bentuk biasa setelah akrab atau saling sepakat bicara santai.',
        ),
        (
            'Suasana hangat di やたい malam hari',
            'やたい (warung tenda pinggir jalan) terkenal di Jepang barat. Pengunjung duduk berdekatan menikmati '
            'ramen atau makanan hangat sambil mengobrol santai bersama teman.',
        ),
    ],
    final=[
        read('このやたい、おいしいね'),
        read('後で来たよ'),
        write('Tulis: "Tangan kucing itu imut."', 'ねこの手はかわいい'),
        kanji_write(('て', '手')),
    ],
    can=[
        'menggunakan bentuk biasa kata kerja, kata sifat, dan kata benda',
        'bertanya dan menjawab secara santai dengan うん dan ううん',
        'membedakan situasi gaya sopan dan gaya santai di Jepang',
        'membaca dan menulis kanji 手',
    ],
)
