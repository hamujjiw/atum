from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-58',
    series='Okayama · Tahap 5 · Klinik dan jalan',
    goals=[
        'menyatakan syarat "kalau ..." dan "kalau tidak ..." memakai bentuk ば dan なければ',
        'menanyakan cara atau pilihan terbaik dengan pola (kata tanya) + Vばよいですか',
        'mengenal petunjuk arah dan fasilitas wisata di sekitar 岡山城 dan Taman Korakuen',
        'membaca dan menulis 4 kanji perjalanan: 急 城 橋 歩',
    ],
    warmup=[
        fill('熱がありますから、むりしないほうがいいです', 'むりしない', lead='Lengkapi:', hint='jangan memaksakan diri'),
        fill('旅行はえんきかもしれません', 'かもしれません', lead='Lengkapi:', hint='mungkin'),
        fill('薬を飲んだら、きっとなおるでしょう', 'でしょう', lead='Lengkapi:', hint='pasti akan sembuh'),
    ],
    vocab=[
        ('Kastel, taman, dan arah', ['shiro', 'okayamajou', 'setooohashi', 'teien', 'tsukiatari', 'atari']),
        ('Fasilitas wisata', ['nyuujouryou', 'panfuretto', 'koinrokkaa', 'rentasaikuru', 'maniamasu', 'maniaimasen', 'miemasu']),
        ('Bentuk syarat ば', ['isogeba', 'isoganakereba', 'arukeba', 'watareba', 'magareba', 'ikeba', 'noreba', 'kaeba', 'irereba']),
    ],
    trace=[],
    spell=['atari', 'shiro'],
    patterns=[
        Pattern(
            'ba',
            'V(ば)、〜・Vなければ、〜: syarat "kalau ..." / "kalau tidak ..."',
            'V(ば)、hasil · Vなければ、akibat',
            examples=[
                'つきあたりを右へまがれば、城が見えます',
            ],
            body='Bentuk *ば* menyatakan syarat umum ("kalau melakukan X, maka Y akan terjadi"). Untuk golongan I, ubah '
                 'vokal akhir *u* menjadi *e* lalu tambah *ば* (*歩く → あるけば*, *急ぐ → いそげば*, *行く → いけば*). '
                 'Untuk golongan II, ganti る dengan *れば* (*いれれば*). Bentuk negatifnya ganti い pada ない menjadi *ければ* (*いそがなければ*).',
            tips=[
                'Bentuk ば sangat alami untuk menjelaskan petunjuk arah di jalan: つきあたりを右へまがれば、城が見えます.',
                'Untuk syarat negatif ("kalau tidak buru-buru"), pakai いそがなければ, bukan ✗{いそがないば}.',
            ],
            exercise=[
                fill('つきあたりを右へまがれば、城が見えます', 'まがれば', hint='kalau belok'),
                fill('つきあたりを右へまがれば、城が見えます', '見えます', hint='terlihat'),
                order('つきあたりを右へまがれば、城が見えます', ['つきあたり', 'を', '右', 'へ', 'まがれば、', '城', 'が', '見えます']),
            ],
        ),
        Pattern(
            'ba-ii',
            '(kata tanya) Vばよいですか: bertanya "sebaiknya bagaimana?"',
            'どう / どこ / 何 + V(ば) + よいですか',
            examples=[
                '岡山城へどう行けばよいですか',
            ],
            body='Gabungkan kata tanya (*どう*, *どこで*, *何に*) dengan kata kerja bentuk *ば* + *よいですか* '
                 '(atau *いいですか* dalam obrolan santai) untuk meminta saran cara terbaik melakukan sesuatu.',
            tips=[
                'Jangan lupa kata tanyanya sebelum bentuk ば: 岡山城へどう行けばよいですか ("Sebaiknya bagaimana cara ke Kastel Okayama?").',
                'よいですか terasa sedikit lebih rapi dan tertulis, sedangkan いいですか sangat umum dipakai saat berbicara langsung.',
            ],
            exercise=[
                fill('岡山城へどう行けばよいですか', '行けば', hint='kalau pergi'),
                fill('岡山城へどう行けばよいですか', 'どう', hint='bagaimana'),
                order('岡山城へどう行けばよいですか', ['岡山城', 'へ', 'どう', '行けば', 'よい', 'ですか']),
            ],
        ),
    ],
    kanji_words={
        '急': [('急ぐ', 'いそぐ', 'buru-buru'), ('急いで', 'いそいで', 'dengan buru-buru')],
        '城': [('岡山城', 'おかやまじょう', 'Kastel Okayama'), ('城', 'しろ', 'kastel, benteng')],
        '橋': [('橋', 'はし', 'jembatan')],
        '歩': [('歩く', 'あるく', 'berjalan kaki'), ('歩きます', 'あるきます', 'berjalan kaki (sopan)')],
    },
    dialog={
        'title': 'Menanyakan arah ke Kastel Okayama',
        'intro': 'Rina sudah sembuh dan bertanya arah dari dekat stasiun menuju Kastel Okayama kepada Tanaka.',
        'lines': [
            ('Rina', '岡山城へどう行けばよいですか'),
            ('Tanaka', 'つきあたりを右へまがれば、城が見えます'),
            ('Rina', 'いいえ、近いんです'),
            ('Tanaka', '駅から近いです、それに静かです'),
        ],
        'questions': [
            ask('Ke mana Rina ingin pergi?', 'Ke Kastel Okayama (岡山城).'),
            ask('Petunjuk arah apa yang diberikan Tanaka agar kastelnya terlihat?', 'Belok kanan di ujung jalan (つきあたりを右へまがれば、城が見えます).'),
            ask('Apa keunggulan lokasi yang disebut Tanaka di akhir?', 'Dekat dari stasiun dan tenang.'),
        ],
    },
    culture=[
        (
            '岡山城, "Kastel Gagak" berwarna hitam',
            'Berbeda dari banyak kastel Jepang yang berdinding putih, 岡山城 terkenal dengan dinding papan hitam '
            'mengilap sehingga dijuluki "Kastel Gagak" (Ujo). Di dalamnya pengunjung bisa melihat sejarah dan mencoba yukata.',
        ),
        (
            'コインロッカー dan レンタサイクル di kota',
            'Stasiun di Jepang menyediakan コインロッカー (loker koin) untuk menitipkan koper agar jalan-jalan lebih '
            'ringan. Di Okayama, banyak wisatawan juga memakai レンタサイクル (sewa sepeda kota) menyusuri tepi sungai.',
        ),
    ],
    final=[
        read('岡山城へどう行けばよいですか'),
        read('つきあたりを右へまがれば、城が見えます'),
        fill('ぐあいがわるいから、出かけないほうがいいです', '出かけない', lead='Lengkapi:', hint='jangan keluar rumah'),
        kanji_write(('いそぐ', '急ぐ'), ('おかやまじょう', '岡山城'), ('はし', '橋'), ('あるく', '歩く')),
    ],
    can=[
        'menyatakan syarat dengan bentuk ば dan negatifnya なければ',
        'meminta saran cara terbaik memakai (kata tanya) + Vばよいですか',
        'membaca dan menulis kanji 急 城 橋 歩',
    ],
)
