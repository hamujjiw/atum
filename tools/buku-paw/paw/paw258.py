from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-258',
    series='Sendai · Tahap 9 · Pustaka & Media',
    goals=[
        'menjawab pertanyaan atau anggapan secara tidak mutlak memakai 〜かといえば',
        'menyampaikan kabar yang didengar secara tidak langsung memakai 〜とか',
        'mengenal kosakata pergantian, perbaikan buku, ruang arsip, dan peminjaman pustaka',
        'membaca dan menulis 5 kanji N2: 替 補 乱 覧 閲',
    ],
    warmup=[
        fill('このこけしの思い出は決してわすれません', '決して', lead='Lengkapi:', hint='takkan pernah'),
        fill('閲覧室は静かだとおもいきや、人が多いです', 'とおもいきや', lead='Lengkapi:', hint='dikira ... ternyata'),
        fill('図書館はあいているとおもいきや、今日は休みでした', 'とおもいきや', lead='Lengkapi:', hint='dikira ... ternyata'),
    ],
    vocab=[
        ('Perawatan dan ganti', ['torikaeru', 'kirikaeru', 'irekae', 'hosoku', 'hoshuu', 'hokyou', 'midareru']),
        ('Arsip dan katalog', ['honbun', 'shoko', 'mokuroku', 'shiryoushitsu', 'kashidashi', 'aakaibu']),
    ],
    trace=['hoshuu', 'shoko'],
    spell=['hosoku', 'mokuroku'],
    patterns=[
        Pattern(
            'ka-to-ieba',
            '〜かといえば: kalau ditanya apakah ..., tidak juga',
            'Bentuk biasa (V / いA / なA・N tanpa だ) + かといえば、 + jawaban halus',
            examples=['古い書籍の補修が早いかといえば、そうではありません', 'この補足がじゅうぶんかといえば、まだたりません'],
            body='Pola *かといえば* mengajukan ulang suatu anggapan atau pertanyaan, lalu *membantahnya secara halus dan tidak mutlak* ("kalau ditanya cepat, tidak juga"). Pola ini membuat pendapat kritis terdengar objektif, tenang, dan sopan.',
            tips=[
                'Setelah kata sifat な seperti じゅうぶん, langsung tempelkan かといえば tanpa だ.',
                'Sering diikuti jawaban bantahan ringan seperti そうではありません, まだたりません, atau 少し難しいです.',
            ],
            exercise=[
                fill('古い書籍の補修が早いかといえば、そうではありません', 'かといえば', hint='kalau ditanya apakah'),
                order('この補足がじゅうぶんかといえば、まだたりません', ['この補足が', 'じゅうぶん', 'かといえば、', 'まだたりません']),
                write('Tulis: "Kalau ditanya tambahan ini cukup, masih kurang."', 'この補足がじゅうぶんかといえば、まだたりません'),
            ],
        ),
        Pattern(
            'to-ka',
            '〜とか: katanya / kabarnya ...',
            'Bentuk biasa (V / いA / なA・Nだ) + とか',
            examples=['明日は資料室が休みだとか', 'アーカイブの目録がもうすぐ完成するとか'],
            body='Pola *とか* di akhir kalimat dipakai untuk menyampaikan *kabar atau rumor yang didengar secara tidak langsung* ("katanya ...", "kabarnya ..."). Berbeda dari そうです, akhiran ini memberi kesan pembicara belum memastikan kebenarannya secara langsung.',
            tips=[
                'Sertakan だ setelah kata benda atau kata sifat な sebelum とか (休みだとか).',
                'Pola ini ringkas dan sedikit tidak pasti; hindari memakainya dalam pengumuman resmi yang menuntut kepastian penuh.',
            ],
            exercise=[
                fill('明日は資料室が休みだとか', 'だとか', hint='katanya'),
                order('アーカイブの目録がもうすぐ完成するとか', ['アーカイブの目録が', 'もうすぐ', '完成するとか']),
                write('Tulis: "Kabarnya katalog arsip digital segera rampung."', 'アーカイブの目録がもうすぐ完成するとか'),
            ],
        ),
    ],
    kanji_words={
        '替': [('取り替える', 'とりかえる', 'mengganti baru')],
        '補': [('補足', 'ほそく', 'keterangan tambahan')],
        '乱': [('乱れる', 'みだれる', 'menjadi berantakan')],
        '覧': [('一覧', 'いちらん', 'daftar ringkas')],
        '閲': [('閲覧', 'えつらん', 'baca di tempat')],
    },
    dialog={
        'title': 'Di ruang dokumentasi dan arsip',
        'intro': 'Saat mencari catatan sejarah kota di ruang dokumentasi, Tanaka dan Rina membicarakan progres perbaikan buku lama serta kabar jadwal ruang arsip.',
        'lines': [
            ('Rina', '古い書籍の補修が早いかといえば、そうではありません'),
            ('Tanaka', '入れ替えが今日おわるかといえば、少し難しいです'),
            ('Rina', '明日は資料室が休みだとか'),
            ('Tanaka', 'アーカイブの目録がもうすぐ完成するとか'),
            ('Rina', 'この書籍は貸出できないとか'),
        ],
        'questions': [
            ask('Apakah pertukaran isi arsip bisa selesai hari ini?', 'Agak sulit untuk selesai hari ini (入れ替えが今日おわるかといえば、少し難しいです).'),
            ask('Dua kabar apa yang disampaikan Rina tentang ruang dokumentasi dan buku tersebut?', 'Katanya besok ruang dokumentasi tutup, dan buku itu tidak bisa dipinjam keluar.'),
        ],
    },
    culture=[
        (
            'Merawat arsip dan memori Tohoku',
            'Setelah gempa besar Jepang Timur 2011, banyak perpustakaan di Sendai dan Tohoku menggalakkan proyek arsip digital (*aakaibu*) untuk menyimpan foto, rekaman suara, dan kesaksian warga agar sejarah serta pelajaran kebencanaan tetap terjaga.',
        ),
        (
            'Etika ruang dokumentasi dan peminjaman',
            'Di Jepang, buku langka di *shiryoushitsu* (ruang dokumentasi) biasanya hanya untuk *etsuran* (baca di tempat) dan tidak bisa dipinjam keluar. Pengunjung diminta menjaga keheningan serta membalik halaman tua dengan hati-hati.',
        ),
    ],
    final=[
        read('入れ替えが今日おわるかといえば、少し難しいです'),
        read('この書籍は貸出できないとか'),
        write('Tulis: "Katanya besok ruang dokumentasi sedang tutup."', '明日は資料室が休みだとか'),
        kanji_write(('とりかえる', '取り替える'), ('ほそく', '補足'), ('みだれる', '乱れる'), ('いちらん', '一覧'), ('えつらん', '閲覧')),
    ],
    can=[
        'membantah anggapan secara halus dan tidak mutlak memakai 〜かといえば',
        'menyampaikan kabar tidak langsung di akhir kalimat memakai 〜とか',
        'membaca dan menulis kanji 替 補 乱 覧 閲',
    ],
)
