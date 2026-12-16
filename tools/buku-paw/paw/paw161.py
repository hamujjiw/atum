from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-161',
    series='Nagoya · Tahap 9 · Akuarium',
    goals=[
        'menarik penilaian berdasarkan tanda atau sudut pandang memakai Nからすると',
        'menyatakan tanggung jawab setelah memutuskan/melakukan sesuatu dengan V(biasa)いじょうは',
        'mengenal kosakata Akuarium Pelabuhan Nagoya, tarif, dan kesamaan',
        'membaca dan menulis 5 kanji N3: 供 容 共 等 捕',
    ],
    warmup=[
        fill('リニアの工事は進みつつあります', 'つつあります', lead='Lengkapi:', hint='sedang terus berjalan'),
        fill('工事につき、関係のない人は入れません', 'につき', lead='Lengkapi:', hint='karena (resmi)'),
        fill('鉄道館は工事につき、休みです', '鉄道館', lead='Lengkapi:', hint='museum kereta'),
    ],
    vocab=[
        ('Penilaian dan kriteria', ['kodomoryoukin', 'naiyou', 'kyoutsuu', 'byoudou', 'mottomo', 'susumu', 'kuwaeru']),
        ('Akuarium dan hewan laut', ['suizokukan', 'iruka', 'sodateru', 'esa', 'ataeru', 'kooru']),
        ('Keluarga dan aksi', ['tsuma', 'tsukamaeru']),
    ],
    trace=['naiyou', 'iruka'],
    spell=['kyoutsuu', 'byoudou'],
    patterns=[
        Pattern(
            'kara-suru-to',
            'Nからすると: dilihat dari N / berdasarkan tanda N',
            'N (tanda / isi / wajah / sudut pandang) + からすると + penilaian',
            examples=['彼の顔からすると、うれしいようです', '内容からすると、この番組は大人むけです'],
            body='Gunakan *Nからすると* saat menarik dugaan atau penilaian berdasarkan satu petunjuk tertentu (*彼の顔からすると* = dilihat dari ekspresi wajahnya, *内容からすると* = dilihat dari isinya, *子供料金からすると* = dilihat dari tarif anaknya).',
            tips=[
                'Klausa belakang biasanya berupa dugaan atau penilaian (ようです, と思います), bukan fakta yang langsung dilihat mata kepala sendiri.',
                'Ingat beda 向け (むけ, sengaja dirancang khusus untuk sasaran tertentu seperti acara TV atau buku) dan むき (cocok secara alami).',
            ],
            exercise=[
                fill('彼の顔からすると、うれしいようです', 'からすると', hint='dilihat dari'),
                order('内容からすると、この番組は大人むけです', ['内容からすると、', 'この番組は', '大人むけ', 'です']),
                write('Tulis: "Dilihat dari tarif anaknya, museum kereta untuk anak."', '子供料金からすると、鉄道館は子供むけです'),
            ],
        ),
        Pattern(
            'ijou-wa',
            'V(biasa)いじょうは: karena sudah ..., maka harus ...',
            'V(biasa: kamus / た) + いじょうは + kewajiban / tekad (べきです)',
            examples=['えさを与えるいじょうは、ルールを守るべきです', '妻と約束したいじょうは、守るべきです'],
            body='Pakai *V(biasa)いじょうは* untuk menekankan tanggung jawab atau kewajiban yang muncul karena kamu sudah memilih melakukan sesuatu (*えさを与えるいじょうは、ルールを守るべきです* = kalau sudah memberi pakan, aturannya harus ditaati; *妻と約束したいじょうは、守るべきです* = karena sudah janji dengan istri, harus ditepati).',
            tips=[
                'Mirip からには ("karena sudah ..., maka harus ..."), pola いじょうは bernuansa tegas dan sering ditutup べきです atau tekad kuat. Jangan pakai untuk kejadian kebetulan di luar kendali.',
            ],
            exercise=[
                fill('えさを与えるいじょうは、ルールを守るべきです', 'いじょうは', hint='kalau sudah / karena sudah'),
                order('妻と約束したいじょうは、守るべきです', ['妻と', '約束した', 'いじょうは、', '守るべきです']),
                write('Tulis: "Karena sudah janji dengan istri, harus ditepati."', '妻と約束したいじょうは、守るべきです'),
            ],
        ),
    ],
    kanji_words={
        '供': [('子供料金', 'こどもりょうきん', 'tarif anak')],
        '容': [('内容', 'ないよう', 'isi')],
        '共': [('共通', 'きょうつう', 'kesamaan')],
        '等': [('平等', 'びょうどう', 'setara')],
        '捕': [('捕まえる', 'つかまえる', 'menangkap')],
    },
    dialog={
        'title': 'Dari Museum Kereta ke Akuarium Pelabuhan',
        'intro': 'Karena Museum Kereta tutup, Yuki dan Rina melanjutkan jalan ke Akuarium Pelabuhan Nagoya sambil mengamati pengunjung di sekitar.',
        'lines': [
            ('Rina', '鉄道館は工事につき、休みです'),
            ('Yuki', '名古屋の町は変わりつつあります'),
            ('Rina', 'えさを与えるいじょうは、ルールを守るべきです'),
            ('Yuki', '彼の顔からすると、うれしいようです'),
            ('Rina', '子供料金からすると、鉄道館は子供むけです'),
        ],
        'questions': [
            ask('Apa yang harus ditaati kalau sudah memberi pakan menurut Rina?', 'Aturannya harus ditaati (ルールを守るべきです).'),
            ask('Apa kesimpulan Rina setelah melihat tarif anak di museum kereta?', 'Museum kereta itu untuk anak-anak (子供料金からすると、鉄道館は子供むけです).'),
        ],
    },
    culture=[
        (
            'Akuarium Pelabuhan Nagoya (名古屋 すいぞくかん)',
            'すいぞくかん di Pelabuhan Nagoya adalah salah satu akuarium terbesar di Jepang, terkenal dengan pertunjukan イルカ (lumba-lumba) di kolam utama raksasa serta koleksi hewan laut kutub dan samudra.',
        ),
        (
            'Tanggung jawab memelihara hewan di Jepang',
            'Di Jepang, memelihara hewan peliharaan atau memberi えさ di akuarium diatur ketat demi kesejahteraan satwa, sejalan dengan prinsip いじょうは bahwa begitu memilih merawat, kita wajib memegang 責任 penuh.',
        ),
    ],
    final=[
        read('えさを与えるいじょうは、ルールを守るべきです'),
        read('内容からすると、この番組は大人むけです'),
        write('Tulis: "Dilihat dari wajahnya, dia sepertinya senang."', '彼の顔からすると、うれしいようです'),
        kanji_write(('こどもりょうきん', '子供料金'), ('ないよう', '内容'), ('きょうつう', '共通'), ('びょうどう', '平等'), ('つかまえる', '捕まえる')),
    ],
    can=[
        'menarik penilaian berdasarkan tanda tertentu memakai Nからすると',
        'menyatakan tanggung jawab dari pilihan yang sudah diambil memakai V(biasa)いじょうは',
        'membaca dan menulis kanji 供 容 共 等 捕',
    ],
)
