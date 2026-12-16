from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-187',
    series='Shizuoka · Tahap 10 · Kereta & Kriya',
    goals=[
        'menonjolkan bahwa justru N-lah yang paling utama memakai Nこそ',
        'menyatakan tidak perlu repot-repot sampai melakukan V dengan V(kamus)までもない',
        'mengenal kosakata kerajinan pernis urushi, celup kain, tenun, dan jahit',
        'membaca dan menulis 5 kanji N2: 漆 塗 染 織 縫',
    ],
    warmup=[
        fill('バスにのりおくれてしまいました', 'おくれて', lead='Lengkapi:', hint='terlambat'),
        fill('次の駅でおりおくれました', 'おくれました', lead='Lengkapi:', hint='terlambat'),
        fill('車が逆走してからではおそいです', 'からではおそい', lead='Lengkapi:', hint='terlambat jika'),
    ],
    vocab=[
        ('Pernis urushi dan pelapis', ['urushi', 'shikki', 'urushinuri', 'nuru', 'toryou', 'furoshiki']),
        ('Celup warna, tenun, dan jahit', ['someru', 'somaru', 'somemono', 'oru', 'teori', 'nuu', 'nuime']),
    ],
    trace=['urushinuri', 'somemono'],
    spell=['teori', 'nuime'],
    patterns=[
        Pattern(
            'koso',
            'Nこそ: justru N-lah yang paling utama',
            'N + こそ (menggantikan は / が)',
            examples=['漆塗りこそにほんの伝統です', '今日こそふろしきを買います'],
            body='Partikel penegas *こそ* menonjolkan bahwa *justru N-lah* yang paling tepat, utama, atau ditunggu-tunggu ("hari inilah", "seni pernis inilah"). Saat menempel pada subjek atau objek utama, *こそ* menggantikan partikel *は* dan *が*.',
            tips=[
                'Sering dipakai untuk menegaskan tekad pada waktu tertentu (今日こそ = hari inilah!) atau memuji nilai inti suatu hal.',
                'Jangan tulis ✗{今日はこそ}; langsung ganti partikelnya menjadi 今日こそ. Namun partikel seperti で atau から boleh tetap ada sebelumnya.',
            ],
            exercise=[
                fill('漆塗りこそにほんの伝統です', 'こそ', hint='justru ...-lah'),
                order('今日こそふろしきを買います', ['今日こそ', 'ふろしきを', '買います']),
                write('Tulis: "Hari inilah saya akan membeli furoshiki."', '今日こそふろしきを買います'),
            ],
        ),
        Pattern(
            'made-mo-nai',
            'V(kamus)までもない: tidak perlu sampai V',
            'V(kamus) + までもない / までもありません',
            examples=['この縫い目は直すまでもありません', 'わざわざ染めるまでもありません'],
            body='Pola *Vまでもない* (sopan: *までもありません*) menyatakan *tidak perlu repot-repot sampai* melakukan *V* karena masalahnya ringan atau sudah cukup jelas. Sering diperkuat kata *わざわざ* ("sengaja repot-repot") di depannya.',
            tips=[
                'Bandingkan dengan までもなく (Paw 171): までもなく mengantar klausa di tengah kalimat, sedangkan までもない menutup kalimat.',
                'Berbeda dari なくてもいい yang netral ("boleh tidak"), までもない bernuansa "tidak usah sejauh itu, terlalu berlebihan".',
            ],
            exercise=[
                fill('この縫い目は直すまでもありません', 'までもありません', hint='tidak perlu sampai'),
                order('わざわざ染めるまでもありません', ['わざわざ', '染める', 'までもありません']),
                write('Tulis: "Tidak perlu repot-repot sampai mencelupnya."', 'わざわざ染めるまでもありません'),
            ],
        ),
    ],
    kanji_words={
        '漆': [('漆', 'うるし', 'pernis urushi')],
        '塗': [('塗る', 'ぬる', 'mengoles, mengecat')],
        '染': [('染める', 'そめる', 'mencelup warna')],
        '織': [('織る', 'おる', 'menenun')],
        '縫': [('縫う', 'ぬう', 'menjahit')],
    },
    dialog={
        'title': 'Mengunjungi bengkel kerajinan Suruga',
        'intro': 'Di pusat kriya tradisional Shizuoka, Rina dan Tanaka mengagumi pernis urushi serta kain furoshiki sambil memilih oleh-oleh.',
        'lines': [
            ('Tanaka', '漆塗りこそにほんの伝統です'),
            ('Rina', '職人のぎじゅつこそ大切です'),
            ('Tanaka', '今日こそふろしきを買います'),
            ('Rina', 'この縫い目は直すまでもありません'),
            ('Tanaka', 'わざわざ染めるまでもありません'),
        ],
        'questions': [
            ask('Apa yang ditekankan Rina sebagai hal terpenting?', 'Keahlian pengrajin (職人のぎじゅつこそ大切です).'),
            ask('Mengapa Tanaka bersemangat hari ini?', 'Karena hari inilah ia akan membeli furoshiki (今日こそふろしきを買います).'),
        ],
    },
    culture=[
        (
            'Suruga Shikki, warisan pernis para pengrajin istana',
            'Saat membangun Kuil Kunozan Toshogu dan Sunpu Sengen di Shizuoka pada zaman Edo, banyak pengrajin kayu dan pernis (*urushi*) berkumpul dan menetap. Tradisi itu melahirkan *Suruga Shikki* yang terkenal oleh kilau gelap dan hiasan emas halus.',
        ),
        (
            'Furoshiki dan budaya kain celup ramah lingkungan',
            'Selain perkakas pernis, Shizuoka juga dikenal lewat kain celup *Suruga Kazome*. Kain persegi serbaguna *furoshiki* sering dipakai untuk membungkus kotak bekal atau bingkisan dengan simpul rapi tanpa menghasilkan sampah plastik.',
        ),
    ],
    final=[
        read('職人のぎじゅつこそ大切です'),
        read('先生に聞くまでもありません'),
        write('Tulis: "Jahitan ini tidak perlu sampai diperbaiki."', 'この縫い目は直すまでもありません'),
        kanji_write(('うるし', '漆'), ('ぬる', '塗る'), ('そめる', '染める'), ('おる', '織る'), ('ぬう', '縫う')),
    ],
    can=[
        'menonjolkan unsur paling utama memakai Nこそ',
        'menyatakan tidak perlu repot-repot sampai melakukan V dengan V(kamus)までもない',
        'membaca dan menulis kanji 漆 塗 染 織 縫',
    ],
)
