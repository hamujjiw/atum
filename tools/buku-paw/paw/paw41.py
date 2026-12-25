from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-41',
    series='Hiroshima, Tahap 9: Pengalaman dan perubahan',
    goals=[
        'mengubah kata kerja ke bentuk た dengan aturan yang sejajar dengan bentuk て',
        'menceritakan pengalaman ("pernah ...") memakai Vたことがあります',
        'menyebut frekuensi pengalaman dengan いちど dan なんかいも',
        'menyebut beberapa kegiatan sebagai contoh memakai Vたり、Vたりします',
        'membaca dan menulis kanji 空',
    ],
    warmup=[
        fill('この店でカードを使うことができます', 'ことができます', lead='Lengkapi:', hint='bisa memakai'),
        fill('しゅみはサッカーを見ることです', 'ことです', lead='Lengkapi:', hint='hobi menonton'),
        fill('寝る前に本を読みます', '前に', lead='Isi kata urutan:', hint='sebelum tidur'),
    ],
    vocab=[
        ('Wisata dan budaya Jepang', ['kimono', 'mt-fuji', 'onsen', 'festival', 'fireworks', 'temple', 'castle', 'peace-park']),
        ('Pengalaman dan frekuensi', ['experience', 'once-t', 'many-times']),
        ('Bentuk た kata kerja', ['go-ta', 'wear-ta', 'eat-ta', 'see-ta', 'climb-ta', 'enter-ta', 'make-ta', 'read-ta']),
        ('Bentuk たり kata kerja', ['read-tari', 'see-tari', 'climb-tari', 'enter-tari', 'eat-tari', 'wear-tari']),
    ],
    trace=['go-ta', 'experience', 'onsen'],
    spell=['kimono', 'festival', 'fireworks', 'peace-park'],
    patterns=[
        Pattern(
            'ta-koto',
            'Vたことがあります: menceritakan pengalaman ("pernah ...")',
            'V bentuk た + ことがあります',
            examples=[
                'みやじまへ行ったことがあります',
                '着物を着たことがあります',
                'ふじさんに登ったことがありますか',
                'おんせんに入ったことがあります',
                'なんかいもおこのみやきを食べたことがあります',
            ],
            body='Cara membuat *bentuk た* sama persis dengan bentuk て, cukup ganti akhiran *て* menjadi *た* (dan *で* '
                 'menjadi *だ*): 行って → *いった*, 食べて → *たべた*, 読んで → *よんだ*. Gabungkan bentuk た dengan '
                 '*ことがあります* untuk arti "pernah mengalami ..." (*けいけん*). Jawaban singkat "pernah sekali" adalah '
                 '*はい、いちどあります*.',
            tips=[
                'Pakai Vたことがあります untuk pengalaman hidup secara umum, bukan kejadian rutin seperti "kemarin makan nasi".',
                'Jangan memakai ました di depan ことがあります: bukan ✗{行きましたことがあります}, melainkan 行ったことがあります.',
            ],
            exercise=[
                fill('みやじまへ行ったことがあります', '行った', hint='pergi (bentuk た)'),
                fill('おんせんに入ったことがあります', 'ことがあります', hint='pernah'),
                order('ふじさんに登ったことがありますか', ['ふじさんに', '登った', 'ことが', 'ありますか']),
                write('Tulis: "Saya pernah membuat okonomiyaki."', 'おこのみやきを作ったことがあります'),
            ],
        ),
        Pattern(
            'tari-tari',
            'Vたり、Vたりします: menyebut beberapa kegiatan sebagai contoh',
            'V bentuk た + り、V bentuk た + り + します',
            examples=[
                '日曜日は本を読んだり、映画を見たりします',
                '旅行で山に登ったり、おんせんに入ったりしました',
            ],
            body='Tambahkan *り* di belakang bentuk た: 読んだ → *読んだり*, 見た → *見たり*. Pola ini menyebut dua atau '
                 'lebih kegiatan sebagai contoh, jadi masih ada kegiatan lain yang tidak disebut. Kalimatnya selalu ditutup '
                 'dengan *します*, atau *しました* untuk kejadian yang sudah lewat.',
            tips=[
                'Kegiatan terakhir juga memakai たり, lalu ditutup します: bukan ✗{本を読んだり、映画を見ます}, melainkan '
                '本を読んだり、映画を見たりします.',
            ],
            exercise=[
                fill('日曜日は本を読んだり、映画を見たりします', '読んだり', hint='membaca dan lain-lain'),
                fill('旅行で山に登ったり、おんせんに入ったりしました', 'しました', hint='penutup, lampau'),
                order('休みはサッカーを見たり、本を読んだりします', ['休みは', 'サッカーを', '見たり、', '本を', '読んだり', 'します']),
                write('Tulis: "Di festival saya melihat kembang api, makan okonomiyaki, dan lain-lain."', 'お祭りで花火を見たり、おこのみやきを食べたりしました'),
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
            ('Tanaka', 'ふじさんに登ったことがありますか'),
            ('Rina', 'はい、いちどあります'),
            ('Rina', 'みやじまへ行ったことがあります'),
            ('Tanaka', 'おんせんに入ったことがあります'),
            ('Rina', 'なんかいもおこのみやきを食べたことがあります'),
            ('Tanaka', '着物を着たことがあります'),
        ],
        'questions': [
            ask('Apakah Rina pernah mendaki Gunung Fuji? Berapa kali?', 'Ya, pernah sekali (はい、いちどあります).'),
            ask('Seberapa sering Rina pernah makan okonomiyaki?', 'Sudah berkali-kali (なんかいも).'),
            ask('Dua pengalaman apa yang diceritakan Tanaka?', 'Pernah berendam di onsen (おんせんに入ったことがあります) dan memakai kimono (着物を着たことがあります).'),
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
        read('着物を着たことがあります'),
        read('日曜日は本を読んだり、映画を見たりします'),
        write('Tulis: "Saya pernah membuat okonomiyaki."', 'おこのみやきを作ったことがあります'),
        kanji_write(('そら', '空')),
    ],
    can=[
        'mengubah kata kerja ke bentuk た dari bentuk て',
        'bertanya dan menceritakan pengalaman memakai Vたことがあります',
        'menyebut frekuensi pengalaman dengan いちど dan なんかいも',
        'menyebut beberapa kegiatan sebagai contoh memakai Vたり、Vたりします',
        'membaca dan menulis kanji 空',
    ],
    minutes=45,
)
