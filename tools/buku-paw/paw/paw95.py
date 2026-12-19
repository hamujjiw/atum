from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-95',
    series='Kobe · Tahap 12 · Pamit dari Kobe',
    goals=[
        'menjelaskan urutan langkah ("sesudah melakukan ..., lalu ...") memakai Vた後で',
        'mengungkapkan penyesalan atas hal yang tidak dilakukan ("seharusnya tadi ...") memakai Vばよかったです',
        'menceritakan kegiatan memasak bersama dan refleksi kenangan di 神戸',
        'membaca dan menulis 4 kanji: 品 昼 神 戸',
    ],
    warmup=[
        fill('熱いうちに食べましょう', 'うちに', lead='Lengkapi:', hint='selagi panas'),
        fill('肉のかわりにとうふを入れます', 'のかわりに', lead='Lengkapi:', hint='sebagai ganti'),
        order('友だちのかわりに私が切ります', ['友だち', 'の', 'かわりに', '私', 'が', '切ります']),
    ],
    vocab=[
        ('Langkah dapur (bentuk た)', ['kitta', 'aratta']),
        ('Penyesalan (〜ばよかった)', ['motto', 'benkyousureba', 'toreba', 'kureba', 'zannen']),
    ],
    trace=['zannen', 'motto'],
    spell=['kitta', 'aratta', 'kureba'],
    patterns=[
        Pattern(
            'ta-ato-de',
            'Vた後で: menyatakan urutan "sesudah ..., lalu ..."',
            'V(bentuk た) + 後で、 + tindakan berikutnya',
            examples=[
                '手を洗った後で、野菜を切ります',
                '野菜を切った後で、なべに入れます',
                'なべを食べた後で、さらを洗います',
                '昼ご飯を食べた後で、買い物に行きます',
            ],
            body='Pola *Vた後で* menjelaskan urutan dua kegiatan dengan jelas: *setelah langkah pertama tuntas, baru '
                 'melakukan langkah kedua* (*手を洗った後で、野菜を切ります*, *食べた後で、さらを洗います*). Di depan 後で '
                 'selalu pakai kata kerja bentuk lampau (*た*), walaupun kalimatnya berbicara tentang rencana nanti.',
            tips=[
                'Jangan memakai bentuk kamus sebelum 後で: 食べた後で, bukan ✗{食べる後で}. (Kebalikannya, 前に memakai bentuk kamus.)',
                'Beda Vてから dan Vた後で: keduanya mirip, tetapi Vた後で lebih fokus pada urutan waktu dua kegiatan terpisah.',
            ],
            exercise=[
                fill('野菜を切った後で、なべに入れます', '切った後で', hint='sesudah memotong'),
                order('手を洗った後で、野菜を切ります', ['手', 'を', '洗った', '後で、', '野菜', 'を', '切ります']),
                write('Tulis: "Sesudah makan nabe, saya mencuci piring."', 'なべを食べた後で、さらを洗います'),
            ],
        ),
        Pattern(
            'ba-yokatta',
            'Vばよかったです: menyesal "seharusnya tadi ..."',
            'V(bentuk ば) + よかったです',
            examples=[
                'もっと日本語を勉強すればよかったです',
                '早く来ればよかったです',
            ],
            body='Saat menengok ke belakang dan *menyesal karena tidak melakukan sesuatu*, gabungkan kata kerja bentuk '
                 '*ば* dengan *よかったです* (*もっと日本語を勉強すればよかったです* = seharusnya saya belajar lebih banyak; '
                 '*早く来ればよかったです* = seharusnya datang lebih awal; *写真をもっととればよかったです*).',
            tips=[
                'Bedakan rasa keduanya: Vてよかったです = *lega* ("untung tadi kulakukan") vs Vばよかったです = *menyesal* ("seharusnya tadi kulakukan").',
                'Kata もっと ("lebih banyak") sering menemani pola ini saat mengenang masa tinggal di suatu kota.',
            ],
            exercise=[
                fill('もっと日本語を勉強すればよかったです', '勉強すれば', hint='seharusnya belajar'),
                order('写真をもっととればよかったです', ['写真', 'を', 'もっと', 'とれば', 'よかったです']),
                write('Tulis: "Seharusnya saya pergi ke Gunung Rokko juga."', 'ろっこうさんにも行けばよかったです'),
            ],
        ),
    ],
    kanji_words={
        '品': [('品物', 'しなもの', 'barang dagangan'), ('作品', 'さくひん', 'karya seni')],
        '昼': [('昼ご飯', 'ひるごはん', 'makan siang')],
        '神': [('神戸', 'こうべ', 'Kobe')],
        '戸': [('神戸', 'こうべ', 'Kobe')],
    },
    dialog={
        'title': 'Berbagi tugas dapur dan mengenang Kobe',
        'intro': 'Sambil memasak dan membereskan piring setelah makan malam terakhir di Kobe, Rina dan Tanaka mengobrol.',
        'lines': [
            ('Rina', '手を洗った後で、野菜を切ります'),
            ('Tanaka', '野菜を切った後で、なべに入れます'),
            ('Rina', '野菜を切るかわりに、さらを洗います'),
            ('Tanaka', 'なべを食べた後で、さらを洗います'),
            ('Rina', 'もっと日本語を勉強すればよかったです'),
        ],
        'questions': [
            ask('Apa urutan memasak yang dilakukan Rina dan Tanaka?', 'Mencuci tangan dulu, memotong sayur, lalu memasukkannya ke panci nabe.'),
            ask('Apa yang akan dilakukan setelah makan nabe selesai?', 'Mencuci piring (さらを洗います).'),
            ask('Penyesalan kecil apa yang diucapkan Rina di akhir percakapan?', 'Seharusnya ia belajar bahasa Jepang lebih banyak (もっと日本語を勉強すればよかったです).'),
        ],
    },
    culture=[
        (
            'Berbagi tugas saat makan bersama di rumah',
            'Saat diundang makan なべ di apartemen teman di Jepang, tamu biasanya ikut membantu menyiapkan bahan '
            '(野菜を切る) atau bergantian mencuci piring setelah makan (食べた後で、さらを洗います) sebagai tanda keakraban.',
        ),
        (
            'Makna kanji kota 神戸',
            'Nama kota 神戸 terdiri dari dua kanji yang baru kamu pelajari di Paw ini: 神 dan 戸. Secara sejarah, nama '
            'ini berakar dari rumah-rumah penjaga Kuil Ikuta kuno yang hingga kini masih berdiri di pusat Kota Kobe.',
        ),
    ],
    final=[
        read('手を洗った後で、野菜を切ります'),
        read('もっと日本語を勉強すればよかったです'),
        write('Tulis: "Seharusnya saya datang lebih awal."', '早く来ればよかったです'),
        kanji_write(('しなもの', '品物'), ('ひるごはん', '昼ご飯'), ('こうべ', '神戸')),
    ],
    can=[
        'menyatakan urutan kegiatan secara jelas memakai Vた後で',
        'membedakan rasa lega (Vてよかったです) dan penyesalan (Vばよかったです)',
        'membaca dan menulis kanji 品 昼 神 戸',
    ],
)
