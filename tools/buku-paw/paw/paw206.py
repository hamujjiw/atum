from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-206',
    series='Yokohama · Tahap 7 · Pantai dan cuaca teluk',
    goals=[
        'menyatakan akibat ekstrem karena perasaan meluap ("karena terlalu ...") memakai Nのあまり',
        'menyatakan keadaan yang tetap tak berubah sejak suatu kejadian dengan Vたきり',
        'mengenal kosakata era sejarah, menara, busana, dan dekorasi',
        'membaca dan menulis 5 kanji N2: 府 塔 礎 装 飾',
    ],
    warmup=[
        fill('努力のすえに、文化財の展示をひらきました', 'のすえに', lead='Lengkapi:', hint='setelah panjang'),
        fill('長いこうしょうのあげく、契約は失敗に終わりました', 'のあげく', lead='Lengkapi:', hint='ujung-ujungnya'),
        fill('議論のあげく、問題が解決せずに会議がおわりました', 'のあげく', lead='Lengkapi:', hint='ujung-ujungnya'),
    ],
    vocab=[
        ('Sejarah dan bangunan', ['tou-tower', 'kiso', 'hakken', 'seiki', 'nendai', 'chuusei', 'senzo']),
        ('Busana dan hiasan', ['soushoku', 'ifuku', 'ishou', 'sode', 'yubiwa', 'kagami']),
    ],
    trace=['kiso', 'sode'],
    spell=['kagami', 'yubiwa'],
    patterns=[
        Pattern(
            'no-amari',
            'Nのあまり: karena terlalu ... (meluap)',
            'N(perasaan) + のあまり + reaksi tak biasa',
            examples=['かなしみのあまり、石碑のまえで心がいたくなりました', '感動のあまり、塔のまえで言葉がでませんでした'],
            body='Pola *のあまり* berarti "saking terlalu ..." sehingga emosi yang meluap memicu reaksi spontan di luar kebiasaan, seperti terdiam, meneteskan air mata, atau lupa diri. Kata di depannya berupa kata benda perasaan.',
            tips=[
                'Kata sifat perasaan diubah jadi kata benda dulu dengan *sa* atau *mi* (うれしさのあまり, かなしみのあまり).',
                'Kalimat belakang selalu reaksi yang tak disengaja atau berlebihan, bukan rencana tenang atau ajakan.',
            ],
            exercise=[
                fill('かなしみのあまり、石碑のまえで心がいたくなりました', 'のあまり', hint='karena terlalu'),
                order('感動のあまり、塔のまえで言葉がでませんでした', ['感動の', 'あまり、', '塔のまえで', '言葉がでませんでした']),
                write('Tulis: "Karena terlalu haru, saya terdiam di depan menara."', '感動のあまり、塔のまえで言葉がでませんでした'),
            ],
        ),
        Pattern(
            'kiri',
            'Vたきり: sejak ... tidak pernah lagi',
            'V(た) + きり + keadaan tak berubah (sering negatif)',
            examples=['この衣服は買ったきり、いちども着たことがありません', '鏡は部屋においたきり、つかっていません'],
            body='Gunakan *たきり* untuk menunjukkan bahwa sejak satu tindakan dilakukan, keadaan terus bertahan seperti itu dan tidak pernah ada kelanjutannya lagi. Sangat sering dipakai untuk barang yang terlupakan atau lama tak disentuh.',
            tips=[
                'Klausa belakang hampir selalu berbentuk negatif atau menyatakan lupa (着たことがありません, わすれていました).',
                'Kata kerja di depannya adalah aksi sekali terjadi dalam bentuk た (買ったきり, おいたきり, いれたきり).',
            ],
            exercise=[
                fill('この衣服は買ったきり、いちども着たことがありません', 'たきり', hint='sejak ... tak lagi'),
                order('鏡は部屋においたきり、つかっていません', ['鏡は', '部屋に', 'おいたきり、', 'つかっていません']),
                write('Tulis: "Cermin itu sejak ditaruh di kamar tak dipakai."', '鏡は部屋においたきり、つかっていません'),
            ],
        ),
    ],
    kanji_words={
        '府': [('幕府', 'ばくふ', 'kesyogunan')],
        '塔': [('塔', 'とう', 'menara')],
        '礎': [('基礎', 'きそ', 'dasar, fondasi')],
        '装': [('装飾', 'そうしょく', 'dekorasi, hiasan')],
        '飾': [('装飾', 'そうしょく', 'dekorasi, hiasan')],
    },
    dialog={
        'title': 'Menara pelabuhan dan barang terlupakan',
        'intro': 'Saat melihat tiga menara bersejarah Yokohama, Tanaka dan Rina bercerita tentang rasa haru mereka lalu tertawa soal barang di rumah yang jarang dipakai.',
        'lines': [
            ('Tanaka', '議論のすえに、石碑を遺産としてまもることにきめました'),
            ('Rina', '感動のあまり、塔のまえで言葉がでませんでした'),
            ('Tanaka', 'うれしさのあまり、発見をきいておもわずなみだがでました'),
            ('Rina', 'この衣服は買ったきり、いちども着たことがありません'),
            ('Tanaka', '帽子を袋にいれたきり、わすれていました'),
        ],
        'questions': [
            ask('Apa reaksi Rina saat berdiri di depan menara?', 'Karena terlalu haru, ia terdiam tak bisa berkata-kata.'),
            ask('Apa yang terjadi pada topi milik Tanaka?', 'Sejak dimasukkan ke kantong, ia melupakannya.'),
        ],
    },
    culture=[
        (
            'Tiga menara ikonik: King, Queen, dan Jack',
            'Warga Yokohama menjuluki tiga 塔 klasik di dekat pelabuhan dengan nama kartu remi: King (Kantor Prefektur Kanagawa), Queen (Bea Cukai Yokohama), dan Jack (Balai Peringatan Pembukaan Pelabuhan).',
        ),
        (
            'Yokohama Marine Tower di samping Yamashita',
            'Diresmikan tahun 1961 untuk memperingati seratus tahun pelabuhan, menara setinggi 106 meter ini dulu berfungsi sebagai mercusuar. Kini pengunjung naik ke dek observasi untuk melihat pemandangan teluk.',
        ),
    ],
    final=[
        read('うれしさのあまり、発見をきいておもわずなみだがでました'),
        read('この衣服は買ったきり、いちども着たことがありません'),
        write('Tulis: "Cermin itu sejak ditaruh di kamar tak dipakai."', '鏡は部屋においたきり、つかっていません'),
        kanji_write(('ばくふ', '幕府'), ('とう', '塔'), ('そうしょく', '装飾')),
    ],
    can=[
        'menyatakan akibat ekstrem karena perasaan meluap memakai Nのあまり',
        'menyatakan keadaan yang terus tak berubah sejak kejadian memakai Vたきり',
        'membaca dan menulis kanji 府 塔 礎 装 飾',
    ],
)
