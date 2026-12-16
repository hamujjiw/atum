from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-03',
    series='Fukuoka · Tahap 2 · Benda dan angka',
    goals=[
        'menunjuk benda dengan これ・それ・あれ sesuai letaknya',
        'bertanya "ini apa?" dengan 何ですか dan "yang mana?" dengan どれですか',
        'menyebut "buku ini", "pena itu" dengan この・その・あの',
        'menulis kata benda di kelas dalam kana',
        'membaca dan menulis 4 kanji: 学 生 何 本',
    ],
    warmup=[
        fill('学生ですか', '学生', lead='Lengkapi:', hint='apakah kamu mahasiswa?'),
        fill('リナさんは私の友だちです', 'の', lead='Isi partikel:', hint='Rina teman saya'),
        fill('わたしもがくせいです', 'も', lead='Isi partikel:', hint='saya juga mahasiswa'),
    ],
    vocab=[
        ('Kata tunjuk', ['this', 'that', 'over', 'which', 'this-n', 'that-n', 'over-n', 'which-n', 'what']),
        ('Tempat', ['school', 'university', 'classroom']),
        ('Benda di kelas', ['book', 'notebook', 'pencil', 'pen', 'ballpoint', 'eraser', 'dictionary', 'paper',
                            'desk', 'chair', 'bag']),
    ],
    trace=['book', 'bag', 'desk'],
    trace_extra={'bag': 1, 'desk': 1},
    spell=['paper', 'chair', 'dictionary', 'eraser'],
    patterns=[
        Pattern(
            'kosoa', 'これ・それ・あれ: "ini", "itu", "yang di sana"', 'これ / それ / あれ + は + benda + です',
            scene='kosoa',
            examples=['これは本です', 'それはえんぴつです', 'あれはノートです'],
            body='Bahasa Indonesia cuma punya "ini" dan "itu". Bahasa Jepang memecah "itu" jadi dua: *それ* untuk benda '
                 'yang dekat lawan bicara, *あれ* untuk benda yang jauh dari kalian berdua. Yang menentukan bukan jaraknya '
                 'dalam meter, tapi *siapa yang lebih dekat*.',
            tips=['Temanmu memegang pena dan kamu bertanya soal pena itu: pakai それ, bukan あれ. Banyak pemula memakai '
                  'あれ untuk semua "itu".'],
            exercise=[
                fill('これは本です', 'これ', lead='Kamu memegang buku:'),
                fill('それはじしょです', 'それ', lead='Temanmu memegang kamus:'),
                fill('あれはノートです', 'あれ', lead='Ada buku tulis jauh di sana:'),
                fill('それはえんぴつです', 'それ', lead='Temanmu memegang pensil:'),
            ],
        ),
        Pattern(
            'ask', '何ですか・どれですか: "apa?" dan "yang mana?"', 'それは何ですか · じしょはどれですか',
            examples=['それは何ですか', 'これはじしょです', '消しゴムはどれですか', 'じしょはどれですか'],
            body='*何* (なん) menanyakan benda yang belum kamu tahu namanya. *どれ* dipakai kalau ada beberapa benda dan kamu '
                 'mau tahu yang mana. Perhatikan jawabannya: yang ditanya pakai それ, yang menjawab pakai これ, karena '
                 'bendanya ada di tangan si penjawab.',
            tips=['Kata tanya tidak diikuti は: ✗{どれは} → どれですか. Kalimat tanya cukup ditutup か.'],
            exercise=[
                fill('消しゴムはどれですか', 'どれ', hint='yang mana'),
                write('Temanmu memegang sesuatu. Tanya itu apa.', 'それは何ですか'),
                write('Kamu memegang sesuatu. Tanya ini apa.', 'これは何ですか'),
            ],
        ),
        Pattern(
            'kono', 'この・その・あの + benda: "buku ini", "pena itu"', 'この / その / あの / どの + benda',
            examples=['この本はじしょです', 'そのペンはボールペンです', 'あの人は先生です', 'どの本ですか'],
            body='Aturan dekat dan jauhnya sama dengan pola A. Bedanya, *この・その・あの・どの tidak bisa berdiri sendiri*: '
                 'selalu langsung diikuti kata benda. Urutannya kebalikan bahasa Indonesia: "buku *ini*" jadi この本.',
            tips=['✗{このは本です} → これは本です atau この本は…'],
            exercise=[
                fill('この本はじしょです', 'この', hint='buku ini'),
                fill('どの本ですか', 'どの', hint='buku yang mana'),
                order('そのペンはボールペンです', ['その', 'ペン', 'は', 'ボールペン', 'です']),
                write('Tulis: "Orang di sana itu adalah guru."', 'あの人は先生です'),
            ],
        ),
    ],
    kanji_words={
        '学': [('学生', 'がくせい', 'mahasiswa')],
        '生': [('学生', 'がくせい', 'mahasiswa')],
        '何': [('何', 'なん', 'apa'), ('何ですか', 'なんですか', 'apa?')],
        '本': [('本', 'ほん', 'buku'), ('この本', 'このほん', 'buku ini')],
    },
    kanji_extra=1,
    dialog={
        'title': 'Di ruang kelas',
        'intro': 'Rina dan Tanaka duduk bersebelahan mengecek alat tulis di meja. Baca keras-keras, lalu coba tutup terjemahannya.',
        'lines': [
            ('Rina', 'それは何ですか'),
            ('Tanaka', 'これはじしょです'),
            ('Rina', 'どの本ですか'),
            ('Tanaka', 'この本です'),
            ('Rina', 'これは何ですか'),
            ('Tanaka', 'それはえんぴつです'),
        ],
        'questions': [
            ask('Benda apa yang dipegang Tanaka di awal percakapan?', 'Kamus (じしょ).'),
            ask('Kenapa Rina memakai それ di baris pertama sedangkan Tanaka menjawab これ?', 'Bendanya dekat Tanaka, jadi bagi Rina itu それ dan bagi Tanaka itu これ.'),
            ask('Di akhir percakapan, pensilnya dekat siapa, Rina atau Tanaka? Dari kata mana kamu tahu?', 'Dekat Rina. Rina bertanya dengan これ dan Tanaka menjawab dengan それ.'),
        ],
    },
    culture=[
        ('Menunjuk dengan telapak tangan',
         'Orang Jepang biasanya menunjuk dengan seluruh telapak tangan terbuka, terutama ke arah orang. Menunjuk orang '
         'dengan telunjuk terasa kurang sopan, mirip kebiasaan kita yang menunjuk dengan jempol.'),
        ('Kelas dibuka bersama',
         'Di banyak sekolah Jepang, pelajaran dibuka dan ditutup dengan murid berdiri lalu membungkuk bersama ke guru. '
         'Aba-abanya biasanya diberikan murid yang bertugas hari itu.'),
    ],
    final=[
        read('そのペンはボールペンです'),
        write('Tulis: "Pensil itu (dekat kamu) pensil saya."', 'そのえんぴつは私のえんぴつです'),
        write('Ada benda jauh di sana. Tanya itu apa.', 'あれは何ですか'),
        kanji_write(('ほん', '本'), ('がくせい', '学生')),
    ],
    can=[
        'menunjuk benda dengan これ・それ・あれ dengan tepat',
        'bertanya 何ですか dan どれですか',
        'memakai この・その・あの sebelum kata benda',
        'menulis kata benda di kelas dalam kana',
        'membaca dan menulis 学 生 何 本',
    ],
)
