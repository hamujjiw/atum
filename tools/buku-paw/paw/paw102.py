from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-102',
    series='Osaka · Tahap 3 · Kota kuliner',
    goals=[
        'membantah kesimpulan secara halus ("bukan berarti ...") dengan 〜わけではない',
        'menyatakan sesuatu mustahil ("tidak mungkin ...") memakai 〜わけがない',
        'mengenal kosakata belanja, kualitas barang, dan obral di pasar',
        'membaca dan menulis 5 kanji N3: 黒 夕 鳥 牛 犬',
    ],
    warmup=[
        fill('たこやきが食べたくてたまりません', '食べたくて', lead='Lengkapi:', hint='ingin makan'),
        fill('今日はねびきだから、安いわけです', 'わけ', lead='Lengkapi:', hint='pantas saja'),
        fill('かぞくに会いたくてたまりません', 'たまりません', lead='Lengkapi:', hint='sangat / tak tertahan'),
    ],
    vocab=[
        ('Barang dan kualitas', ['burando', 'hinshitsu', 'honmono', 'yasuuri', 'waribiki', 'hiyou', 'yuuryou', 'shishutsu']),
        ('Nuansa bantahan', ['kanarazushimo', 'shiranai', 'nesage', 'neage', 'keihi', 'shiharai']),
    ],
    trace=['honmono', 'yasuuri'],
    spell=['burando', 'hinshitsu'],
    patterns=[
        Pattern(
            'wake-dewanai',
            '〜わけではない: bukan berarti ...',
            'bentuk biasa (なA + な / N + の) + わけではありません',
            examples=['安い店の品質が悪いわけではありません'],
            body='Gunakan *〜わけではありません* untuk meluruskan anggapan agar tidak digeneralisasi ("bukan berarti jelek", "tidak selalu begitu"). Pola ini sering dipasangkan dengan *必ずしも* ("belum tentu").',
            tips=[
                'Bedakan わけではありません ("bukan berarti", masih mungkin sebaliknya) dengan わけがありません ("mustahil / tidak mungkin sama sekali").',
            ],
            exercise=[
                fill('安い店の品質が悪いわけではありません', 'わけではありません', hint='bukan berarti'),
                order('安い店の品質が悪いわけではありません', ['安い店の', '品質が', '悪い', 'わけではありません']),
                write('Tulis: "Sayur di jalan pertokoan belum tentu segar."', 'しょうてんがいの野菜が必ずしもしんせんなわけではありません'),
            ],
        ),
        Pattern(
            'wake-ganai',
            '〜わけがない: tidak mungkin ...',
            'bentuk biasa (なA + な / N + の) + わけがありません',
            examples=['この時計が本物のわけがありません', 'しょうてんがいの店員が知らないわけがありません'],
            body='Pakai *〜わけがありません* untuk menegaskan bahwa sesuatu benar-benar mustahil menurut logika atau kenyataan. Untuk kata benda di depannya, hubungkan dengan *の* (*本物のわけがありません*).',
            tips=[
                'Jangan tertukar partikelnya: わけではありません berarti "bukan berarti", sedangkan わけがありません berarti "tidak mungkin sama sekali".',
            ],
            exercise=[
                fill('この時計が本物のわけがありません', 'わけがありません', hint='tidak mungkin'),
                order('この時計が本物のわけがありません', ['この時計が', '本物の', 'わけがありません']),
                write('Tulis: "Toko yang populer tidak mungkin sepi."', '人気の店が静かなわけがありません'),
            ],
        ),
    ],
    kanji_words={
        '黒': [('黒', 'くろ', 'hitam (warna)')],
        '夕': [('夕立', 'ゆうだち', 'hujan deras sore hari')],
        '鳥': [('鳥', 'とり', 'burung')],
        '牛': [('牛肉', 'ぎゅうにく', 'daging sapi')],
        '犬': [('犬', 'いぬ', 'anjing')],
    },
    dialog={
        'title': 'Cek barang di jalan pertokoan',
        'intro': 'Saat mampir ke toko murah di jalan pertokoan Osaka, Tanaka dan Rina membahas kualitas barang serta jam tangan obral.',
        'lines': [
            ('Rina', '安い店の品質が悪いわけではありません'),
            ('Tanaka', 'この時計が本物のわけがありません'),
            ('Rina', 'しょうてんがいの店員が知らないわけがありません'),
            ('Tanaka', '人気だから、朝に売り切れになるわけです'),
        ],
        'questions': [
            ask('Apa pendapat Rina soal kualitas barang di toko murah?', 'Bukan berarti kualitasnya jelek.'),
            ask('Kenapa Tanaka meragukan jam tangan yang mereka lihat?', 'Ia yakin jam itu tidak mungkin asli (本物のわけがありません).'),
        ],
    },
    culture=[
        (
            'Tawar-menawar ramah ala Osaka',
            'Di banyak wilayah Jepang, harga toko jarang ditawar. Namun di pasar tradisional dan しょうてんがい Osaka, pembeli kadang bercanda akrab menanyakan diskon kecil, dan pedagang menanggapi dengan humor hangat.',
        ),
        (
            'Tiga serangkai わけ di JLPT N3',
            'Tiga pola わけです (pantas saja), わけではありません (bukan berarti), dan わけがありません (mustahil) sangat sering keluar berdampingan di ujian N3. Perhatikan partikel tengahnya (だ/では/が) agar artinya tidak tertukar.',
        ),
    ],
    final=[
        read('安い店の品質が悪いわけではありません'),
        read('しょうてんがいの店員が知らないわけがありません'),
        write('Tulis: "Jam ini tidak mungkin asli."', 'この時計が本物のわけがありません'),
        kanji_write(('くろ', '黒'), ('ゆうだち', '夕立'), ('とり', '鳥'), ('ぎゅうにく', '牛肉'), ('いぬ', '犬')),
    ],
    can=[
        'meluruskan anggapan secara halus dengan 〜わけではありません',
        'menyatakan kemustahilan dengan 〜わけがありません',
        'membaca dan menulis kanji 黒 夕 鳥 牛 犬',
    ],
)
