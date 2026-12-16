from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-162',
    series='Nagoya · Tahap 9 · Akuarium',
    goals=[
        'menyatakan kejadian yang nyaris/hampir terjadi memakai V(ます)そうになる',
        'menyatakan sesuatu susah atau tidak nyaman dilakukan dengan V(ます)づらい',
        'mengenal kosakata laut dalam, paus pembunuh (shachi), dan kejadian nyaris jatuh',
        'membaca dan menulis 5 kanji N3: 浮 深 育 与 妻',
    ],
    warmup=[
        fill('彼の顔からすると、うれしいようです', 'からすると', lead='Lengkapi:', hint='dilihat dari'),
        fill('妻と約束したいじょうは、守るべきです', 'いじょうは', lead='Lengkapi:', hint='karena sudah'),
        fill('イルカを育てるいじょうは、責任を持つべきです', '責任', lead='Lengkapi:', hint='tanggung jawab'),
    ],
    vocab=[
        ('Kejadian nyaris terjadi', ['obore', 'korobi', 'ochi', 'shachi', 'janpu', 'katamuku', 'yureru', 'tokeru']),
        ('Laut dalam dan aksi sulit', ['fukai', 'ukabu', 'mi', 'tori', 'aruki', 'shizumu', 'nagare', 'hikaru']),
    ],
    trace=['fukai', 'shachi'],
    spell=['ukabu', 'janpu'],
    patterns=[
        Pattern(
            'sou-ni-naru',
            'V(ます)そうになる: hampir / nyaris terjadi',
            'V(akar ます) + そうになりました',
            examples=['海でおぼれそうになりました', 'かいだんで転びそうになりました'],
            body='Gunakan *V(ます)そうになりました* ketika sesuatu yang biasanya tidak diinginkan *nyaris sekali terjadi*, tetapi untungnya tidak jadi sungguhan ("hampir terpeleset di tangga", "hampir tenggelam di laut").',
            tips=[
                'Bentuk lampau そうになりました hampir selalu menyiratkan rasa lega karena akhirnya berhasil selamat dan tidak benar-benar jatuh/tenggelam.',
            ],
            exercise=[
                fill('かいだんで転びそうになりました', 'そうになりました', hint='hampir terjadi'),
                order('海でおぼれそうになりました', ['海で', 'おぼれそうに', 'なりました']),
                write('Tulis: "Anak itu hampir jatuh ke air."', '子供が水に落ちそうになりました'),
            ],
        ),
        Pattern(
            'zurai',
            'V(ます)づらい: susah / tidak nyaman untuk ...',
            'V(akar ます) + づらいです',
            examples=['深い所の魚は見づらいです', '水に浮かぶぼうしは取りづらいです'],
            body='Tempelkan *づらい* pada akar *ます* untuk menyatakan suatu tindakan terasa *susah atau tidak nyaman* dilakukan baik secara fisik (*歩きづらい*, *見づらい*, *取りづらい*) maupun secara perasaan.',
            tips=[
                'Bedakan にくい (secara objektif/fisik sulit dilakukan) dengan づらい (menekankan rasa tidak nyaman atau beban bagi pelaku).',
            ],
            exercise=[
                fill('深い所の魚は見づらいです', '見づらい', hint='susah dilihat'),
                order('水に浮かぶぼうしは取りづらいです', ['水に浮かぶ', 'ぼうしは', '取りづらい', 'です']),
                write('Tulis: "Sepatu ini susah dipakai jalan."', 'この靴は歩きづらいです'),
            ],
        ),
    ],
    kanji_words={
        '浮': [('浮かぶ', 'うかぶ', 'mengapung')],
        '深': [('深い', 'ふかい', 'dalam')],
        '育': [('育てる', 'そだてる', 'membesarkan, memelihara')],
        '与': [('与える', 'あたえる', 'memberi')],
        '妻': [('妻', 'つま', 'istri')],
    },
    dialog={
        'title': 'Menonton pertunjukan paus pembunuh di akuarium',
        'intro': 'Kenji dan Rina menyaksikan atraksi paus pembunuh dan tangki laut dalam di Akuarium Pelabuhan Nagoya.',
        'lines': [
            ('Kenji', '子供が水に落ちそうになりました'),
            ('Rina', 'かいだんで転びそうになりました'),
            ('Kenji', '深い所の魚は見づらいです'),
            ('Rina', '水に浮かぶぼうしは取りづらいです'),
            ('Kenji', '妻と約束したいじょうは、守るべきです'),
        ],
        'questions': [
            ask('Kejadian apa yang nyaris menimpa anak kecil itu menurut Kenji?', 'Anak itu hampir jatuh ke air (子供が水に落ちそうになりました).'),
            ask('Dua hal apa yang sulit dilakukan menurut Kenji dan Rina?', 'Ikan di tempat dalam susah dilihat, dan topi yang mengapung di air susah diambil.'),
        ],
    },
    culture=[
        (
            'Atraksi シャチ (Orca) langka di Nagoya',
            'Akuarium Pelabuhan Nagoya adalah salah satu dari sedikit tempat di seluruh Jepang yang memiliki シャチ (paus pembunuh). Saat シャチ melompat tinggi di kolam pertunjukan, penonton barisan depan sering terkena cipratan air seru!',
        ),
        (
            'Peringatan keselamatan di tangga stasiun Jepang',
            'Di tangga stasiun dan area basah akuarium, pengumuman berulang mengingatkan pengunjung melangkah hati-hati agar tidak terpeleset (転びそうになりました), terutama saat hari hujan.',
        ),
    ],
    final=[
        read('子供が水に落ちそうになりました'),
        read('深い所の魚は見づらいです'),
        write('Tulis: "Saya hampir jatuh di tangga."', 'かいだんで転びそうになりました'),
        kanji_write(('うかぶ', '浮かぶ'), ('ふかい', '深い'), ('そだてる', '育てる'), ('あたえる', '与える'), ('つま', '妻')),
    ],
    can=[
        'menyatakan kejadian yang nyaris terjadi memakai V(ます)そうになりました',
        'menyatakan ketidaknyamanan atau kesulitan aksi memakai V(ます)づらい',
        'membaca dan menulis kanji 浮 深 育 与 妻',
    ],
)
