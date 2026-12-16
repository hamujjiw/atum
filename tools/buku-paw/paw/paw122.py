from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-122',
    series='Kyoto · Tahap 1 · Tiba di Kyoto',
    goals=[
        'menyatakan tidak ada pilihan lain ("terpaksa ...") memakai V(kamus)しかない',
        'menyatakan melakukan sesuatu persis sesuai arahan/tulisan dengan V(た)／Nのとおりに',
        'mengenal kosakata rumah tangga, buku petunjuk, dan transportasi Kyoto',
        'membaca dan menulis 5 kanji N3: 数 約 性 制 活',
    ],
    warmup=[
        fill('京都に来てはじめてまいこを見ました', 'はじめて', lead='Lengkapi:', hint='baru setelah'),
        fill('京都に引っ越していらい毎日お茶を飲んでいます', 'いらい', lead='Lengkapi:', hint='sejak'),
        fill('まいこを見ていらい着物に興味があります', '興味', lead='Lengkapi:', hint='minat'),
    ],
    vocab=[
        ('Kejadian di jalan dan Kyoto', ['nai-v', 'shuuden', 'kinkakuji', 'kazu', 'odoroite', 'genjitsu', 'gimon']),
        ('Arahan dan petunjuk', ['itta', 'kaite-aru', 'setsumeisho', 'gutaiteki', 'kuwashii', 'aimai']),
    ],
    trace=['kazu', 'shuuden'],
    spell=['kinkakuji', 'setsumeisho'],
    patterns=[
        Pattern(
            'v-shika-nai',
            'V(kamus)しかない: tidak ada pilihan lain selain ...',
            'V(kamus) + しかありません',
            examples=['バスが来ないから歩くしかありません', '地図がないから人に聞くしかありません'],
            body='Gunakan *V(kamus)しかありません* ketika semua opsi lain tertutup sehingga kamu mau tidak mau harus melakukan V ("terpaksa jalan kaki", "terpaksa bertanya ke orang").',
            tips=[
                'しか selalu menuntut akhiran negatif (しかありません / しかない); jangan pakai bentuk positif seperti ✗{歩くしかあります}.',
            ],
            exercise=[
                fill('バスが来ないから歩くしかありません', 'しかありません', hint='terpaksa / tak ada pilihan lain'),
                order('地図がないから人に聞くしかありません', ['地図が', 'ないから', '人に聞く', 'しかありません']),
                write('Tulis: "Kereta terakhir sudah tidak ada, jadi terpaksa naik taksi."', '終電がないからタクシーに乗るしかありません'),
            ],
        ),
        Pattern(
            'toori',
            'V(た)／Nのとおりに: sesuai dengan ...',
            'V(kamus / た) + とおりに · N + のとおりに',
            examples=['大家さんが言ったとおりにごみを出しました', '説明書のとおりに作りました'],
            body='Pakai *とおりに* untuk menyatakan bahwa kamu melakukan sesuatu sama persis mengikuti petunjuk, perkataan, atau tulisan (*言ったとおりに*, *説明書のとおりに*, *書いてあるとおりに*).',
            tips=[
                'Jika menempel langsung pada kata benda, gunakan のとおりに (説明書のとおりに); jika pada kata kerja, langsung menempel tanpa の.',
            ],
            exercise=[
                fill('説明書のとおりに作りました', 'のとおりに', hint='sesuai dengan'),
                order('大家さんが言ったとおりにごみを出しました', ['大家さんが', '言ったとおりに', 'ごみを', '出しました']),
                write('Tulis: "Saya berjalan sesuai yang tertulis di peta."', '地図に書いてあるとおりに歩きます'),
            ],
        ),
    ],
    kanji_words={
        '数': [('数', 'かず', 'jumlah')],
        '約': [('約束', 'やくそく', 'janji')],
        '性': [('性格', 'せいかく', 'sifat, watak')],
        '制': [('制服', 'せいふく', 'seragam')],
        '活': [('新生活', 'しんせいかつ', 'kehidupan baru')],
    },
    dialog={
        'title': 'Aturan sampah dan bus kota Kyoto',
        'intro': 'Sambil membereskan barang di rumah sewa Kyoto, Rina mengobrol dengan Tanaka tentang aturan pemilik rumah dan naik bus.',
        'lines': [
            ('Rina', '大家さんが言ったとおりにごみを出しました'),
            ('Tanaka', '説明書のとおりに作りました'),
            ('Rina', 'バスが来ないから歩くしかありません'),
            ('Tanaka', '地図がないから人に聞くしかありません'),
            ('Rina', '終電がないからタクシーに乗るしかありません'),
        ],
        'questions': [
            ask('Rina membuang sampah mengikuti arahan siapa?', 'Mengikuti yang dikatakan pemilik rumah (大家さん).'),
            ask('Kenapa Rina terpaksa jalan kaki dan terpaksa naik taksi?', 'Karena busnya tidak datang, dan karena kereta terakhir sudah tidak ada (終電がないから).'),
        ],
    },
    culture=[
        (
            'Mengandalkan bus kota di Kyoto',
            'Berbeda dari Osaka yang padat jalur kereta bawah tanah, banyak kuil bersejarah Kyoto seperti きんかくじ (Kinkakuji) lebih mudah dijangkau dengan bus kota. Saat musim wisata padat, jalan kaki antartempat sering lebih cepat daripada menunggu bus.',
        ),
        (
            'Mengenal istilah しゅうでん',
            'Kereta dan bus di Jepang tidak beroperasi 24 jam. Mengetahui jam しゅうでん (kereta terakhir, biasanya sekitar tengah malam) sangat penting agar tidak terpaksa naik taksi pulang.',
        ),
    ],
    final=[
        read('地図がないから人に聞くしかありません'),
        read('大家さんが言ったとおりにごみを出しました'),
        write('Tulis: "Saya membuatnya sesuai buku petunjuk."', '説明書のとおりに作りました'),
        kanji_write(('かず', '数'), ('やくそく', '約束'), ('せいかく', '性格'), ('せいふく', '制服'), ('しんせいかつ', '新生活')),
    ],
    can=[
        'menyatakan ketiadaan pilihan lain memakai V(kamus)しかありません',
        'menyatakan tindakan sesuai petunjuk atau ucapan dengan とおりに',
        'membaca dan menulis kanji 数 約 性 制 活',
    ],
)
