from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-244',
    series='Sendai · Tahap 2 · Sake & Gyutan',
    goals=[
        'menyampaikan penilaian yang diperhalus ("boleh dibilang ...") memakai 〜といってもいい',
        'memperhalus atau mencari ungkapan yang lebih tepat ("atau tepatnya ...") memakai 〜というか',
        'mengenal kosakata kuliner khas Sendai seperti gyutan, zunda, dan panggangan arang',
        'membaca dan menulis 5 kanji N2: 舌 炭 炉 漬 鉢',
    ],
    warmup=[
        fill('この魚の料理は酢ぬきでつくります', 'ぬきで', lead='Lengkapi:', hint='tanpa'),
        fill('米粉のお菓子は糖分ぬきでもおいしいです', 'ぬきでも', lead='Lengkapi:', hint='walau tanpa'),
        fill('この蔵では昔ながらに新酒をつくります', 'ながらに', lead='Lengkapi:', hint='seperti dulu'),
    ],
    vocab=[
        ('Kuliner khas Sendai', ['gyutan', 'zunda', 'sasakama', 'mugimeshi', 'tsukemono', 'kobachi']),
        ('Bara dan tekstur', ['sumibi', 'sumibiyaki', 'robata', 'chabon', 'atsugiri', 'usui', 'shitazawari']),
    ],
    trace=['gyutan', 'zunda'],
    spell=['sumibi', 'kobachi'],
    patterns=[
        Pattern(
            'to-ittemo-ii',
            '〜といってもいい: boleh dibilang ...',
            'Bentuk biasa (V / いA / なA・N tanpa だ) + といってもいい',
            examples=['牛たんは仙台の有名な食べ物といってもいいです', '炭火でやく牛たんは特別な味といってもいいです'],
            body='Pola *といってもいい* memberi penilaian yang sedikit diperhalus: *"boleh dibilang ..."*. Kamu memakainya agar pendapatmu terdengar wajar dan tidak terlalu mutlak, meski tetap yakin pada kesan tersebut.',
            tips=[
                'Setelah kata benda atau kata sifat な, bentuk yang dipakai umumnya tanpa だ (有名な食べ物といってもいいです).',
                'Dalam percakapan sopan, akhiri dengan といってもいいです; cocok untuk merekomendasikan makanan atau tempat khas.',
            ],
            exercise=[
                fill('牛たんは仙台の有名な食べ物といってもいいです', 'といってもいい', hint='boleh dibilang'),
                order('炭火でやく牛たんは特別な味といってもいいです', ['炭火でやく', '牛たんは', '特別な味', 'といってもいいです']),
                write('Tulis: "Gyutan panggang arang boleh dibilang bercita rasa khas."', '炭火でやく牛たんは特別な味といってもいいです'),
            ],
        ),
        Pattern(
            'to-iu-ka',
            '〜というか: atau lebih tepatnya ...',
            'Bentuk biasa A + というか、 + B (ungkapan lebih pas)',
            examples=['ずんだは甘いというか、爽やかな味です', '小鉢の漬物は薄いというか、爽やかです'],
            body='Pola *というか* menghubungkan dua kesan saat kamu *sedang mencari kata yang lebih tepat* untuk menggambarkan sesuatu. Ungkapan A disebut dulu, lalu diperhalus atau dikoreksi dengan B yang lebih mendekati perasaanmu.',
            tips=[
                'Pola ini sangat alami dipakai saat mencicipi makanan atau menjelaskan suasana yang sulit diringkas dengan satu kata.',
                'Biasanya A dan B berada pada jenis kata yang selaras, seperti 甘いというか、爽やかな味です.',
            ],
            exercise=[
                fill('ずんだは甘いというか、爽やかな味です', 'というか', hint='atau tepatnya'),
                order('小鉢の漬物は薄いというか、爽やかです', ['小鉢の', '漬物は', '薄いというか、', '爽やかです']),
                write('Tulis: "Acar di mangkuk kecil itu ringan, tepatnya segar."', '小鉢の漬物は薄いというか、爽やかです'),
            ],
        ),
    ],
    kanji_words={
        '舌': [('舌触り', 'したざわり', 'tekstur di lidah')],
        '炭': [('炭火', 'すみび', 'bara api arang')],
        '炉': [('炉端', 'ろばた', 'tepi perapian')],
        '漬': [('漬物', 'つけもの', 'acar khas Jepang')],
        '鉢': [('小鉢', 'こばち', 'mangkuk lauk kecil')],
    },
    dialog={
        'title': 'Mencicipi gyutan dan zunda di Sendai',
        'intro': 'Sore hari di kedai panggang arang dekat pusat kota Sendai, Rina dan Tanaka menikmati sepaket gyutan lengkap dengan acar kecil dan hidangan penutup zunda.',
        'lines': [
            ('Tanaka', '牛たんは仙台の有名な食べ物といってもいいです'),
            ('Rina', '炭火でやく牛たんは特別な味といってもいいです'),
            ('Tanaka', '小鉢の漬物は薄いというか、爽やかです'),
            ('Rina', '炭火焼きはおいしいというか、香りがすごいです'),
            ('Tanaka', 'ずんだは甘いというか、爽やかな味です'),
        ],
        'questions': [
            ask('Bagaimana kesan Rina terhadap hidangan panggangan arang?', 'Bukan sekadar enak, menurutnya aromanya luar biasa (炭火焼きはおいしいというか、香りがすごいです).'),
            ask('Bagaimana Tanaka menggambarkan rasa zunda?', 'Manis, atau lebih tepatnya bercita rasa segar (ずんだは甘いというか、爽やかな味です).'),
        ],
    },
    culture=[
        (
            'Gyutan khas Sendai',
            'Hidangan *gyutan* (lidah sapi panggang arang) lahir di Sendai pada akhir 1940-an untuk memanfaatkan bahan secara maksimal. Paket klasiknya selalu disajikan bersama *mugimeshi* (nasi jelai), acar, dan sup ekor sapi bening.',
        ),
        (
            'Zunda dan sasakamaboko',
            'Dua ikon rasa Sendai lainnya adalah *zunda* dan *sasakama*. *Zunda* adalah pasta edamame tumbuk manis berwarna hijau cerah, sementara *sasakama* adalah olahan ikan panggang berbentuk daun bambu dari lambang klan Date.',
        ),
    ],
    final=[
        read('牛たんは仙台の有名な食べ物といってもいいです'),
        read('ずんだは甘いというか、爽やかな味です'),
        write('Tulis: "Panggangan arang ini enak, tepatnya aromanya hebat."', '炭火焼きはおいしいというか、香りがすごいです'),
        kanji_write(('すみび', '炭火'), ('ろばた', '炉端'), ('つけもの', '漬物'), ('こばち', '小鉢')),
    ],
    can=[
        'memberi penilaian yang diperhalus memakai 〜といってもいい',
        'memilih ungkapan yang lebih pas saat bercerita memakai 〜というか',
        'membaca dan menulis kanji 舌 炭 炉 漬 鉢',
    ],
)
