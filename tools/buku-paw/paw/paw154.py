from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-154',
    series='Nagoya · Tahap 5 · Jalan-jalan di Osu',
    goals=[
        'menyatakan kenyataan yang jauh bertolak belakang ("jangankan ..., malah ...") memakai 〜どころか',
        'memperkuat penambahan ("bukan cuma ..., bahkan ...") dengan Nばかりか',
        'mengenal kosakata belanja di Osu, manekineko, rumah hantu, dan undangan',
        'membaca dan menulis 5 kanji N3: 費 招 貧 恐 陽',
    ],
    warmup=[
        fill('抜け道をとおったところ、早くおおすに着きました', 'ところ', lead='Lengkapi:', hint='waktu dicoba'),
        fill('寒いけど、コートを着るほどではありません', 'ほどではありません', lead='Lengkapi:', hint='tidak sampai'),
        fill('店の人に聞いたところ、幾つか教えてくれました', '幾つか', lead='Lengkapi:', hint='beberapa'),
    ],
    vocab=[
        ('Kondisi dan kontras', ['taiyou', 'mazushii', 'kanemochi', 'kyoufu', 'keiki', 'fukyou']),
        ('Hiburan dan ramah tamah Osu', ['obakeyashiki', 'manekineko', 'shoutai', 'ogotte', 'shougyou', 'hoshou', 'ukeru', 'kazoeru']),
    ],
    trace=['taiyou', 'shoutai'],
    spell=['kanemochi', 'manekineko'],
    patterns=[
        Pattern(
            'dokoro-ka',
            '〜どころか: jangankan / bukannya ..., malah ...',
            'N / A / V(biasa) + どころか + kenyataan berlawanan tajam',
            examples=['交通費は安いどころか、しんかんせんより高いです', '太陽が出るどころか、雨が降り出しました'],
            body='Gunakan *〜どころか* untuk membantah keras anggapan di depan dan menunjukkan kenyataan yang jauh lebih ekstrem atau justru berkebalikan ("bukannya murah, malah lebih mahal dari Shinkansen").',
            tips=[
                'Bagian di belakang どころか harus jauh lebih ekstrem atau berlawanan penuh (安い ↔ 高い, 貧しい ↔ 金持ち, 恐怖 ↔ おもしろい).',
            ],
            exercise=[
                fill('太陽が出るどころか、雨が降り出しました', 'どころか', hint='bukannya ..., malah'),
                order('交通費は安いどころか、しんかんせんより高いです', ['交通費は', '安いどころか、', 'しんかんせんより', '高いです']),
                write('Tulis: "Dia bukannya miskin, malah kaya."', '彼は貧しいどころか、金持ちです'),
            ],
        ),
        Pattern(
            'bakari-ka',
            'Nばかりか: bukan hanya ..., bahkan ... juga',
            'N / A / V(biasa) + ばかりか + hal yang lebih jauh + も',
            examples=['おおすは安いばかりか、種類も多いです', '彼は私を招待してくれたばかりか、ご飯もおごってくれました'],
            body='Mirip *ばかりでなく*, pola *〜ばかりか* menambahkan hal kedua yang tingkatnya makin mengagumkan atau meluas ("bukan cuma mengundang, makannya juga ditraktir").',
            tips=[
                'ばかりか sering berpasangan dengan も di bagian belakang untuk menekankan hal tambahan yang melampaui dugaan.',
            ],
            exercise=[
                fill('おおすは安いばかりか、種類も多いです', 'ばかりか', hint='bukan cuma'),
                order('彼は私を招待してくれたばかりか、ご飯もおごってくれました', ['彼は私を', '招待してくれた', 'ばかりか、', 'ご飯もおごってくれました']),
                write('Tulis: "Kucing pemanggil rezeki bukan cuma lucu, katanya juga membawa kebahagiaan."', 'まねきねこはかわいいばかりか、幸福も呼ぶそうです'),
            ],
        ),
    ],
    kanji_words={
        '費': [('交通費', 'こうつうひ', 'ongkos transportasi')],
        '招': [('招待', 'しょうたい', 'undangan')],
        '貧': [('貧しい', 'まずしい', 'miskin')],
        '恐': [('恐怖', 'きょうふ', 'ketakutan')],
        '陽': [('太陽', 'たいよう', 'matahari')],
    },
    dialog={
        'title': 'Kejutan seru saat belanja di Osu',
        'intro': 'Yuki dan Rina bercerita soal pengalaman mereka di toko murah, manekineko, cuaca, dan traktiran teman di Osu.',
        'lines': [
            ('Rina', 'おおすは安いばかりか、種類も多いです'),
            ('Yuki', 'まねきねこはかわいいばかりか、幸福も呼ぶそうです'),
            ('Rina', '太陽が出るどころか、雨が降り出しました'),
            ('Yuki', '彼は貧しいどころか、金持ちです'),
            ('Rina', '彼は私を招待してくれたばかりか、ご飯もおごってくれました'),
        ],
        'questions': [
            ask('Bagaimana kenyataan sebenarnya tentang orang yang dibicarakan Yuki?', 'Bukannya miskin, malah kaya (貧しいどころか、金持ちです).'),
            ask('Selain mengundang Rina, apa lagi yang dilakukan temannya?', 'Ia juga mentraktir makan (ご飯もおごってくれました).'),
        ],
    },
    culture=[
        (
            'Patung raksasa まねきねこ di pintu masuk Osu',
            'Di salah satu titik temu paling terkenal di kawasan おおす berdiri patung まねきねこ (kucing pemanggil rezeki) raksasa setinggi dua meter. Warga Nagoya sering janjian bertemu di depan patung ini sebelum berkeliling belanja.',
        ),
        (
            'Arti tangan kanan dan tangan kiri まねきねこ',
            'Menurut tradisi Jepang, まねきねこ yang mengangkat kaki depan kiri dipercaya mengundang tamu/pelanggan ke toko, sedangkan yang mengangkat kaki depan kanan dipercaya membawa keberuntungan dan rezeki.',
        ),
    ],
    final=[
        read('交通費は安いどころか、しんかんせんより高いです'),
        read('おおすは安いばかりか、種類も多いです'),
        write('Tulis: "Bukannya matahari keluar, malah hujan turun."', '太陽が出るどころか、雨が降り出しました'),
        kanji_write(('こうつうひ', '交通費'), ('しょうたい', '招待'), ('まずしい', '貧しい'), ('きょうふ', '恐怖'), ('たいよう', '太陽')),
    ],
    can=[
        'menyatakan kenyataan yang jauh bertolak belakang memakai 〜どころか',
        'menambahkan hal yang lebih meluas memakai 〜ばかりか',
        'membaca dan menulis kanji 費 招 貧 恐 陽',
    ],
)
