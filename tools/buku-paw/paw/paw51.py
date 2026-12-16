from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-51',
    series='Okayama · Tahap 2 · Kedai dan kafe',
    goals=[
        'menyatakan ketidakmampuan atau pantangan makan memakai bentuk potensial negatif V(potensial)ません',
        'menyatakan sudah tidak sanggup lagi dengan もうV(potensial)ません dan menawarkan dengan よかったら',
        'mengenal kuliner khas Okayama seperti 桃 dan きびだんご',
        'membaca dan menulis 4 kanji kuliner: 理 味 肉 桃',
    ],
    warmup=[
        fill('バスに乗りたいんですが、えきいんはどこですか', 'んですが', lead='Lengkapi:', hint='pembuka sopan'),
        fill('かんじが少し読めます', 'が', lead='Isi partikel:', hint='objek potensial'),
        order('ピアノがひけます', ['ピアノ', 'が', 'ひけます']),
    ],
    vocab=[
        ('Kuliner dan rasa', ['nattou', 'wasabi', 'momo', 'kibidango', 'aji']),
        ('Kenyang dan tawaran', ['onaka-ippai', 'yokattara']),
        ('Bentuk potensial lainnya', ['untendekimasu', 'untendekimasen', 'kaemasu', 'koraremasu']),
    ],
    trace=['kibidango', 'yokattara'],
    spell=['nattou', 'wasabi', 'aji'],
    patterns=[
        Pattern(
            'kanou-neg',
            'V(potensial)ません: menyatakan tidak bisa atau pantangan',
            'benda + が + (まだ / ぜんぜん) + V(potensial)ません',
            examples=[
                'ぶたにくが食べられません',
                'からい料理がぜんぜん食べられません',
                'わさびが食べられません',
            ],
            body='Untuk menyatakan "tidak bisa" atau pantangan makanan, cukup ubah akhir *ます* pada bentuk potensial '
                 'menjadi *ません* (*食べられます → 食べられません*, *読めます → 読めません*). Kamu bisa menambahkan '
                 '*ぜんぜん* ("sama sekali tidak") atau *まだ* ("belum bisa") di depannya.',
            tips=[
                'Menyebut pantangan dengan ぶたにくが食べられません terasa jelas dan sopan saat memesan di kedai.',
                'Untuk "belum bisa", pakai まだ + bentuk negatif: かんじがまだ読めません, bukan ✗{かんじがまだ読めます}.',
            ],
            exercise=[
                fill('ぶたにくが食べられません', '食べられません', hint='tidak bisa makan'),
                order('わさびが食べられません', ['わさび', 'が', '食べられません']),
                write('Tulis: "Saya belum bisa membaca kanji."', 'かんじがまだ読めません'),
            ],
        ),
        Pattern(
            'mou-kanou-neg',
            'もうV(potensial)ません・よかったら: sudah tak sanggup & tawaran ramah',
            'もう + V(potensial)ません · よかったら + kalimat tawaran',
            examples=[
                'おなかいっぱいです、もう食べられません',
                'もう食べられません',
                'よかったらきびだんごが食べられますよ',
            ],
            body='Gabungkan *もう* dengan potensial negatif untuk bilang "sudah tidak sanggup lagi" (*もう食べられません*). '
                 'Sebaliknya, saat ingin menawarkan makanan atau ajakan tanpa memaksa, awali dengan *よかったら* '
                 '("kalau berkenan / kalau mau").',
            tips=[
                'Beda nuansa まだ (belum bisa sekarang, mungkin nanti bisa) dan もう (sudah sampai batas, tidak sanggup lagi).',
            ],
            exercise=[
                fill('おなかいっぱいです、もう食べられません', 'もう', hint='sudah (tidak sanggup lagi)'),
                order('おなかいっぱいです、もう食べられません', ['おなかいっぱい', 'です、', 'もう', '食べられません']),
                write('Tulis: "Saya sudah tidak sanggup makan lagi."', 'もう食べられません'),
            ],
        ),
    ],
    kanji_words={
        '理': [('料理', 'りょうり', 'masakan')],
        '味': [('味', 'あじ', 'rasa')],
        '肉': [('肉', 'にく', 'daging')],
        '桃': [('桃', 'もも', 'buah persik')],
    },
    dialog={
        'title': 'Makan di kedai lokal Okayama',
        'intro': 'Tanaka mengajak Rina mencicipi makanan di kedai dekat stasiun. Rina menjelaskan pantangannya dulu.',
        'lines': [
            ('Rina', 'ぶたにくが食べられません'),
            ('Rina', 'からい料理がぜんぜん食べられません'),
            ('Rina', 'わさびが食べられません'),
            ('Tanaka', 'よかったらきびだんごが食べられますよ'),
            ('Rina', 'おなかいっぱいです、もう食べられません'),
        ],
        'questions': [
            ask('Makanan apa saja yang tidak bisa dimakan Rina?', 'Daging babi (ぶたにく), masakan pedas (からい料理), dan wasabi (わさび).'),
            ask('Kue khas Okayama apa yang ditawarkan Tanaka?', 'きびだんご.'),
            ask('Kenapa Rina akhirnya tidak makan lagi?', 'Karena perutnya sudah sangat kenyang (おなかいっぱいです).'),
        ],
    },
    culture=[
        (
            '桃 dan きびだんご dari legenda Momotaro',
            'Okayama adalah kota asal legenda Momotaro ("Anak Persik"). Di cerita rakyatnya, Momotaro membagikan '
            'きびだんご (kue moci manis berbahan tepung ketan dan jawawut) kepada teman-temannya. Kini きびだんご dan 桃 '
            'menjadi oleh-oleh paling khas dari Okayama.',
        ),
        (
            'Menyampaikan pantangan makan di kedai Jepang',
            'Kalau kamu punya pantangan makanan (seperti tidak makan daging babi atau alergi), kalimat singkat seperti '
            'ぶたにくが食べられません sangat membantu staf kedai menyarankan menu yang aman untukmu.',
        ),
    ],
    final=[
        read('からい料理がぜんぜん食べられません'),
        read('よかったらきびだんごが食べられますよ'),
        write('Tulis: "Saya belum bisa makan natto."', 'なっとうがまだ食べられません'),
        kanji_write(('りょうり', '料理'), ('あじ', '味'), ('にく', '肉'), ('もも', '桃')),
    ],
    can=[
        'menyatakan ketidakmampuan atau pantangan makan memakai V(potensial)ません',
        'mengucapkan もう食べられません dan menawarkan sesuatu dengan よかったら',
        'membaca dan menulis kanji 理 味 肉 桃',
    ],
)
