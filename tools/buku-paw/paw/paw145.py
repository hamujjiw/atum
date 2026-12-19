from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-145',
    series='Nagoya · Tahap 1 · Tiba di Nagoya',
    goals=[
        'menyatakan perubahan yang terjadi seiring perubahan lain memakai Nにともなって',
        'menyatakan penyesuaian sesuai kondisi atau kebutuhan dengan Nにおうじて',
        'mengenal kosakata kedatangan di Nagoya, Prefektur Aichi, dan lowongan kerja',
        'membaca dan menulis 5 kanji N3: 到 愛 県 更 求',
    ],
    warmup=[
        fill('東京へ行くとしても京都を忘れません', 'としても', lead='Lengkapi:', hint='kalaupun'),
        fill('日記をもとに小説を書きます', 'をもとに', lead='Lengkapi:', hint='berdasarkan'),
        fill('じじつをもとに映画を作りました', '映画', lead='Lengkapi:', hint='film'),
    ],
    vocab=[
        ('Tiba di Nagoya dan Aichi', ['nagoya', 'touchaku', 'aichiken', 'henkou', 'toshi', 'chihou']),
        ('Kerja, tarif, dan aturan', ['kyuujin', 'ryoukin', 'reberu', 'seigen', 'jouken', 'suijun']),
    ],
    trace=['nagoya', 'ryoukin'],
    spell=['touchaku', 'henkou'],
    patterns=[
        Pattern(
            'ni-tomonatte',
            'Nにともなって: seiring dengan terjadinya perubahan N',
            'N / V(kamus)のに + ともなって + perubahan lain',
            examples=['到着の変更にともなって、予定が変わります', '名古屋の駅は開発にともなって大きくなりました'],
            body='Gunakan *にともなって* dalam gaya agak resmi saat perubahan di bagian depan membawa perubahan lain yang ikut bergerak bersamaan ("seiring pembangunan, Stasiun Nagoya jadi besar", "seiring pembangunan, penduduk Prefektur Aichi bertambah").',
            tips=[
                'Untuk kata benda langsung にともなって (開発にともなって, 変更にともなって), sedangkan untuk kata kerja tambahkan の dulu sebelum にともなって.',
            ],
            exercise=[
                fill('名古屋の駅は開発にともなって大きくなりました', 'にともなって', hint='seiring dengan'),
                order('到着の変更にともなって、予定が変わります', ['到着の変更', 'にともなって、', '予定が', '変わります']),
                write('Tulis: "Penduduk Prefektur Aichi bertambah seiring pembangunan."', '愛知県の人口は開発にともなって増えました'),
            ],
        ),
        Pattern(
            'ni-oujite',
            'Nにおうじて: sesuai dengan / menyesuaikan N',
            'N (kriteria / kebutuhan) + におうじて + pilihan / perubahan',
            examples=['ねんれいにおうじて料金が変わります', 'レベルにおうじて授業を選ぶことができます'],
            body='Pakai *Nにおうじて* ketika tarif, pilihan kelas, gaji, atau layanan *disesuaikan* dengan kriteria yang berbeda-beda seperti usia (*ねんれい*), tingkat kemampuan (*レベル*), atau kebutuhan.',
            tips=[
                'Bedakan にしたがって (mengikuti perintah atau aturan tetap) dengan におうじて (menyesuaikan secara fleksibel menurut kondisi atau kriteria).',
            ],
            exercise=[
                fill('ねんれいにおうじて料金が変わります', 'におうじて', hint='sesuai dengan'),
                order('レベルにおうじて授業を選ぶことができます', ['レベルにおうじて', '授業を', '選ぶことが', 'できます']),
                write('Tulis: "Gajinya berubah sesuai level bahasa Jepang."', '日本語のレベルにおうじて給料が変わります'),
            ],
        ),
    ],
    kanji_words={
        '到': [('到着', 'とうちゃく', 'kedatangan, tiba')],
        '愛': [('愛知県', 'あいちけん', 'Prefektur Aichi')],
        '県': [('愛知県', 'あいちけん', 'Prefektur Aichi')],
        '更': [('変更', 'へんこう', 'perubahan')],
        '求': [('求人', 'きゅうじん', 'lowongan kerja')],
    },
    dialog={
        'title': 'Baru tiba di Stasiun Nagoya',
        'intro': 'Baru tiba dari Kyoto di Stasiun Nagoya, Rina berbincang dengan Tanaka soal perubahan jadwal, tarif, dan perkembangan kota.',
        'lines': [
            ('Rina', '到着の変更にともなって、予定が変わります'),
            ('Tanaka', '名古屋の駅は開発にともなって大きくなりました'),
            ('Tanaka', '愛知県の人口は開発にともなって増えました'),
            ('Rina', 'ねんれいにおうじて料金が変わります'),
            ('Tanaka', 'レベルにおうじて授業を選ぶことができます'),
        ],
        'questions': [
            ask('Apa yang bertambah seiring pembangunan menurut Tanaka?', 'Penduduk Prefektur Aichi bertambah (愛知県の人口は開発にともなって増えました).'),
            ask('Tarif dan pilihan kelas disesuaikan berdasarkan apa?', 'Tarif berubah sesuai usia (ねんれい), dan kelas dipilih sesuai level (レベル).'),
        ],
    },
    culture=[
        (
            'Nagoya, gerbang utama 愛知県 di tengah Jepang',
            '名古屋 adalah ibu kota 愛知県 dan kota besar di antara Tokyo dan Osaka. Stasiun Nagoya menjadi persimpangan vital Shinkansen, kereta lokal, dan gedung pencakar langit modern yang terus berkembang.',
        ),
        (
            'Tarif bertingkat におうじて di fasilitas Jepang',
            'Museum, pemandian umum, dan kereta di Jepang kerap membagi 料金 berdasarkan usia (anak, pelajar, dewasa, lansia) sehingga papan loket sering memakai ungkapan resmi ねんれいにおうじて.',
        ),
    ],
    final=[
        read('名古屋の駅は開発にともなって大きくなりました'),
        read('レベルにおうじて授業を選ぶことができます'),
        write('Tulis: "Tarifnya berubah sesuai umur."', 'ねんれいにおうじて料金が変わります'),
        kanji_write(('とうちゃく', '到着'), ('あいちけん', '愛知県'), ('へんこう', '変更'), ('きゅうじん', '求人')),
    ],
    can=[
        'menyatakan perubahan yang berjalan seiring perubahan lain dengan Nにともなって',
        'menyatakan penyesuaian berdasarkan kriteria tertentu dengan Nにおうじて',
        'membaca dan menulis kanji 到 愛 県 更 求',
    ],
)
