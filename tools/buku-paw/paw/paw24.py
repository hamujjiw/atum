from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-24',
    series='Fukuoka · Tahap 12 · Kemarin',
    goals=[
        'menjelaskan keadaan atau cuaca yang lalu memakai Nでした ("dulu adalah ...")',
        'menyangkal keadaan di masa lalu memakai Nじゃなかったです ("dulu bukan / tidak ...")',
        'mengenal kosakata cuaca, empat musim di Jepang, dan kesan (楽しい, おもしろい)',
        'membaca dan menulis 3 kanji penutup Fukuoka: 天 気 雨',
    ],
    warmup=[
        fill('きのう学校に行きませんでした', '行きませんでした', lead='Lengkapi:', hint='tidak pergi'),
        fill('インドネシアから来ました', 'から', lead='Isi partikel:', hint='dari Indonesia'),
        fill('駅で待ちました', '待ちました', lead='Lengkapi:', hint='menunggu (lampau)'),
    ],
    vocab=[
        ('Cuaca dan langit', ['tenki', 'sky', 'sunny', 'cloudy', 'rain', 'snow', 'wind', 'umbrella', 'sasu-v']),
        ('Empat musim dan suhu', ['season', 'spring', 'summer', 'autumn', 'winter', 'hot-weather', 'cold-weather', 'warm', 'cool']),
        ('Kesan', ['fun-a', 'interesting', 'boring']),
    ],
    trace=['tenki', 'rain', 'fun-a'],
    trace_extra={'tenki': 1},
    spell=['sunny', 'cloudy', 'snow', 'season'],
    patterns=[
        Pattern(
            'deshita',
            'Nでした: menyatakan keadaan yang sudah lewat',
            'waktu lalu + は + kata benda + でした · どうでしたか',
            examples=['きのうは雨でした', 'きのうは休みでした', 'きのうの天気は雨でした', '天気はどうでしたか', '寒い冬でした'],
            body='Kalau kata kerja memakai ました, maka *kata benda* (termasuk cuaca seperti 雨, 晴れ, 雪, dan hari libur 休み) '
                 'mengubah *です* menjadi *でした* untuk waktu lampau: *雨＋です → 雨でした* ("kemarin hujan"), '
                 '*休み＋です → 休みでした* ("kemarin libur"). Untuk bertanya "bagaimana (dulu)?", pakai *どうでしたか*.',
            tips=[
                'Jangan memakai ました untuk kata benda: ✗{雨ました} → 雨でした.',
                'Kata sifat di depan kata benda tetap utuh sebelum でした: 寒い冬でした ("musim dingin yang dingin"), 暑い夏でした ("musim panas yang panas").',
            ],
            exercise=[
                fill('きのうは雨でした', 'でした', hint='lampau kata benda'),
                fill('天気はどうでしたか', 'どうでしたか', hint='bagaimana (dulu)?'),
                order('きのうの天気は雨でした', ['きのうの天気', 'は', '雨', 'でした']),
                write('Tulis: "Pagi hari mendung."', '朝はくもりでした'),
            ],
        ),
        Pattern(
            'janakatta',
            'Nじゃなかったです: menyangkal keadaan masa lalu',
            'waktu lalu + は + kata benda + じゃなかったです',
            examples=['きのうは雨じゃなかったです', 'きょねんは学生じゃなかったです', '天気は晴れじゃなかったです', 'いいえ、雨じゃなかったです'],
            body='Untuk menyangkal kata benda di masa lalu, ubah *じゃないです* (Paw 01) menjadi *じゃなかったです*: '
                 '*雨＋じゃないです → 雨じゃなかったです* ("tidak hujan"), *学生＋じゃないです → 学生じゃなかったです* '
                 '("dulu bukan mahasiswa").',
            tips=[
                'Perhatikan bagian tengahnya: じゃなかったです (dari じゃない + かった), bukan ✗{じゃないでした}.',
                'Sekarang kamu sudah menguasai empat bentuk kata benda: です, じゃないです, でした, dan じゃなかったです!',
            ],
            exercise=[
                fill('きのうは雨じゃなかったです', 'じゃなかったです', hint='tidak (lampau)'),
                fill('きょねんは学生じゃなかったです', '学生', hint='mahasiswa'),
                order('天気は晴れじゃなかったです', ['天気', 'は', '晴れ', 'じゃなかったです']),
                write('Tulis: "Kemarin bukan hari libur."', 'きのうは休みじゃなかったです'),
            ],
        ),
    ],
    kanji_words={
        '天': [('天気', 'てんき', 'cuaca')],
        '気': [('天気', 'てんき', 'cuaca'), ('元気', 'げんき', 'sehat')],
        '雨': [('雨', 'あめ', 'hujan')],
    },
    dialog={
        'title': 'Membahas cuaca kemarin',
        'intro': 'Tanaka dan Rina mengobrol tentang cuaca dan liburan kemarin sebagai penutup bab terakhir Fukuoka.',
        'lines': [
            ('Tanaka', '天気はどうでしたか'),
            ('Rina', 'きのうは晴れでした'),
            ('Tanaka', 'きのうは雨でしたか'),
            ('Rina', 'いいえ、雨じゃなかったです'),
            ('Tanaka', 'きのうは休みでした'),
            ('Rina', 'きょねんは学生じゃなかったです'),
        ],
        'questions': [
            ask('Bagaimana cuaca kemarin menurut Rina?', 'Cerah dan tidak hujan (きのうは晴れでした, いいえ、雨じゃなかったです).'),
            ask('Apakah kemarin hari libur bagi Tanaka?', 'Ya (きのうは休みでした).'),
            ask('Apa status Rina tahun lalu?', 'Tahun lalu Rina bukan mahasiswa (きょねんは学生じゃなかったです).'),
        ],
    },
    culture=[
        (
            'Empat musim di Jepang (はる・なつ・あき・ふゆ)',
            'Obrolan tentang cuaca (*天気*) dan musim (*きせつ*) adalah pembuka percakapan paling umum di Jepang: '
            'はる (semi, hangat), なつ (panas), あき (gugur, sejuk), dan ふゆ (dingin, kadang bersalju).',
        ),
        (
            'Payung bening di hari hujan (雨)',
            'Saat hujan turun tiba-tiba, banyak orang Jepang membeli payung plastik bening (*かさ*) di toko dekat stasiun '
            'karena murah dan tidak menghalangi pandangan di trotoar yang ramai.',
        ),
    ],
    final=[
        read('きのうは雪でした'),
        read('暑い夏でした'),
        write('Tulis: "Film yang menarik."', 'おもしろい映画でした'),
        kanji_write(('てんき', '天気'), ('あめ', '雨')),
    ],
    can=[
        'menyatakan keadaan dan cuaca lampau memakai Nでした',
        'menyangkal keadaan lampau memakai Nじゃなかったです',
        'menyebut cuaca, empat musim, dan kesan sederhana dalam bahasa Jepang',
        'membaca dan menulis kanji 天 気 雨 serta menuntaskan seluruh 24 Paw Fukuoka',
    ],
    minutes=40,
)
