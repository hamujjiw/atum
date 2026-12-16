from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-08',
    series='Fukuoka · Tahap 4 · Makan dan rasa',
    goals=[
        'menjelaskan rasa dan ciri benda dengan kata sifat い dan な',
        'bertanya "seperti apa?" memakai どんなNですか',
        'menyorot bagian unggul suatu tempat dengan pola NはNがAです',
        'membaca dan menulis 3 kanji: 大 小 高',
    ],
    warmup=[
        fill('魚を食べます', 'を', lead='Isi partikel:', hint='makan ikan'),
        fill('お茶を飲みます', '飲みます', lead='Lengkapi:', hint='minum'),
        write('Tulis: "Saya makan daging."', '肉を食べます'),
    ],
    vocab=[
        ('Rasa dan suhu', ['delicious', 'bad-taste', 'sweet', 'spicy', 'hot', 'cold']),
        ('Ukuran, harga, dan kondisi', ['big', 'small', 'expensive', 'cheap', 'new', 'old', 'good', 'bad']),
        ('Kata sifat な dan tanya', ['pretty', 'quiet', 'lively', 'convenient', 'healthy', 'sturdy', 'same', 'what-kind']),
    ],
    trace=['delicious', 'quiet'],
    spell=['spicy', 'cheap', 'new', 'convenient'],
    patterns=[
        Pattern(
            'i-adj',
            'いAです: kata sifat berakhiran い',
            'benda + は + kata sifat い + です',
            examples=['ラーメンはおいしいです', 'カレーはからいです', 'このペンは安いです'],
            body='Kata sifat *い* selalu berakhiran bunyi い seperti *おいしい*, *からい*, *大きい*, *安い*. Untuk '
                 'membuat kalimat sopan, cukup tambahkan *です* langsung di belakangnya.',
            tips=[
                'Hati-hati: きれい berakhiran い secara bunyi, tapi termasuk kata sifat な (bukan kata sifat い).',
            ],
            exercise=[
                fill('ラーメンはおいしいです', 'おいしい', hint='enak'),
                order('このペンは安いです', ['このペン', 'は', '安い', 'です']),
                write('Tulis: "Roti ini tidak enak."', 'このパンはまずいです'),
            ],
        ),
        Pattern(
            'na-adj',
            'なAです: kata sifat な di akhir kalimat',
            'benda / tempat + は + kata sifat な + です',
            examples=['きょうしつは静かです', 'この店はにぎやかです', 'そのかばんはじょうぶです'],
            body='Kata sifat *な* (seperti *静か*, *にぎやか*, *便利*, *きれい*, *元気*) tidak memakai な saat '
                 'berada di akhir kalimat sebelum *です*. Jadi cukup *静かです*, langsung menempel ke です.',
            tips=[
                'Jangan selipkan な sebelum です: ✗{静かなです} → 静かです.',
            ],
            exercise=[
                fill('きょうしつは静かです', '静か', hint='tenang'),
                order('そのかばんはじょうぶです', ['そのかばん', 'は', 'じょうぶ', 'です']),
                write('Tulis: "Supermarketnya praktis."', 'スーパーは便利です'),
            ],
        ),
        Pattern(
            'donna',
            'どんなNですか: "N seperti apa?"',
            'topik + は + どんな + benda + ですか',
            examples=['その店はどんな店ですか', 'にぎやかです', 'インドネシア料理はどんな料理ですか'],
            body='Pakai *どんな* tepat di depan kata benda untuk menanyakan ciri atau sifatnya ("toko seperti apa?", '
                 '"masakan seperti apa?"). Jawabannya cukup kata sifat + *です*.',
            tips=[
                'どんな selalu diikuti kata benda: どんな店ですか, bukan ✗{どんなですか}.',
            ],
            exercise=[
                fill('その店はどんな店ですか', 'どんな', hint='seperti apa'),
                fill('インドネシア料理はどんな料理ですか', 'どんな', hint='seperti apa'),
            ],
        ),
        Pattern(
            'part',
            'NはNがAです: menyorot ciri khusus suatu tempat',
            'tempat / topik + は + bagian + が + sifat + です',
            examples=['この店はラーメンがおいしいです', 'スーパーはくだものが安いです'],
            body='Saat mau memuji atau menilai *salah satu bagian* dari suatu tempat, taruh tempatnya di *は* dan hal yang '
                 'dinilai di *が*. Misalnya *この店はラーメンがおいしいです* ("Ramen di toko ini enak").',
            tips=[
                'Jangan pakai は dua kali: bagian yang dinilai memakai が, bukan ✗{この店はラーメンはおいしいです}.',
            ],
            exercise=[
                fill('この店はラーメンがおいしいです', 'が', hint='partikel bagian yang disorot'),
                fill('スーパーはくだものが安いです', '安い', hint='murah'),
            ],
        ),
    ],
    kanji_words={
        '大': [('大きい', 'おおきい', 'besar')],
        '小': [('小さい', 'ちいさい', 'kecil')],
        '高': [('高い', 'たかい', 'mahal / tinggi')],
    },
    dialog={
        'title': 'Membahas tempat makan',
        'intro': 'Tanaka penasaran dengan toko ramen dan masakan Indonesia yang diceritakan Rina.',
        'lines': [
            ('Tanaka', 'その店はどんな店ですか'),
            ('Rina', 'にぎやかです'),
            ('Rina', 'この店はラーメンがおいしいです'),
            ('Tanaka', 'インドネシア料理はどんな料理ですか'),
            ('Rina', 'からいです'),
            ('Tanaka', 'スーパーはくだものが安いです'),
        ],
        'questions': [
            ask('Bagaimana suasana toko yang dibahas Rina?', 'Ramai (にぎやかです).'),
            ask('Apa yang enak di toko itu?', 'Ramennya (ラーメンがおいしいです).'),
            ask('Bagaimana rasa masakan Indonesia menurut Rina?', 'Pedas (からいです).'),
        ],
    },
    culture=[
        (
            'Ungkapan sopan soal rasa',
            'Di Jepang, kata まずい ("tidak enak") terasa sangat tajam bila diucapkan keras-keras di restoran. Dalam '
            'obrolan nyata, orang biasanya cukup memuji hal yang disukai atau berbicara dengan lembut.',
        ),
        (
            'きれい berarti cantik sekaligus bersih',
            'Satu kata きれい bisa berarti "cantik" untuk piring atau pemandangan, dan juga "bersih/rapi" untuk kamar atau '
            'ruang kelas.',
        ),
    ],
    final=[
        read('このパンはまずいです'),
        read('このじしょはどんなじしょですか'),
        write('Tulis: "Roti di toserba mahal."', 'デパートはパンが高いです'),
        kanji_write(('おおきい', '大きい'), ('ちいさい', '小さい'), ('たかい', '高い')),
    ],
    can=[
        'menjelaskan rasa dan ciri benda dengan kata sifat い dan な',
        'bertanya sifat suatu hal dengan どんなNですか',
        'memakai pola NはNがAです untuk menyorot bagian tertentu',
        'membaca dan menulis kanji 大 小 高',
    ],
)
