from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-41',
    series='Hiroshima · Tahap 9 · Pengalaman dan perubahan',
    goals=[
        'mengubah kata kerja ke bentuk た dengan aturan yang sejajar dengan bentuk て',
        'menceritakan pengalaman ("pernah ...") memakai Vたことがあります',
        'menyebut frekuensi pengalaman dengan いちど dan なんかいも',
        'membaca dan menulis kanji 空',
    ],
    warmup=[
        fill('この店でカードを使う事が出来ます', '事が出来ます', lead='Lengkapi:', hint='bisa memakai'),
        fill('しゅみはサッカーを見る事です', '事です', lead='Lengkapi:', hint='hobi menonton'),
        fill('寝る前に本を読みます', '前に', lead='Isi kata urutan:', hint='sebelum tidur'),
    ],
    vocab=[
        ('Wisata dan budaya Jepang', ['kimono', 'mt-fuji', 'onsen', 'festival', 'fireworks', 'temple', 'castle', 'peace-park']),
        ('Pengalaman dan frekuensi', ['experience', 'once-t', 'many-times']),
        ('Bentuk た kata kerja', ['go-ta', 'wear-ta', 'eat-ta', 'see-ta', 'climb-ta', 'enter-ta', 'make-ta', 'read-ta']),
    ],
    trace=['go-ta', 'experience', 'onsen'],
    spell=['kimono', 'festival', 'fireworks', 'peace-park'],
    patterns=[
        Pattern(
            'ta-koto',
            'Vたことがあります: menceritakan pengalaman ("pernah ...")',
            'V bentuk た + ことがあります',
            examples=[
                'みやじまへ行った事があります',
                '着物を着た事があります',
                'ふじさんに登った事がありますか',
                'おんせんに入った事があります',
                'なんかいもおこのみやきを食べた事があります',
            ],
            body='Cara membuat *bentuk た* sama persis dengan bentuk て, cukup ganti akhiran *て* menjadi *た* (dan *で* '
                 'menjadi *だ*): 行って → *いった*, 食べて → *たべた*, 読んで → *よんだ*. Gabungkan bentuk た dengan '
                 '*ことがあります* untuk arti "pernah mengalami ..." (*けいけん*). Jawaban singkat "pernah sekali" adalah '
                 '*はい、いちどあります*.',
            tips=[
                'Pakai Vたことがあります untuk pengalaman hidup secara umum, bukan kejadian rutin seperti "kemarin makan nasi".',
                'Jangan memakai ました di depan ことがあります: bukan ✗{行きました事があります}, melainkan 行った事があります.',
                'Dalam tulisan Jepang modern, こと pada pola ことがあります lazim ditulis dalam hiragana.',
            ],
            exercise=[
                fill('みやじまへ行った事があります', '行った', hint='pergi (bentuk た)'),
                fill('おんせんに入った事があります', '事があります', hint='pernah'),
                order('ふじさんに登った事がありますか', ['ふじさんに', '登った', '事が', 'ありますか']),
                write('Tulis: "Saya pernah membuat okonomiyaki."', 'おこのみやきを作った事があります'),
            ],
        ),
    ],
    kanji_words={
        '空': [('空', 'そら', 'langit')],
    },
    dialog={
        'title': 'Berbagi pengalaman di Jepang',
        'intro': 'Tanaka dan Rina saling bercerita tentang tempat dan budaya Jepang yang pernah mereka coba.',
        'lines': [
            ('Tanaka', 'ふじさんに登った事がありますか'),
            ('Rina', 'はい、いちどあります'),
            ('Rina', 'みやじまへ行った事があります'),
            ('Tanaka', 'おんせんに入った事があります'),
            ('Rina', 'なんかいもおこのみやきを食べた事があります'),
            ('Tanaka', '着物を着た事があります'),
        ],
        'questions': [
            ask('Apakah Rina pernah mendaki Gunung Fuji? Berapa kali?', 'Ya, pernah sekali (はい、いちどあります).'),
            ask('Seberapa sering Rina pernah makan okonomiyaki?', 'Sudah berkali-kali (なんかいも).'),
            ask('Dua pengalaman apa yang diceritakan Tanaka?', 'Pernah berendam di onsen (おんせんに入った事があります) dan memakai kimono (着物を着た事があります).'),
        ],
    },
    culture=[
        (
            'Taman Perdamaian (へいわこうえん) dan kastel Hiroshima',
            'へいわこうえん di pusat kota Hiroshima menjadi tempat tenang untuk mengenang sejarah dan perdamaian, '
            'tidak jauh dari おしろ (Kastel Hiroshima) yang dikelilingi parit air dan pepohonan.',
        ),
        (
            'Etika masuk pemandian air panas (おんせん)',
            'Sebelum masuk ke kolam air panas おんせん, pengunjung wajib membilas badan sampai bersih di area pancuran '
            'terlebih dahulu, dan handuk kecil tidak boleh dicelupkan ke dalam air kolam.',
        ),
    ],
    final=[
        read('このまんがを読んだ事があります'),
        read('着物を着た事があります'),
        write('Tulis: "Saya pernah membuat okonomiyaki."', 'おこのみやきを作った事があります'),
        kanji_write(('そら', '空')),
    ],
    can=[
        'mengubah kata kerja ke bentuk た dari bentuk て',
        'bertanya dan menceritakan pengalaman memakai Vたことがあります',
        'menyebut frekuensi pengalaman dengan いちど dan なんかいも',
        'membaca dan menulis kanji 空',
    ],
    minutes=35,
)
