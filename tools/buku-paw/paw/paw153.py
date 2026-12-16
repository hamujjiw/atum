from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-153',
    series='Nagoya · Tahap 5 · Jalan-jalan di Osu',
    goals=[
        'menyatakan hasil yang baru ketahuan setelah mencoba sesuatu memakai Vたところ',
        'membatasi tingkat suatu hal ("tidak sampai ...") dengan 〜ほどではない',
        'mengenal kosakata jalan-jalan di Osu, bertanya jalan, dan penilaian',
        'membaca dan menulis 5 kanji N3: 過 幾 似 掛 才',
    ],
    warmup=[
        fill('電車を待つくらいなら、歩いて行きます', 'くらいなら', lead='Lengkapi:', hint='daripada'),
        fill('道がこむくらいなら、抜け道を使うほうがいいです', '抜け道', lead='Lengkapi:', hint='jalan pintas'),
        fill('きっさてんが増えるいっぽうで、食堂はへりました', 'いっぽうで', lead='Lengkapi:', hint='sementara'),
    ],
    vocab=[
        ('Aktivitas jalan-jalan', ['sugosu', 'ikutsuka', 'kaimono-suru', 'tsukimashita', 'mitsukeru', 'kotaeru']),
        ('Reaksi dan komentar', ['iwaremashita', 'kiita', 'tensai', 'shiyakusho', 'jichitai', 'shinsei', 'shoumei']),
    ],
    trace=['sugosu', 'tensai'],
    spell=['ikutsuka', 'kiita'],
    patterns=[
        Pattern(
            'ta-tokoro',
            'Vたところ: waktu mencoba ..., ternyata hasilnya ...',
            'V(た) + ところ、+ hasil yang baru ketahuan',
            examples=['抜け道をとおったところ、早くおおすに着きました', '髪を切ったところ、あにに似ていると言われました'],
            body='Gunakan *V(た)ところ* untuk menceritakan hasil yang baru kamu ketahui atau temukan tepat setelah mencoba melakukan sesuatu ("waktu lewat jalan pintas, ternyata cepat sampai", "waktu potong rambut, dibilang mirip kakak").',
            tips=[
                'Bedakan V(た)ところです di akhir kalimat ("baru saja selesai") dengan V(た)ところ、 di tengah kalimat ("ketika dicoba, ternyata hasilnya ...").',
            ],
            exercise=[
                fill('抜け道をとおったところ、早くおおすに着きました', 'ところ', hint='waktu dicoba, ternyata'),
                order('髪を切ったところ、あにに似ていると言われました', ['髪を切った', 'ところ、', 'あにに似ている', 'と言われました']),
                write('Tulis: "Waktu tanya ke penjaga toko, ternyata dia kasih tahu beberapa."', '店の人に聞いたところ、幾つか教えてくれました'),
            ],
        ),
        Pattern(
            'hodo-wa-nai',
            '〜ほどではない: tidak sampai setinggi itu',
            'V(kamus) / N + ほどではありません',
            examples=['寒いけど、コートを着るほどではありません', '彼は日本語が上手だけど、天才ほどではありません'],
            body='Pakai *〜ほどではありません* untuk meredam tingkat suatu keadaan agar tidak berlebihan ("memang dingin, tapi tidak sampai perlu mantel", "memang jago, tapi tidak sampai jenius").',
            tips=[
                'Pola ini hampir selalu didahului pengakuan ringan dengan けど / だけど ("memang ..., tapi tidak sampai ...").',
            ],
            exercise=[
                fill('寒いけど、コートを着るほどではありません', 'ほどではありません', hint='tidak sampai'),
                order('彼は日本語が上手だけど、天才ほどではありません', ['彼は日本語が', '上手だけど、', '天才', 'ほどではありません']),
                write('Tulis: "Osu enak buat belanja, tapi tidak sampai tiap hari ke sana."', 'おおすは買い物するのに便利だけど、毎日行くほどではありません'),
            ],
        ),
    ],
    kanji_words={
        '過': [('過ごす', 'すごす', 'menghabiskan waktu')],
        '幾': [('幾つか', 'いくつか', 'beberapa')],
        '似': [('似ている', 'にている', 'mirip')],
        '掛': [('掛けずに', 'かけずに', 'tanpa mengunci')],
        '才': [('天才', 'てんさい', 'jenius')],
    },
    dialog={
        'title': 'Seharian santai di lorong Osu',
        'intro': 'Selesai menghabiskan hari di kawasan Osu, Kenji dan Rina bertukar cerita tentang jalan pintas, potongan rambut baru, dan cuaca.',
        'lines': [
            ('Rina', '抜け道をとおったところ、早くおおすに着きました'),
            ('Kenji', '店の人に聞いたところ、幾つか教えてくれました'),
            ('Kenji', '髪を切ったところ、あにに似ていると言われました'),
            ('Rina', '寒いけど、コートを着るほどではありません'),
            ('Kenji', '彼は日本語が上手だけど、天才ほどではありません'),
        ],
        'questions': [
            ask('Apa hasil yang didapat Rina setelah melewati jalan pintas?', 'Ia sampai di Osu lebih cepat (早くおおすに着きました).'),
            ask('Seberapa dingin cuaca hari itu menurut Rina?', 'Memang dingin, tetapi tidak sampai harus memakai mantel (コートを着るほどではありません).'),
        ],
    },
    culture=[
        (
            'Kuil Osu Kannon dan pasar loak bulanan',
            'Di pintu masuk kawasan belanja おおす berdiri Kuil Osu Kannon yang mencolok dengan bangunan merah menyala. Setiap tanggal 18 dan 28, halaman kuil ramai oleh pasar barang antik terbuka.',
        ),
        (
            'Gaya merendah halus dengan ほどではありません',
            'Dalam percakapan Jepang, saat dipuji atau dimintai penilaian, pola ほどではありません sangat berguna untuk menjawab secara sopan dan tidak berlebihan.',
        ),
    ],
    final=[
        read('髪を切ったところ、あにに似ていると言われました'),
        read('寒いけど、コートを着るほどではありません'),
        write('Tulis: "Waktu lewat jalan pintas, ternyata cepat sampai di Osu."', '抜け道をとおったところ、早くおおすに着きました'),
        kanji_write(('すごす', '過ごす'), ('いくつか', '幾つか'), ('にている', '似ている'), ('かけずに', '掛けずに'), ('てんさい', '天才')),
    ],
    can=[
        'menceritakan hasil temuan setelah mencoba sesuatu memakai Vたところ',
        'membatasi tingkat suatu keadaan memakai 〜ほどではありません',
        'membaca dan menulis kanji 過 幾 似 掛 才',
    ],
)
