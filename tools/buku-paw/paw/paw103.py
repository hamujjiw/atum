from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-103',
    series='Osaka, Tahap 4: Pasar dan obrolan',
    goals=[
        'memastikan ulang informasi yang lupa dalam obrolan santai memakai 〜っけ',
        'memberi contoh santai atau merendahkan sesuatu dengan Nなんか',
        'mengenal kosakata kawasan Shinsekai, Tsutenkaku, dan jajanan populer',
        'membaca dan menulis 5 kanji N3: 議 民 連 回 米',
    ],
    warmup=[
        fill('この時計が本物のわけがありません', 'わけがありません', lead='Lengkapi:', hint='tidak mungkin'),
        fill('安い店の品質が悪いわけではありません', 'わけではありません', lead='Lengkapi:', hint='bukan berarti'),
        fill('人気の店が静かなわけがありません', '静かな', lead='Lengkapi:', hint='sepi'),
    ],
    vocab=[
        ('Kawasan dan teman', ['tsuutenkaku', 'shinsekai', 'nakama', 'mukashi', 'senpai', 'kouhai', 'kigen']),
        ('Makanan santai', ['keeki', 'kaitenzushi', 'gyouza', 'kyuuka', 'boonasu', 'teate', 'rirakkusu']),
    ],
    trace=['nakama', 'mukashi'],
    spell=['keeki', 'gyouza'],
    patterns=[
        Pattern(
            'kke',
            '〜っけ: ... ya? (memastikan hal yang lupa)',
            'bentuk biasa (N / なA + だ / だった) + っけ',
            examples=['会議は明日だっけ', 'つうてんかくは新世界にあるんだっけ'],
            body='Akhiran *〜っけ* dipakai saat bicara akrab atau bergumam sendiri untuk mengingat ulang sesuatu yang pernah kamu tahu tapi lupa ("rapatnya besok, ya?", "namanya siapa, ya?").',
            tips=[
                'Karena bernuansa sangat santai, jangan gunakan 〜っけ kepada atasan atau pelanggan; pakai bentuk sopan seperti でしたか.',
            ],
            exercise=[
                fill('会議は明日だっけ', 'だっけ', hint='besok, ya?'),
                order('つうてんかくは新世界にあるんだっけ', ['つうてんかくは', '新世界に', 'あるんだっけ']),
                write('Tulis: "Batas waktunya hari ini, ya?"', 'きげんは今日だっけ'),
            ],
        ),
        Pattern(
            'nanka',
            'Nなんか: misalnya / seperti (santai atau meremehkan)',
            'N + なんか + saran / penilaian',
            examples=['たこやきなんかどうですか', 'おみやげにおかしなんかどうですか'],
            body='Partikel *なんか* dipakai dalam obrolan santai. Saat dipakai bersama *どうですか*, fungsinya menawarkan contoh ringan ("gimana kalau takoyaki?"). Dalam kalimat negatif, *なんか* bisa memberi nada meremehkan atau menolak ("nggak makan kue segala").',
            tips=[
                'Jangan pakai Nなんか saat menawarkan sesuatu secara formal kepada tamu penting; pilih bahasa yang lebih sopan.',
            ],
            exercise=[
                fill('たこやきなんかどうですか', 'なんか', hint='misalnya'),
                order('おみやげにおかしなんかどうですか', ['おみやげに', 'おかし', 'なんか', 'どうですか']),
                write('Tulis: "Aku nggak makan kue segala."', 'ケーキなんか食べないよ'),
            ],
        ),
    ],
    kanji_words={
        '議': [('会議', 'かいぎ', 'rapat')],
        '民': [('住民', 'じゅうみん', 'warga')],
        '連': [('連休', 'れんきゅう', 'libur panjang')],
        '回': [('回す', 'まわす', 'memutar')],
        '米': [('米', 'こめ', 'beras')],
    },
    dialog={
        'title': 'Merencanakan jalan ke Shinsekai',
        'intro': 'Kenji dan Rina mengobrol santai sepulang kerja tentang jadwal rapat dan rencana mampir ke Tsutenkaku.',
        'lines': [
            ('Kenji', '会議は明日だっけ'),
            ('Rina', 'つうてんかくは新世界にあるんだっけ'),
            ('Kenji', 'きげんは今日だっけ'),
            ('Rina', 'たこやきなんかどうですか'),
            ('Kenji', 'おみやげにおかしなんかどうですか'),
        ],
        'questions': [
            ask('Hal apa saja yang coba diingat ulang Kenji dan Rina dengan 〜っけ?', 'Jadwal rapat besok, lokasi Tsutenkaku di Shinsekai, dan batas waktu hari ini (きげん).'),
            ask('Apa yang diusulkan Kenji untuk oleh-oleh?', 'Kue manis / camilan (おかし).'),
        ],
    },
    culture=[
        (
            'Menara つうてんかく dan kawasan しんせかい',
            'しんせかい (Shinsekai) adalah distrik retro di selatan Osaka yang ikonnya menara つうてんかく. Kawasan ini terkenal dengan papan lampu warna-warni, kedai kushikatsu, dan suasana tempo dulu.',
        ),
        (
            'Asal mula かいてんずし di Osaka',
            'Tahukah kamu? Konsep かいてんずし (sushi ban berjalan) pertama kali diciptakan di Osaka pada tahun 1958, terinspirasi dari ban berjalan di pabrik bir!',
        ),
    ],
    final=[
        read('つうてんかくは新世界にあるんだっけ'),
        read('おみやげにおかしなんかどうですか'),
        write('Tulis: "Rapatnya besok, ya?"', '会議は明日だっけ'),
        kanji_write(('かいぎ', '会議'), ('じゅうみん', '住民'), ('れんきゅう', '連休'), ('まわす', '回す'), ('こめ', '米')),
    ],
    can=[
        'memastikan hal yang lupa dalam obrolan akrab dengan 〜っけ',
        'memberi usul santai atau penekanan ringan dengan Nなんか',
        'membaca dan menulis kanji 議 民 連 回 米',
    ],
)
