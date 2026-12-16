from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-259',
    series='Sendai · Tahap 10 · Sastra & Kampus',
    goals=[
        'menyampaikan dugaan resmi atau perkiraan beralasan memakai 〜ものとおもわれる',
        'mengajukan dugaan atau pendapat halus bergaya tulis memakai 〜ではあるまいか',
        'mengenal kosakata penulisan, pengarang, esai pendek, kecenderungan, dan cara lama',
        'membaca dan menulis 5 kanji N2: 述 著 傾 揺 召',
    ],
    warmup=[
        fill('古い書籍の補修が早いかといえば、そうではありません', 'かといえば', lead='Lengkapi:', hint='kalau ditanya apakah'),
        fill('明日は資料室が休みだとか', 'だとか', lead='Lengkapi:', hint='katanya'),
        fill('アーカイブの目録がもうすぐ完成するとか', 'とか', lead='Lengkapi:', hint='kabarnya'),
    ],
    vocab=[
        ('Tulisan dan pengarang', ['noberu', 'kijutsu', 'chosha', 'chosaku', 'shouronbun', 'juurai']),
        ('Arah dan gerakan', ['tomonau', 'douhan', 'shitagau', 'ichijirushii', 'keikou', 'katamukeru', 'yurasu']),
    ],
    trace=['chosha', 'kijutsu'],
    spell=['noberu', 'keikou'],
    patterns=[
        Pattern(
            'mono-to-omowareru',
            '〜ものとおもわれる: diperkirakan / diduga ...',
            'Bentuk biasa (V / いA / なAな) + ものとおもわれる (sopan: おもわれます)',
            examples=['著者は長い時間をかけたものとおもわれます', 'この記述には深い意味があるものとおもわれます'],
            body='Pola *ものとおもわれる* menyampaikan *dugaan resmi atau perkiraan objektif* berdasarkan bukti, data, atau pertimbangan matang. Nadanya sangat formal, sehingga lazim muncul dalam berita, makalah akademik, dan laporan pengamatan.',
            tips=[
                'Berbeda dari dugaan pribadi biasa, bentuk pasif おもわれる memberi kesan kesimpulan bersama yang objektif.',
                'Hindari memakai pola ini untuk tebakan pribadi ringan seperti menu makan siang; gunakan dalam konteks resmi atau ilmiah.',
            ],
            exercise=[
                fill('著者は長い時間をかけたものとおもわれます', 'ものとおもわれます', hint='diperkirakan'),
                order('この記述には深い意味があるものとおもわれます', ['この記述には', '深い意味がある', 'ものとおもわれます']),
                write('Tulis: "Uraian ini diduga menyimpan makna yang dalam."', 'この記述には深い意味があるものとおもわれます'),
            ],
        ),
        Pattern(
            'dewa-aru-mai-ka',
            '〜ではあるまいか: bukankah ...? (dugaan halus)',
            'N / なA (atau V・いA + の) + ではあるまいか',
            examples=['この傾向は重要ではあるまいか', '従来の方法には問題があるのではあるまいか'],
            body='Pola *ではあるまいか* adalah cara *bergaya tulis dan halus* untuk mengajukan dugaan atau pendapat: *"bukankah ...?"* atau *"jangan-jangan ..."*. Dengan membungkus pendapat sebagai pertanyaan lembut, penulis mengajak pembaca ikut berpikir.',
            tips=[
                'Setelah kata benda atau kata sifat な, langsung tempelkan ではあるまいか (重要ではあるまいか, 特別ではあるまいか).',
                'Untuk kata kerja atau kata sifat い, sisipkan の sebelum ではあるまいか (問題があるのではあるまいか).',
            ],
            exercise=[
                fill('この傾向は重要ではあるまいか', 'ではあるまいか', hint='bukankah'),
                order('従来の方法には問題があるのではあるまいか', ['従来の方法には', '問題があるの', 'ではあるまいか']),
                write('Tulis: "Bukankah cara lama menyimpan suatu masalah?"', '従来の方法には問題があるのではあるまいか'),
            ],
        ),
    ],
    kanji_words={
        '述': [('述べる', 'のべる', 'mengemukakan')],
        '著': [('著者', 'ちょしゃ', 'pengarang buku')],
        '傾': [('傾向', 'けいこう', 'kecenderungan')],
        '揺': [('揺らす', 'ゆらす', 'menggoyangkan')],
        '召': [('召し上がる', 'めしあがる', 'makan, minum (hormat)')],
    },
    dialog={
        'title': 'Membahas buku dan esai di ruang seminar',
        'intro': 'Sambil mempersiapkan diskusi kecil tentang buku sejarah sastra Tohoku, Tanaka dan Rina bertukar perkiraan soal isi uraian pengarang dan topik esai.',
        'lines': [
            ('Tanaka', '著者は長い時間をかけたものとおもわれます'),
            ('Rina', 'この記述には深い意味があるものとおもわれます'),
            ('Tanaka', '小論文をかく学生がふえるものとおもわれます'),
            ('Rina', 'この傾向は重要ではあるまいか'),
            ('Tanaka', '従来の方法には問題があるのではあるまいか'),
        ],
        'questions': [
            ask('Apa perkiraan Tanaka dan Rina mengenai pengarang dan uraian bukunya?', 'Pengarang diperkirakan menghabiskan waktu lama, dan uraiannya diduga menyimpan makna yang dalam.'),
            ask('Pertanyaan halus apa yang diajukan Tanaka tentang cara lama?', 'Ia bertanya apakah cara lama menyimpan suatu masalah (従来の方法には問題があるのではあるまいか).'),
        ],
    },
    culture=[
        (
            'Jejak Matsuo Basho di Sendai dan Matsushima',
            'Pada tahun 1689, penyair haiku terkenal Matsuo Basho menyusuri Tohoku dan mengisahkan perjalanannya dalam *Oku no Hosomichi* (Jalan Sempit ke Utara). Ia singgah di Sendai dan terpesona oleh keindahan malam bulan purnama di Matsushima.',
        ),
        (
            'Tradisi menulis shouronbun di Jepang',
            'Di SMA dan universitas Jepang, *shouronbun* (esai pendek argumentatif) menjadi keterampilan penting, termasuk dalam seleksi masuk. Penulis dilatih memaparkan kecenderungan data secara objektif lalu menutup dengan pendapat yang sopan dan logis.',
        ),
    ],
    final=[
        read('小論文をかく学生がふえるものとおもわれます'),
        read('著者の意見は特別ではあるまいか'),
        write('Tulis: "Bukankah kecenderungan ini sangat penting?"', 'この傾向は重要ではあるまいか'),
        kanji_write(('のべる', '述べる'), ('ちょしゃ', '著者'), ('けいこう', '傾向'), ('ゆらす', '揺らす'), ('めしあがる', '召し上がる')),
    ],
    can=[
        'menyampaikan dugaan resmi yang objektif memakai 〜ものとおもわれる',
        'mengajukan pendapat halus bergaya tulis memakai 〜ではあるまいか',
        'membaca dan menulis kanji 述 著 傾 揺 召',
    ],
)
