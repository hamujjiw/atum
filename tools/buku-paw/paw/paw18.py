from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-18',
    series='Fukuoka · Tahap 9 · Arah dan tujuan',
    goals=[
        'menyebut tempat asal datang atau berangkat dengan partikel から (インドネシアから来ます)',
        'menggunakan kata kerja 来ます (datang) dan 出ます (berangkat/keluar) dengan tepat',
        'bertanya asal kedatangan memakai どこから来ますか',
        'membaca dan menulis kanji 来',
    ],
    warmup=[
        fill('明日駅に行きます', 'に', lead='Isi partikel:', hint='ke stasiun'),
        fill('病院へ行きます', 'へ', lead='Isi partikel arah:', hint='ke rumah sakit'),
        fill('どこに行きますか', 'どこ', lead='Lengkapi:', hint='ke mana'),
    ],
    vocab=[
        ('Datang, keluar, tinggal', ['come-v', 'come-masu', 'leave-v', 'leave-masu', 'live-v']),
        ('Jalan dan bus', ['road', 'map', 'bus', 'bus-stop', 'police-box', 'corner']),
    ],
    trace=['come-masu', 'leave-masu', 'bus-stop', 'map'],
    trace_extra={'come-masu': 1, 'leave-masu': 1},
    spell=['road', 'map', 'police-box', 'corner'],
    patterns=[
        Pattern(
            'kara-kuru',
            'Tempatから来ます / 出ます: datang atau berangkat dari',
            'tempat asal + から + 来ます / 出ます',
            examples=['インドネシアから来ます', '友だちは駅から来ます', 'バスはバスていから出ます', 'どこから来ますか'],
            body='Partikel *から* yang sebelumnya berarti "dari" untuk waktu juga dipakai untuk *tempat asal*. '
                 'Pasangkan dengan *来ます* ("datang") untuk menyebut asal kedatangan, atau dengan *出ます* ("berangkat/keluar") '
                 'untuk titik berangkat kendaraan seperti *バスはバスていから出ます*.',
            tips=[
                'Perhatikan perbedaan bacaan kanji 来: bentuk kamus 来る dibaca くる, tetapi bentuk sopan 来ます dibaca きます.',
                'Untuk asal tempat selalu pakai から, bukan ✗{インドネシアに来ます} (yang berarti datang ke Indonesia).',
            ],
            exercise=[
                fill('インドネシアから来ます', 'から', hint='dari'),
                fill('どこから来ますか', 'どこ', hint='dari mana'),
                fill('バスはバスていから出ます', '出ます', hint='berangkat'),
                order('友だちは駅から来ます', ['友だち', 'は', '駅から', '来ます']),
                write('Tulis: "Saya datang dari kota."', '町から来ます'),
            ],
        ),
    ],
    kanji_words={
        '来': [('来る', 'くる', 'datang'), ('来ます', 'きます', 'datang (sopan)')],
    },
    kanji_extra=1,
    dialog={
        'title': 'Menunggu teman di halte bus',
        'intro': 'Tanaka dan Rina mengobrol di dekat halte bus tentang jadwal bus dan kedatangan teman mereka.',
        'lines': [
            ('Tanaka', 'どこから来ますか'),
            ('Rina', 'インドネシアから来ます'),
            ('Tanaka', '友だちは駅から来ます'),
            ('Rina', '八時に駅に着きます'),
            ('Tanaka', 'バスはバスていから出ます'),
            ('Rina', '公園に行きます'),
        ],
        'questions': [
            ask('Dari mana Rina datang dan dari mana temannya datang?', 'Rina datang dari Indonesia; temannya datang dari stasiun (駅).'),
            ask('Jam berapa tiba di stasiun?', 'Jam delapan (八時に駅に着きます).'),
            ask('Dari mana busnya berangkat?', 'Dari halte bus (バスていから出ます).'),
        ],
    },
    culture=[
        (
            'Pos polisi こうばん di sudut kota',
            'Di Jepang ada こうばん (pos polisi kecil) di dekat stasiun atau sudut jalan (*かど*). Selain menjaga '
            'keamanan, petugas di こうばん sangat terbiasa membantu orang yang tersesat sambil menunjukkan arah di peta (*ちず*).',
        ),
        (
            'Naik bus di Jepang',
            'Di banyak kota Jepang (termasuk Fukuoka), penumpang naik bus dari pintu belakang lalu membayar saat turun di '
            'pintu depan. Bus berangkat tepat jadwal dari バスてい (halte bus).',
        ),
    ],
    final=[
        read('にほんから来ます'),
        read('バスはバスていから出ます'),
        write('Tulis: "Saya tiba di stasiun jam delapan."', '八時に駅に着きます'),
        kanji_write(('くる', '来る'), ('きます', '来ます')),
    ],
    can=[
        'menyebut asal kedatangan dengan Tempatから来ます',
        'menyebut titik berangkat dengan Tempatから出ます',
        'bertanya asal kedatangan memakai どこから来ますか',
        'membaca dan menulis kanji 来',
    ],
    minutes=35,
)
