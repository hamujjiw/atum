from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-132',
    series='Kyoto · Tahap 6 · Sungai Kamo',
    goals=[
        'menyatakan "bersama" atau "seiring" dalam gaya lebih resmi memakai Nとともに',
        'menambahkan hal lain di atas hal yang sudah ada dengan Nにくわえて',
        'mengenal kosakata lingkungan, pembangunan, gaji, dan ongkos transportasi',
        'membaca dan menulis 5 kanji N3: 法 境 給 彼 杯',
    ],
    warmup=[
        fill('やきたてのパンはおいしいです', 'たて', lead='Lengkapi:', hint='baru dipanggang'),
        fill('教授の指示にしたがって研究します', 'にしたがって', lead='Lengkapi:', hint='mengikuti'),
        fill('とれたての野菜を買いました', '野菜', lead='Lengkapi:', hint='sayur'),
    ],
    vocab=[
        ('Perubahan kota dan lingkungan', ['kankyou', 'jidai', 'kaihatsu', 'gakubu', 'gakka', 'tougi', 'hatsumei', 'kaishaku']),
        ('Kerja dan relasi', ['kyuuryou', 'koutsuuhi', 'kare', 'shougakukin', 'repooto', 'suugaku', 'juken']),
    ],
    trace=['jidai', 'kare'],
    spell=['kankyou', 'kyuuryou'],
    patterns=[
        Pattern(
            'to-tomo-ni',
            'Nとともに: bersama N / seiring perubahan N',
            'N (orang / peristiwa) + とともに',
            examples=['かぞくとともに京都に住んでいます', '時代とともに町が変わります'],
            body='Pola *Nとともに* memiliki dua fungsi utama dalam gaya agak formal: berarti "bersama N" (*かぞくとともに*) atau "seiring dengan N" (*時代とともに*, *開発とともに*).',
            tips=[
                'Untuk obrolan kasual sehari-hari, いっしょに lebih wajar; とともに memberi kesan lebih rapi, formal, atau puitis.',
            ],
            exercise=[
                fill('かぞくとともに京都に住んでいます', 'とともに', hint='bersama'),
                order('時代とともに町が変わります', ['時代と', 'ともに', '町が', '変わります']),
                write('Tulis: "Lingkungannya berubah seiring pembangunan."', '開発とともにかんきょうが変わります'),
            ],
        ),
        Pattern(
            'ni-kuwaete',
            'Nにくわえて: selain N, ditambah juga ...',
            'N1 + にくわえて + N2 + も',
            examples=['給料にくわえてこうつうひももらいます', '勉強にくわえてアルバイトもします'],
            body='Gunakan *N1にくわえてN2も* untuk menambahkan unsur N2 ke atas N1 yang sudah ada ("selain gaji, dapat ongkos transportasi juga", "selain hujan, anginnya juga kencang").',
            tips=[
                'Nにくわえて menempel langsung pada kata benda (berbeda dari 〜うえに yang bisa menempel pada kata sifat dan kata kerja).',
            ],
            exercise=[
                fill('給料にくわえてこうつうひももらいます', 'にくわえて', hint='selain / ditambah lagi'),
                order('勉強にくわえてアルバイトもします', ['勉強に', 'くわえて', 'アルバイトも', 'します']),
                write('Tulis: "Selain hujan, anginnya juga kencang."', '雨にくわえて風も強いです'),
            ],
        ),
    ],
    kanji_words={
        '法': [('方法', 'ほうほう', 'cara, metode')],
        '境': [('かん境', 'かんきょう', 'lingkungan')],
        '給': [('給料', 'きゅうりょう', 'gaji')],
        '彼': [('彼', 'かれ', 'dia (laki-laki)')],
        '杯': [('杯', 'はい', 'gelas atau mangkuk')],
    },
    dialog={
        'title': 'Kehidupan kuliah dan kerja sambilan di Kyoto',
        'intro': 'Sato dan Rina berbagi cerita tentang kesibukan riset, tempat tinggal, serta tunjangan kerja sambilan mereka di Kyoto.',
        'lines': [
            ('Sato', 'かぞくとともに京都に住んでいます'),
            ('Rina', '時代とともに町が変わります'),
            ('Rina', '勉強にくわえてアルバイトもします'),
            ('Sato', '給料にくわえてこうつうひももらいます'),
            ('Rina', '説明書の方法にしたがって作りました'),
        ],
        'questions': [
            ask('Selain gaji, tunjangan apa lagi yang diterima Sato?', 'Ongkos transportasi (こうつうひ).'),
            ask('Dua kegiatan apa yang dijalani Rina secara bersamaan?', 'Belajar (勉強) dan kerja sambilan (アルバイト).'),
        ],
    },
    culture=[
        (
            'Tunjangan こうつうひ di tempat kerja Jepang',
            'Banyak perusahaan maupun tempat アルバイト di Jepang memberikan こうつうひ (penggantian ongkos kereta atau bus pulang-pergi) di luar 給料 bulanan, sebuah tunjangan standar yang sangat membantu pekerja dan mahasiswa.',
        ),
        (
            'Menjaga かんきょう dan lanskap tua Kyoto',
            'Kyoto menerapkan aturan tata kota ketat soal tinggi bangunan dan warna papan reklame demi melindungi pemandangan kuil dan pegunungan agar tetap serasi dengan perkembangan zaman.',
        ),
    ],
    final=[
        read('かぞくとともに京都に住んでいます'),
        read('給料にくわえてこうつうひももらいます'),
        write('Tulis: "Selain belajar, saya juga kerja sambilan."', '勉強にくわえてアルバイトもします'),
        kanji_write(('ほうほう', '方法'), ('きゅうりょう', '給料'), ('かれ', '彼'), ('はい', '杯')),
    ],
    can=[
        'menyatakan kebersamaan atau perubahan seiring memakai Nとともに',
        'menambahkan unsur sejenis memakai Nにくわえて',
        'membaca dan menulis kanji 法 境 給 彼 杯',
    ],
)
