from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-201',
    series='Yokohama · Tahap 5 · Prestasi dan ekonomi',
    goals=[
        'menyangkal anggapan sempit ("tidak berarti asal ...") memakai 〜というものではない',
        'mengungkapkan kesan mendalam yang sulit diungkapkan biasa dengan 〜ものがある',
        'mengenal kosakata tabungan, transfer bank, penukaran uang, dan peluang',
        'membaca dan menulis 5 kanji N2: 券 預 換 額 率',
    ],
    warmup=[
        fill('横浜は貿易の町にして、芸術の町でもあります', 'にして', lead='Lengkapi:', hint='sekaligus'),
        fill('努力してせいこうするのが成長というものです', 'というものです', lead='Lengkapi:', hint='begitulah'),
        fill('通貨と紙幣をしるのは貿易のきほんというものです', 'というものです', lead='Lengkapi:', hint='itulah'),
    ],
    vocab=[
        ('Transaksi dan tabungan', ['yokin', 'kingaku', 'furikomi', 'soukin', 'rishi', 'tesuuryou', 'hensai']),
        ('Uang, tiket, dan peluang', ['ryougae', 'koukan', 'gaika', 'kozeni', 'joushaken', 'kakuritsu']),
    ],
    trace=['yokin', 'rishi'],
    spell=['kozeni', 'gaika'],
    patterns=[
        Pattern(
            'to-iu-mono-dewa-nai',
            '〜というものではない: bukan berarti asal ...',
            'Syarat (〜ば) + いい / N + というものではない',
            examples=['預金の金額がおおければ幸せというものではありません', '値段がやすければいいというものではありません'],
            body='Pola *というものではない* dipakai untuk meluruskan anggapan yang terlalu menyederhanakan masalah. Pembicara mengakui faktor itu ada pengaruhnya, tetapi menegaskan "tidak berarti asal begitu pasti sudah cukup atau baik".',
            tips=[
                'Sangat sering mengikuti bentuk syarat seperti おおければ atau やすければいい sebelum というものではありません.',
                'Berbeda dari sangkalan total, pola ini menolak pandangan sempit dengan nada tenang dan masuk akal.',
            ],
            exercise=[
                fill('預金の金額がおおければ幸せというものではありません', 'というものではありません', hint='bukan berarti'),
                order('値段がやすければいいというものではありません', ['値段が', 'やすければ', 'いいという', 'ものではありません']),
                write('Tulis: "Bukan berarti asal harganya murah pasti bagus."', '値段がやすければいいというものではありません'),
            ],
        ),
        Pattern(
            'mono-ga-aru',
            '〜ものがある: ada sesuatu yang sungguh ...',
            'V(biasa) / いA / なAな + ものがある / ものがあります',
            examples=['貿易の歴史には注目すべきものがあります', '彼の努力には感動させるものがあります'],
            body='Gunakan *ものがある* untuk menyampaikan kesan kuat atau daya tarik mendalam yang sulit dijelaskan dengan kata sifat biasa. Kalimatnya sering bermakna "di dalamnya ada sesuatu yang patut disorot atau sungguh menyentuh".',
            tips=[
                'Sering berpasangan dengan kata bernuansa kesan kuat seperti 感動させる, 注目すべき, atau かんがえさせられる.',
                'Ragamnya agak tertulis dan lembut; subjek umumnya diberi partikel には (misalnya 彼の努力には).',
            ],
            exercise=[
                fill('貿易の歴史には注目すべきものがあります', 'ものがあります', hint='ada sesuatu'),
                order('彼の努力には感動させるものがあります', ['彼の努力には', '感動させる', 'ものが', 'あります']),
                write('Tulis: "Dalam usahanya ada sesuatu yang sungguh haru."', '彼の努力には感動させるものがあります'),
            ],
        ),
    ],
    kanji_words={
        '券': [('乗車券', 'じょうしゃけん', 'tiket naik kendaraan')],
        '預': [('預金', 'よきん', 'tabungan bank')],
        '換': [('交換', 'こうかん', 'pertukaran')],
        '額': [('金額', 'きんがく', 'jumlah uang')],
        '率': [('確率', 'かくりつ', 'probabilitas, peluang')],
    },
    dialog={
        'title': 'Berbelanja bijak dan menghargai usaha',
        'intro': 'Seusai membeli tiket dan mengurus penukaran uang di stasiun Yokohama, Rina dan Tanaka mengobrol tentang nilai uang, kualitas barang, serta sejarah dagang.',
        'lines': [
            ('Rina', '値段がやすければいいというものではありません'),
            ('Tanaka', '預金の金額がおおければ幸せというものではありません'),
            ('Rina', '乗車券は早くかえばいいというものではありません'),
            ('Tanaka', '貿易の歴史には注目すべきものがあります'),
            ('Rina', '彼の努力には感動させるものがあります'),
        ],
        'questions': [
            ask('Apa pandangan Tanaka tentang jumlah tabungan yang banyak?', 'Bukan berarti tabungan banyak pasti bahagia.'),
            ask('Apa kesan Tanaka terhadap sejarah perdagangan?', 'Ada hal yang patut disorot (注目すべきものがあります).'),
        ],
    },
    culture=[
        (
            'Belanja di Motomachi Shopping Street',
            'Terletak dekat bukit Yamate, Motomachi dulunya melayani warga asing sejak abad ke-19. Banyak toko butik tas, roti, dan sepatu bersejarah di sini mengutamakan mutu kerajinan, bukan sekadar harga murah.',
        ),
        (
            'Transaksi uang tunai dan kartu di Yokohama',
            'Di kota pelabuhan seperti Yokohama, pembayaran nontunai dan kartu transportasi sangat praktis untuk 乗車券 maupun belanja. Namun, menyimpan sedikit こぜに tetap berguna di kedai tradisional atau kuil.',
        ),
    ],
    final=[
        read('預金の金額がおおければ幸せというものではありません'),
        read('貿易の歴史には注目すべきものがあります'),
        write('Tulis: "Dalam usahanya ada sesuatu yang sungguh haru."', '彼の努力には感動させるものがあります'),
        kanji_write(('じょうしゃけん', '乗車券'), ('よきん', '預金'), ('こうかん', '交換'), ('きんがく', '金額'), ('かくりつ', '確率')),
    ],
    can=[
        'menyangkal anggapan sempit memakai 〜というものではない',
        'mengungkapkan kesan kuat dan mendalam memakai 〜ものがある',
        'membaca dan menulis kanji 券 預 換 額 率',
    ],
)
