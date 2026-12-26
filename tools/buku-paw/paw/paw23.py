from bukukit import Book, Pattern, ask, fill, order, read, write

BOOK = Book(
    'paw-23',
    series='Fukuoka, Tahap 12: Kemarin',
    goals=[
        'menyatakan kegiatan yang tidak dilakukan di masa lalu memakai Vませんでした',
        'bertanya dan menjawab soal kegiatan kemarin dengan Vましたか dan いいえ、Vませんでした',
        'menyebut negara atau tempat asal kedatangan memakai Tempatから来ました',
        'menanyakan kesan dengan どうですか dan asal dengan どこから来ましたか',
    ],
    warmup=[
        fill('きのう空港に行きました', '行きました', lead='Lengkapi:', hint='pergi (lampau)'),
        fill('おみやげを買いました', '買いました', lead='Lengkapi:', hint='membeli (lampau)'),
        fill('ホテルにとまりました', 'とまりました', lead='Lengkapi:', hint='menginap (lampau)'),
    ],
    vocab=[
        ('Negatif lampau ませんでした', ['go-masendeshita', 'eat-masendeshita', 'do-masendeshita', 'watch-masendeshita', 'buy-masendeshita']),
        ('Lampau lain dan kata kerja', ['do-mashita', 'wait-mashita', 'take-time-mashita', 'go-out-mashita', 'come-mashita', 'go-out-v', 'wait-v', 'take-time', 'put-out-v', 'hold-v']),
        ('Benda dan ungkapan', ['homework', 'fukuro', 'luggage', 'foreigner', 'dou', 'doumo', 'really']),
    ],
    trace=['homework', 'come-mashita', 'do-masendeshita'],
    trace_extra={'come-mashita': 1},
    spell=['luggage', 'foreigner', 'dou', 'really'],
    patterns=[
        Pattern(
            'masendeshita',
            'Vませんでした: tidak melakukan (masa lalu)',
            '(きのう) + objek / tempat + kata kerja ませんでした',
            examples=['きのうしゅくだいをしませんでした', 'きのう学校に行きませんでした', 'おとうとは野菜を食べませんでした', 'せんしゅう映画を見ませんでした'],
            body='Untuk menyatakan sesuatu *tidak terjadi di masa lalu*, tambahkan *でした* di belakang bentuk ません menjadi '
                 '*ませんでした*: *しません → しませんでした* (tidak mengerjakan), *行きません → 行きませんでした* (tidak pergi), '
                 '*食べません → 食べませんでした* (tidak makan).',
            tips=[
                'Jangan menyingkat jadi ✗{食べなかったました}: bentuk negatif lampau sopan selalu ませんでした.',
                'Saat menjawab pertanyaan lampau seperti しゅくだいをしましたか dengan "tidak", jawab いいえ、しませんでした.',
            ],
            exercise=[
                fill('きのうしゅくだいをしませんでした', 'しませんでした', hint='tidak mengerjakan'),
                fill('きのう学校に行きませんでした', '行きませんでした', hint='tidak pergi'),
                order('朝ご飯を食べませんでした', ['朝ご飯', 'を', '食べませんでした']),
                write('Tulis: "Saya tidak membeli oleh-oleh."', 'おみやげを買いませんでした'),
            ],
        ),
        Pattern(
            'kara-kimashita',
            'Tempatから来ました: menyebut asal kedatangan',
            'negara / tempat + から + 来ました; どこから来ましたか',
            examples=['どこから来ましたか', 'インドネシアから来ました', '先生は大学から来ました', '妹は学校から来ました'],
            body='Saat mengenalkan asal negara atau kota tempat kamu datang ke Jepang, orang Jepang memakai bentuk lampau '
                 '*来ました* ("sudah datang") bersama partikel *から*: *インドネシアから来ました* ("Saya datang dari Indonesia"). '
                 'Bentuk ini jauh lebih alami daripada 来ます saat kamu sudah tiba di lokasi sekarang.',
            tips=[
                'Untuk perkenalan asal negara, pakai 来ました (sudah datang), bukan ✗{インドネシアから行きました}.',
            ],
            exercise=[
                fill('どこから来ましたか', 'から', hint='dari'),
                fill('インドネシアから来ました', '来ました', hint='datang (lampau)'),
                order('外国から来ました', ['外国', 'から', '来ました']),
                write('Tulis: "Saya datang dari bandara."', '空港から来ました'),
            ],
        ),
    ],
    kanji_words={},
    dialog={
        'title': 'Kenalan di lobi hotel',
        'intro': 'Tanaka menyapa Rina yang baru tiba dari bandara dan menanyakan kabarnya kemarin.',
        'lines': [
            ('Tanaka', 'どこから来ましたか'),
            ('Rina', 'インドネシアから来ました'),
            ('Rina', '空港から来ました'),
            ('Tanaka', 'ホテルはどうですか'),
            ('Tanaka', 'しゅくだいをしましたか'),
            ('Rina', 'いいえ、しませんでした'),
        ],
        'questions': [
            ask('Dari negara mana dan dari tempat mana Rina datang?', 'Dari Indonesia (インドネシア) dan baru datang dari bandara (空港).'),
            ask('Apa yang ditanyakan Tanaka tentang PR?', 'Apakah Rina sudah mengerjakan PR (しゅくだいをしましたか).'),
            ask('Apakah Rina sudah mengerjakan PR-nya?', 'Belum/tidak, Rina menjawab いいえ、しませんでした.'),
        ],
    },
    culture=[
        (
            'Kalimat wajib saat berkenalan: インドネシアから来ました',
            'Saat berkenalan di Jepang, pertanyaan どこから来ましたか ("Kamu berasal dari mana?") hampir pasti muncul. '
            'Menjawab dengan インドネシアから来ました langsung terasa alami dan ramah.',
        ),
        (
            'Ungkapan どうも yang serbaguna',
            'Kata どうも sering dipakai untuk memperkuat ucapan terima kasih atau sapaan ringan. Dalam obrolan sehari-hari, '
            'mengucap どうも sambil mengangguk kecil sudah dipahami sebagai "terima kasih banyak".',
        ),
    ],
    final=[
        read('公園で友だちを待ちました'),
        read('きのう学校に行きませんでした'),
        write('Tulis: "Saya tidak menonton TV."', 'テレビを見ませんでした'),
        write('Tulis: "Kamu datang dari mana?"', 'どこから来ましたか'),
    ],
    can=[
        'mengubah kata kerja ません menjadi negatif lampau ませんでした',
        'menjawab pertanyaan lampau dengan はい、Vました atau いいえ、Vませんでした',
        'memperkenalkan asal kedatangan dengan Tempatから来ました',
        'menanyakan kesan dengan どうですか dan asal dengan どこから来ましたか',
    ],
    minutes=40,
)
