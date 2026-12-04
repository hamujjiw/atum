from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-07',
    series='Fukuoka · Tahap 4 · Kesan dan sekitar',
    goals=[
        'menjelaskan rasa dan ciri benda dengan kata sifat い (おいしい, たかい)',
        'memakai kata sifat な dengan sopan (きれい, しずか, べんり)',
        'bertanya "seperti apa?" memakai どんなNですか',
        'menyorot bagian unggul suatu tempat dengan pola AはBがCです',
        'membaca dan menulis 3 kanji: 大 小 高',
    ],
    warmup=[
        fill('さかなをたべます', 'を', lead='Isi partikel:', hint='makan ikan'),
        fill('みずをのみます', 'のみます', lead='Lengkapi:', hint='minum'),
        write('Tulis: "Saya makan apel."', 'りんごをたべます'),
    ],
    vocab=[
        ('Rasa dan suhu', ['delicious', 'bad-taste', 'sweet', 'spicy', 'hot', 'cold']),
        ('Ukuran, harga, dan kondisi', ['big', 'small', 'expensive', 'cheap', 'new', 'old', 'good', 'bad']),
        ('Kata sifat な dan tanya', ['pretty', 'quiet', 'lively', 'convenient', 'healthy', 'sturdy', 'same', 'what-kind']),
    ],
    trace=['delicious', 'big', 'quiet'],
    trace_extra={'delicious': 1, 'big': 1, 'quiet': 1},
    spell=['spicy', 'cheap', 'new', 'convenient'],
    patterns=[
        Pattern(
            'i-adj',
            'いAです: kata sifat berakhiran い',
            'benda + は + kata sifat い + です',
            examples=['ラーメンはおいしいです', 'カレーはからいです', 'このかばんはおおきいです', 'このペンはやすいです'],
            body='Kata sifat *い* selalu berakhiran bunyi い seperti *おいしい*, *からい*, *おおきい*, *やすい*. Untuk '
                 'membuat kalimat sopan, cukup tambahkan *です* langsung di belakangnya.',
            tips=[
                'Hati-hati: きれい berakhiran い secara bunyi, tapi termasuk kata sifat な (bukan kata sifat い).',
            ],
            exercise=[
                fill('ラーメンはおいしいです', 'おいしい', hint='enak'),
                fill('みずはつめたいです', 'つめたい', hint='dingin'),
                order('そのほんはあたらしいです', ['そのほん', 'は', 'あたらしい', 'です']),
                write('Tulis: "Pulpen ini mahal."', 'このペンはたかいです'),
            ],
        ),
        Pattern(
            'na-adj',
            'なAです: kata sifat な di akhir kalimat',
            'benda / tempat + は + kata sifat な + です',
            examples=['きょうしつはしずかです', 'このみせはにぎやかです', 'スーパーはべんりです', 'このさらはきれいです'],
            body='Kata sifat *な* (seperti *しずか*, *にぎやか*, *べんり*, *きれい*, *げんき*) tidak memakai な saat '
                 'berada di akhir kalimat sebelum *です*. Jadi cukup *しずかです*, langsung menempel ke です.',
            tips=[
                'Jangan selipkan な sebelum です: ✗{しずかなです} → しずかです.',
            ],
            exercise=[
                fill('きょうしつはしずかです', 'しずか', hint='tenang'),
                fill('ともだちはげんきです', 'げんき', hint='sehat'),
                order('そのかばんはじょうぶです', ['そのかばん', 'は', 'じょうぶ', 'です']),
                write('Tulis: "Piring ini cantik."', 'このさらはきれいです'),
            ],
        ),
        Pattern(
            'donna',
            'どんなNですか: "N seperti apa?"',
            'topik + は + どんな + benda + ですか',
            examples=['そのみせはどんなみせですか', 'にぎやかです', 'インドネシアりょうりはどんなりょうりですか', 'からいです'],
            body='Pakai *どんな* tepat di depan kata benda untuk menanyakan ciri atau sifatnya ("toko seperti apa?", '
                 '"masakan seperti apa?"). Jawabannya cukup kata sifat + *です*.',
            tips=[
                'どんな selalu diikuti kata benda: どんなみせですか, bukan ✗{どんなですか}.',
            ],
            exercise=[
                fill('そのみせはどんなみせですか', 'どんな', hint='seperti apa'),
                order('インドネシアりょうりはどんなりょうりですか', ['インドネシアりょうり', 'は', 'どんなりょうり', 'ですか']),
            ],
        ),
        Pattern(
            'part',
            'AはBがCです: menyorot ciri khusus dari A',
            'tempat / topik + は + bagian + が + sifat + です',
            examples=['このみせはラーメンがおいしいです', 'スーパーはくだものがやすいです'],
            body='Saat mau memuji atau menilai *salah satu bagian* dari suatu tempat, taruh tempatnya di *は* dan hal yang '
                 'dinilai di *が*. Misalnya *このみせはラーメンがおいしいです* ("Ramen di toko ini enak").',
            tips=[
                'Jangan pakai は dua kali: bagian yang dinilai memakai が, bukan ✗{このみせはラーメンはおいしいです}.',
            ],
            exercise=[
                fill('このみせはラーメンがおいしいです', 'が', hint='partikel subjek khusus'),
                order('スーパーはくだものがやすいです', ['スーパー', 'は', 'くだもの', 'が', 'やすい', 'です']),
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
            ('Tanaka', 'そのみせはどんなみせですか'),
            ('Rina', 'にぎやかです'),
            ('Rina', 'このみせはラーメンがおいしいです'),
            ('Tanaka', 'インドネシアりょうりはどんなりょうりですか'),
            ('Rina', 'からいです'),
        ],
        'questions': [
            ask('Bagaimana suasana toko yang dibahas Rina?', 'Ramai (にぎやかです).'),
            ask('Apa yang enak di toko itu?', 'Ramennya.'),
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
        read('そのじしょはふるいです'),
        write('Tulis: "Kopinya panas."', 'コーヒーはあついです'),
        kanji_write(('おおきい', '大きい'), ('ちいさい', '小さい'), ('たかい', '高い')),
    ],
    can=[
        'menjelaskan rasa dan ciri benda dengan kata sifat い dan な',
        'bertanya sifat suatu hal dengan どんなNですか',
        'memakai pola AはBがCです untuk menyorot bagian tertentu',
        'membaca dan menulis kanji 大 小 高',
    ],
)
