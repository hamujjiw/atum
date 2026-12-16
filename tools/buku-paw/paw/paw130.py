from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-130',
    series='Kyoto · Tahap 5 · Daun merah',
    goals=[
        'menyatakan sesuatu yang baru setengah jalan / belum tuntas memakai V(ます)かけ',
        'menyatakan melakukan sesuatu sampai tuntas/habis sepenuhnya dengan V(ます)きる',
        'mengenal kosakata perajin Kyoto, origami, dan kata kerja majemuk',
        'membaca dan menulis 5 kanji N3: 折 職 労 若 敗',
    ],
    warmup=[
        fill('友達をとおして大家さんを知っています', 'をとおして', lead='Lengkapi:', hint='melalui'),
        fill('季節ごとに川の色が変わります', 'ごとに', lead='Lengkapi:', hint='setiap'),
        fill('駅ごとに電車が止まります', '駅', lead='Lengkapi:', hint='stasiun'),
    ],
    vocab=[
        ('Setengah jadi (〜かけ)', ['origami', 'tsukurikake', 'yomikake', 'tabekake', 'kaiga', 'tougei', 'taitoru', 'hyoushi']),
        ('Perajin dan tuntas (〜きる)', ['shokunin', 'tsukaikiru', 'hashirikiru', 'yomikiru', 'sozai', 'moyou', 'katachi']),
    ],
    trace=['origami', 'shokunin'],
    spell=['yomikake', 'yomikiru'],
    patterns=[
        Pattern(
            'kake',
            'V(ます)かけ: setengah jalan / belum selesai',
            'V(akar ます) + かけの + N',
            examples=['作りかけの折り紙がつくえにあります', '読みかけの本を電車で読みます'],
            body='Tempelkan *かけ* di belakang akar *ます* untuk menggambarkan benda atau aktivitas yang sudah dimulai tetapi terhenti di tengah jalan (*作りかけ* = setengah jadi, *読みかけ* = baru dibaca sebagian).',
            tips=[
                'Saat menerangkan kata benda di belakangnya, hubungkan dengan の: 読みかけの本, 作りかけの折り紙.',
            ],
            exercise=[
                fill('読みかけの本を電車で読みます', '読みかけ', hint='setengah dibaca'),
                order('作りかけの折り紙がつくえにあります', ['作りかけの', '折り紙が', 'つくえに', 'あります']),
                write('Tulis: "Kucing memakan kue Jepang yang setengah dimakan."', '食べかけの和菓子をねこが食べました'),
            ],
        ),
        Pattern(
            'kiru',
            'V(ます)きる: melakukan sampai habis / tuntas sepenuhnya',
            'V(akar ます) + きる / 切る',
            examples=['職人は紙を使い切るそうです', '最後まで走り切るつもりです'],
            body='Akhiran *きる* (*切る*) di belakang akar *ます* bermakna "menghabiskan" atau "menyelesaikan 100% sampai tuntas" (*使い切る* = memakai sampai habis, *走り切る* = berlari sampai garis akhir).',
            tips=[
                'Sebagai kata kerja majemuk, 切る termasuk kata kerja golongan 1 (う), sehingga 使い切る dan 走り切る mengikuti perubahan kata kerja golongan 1.',
            ],
            exercise=[
                fill('職人は紙を使い切るそうです', '使い切る', hint='memakai sampai habis'),
                order('最後まで走り切るつもりです', ['最後まで', '走り切る', 'つもりです']),
                write('Tulis: "Saya berniat membaca buku sampai habis dalam sehari."', '一日で本を読み切るつもりです'),
            ],
        ),
    ],
    kanji_words={
        '折': [('折り紙', 'おりがみ', 'origami')],
        '職': [('職人', 'しょくにん', 'perajin')],
        '労': [('苦労', 'くろう', 'susah payah')],
        '若': [('若い', 'わかい', 'muda')],
        '敗': [('失敗', 'しっぱい', 'kegagalan')],
    },
    dialog={
        'title': 'Mengunjungi bengkel perajin di Kyoto',
        'intro': 'Rina dan Yuki berkunjung ke bengkel perajin tradisional dekat Sungai Kamo lalu berbincang soal ketekunan kerja.',
        'lines': [
            ('Yuki', '作りかけの折り紙がつくえにあります'),
            ('Rina', '食べかけの和菓子をねこが食べました'),
            ('Yuki', '職人は紙を使い切るそうです'),
            ('Rina', '読みかけの本を電車で読みます'),
            ('Yuki', '最後まで走り切るつもりです'),
        ],
        'questions': [
            ask('Benda setengah jadi apa saja yang disebut Yuki dan Rina?', 'Origami setengah jadi di meja (作りかけの折り紙), kue Jepang setengah dimakan (食べかけの和菓子), dan buku setengah dibaca (読みかけの本).'),
            ask('Kebiasaan hemat apa yang dilakukan perajin menurut Yuki?', 'Mereka memakai kertasnya sampai habis (紙を使い切るそうです).'),
        ],
    },
    culture=[
        (
            'Etos kerja 職人 (shokunin) di Kyoto',
            'Kyoto adalah rumah bagi para 職人 yang mewarisi keahlian turun-temurun—mulai dari pembuat kipas lipat, kertas washi, keramik Kiyomizu, sampai kain kimono Nishijin. Mereka menghargai bahan baku sampai potongan terakhir (使い切る).',
        ),
        (
            'Seni melipat 折り紙 dari kertas washi',
            '折り紙 berasal dari kata "ori" (melipat) dan "kami" (kertas). Di Kyoto banyak toko kertas washi tradisional bermotif lembut yang indah untuk 折り紙 maupun sampul buku.',
        ),
    ],
    final=[
        read('作りかけの折り紙がつくえにあります'),
        read('職人は紙を使い切るそうです'),
        write('Tulis: "Saya berniat berlari sampai akhir."', '最後まで走り切るつもりです'),
        kanji_write(('おりがみ', '折り紙'), ('しょくにん', '職人'), ('くろう', '苦労'), ('わかい', '若い'), ('しっぱい', '失敗')),
    ],
    can=[
        'menyatakan benda atau aksi yang setengah jadi dengan V(ます)かけ',
        'menyatakan penyelesaian total sampai habis dengan V(ます)きる',
        'membaca dan menulis kanji 折 職 労 若 敗',
    ],
)
