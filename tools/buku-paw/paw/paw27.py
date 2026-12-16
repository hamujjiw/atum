from bukukit import Book, Pattern, ask, fill, order, read, write

BOOK = Book(
    'paw-27',
    series='Hiroshima · Tahap 2 · Kesan dan belajar',
    goals=[
        'menceritakan kesan masa lampau memakai kata sifat い (〜かったです・〜くなかったです)',
        'menggabungkan dua kata sifat dalam satu kalimat dengan 〜くて dan 〜で',
        'memakai ungkapan perhatian seperti だいじょうぶ dan おだいじに',
    ],
    warmup=[
        fill('どうしましたか', 'どうしましたか', lead='Tanyakan keadaan teman:', hint='ada apa?'),
        fill('あたまが痛いです', '痛いです', lead='Lengkapi:', hint='sakit'),
        fill('薬屋で薬を買いました', 'で', lead='Isi partikel:', hint='di apotek'),
    ],
    vocab=[
        ('Keadaan dan perhatian', ['tough-na', 'all-right', 'sleepy', 'tire-v', 'tired-mashita', 'take-care', 'be-careful']),
        ('Bentuk lampau sifat い', ['hot-past', 'fun-past', 'good-past', 'tasty-past', 'not-cold-past', 'not-fun-past']),
        ('Bentuk sambung sifat い', ['cheap-kute', 'big-kute', 'hot-kute']),
    ],
    trace=['all-right', 'tired-mashita', 'fun-past'],
    spell=['sleepy', 'tough-na', 'good-past', 'tasty-past'],
    patterns=[
        Pattern(
            'i-past',
            'いAかったです・いAくなかったです: lampau kata sifat い',
            'positif: ganti い → かったです · negatif: ganti い → くなかったです',
            examples=[
                'きのうは暑かったです',
                'きのうは寒くなかったです',
                '旅行はとても楽しかったです',
            ],
            body='Berbeda dari kata benda dan sifat な yang memakai でした, kata sifat *い* berubah sendiri di bagian '
                 'ujungnya untuk masa lampau. Ganti い terakhir menjadi *かったです* (positif) atau *くなかったです* '
                 '(negatif). Pengecualiannya tetap sama: いい menjadi *よかったです*.',
            tips=[
                'Jangan menempelkan でした langsung di belakang kata sifat い: bukan ✗{あついでした}, melainkan あつかったです.',
                'Lampau dari いい adalah よかったです, bukan ✗{いかったです}.',
            ],
            exercise=[
                fill('きのうは暑かったです', '暑かった', hint='panas (lampau)'),
                order('旅行はとても楽しかったです', ['旅行', 'は', 'とても', '楽しかった', 'です']),
                write('Tulis: "Cuaca kemarin bagus."', 'きのうの天気はよかったです'),
            ],
        ),
        Pattern(
            'adj-link',
            'いAくて〜・なAで〜: menggabungkan dua kata sifat',
            'sifat い: ganti い → くて + sifat 2 · sifat な: + で + sifat 2',
            examples=[
                'このおこのみやきは安くておいしいです',
                'この部屋は静かできれいです',
            ],
            body='Untuk menyebut dua sifat sekaligus ("murah dan enak", "tenang dan bersih"), ubah kata sifat '
                 'pertama menjadi bentuk sambung. Sifat *い* berganti い menjadi *くて* (*やすくて*, *おおきくて*); '
                 'sifat *な* cukup ditambah *で* (しずか + で). Kata sifat kedua tetap di akhir kalimat bersama です.',
            tips=[
                'Jangan menyambung kata sifat dengan と: bukan ✗{やすいとおいしいです}, melainkan やすくて + おいしいです.',
            ],
            exercise=[
                fill('このおこのみやきは安くておいしいです', '安くて', hint='murah dan ...'),
                order('この部屋は静かできれいです', ['この部屋', 'は', '静かで', 'きれい', 'です']),
                write('Tulis: "Taman itu besar dan bersih."', 'その公園は大きくてきれいです'),
            ],
        ),
    ],
    kanji_words={},
    dialog={
        'title': 'Cerita sepulang jalan-jalan',
        'intro': 'Tanaka menanyakan kabar Rina setelah perjalanan sehari penuh keliling Hiroshima.',
        'lines': [
            ('Tanaka', 'どうしましたか'),
            ('Rina', '今日はとてもつかれました'),
            ('Rina', 'きのうは暑かったです'),
            ('Tanaka', '旅行はとても楽しかったです'),
            ('Rina', 'このおこのみやきは安くておいしいです'),
            ('Tanaka', 'この部屋は静かできれいです'),
        ],
        'questions': [
            ask('Bagaimana keadaan Rina hari ini?', 'Rina sangat lelah (つかれました).'),
            ask('Bagaimana cuaca kemarin menurut Rina?', 'Kemarin panas.'),
            ask('Apa dua kesan Rina tentang okonomiyakinya?', 'Murah dan enak (やすくて + おいしい).'),
        ],
    },
    culture=[
        (
            'Ucapan おだいじに saat berpisah dengan orang sakit',
            'Kalau teman atau rekan kerja sedang sakit, orang Jepang menutup percakapan dengan おだいじに '
            '("semoga lekas sembuh / jaga diri baik-baik"). Ungkapan ini juga sering diucapkan dokter dan apoteker.',
        ),
        (
            'Beda だいじょうぶ untuk menjawab tawaran',
            'Kata だいじょうぶ awalnya berarti "tidak apa-apa / baik-baik saja", tapi di toko atau kafe juga sering '
            'dipakai secara halus untuk bilang "tidak perlu, terima kasih", misalnya saat ditawari kantong plastik.',
        ),
    ],
    final=[
        read('きのうは寒くなかったです'),
        read('今日はとてもつかれました'),
        write('Tulis: "Okonomiyakinya enak (lampau)."', 'おこのみやきはおいしかったです'),
        write('Tulis: "Kota itu terkenal dan ramai."', 'その町は有名でにぎやかです'),
    ],
    can=[
        'mengubah kata sifat い ke bentuk lampau positif dan negatif',
        'menggabungkan dua kata sifat memakai 〜くて dan 〜で',
        'menceritakan kesan perjalanan dengan kalimat sifat yang alami',
    ],
    minutes=35,
)
