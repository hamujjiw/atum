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
        fill('工事につき、この道は通れないです', 'につき', lead='Lengkapi:', hint='karena (resmi)'),
        fill('鉄道館は工事につき、休みです', '鉄道館', lead='Lengkapi:', hint='museum kereta'),
    ],
    vocab=[
        ('Penilaian dan kriteria', ['kodomoryoukin', 'naiyou', 'kyoutsuu', 'byoudou']),
        ('Akuarium dan hewan laut', ['suizokukan', 'iruka', 'sodateru', 'esa', 'ataeru']),
        ('Keluarga dan aksi', ['tsuma', 'tsukamaeru']),
    ],
    trace=['naiyou', 'iruka'],
    spell=['kyoutsuu', 'byoudou'],
    patterns=[
        Pattern(
            'kara-suru-to',
            'Nからすると: dilihat dari N / berdasarkan tanda N',
            'N (tanda / isi / wajah / sudut pandang) + からすると + penilaian',
            examples=['内容からすると、この番組は大人むきです', '彼の顔からすると、うれしいようです'],
            body='Gunakan *Nからすると* saat menarik dugaan atau penilaian berdasarkan satu petunjuk tertentu (*内容からすると* = dilihat dari isinya, *彼の顔からすると* = dilihat dari ekspresi wajahnya, *二人の話からすると* = dari obrolan mereka).',
            tips=[
                'Klausa belakang biasanya berupa dugaan atau penilaian (ようです, むきです, と思います), bukan fakta yang langsung dilihat mata kepala sendiri.',
            ],
            exercise=[
                fill('内容からすると、この番組は大人むきです', 'からすると', hint='dilihat dari'),
                order('二人の話からすると、共通のしゅみがあるようです', ['二人の話', 'からすると、', '共通のしゅみが', 'あるようです']),
                write('Tulis: "Dilihat dari tarif anaknya, museum kereta cocok untuk anak."', '子供料金からすると、鉄道館は子供むきです'),
            ],
        ),
        Pattern(
            'ijou-wa',
            'V(biasa)いじょうは: karena sudah ..., maka harus ...',
            'V(biasa: kamus / た) + いじょうは + kewajiban / tekad (べきです)',
            examples=[],
            body='Pakai *V(biasa)いじょうは* untuk menekankan tanggung jawab atau kewajiban yang muncul karena kamu sudah memilih melakukan sesuatu (misalnya setelah *そだてる* atau *あたえる* atau *約束* + *いじょうは*, maka diikuti *責任* + *持つ* + *べきです* atau *ルール* + *守る* + *べきです*).',
            tips=[
                'Mirip からには ("karena sudah ..., maka harus ..."), pola いじょうは bernuansa tegas dan sering ditutup べきです atau tekad kuat. Jangan pakai untuk kejadian kebetulan di luar kendali.',
            ],
            exercise=[
                ask('Bentuk kata kerja apa yang menempel tepat di depan いじょうは?', 'Kata kerja bentuk biasa (bentuk kamus atau bentuk た), misalnya そだてる / あたえる / 来た / 約束した.'),
                ask('Akhiran apa yang paling sering menutup klausa belakang setelah いじょうは untuk menyatakan kewajiban?', 'Bentuk kewajiban atau tekad kuat seperti べきです (misalnya 責任を持つべきです atau ルールを守るべきです).'),
                ask('Apa persamaan inti antara pola いじょうは dan からには yang sudah dipelajari di Osaka?', 'Keduanya menyatakan "karena sudah memutuskan/melakukan sesuatu, maka harus bertanggung jawab sampai tuntas".'),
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
        'intro': 'Sambil melihat brosur acara dan berjalan dari Museum Kereta ke Akuarium Pelabuhan Nagoya, Yuki dan Rina mengobrol tentang hobi dan perkembangan kota.',
        'lines': [
            ('Rina', '内容からすると、この番組は大人むきです'),
            ('Yuki', '彼の顔からすると、うれしいようです'),
            ('Rina', '二人の話からすると、共通のしゅみがあるようです'),
            ('Yuki', '名古屋の町は変わりつつあります'),
            ('Rina', '鉄道館は工事につき、休みです'),
        ],
        'questions': [
            ask('Dari apa Rina menyimpulkan bahwa acara tersebut cocok untuk orang dewasa?', 'Dilihat dari isinya (内容からすると).'),
            ask('Apa kesimpulan Rina setelah mendengar obrolan dua orang itu?', 'Sepertinya mereka punya hobi yang sama (共通のしゅみがあるようです).'),
        ],
    },
    culture=[
        (
            'Akuarium Pelabuhan Nagoya (名古屋 すいぞくかん)',
            'すいぞくかん di Pelabuhan Nagoya adalah salah satu akuarium terbesar di Jepang, terkenal dengan pertunjukan イルカ (lumba-lumba) di kolam utama raksasa serta koleksi hewan laut kutub dan samudra.',
        ),
        (
            'Tanggung jawab memelihara hewan di Jepang',
            'Di Jepang, memelihara hewan peliharaan atau memberi えさ di akuarium diatur ketat demi kesejahteraan satwa—sejalan dengan prinsip いじょうは bahwa begitu memilih merawat, kita wajib memegang 責任 penuh.',
        ),
    ],
    final=[
        read('内容からすると、この番組は大人むきです'),
        read('二人の話からすると、共通のしゅみがあるようです'),
        write('Tulis: "Dilihat dari wajahnya, dia sepertinya senang."', '彼の顔からすると、うれしいようです'),
        kanji_write(('こどもりょうきん', '子供料金'), ('ないよう', '内容'), ('きょうつう', '共通'), ('びょうどう', '平等'), ('つかまえる', '捕まえる')),
    ],
    can=[
        'menarik penilaian berdasarkan tanda tertentu memakai Nからすると',
        'menyatakan tanggung jawab dari pilihan yang sudah diambil memakai V(biasa)いじょうは',
        'membaca dan menulis kanji 供 容 共 等 捕',
    ],
)
