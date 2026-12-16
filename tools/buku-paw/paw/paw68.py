from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-68',
    series='Okayama · Tahap 10 · Museum dan tamu',
    goals=[
        'menjelaskan alasan secara halus dan sopan memakai (biasa / Nな)ので、〜',
        'mengenal kata kerja hormat khusus (sonkeigo) seperti いらっしゃる, めしあがる, dan おっしゃいました',
        'menyambut tamu dan bertamu dengan ungkapan sopan seperti おじゃまします dan ようこそ',
        'membaca dan menulis 4 kanji: 調 美 客 席',
    ],
    warmup=[
        fill('船が何時に出るか、知っていますか', 'か', lead='Lengkapi:', hint='sisipan tanya'),
        fill('びじゅつかんでえを見るのがすきです', 'のが', lead='Lengkapi:', hint='melihat lukisan'),
        fill('船が何時に出るか、知っていますか', '出る', lead='Lengkapi:', hint='berangkat (bentuk biasa)'),
    ],
    vocab=[
        ('Kesan dan bertamu', ['satsuei', 'kyoumi', 'kikemasu', 'ojamashimasu', 'temiyage', 'kansou', 'igaito']),
        ('Menyambut tamu', ['okyakusama', 'seki-seat', 'youkoso', 'oagarikudasai']),
        ('Kata kerja hormat khusus', ['irassharu-v', 'irasshaimasu', 'irasshaimashita', 'meshiagaru-v', 'meshiagarimasuka', 'osshaimashita', 'goranninarimashita']),
    ],
    trace=[],
    spell=[],
    patterns=[
        Pattern(
            'node',
            '(biasa / Nな)ので、〜: menyampaikan alasan secara halus',
            'bentuk biasa (N / なA + な) + ので、 + hasil / tindakan',
            examples=[
                '雨なので、おおはらびじゅつかんへ来ました',
                'てんじにきょうみがありますので、くらしきへ来ました',
            ],
            body='Kata sambung *ので* berarti "karena", tetapi terdengar lebih *objektif, halus, dan sopan* dibanding '
                 'から — sangat cocok saat menjelaskan alasan kepada guru, tamu, atau orang baru. Setelah kata benda '
                 'dan kata sifat な, pakai *なので* (*雨なので*). Dalam kalimat sangat sopan, bentuk ます + ので juga '
                 'dipakai (*ありますので*).',
            tips=[
                'Kata benda sebelum ので memakai な, bukan だ: 雨なので, bukan ✗{雨だので}.',
            ],
            exercise=[
                fill('雨なので、おおはらびじゅつかんへ来ました', 'なので', hint='karena (kata benda)'),
                fill('てんじにきょうみがありますので、くらしきへ来ました', 'ので', hint='karena (halus)'),
                fill('てんじはいがいとすばらしいので、かんそうを書きます', 'すばらしいので', hint='karena luar biasa'),
            ],
        ),
        Pattern(
            'sonkeigo-tokushu',
            'Kata kerja hormat khusus: meninggikan tindakan tamu atau guru',
            'いらっしゃいます (datang/pergi/ada) · めしあがります (makan/minum) · おっしゃいました (berkata)',
            examples=[
                '先生はきびだんごがおいしいとおっしゃいました',
                'しゃちょうは旅館にいらっしゃいました',
            ],
            body='Bahasa hormat *sonkeigo* dipakai untuk *meninggikan tindakan lawan bicara, tamu, guru, atau atasan*. '
                 'Beberapa kata kerja sehari-hari memiliki bentuk hormat khusus yang wajib dihafal: *来る / 行く / いる → '
                 'いらっしゃる*, *食べる / 飲む → めしあがる*, *言う → おっしゃいました*, dan *見る → ごらんになりました*.',
            tips=[
                'Sonkeigo TIDAK PERNAH dipakai untuk tindakan diri sendiri: jangan berkata ✗{わたしはいらっしゃいました}.',
            ],
            exercise=[
                fill('しゃちょうは旅館にいらっしゃいました', 'いらっしゃいました', hint='telah tiba (hormat)'),
                fill('先生はきびだんごがおいしいとおっしゃいました', 'おっしゃいました', hint='berkata (hormat)'),
                ask('Mengapa いらっしゃいました tidak boleh dipakai untuk diri sendiri?', 'Karena いらっしゃる adalah bahasa hormat (sonkeigo) yang khusus meninggikan tindakan tamu, guru, atau atasan.'),
            ],
        ),
    ],
    kanji_words={
        '調': [('調べる', 'しらべる', 'memeriksa, mencari tahu'), ('調べます', 'しらべます', 'memeriksa (sopan)')],
        '美': [('美味しい', 'おいしい', 'enak, lezat')],
        '客': [('お客さん', 'おきゃくさん', 'tamu, pelanggan')],
        '席': [('席', 'せき', 'tempat duduk, kursi')],
    },
    dialog={
        'title': 'Dari Museum Ohara ke penyambutan tamu',
        'intro': 'Rina menjelaskan alasannya ke Kurashiki dan mendengar kabar tentang guru serta Pak Direktur di ryokan.',
        'lines': [
            ('Rina', '雨なので、おおはらびじゅつかんへ来ました'),
            ('Rina', 'てんじにきょうみがありますので、くらしきへ来ました'),
            ('Tanaka', '先生はきびだんごがおいしいとおっしゃいました'),
            ('Tanaka', 'しゃちょうは旅館にいらっしゃいました'),
        ],
        'questions': [
            ask('Apa dua alasan Rina datang ke Museum Seni Ohara di Kurashiki?', 'Karena sedang hujan (雨なので) dan karena ia tertarik pada pamerannya.'),
            ask('Apa yang dikatakan guru dan di mana Pak Direktur berada?', 'Guru berkata kibidango enak (おっしゃいました), dan Pak Direktur telah tiba di ryokan (いらっしゃいました).'),
        ],
    },
    culture=[
        (
            'てみやげ dan salam おじゃまします saat bertamu',
            'Saat diundang ke rumah orang Jepang, membawa buah tangan sederhana seperti kue lokal (てみやげ) adalah '
            'kebiasaan baik. Ketika melangkah masuk ke dalam rumah, ucapkan おじゃまします ("permisi mengganggu").',
        ),
        (
            'Kapan memakai sonkeigo di kehidupan nyata',
            'Saat bekerja paruh waktu di kafe, hotel, atau menyambut tamu (おきゃくさま), menguasai empat kata kerja '
            'hormat utama (いらっしゃる, めしあがる, おっしゃいました, ごらんになりました) langsung membuat tutur katamu terdengar profesional.',
        ),
    ],
    final=[
        read('雨なので、おおはらびじゅつかんへ来ました'),
        read('先生はきびだんごがおいしいとおっしゃいました'),
        fill('しゃちょうは旅館にいらっしゃいました', 'いらっしゃいました', lead='Lengkapi:', hint='telah tiba (hormat)'),
        kanji_write(('しらべる', '調べる'), ('おいしい', '美味しい'), ('おきゃくさん', 'お客さん'), ('せき', '席')),
    ],
    can=[
        'menyampaikan alasan secara lembut dengan (biasa / Nな)ので',
        'menggunakan kata kerja hormat khusus いらっしゃる, めしあがる, おっしゃいました untuk orang lain',
        'membaca dan menulis kanji 調 美 客 席',
    ],
)
