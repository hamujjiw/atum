from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-114',
    series='Osaka · Tahap 9 · Tawa Osaka',
    goals=[
        'menyatakan kejadian langsung dan tak terduga tepat setelah aksi memakai V(た)とたん',
        'menyatakan kejadian yang menyela di tengah aktivitas dengan Nの最中に',
        'mengenal kosakata kejadian mendadak, mati listrik, dan pertandingan',
        'membaca dan menulis 5 kanji N3: 速 号 苦 具 辞',
    ],
    warmup=[
        fill('ぶっかは上がる一方です', '一方', lead='Lengkapi:', hint='terus-menerus'),
        fill('この時計はなおしようがありません', 'ようがありません', lead='Lengkapi:', hint='tidak ada cara'),
        fill('おおさかのかんこうきゃくは増える一方です', '増える', lead='Lengkapi:', hint='bertambah'),
    ],
    vocab=[
        ('Kejadian sesaat', ['deta', 'suwatta', 'haittekimashita', 'kakattekimashita', 'kyuugeki', 'kyoufuu', 'niji', 'shidaini']),
        ('Di tengah kegiatan', ['saichuu', 'teiden', 'shiai', 'chuudan', 'toraburu', 'songai', 'eikyou']),
    ],
    trace=['teiden', 'shiai'],
    spell=['saichuu', 'suwatta'],
    patterns=[
        Pattern(
            'totan',
            'V(た)とたん: begitu ..., langsung ...',
            'V(た) + とたん（に）+ kejadian mendadak',
            examples=['外に出たとたん、雨がふりだしました', '席に座ったとたん、ねました'],
            body='Gunakan *V(た)とたん* saat tepat sesaat setelah kejadian pertama, hal kedua langsung terjadi secara mendadak atau di luar kendali ("begitu keluar, langsung hujan turun").',
            tips=[
                'Klausa belakang tidak memakai kalimat ajakan, perintah, atau rencana sengaja seperti ✗{家に着いたとたん、勉強しましょう}.',
            ],
            exercise=[
                fill('外に出たとたん、雨がふりだしました', 'とたん', hint='begitu (langsung)'),
                order('席に座ったとたん、ねました', ['席に', '座った', 'とたん、', 'ねました']),
                write('Tulis: "Begitu jendela dibuka, angin masuk."', '窓をあけたとたん、風が入ってきました'),
            ],
        ),
        Pattern(
            'saichuu',
            'Nの最中に: tepat di tengah-tengah N',
            'N + の + 最中に + kejadian penyela',
            examples=['会議の最中に電話がかかってきました', '食事の最中にていでんになりました'],
            body='Pola *Nの最中に* menunjukkan kejadian lain datang menyela tepat saat kegiatan utama sedang berlangsung di puncaknya ("di tengah rapat, telepon masuk", "di tengah makan, listrik padam").',
            tips=[
                '最中に biasanya dipakai dengan peristiwa yang memotong atau mengganggu kegiatan yang sedang berlangsung.',
            ],
            exercise=[
                fill('会議の最中に電話がかかってきました', '最中に', hint='di tengah-tengah'),
                order('食事の最中にていでんになりました', ['食事の', '最中に', 'ていでんに', 'なりました']),
                write('Tulis: "Di tengah pertandingan, hujan mulai turun."', '試合の最中に雨がふりだしました'),
            ],
        ),
    ],
    kanji_words={
        '速': [('速い', 'はやい', 'cepat')],
        '号': [('号室', 'ごうしつ', 'nomor kamar')],
        '苦': [('苦い', 'にがい', 'pahit')],
        '具': [('家具', 'かぐ', 'perabot')],
        '辞': [('辞書', 'じしょ', 'kamus')],
    },
    dialog={
        'title': 'Hari penuh kejadian mendadak',
        'intro': 'Kenji dan Rina bertukar cerita tentang hari yang serba tak terduga saat hujan turun di Osaka.',
        'lines': [
            ('Kenji', '外に出たとたん、雨がふりだしました'),
            ('Rina', '会議の最中に電話がかかってきました'),
            ('Kenji', '食事の最中にていでんになりました'),
            ('Rina', '席に座ったとたん、ねました'),
            ('Kenji', '窓をあけたとたん、風が入ってきました'),
        ],
        'questions': [
            ask('Apa yang terjadi begitu Kenji melangkah keluar rumah?', 'Hujan langsung mulai turun (雨がふりだしました).'),
            ask('Kejadian apa yang menyela rapat Rina dan waktu makan Kenji?', 'Telepon masuk di tengah rapat Rina, dan listrik padam di tengah makan Kenji.'),
        ],
    },
    culture=[
        (
            'Hujan sore mendadak di musim panas Jepang',
            'Saat musim panas di Osaka dan sekitarnya, sering turun hujan deras tiba-tiba di sore hari (ゆうだち). Banyak warga menyimpan payung lipat kecil di tas agar siap begitu hujan turun mendadak.',
        ),
        (
            'Mode senyap ponsel di ruang rapat dan kereta',
            'Agar 会議の最中に tidak terganggu dering telepon, di kantor dan kereta Jepang ponsel wajib disetel ke "manner mode" (mode senyap/getar) dan panggilan diterima di luar ruangan.',
        ),
    ],
    final=[
        read('外に出たとたん、雨がふりだしました'),
        read('食事の最中にていでんになりました'),
        write('Tulis: "Di tengah rapat, ada telepon masuk."', '会議の最中に電話がかかってきました'),
        kanji_write(('はやい', '速い'), ('ごうしつ', '号室'), ('にがい', '苦い'), ('かぐ', '家具'), ('じしょ', '辞書')),
    ],
    can=[
        'menyatakan kejadian langsung dan tak terduga memakai V(た)とたん',
        'menyatakan kejadian yang menyela kegiatan dengan Nの最中に',
        'membaca dan menulis kanji 速 号 苦 具 辞',
    ],
)
