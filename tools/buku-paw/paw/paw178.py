from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-178',
    series='Shizuoka · Tahap 5 · Panen & Kebun',
    goals=[
        'menyatakan tingkat yang bahkan lebih besar dibanding pembanding memakai Nにもまして',
        'mengungkapkan dua peristiwa atau sifat yang hadir bersamaan dengan 〜とどうじに',
        'mengenal kosakata kebun buah, jeruk mikan, pohon, dan mekarnya bunga',
        'membaca dan menulis 5 kanji N2: 枝 幹 皮 枯 咲',
    ],
    warmup=[
        fill('土が良いこともあって、豆がおいしいです', 'こともあって', lead='Lengkapi:', hint='antara lain karena'),
        fill('水田をまもればこそ、稲がみのります', 'ばこそ', lead='Lengkapi:', hint='justru karena'),
        fill('ていねいにそだてればこそ、枝豆はおいしいです', 'ばこそ', lead='Lengkapi:', hint='justru karena'),
    ],
    vocab=[
        ('Kebun buah dan rasa mikan', ['mikan', 'kajuen', 'sanmi', 'amasuppai', 'nae', 'mankai']),
        ('Bagian pohon dan mekar bunga', ['miki', 'juhi', 'saku', 'kareru', 'shigeru', 'tsubomi', 'hanabira']),
    ],
    trace=['mankai', 'hanabira'],
    spell=['kareru', 'shigeru'],
    patterns=[
        Pattern(
            'ni-mo-mashite',
            'Nにもまして: bahkan lebih daripada N',
            'N + にもまして + いA / なA / V',
            examples=['今年のみかんは去年にもまして甘いです', '今日のかじゅえんはいつもにもましてにぎやかです'],
            body='Pola *Nにもまして* menyatakan bahwa suatu keadaan *bahkan lebih* tinggi tingkatnya dibanding *N* (*去年にもまして* = bahkan lebih daripada tahun lalu). Nuansanya menunjukkan bahwa *N* sendiri sebenarnya sudah cukup manis, ramai, atau indah.',
            tips=[
                'Sering dipasangkan dengan kata pembanding waktu seperti 去年 ("tahun lalu") atau いつも ("biasanya").',
                'Bandingkan dengan より yang netral: にもまして menegaskan peningkatan yang terasa menonjol dalam gaya agak rapi.',
            ],
            exercise=[
                fill('今年のみかんは去年にもまして甘いです', 'にもまして', hint='lebih daripada'),
                order('今日のかじゅえんはいつもにもましてにぎやかです', ['今日のかじゅえんは', 'いつもにもまして', 'にぎやかです']),
                write('Tulis: "Kebun buah hari ini lebih ramai dari biasanya."', '今日のかじゅえんはいつもにもましてにぎやかです'),
            ],
        ),
        Pattern(
            'to-douji-ni',
            '〜とどうじに: bersamaan dengan / sekaligus',
            'V(kamus) / いA(biasa) · N + とどうじに',
            examples=['春が来るとどうじに、つぼみがひらきます', 'みかんは甘いとどうじに酸味もあります'],
            body='Pola *とどうじに* memiliki dua fungsi: (1) dua kejadian berlangsung *pada saat bersamaan* (*春が来るとどうじに* = bersamaan musim semi tiba), dan (2) satu benda memiliki *dua sifat sekaligus* (*甘いとどうじに酸味もあります* = manis sekaligus asam).',
            tips=[
                'Saat dipakai untuk dua sifat sekaligus, tidak ada unsur waktu; maknanya setara "selain A, juga sekaligus B".',
                'Untuk kata kerja, gunakan bentuk kamus di depan とどうじに (来る, ふく), bahkan jika kejadian utamanya sudah lampau.',
            ],
            exercise=[
                fill('春が来るとどうじに、つぼみがひらきます', 'とどうじに', hint='bersamaan'),
                order('みかんは甘いとどうじに酸味もあります', ['みかんは', '甘い', 'とどうじに', '酸味もあります']),
                write('Tulis: "Jeruk mikan manis sekaligus punya rasa asam."', 'みかんは甘いとどうじに酸味もあります'),
            ],
        ),
    ],
    kanji_words={
        '枝': [('枝', 'えだ', 'dahan, ranting')],
        '幹': [('幹', 'みき', 'batang pohon')],
        '皮': [('樹皮', 'じゅひ', 'kulit pohon')],
        '枯': [('枯れる', 'かれる', 'layu, mengering')],
        '咲': [('咲く', 'さく', 'mekar (bunga)')],
    },
    dialog={
        'title': 'Memetik mikan di kebun buah',
        'intro': 'Rina dan Tanaka mampir ke kebun buah di perbukitan yang terkena sinar matahari hangat. Mereka mencicipi jeruk mikan segar sambil melihat bunga bermekaran.',
        'lines': [
            ('Tanaka', '今日のかじゅえんはいつもにもましてにぎやかです'),
            ('Rina', '今年のみかんは去年にもまして甘いです'),
            ('Tanaka', 'みかんは甘いとどうじに酸味もあります'),
            ('Rina', '春が来るとどうじに、つぼみがひらきます'),
            ('Tanaka', '風がふくとどうじに、花びらがおちます'),
        ],
        'questions': [
            ask('Bagaimana rasa jeruk mikan menurut Tanaka?', 'Manis sekaligus punya rasa asam (みかんは甘いとどうじに酸味もあります).'),
            ask('Apa yang terjadi bersamaan dengan bertiupnya angin?', 'Kelopak bunga berjatuhan (風がふくとどうじに、花びらがおちます).'),
        ],
    },
    culture=[
        (
            'Mikan Mikkabi kebanggaan Shizuoka',
            'Shizuoka termasuk tiga besar penghasil *mikan* di Jepang. Daerah Mikkabi di sebelah utara Danau Hamana terkenal karena tanah berbatu yang baik drainasenya, menghasilkan jeruk dengan paduan manis dan asam yang seimbang.',
        ),
        (
            'Wisata petik buah di lereng cerah',
            'Di Shizuoka, kebun buah wisata (*mikangari*) ramai dikunjungi keluarga sejak musim gugur hingga awal musim dingin. Pada musim semi, bunga jeruk putih kecil bermekaran dan menebarkan aroma segar di sepanjang lereng bukit.',
        ),
    ],
    final=[
        read('今年の花は去年にもましてきれいです'),
        read('風がふくとどうじに、花びらがおちます'),
        write('Tulis: "Mikan tahun ini lebih manis dari tahun lalu."', '今年のみかんは去年にもまして甘いです'),
        kanji_write(('えだ', '枝'), ('みき', '幹'), ('かれる', '枯れる'), ('さく', '咲く')),
    ],
    can=[
        'menyatakan tingkat yang bahkan lebih besar dibanding pembanding memakai Nにもまして',
        'mengungkapkan dua peristiwa atau sifat bersamaan dengan 〜とどうじに',
        'membaca dan menulis kanji 枝 幹 皮 枯 咲',
    ],
)
