from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-121',
    series='Kyoto · Tahap 1 · Tiba di Kyoto',
    goals=[
        'menyatakan hal yang baru terjadi atau baru disadari setelah aksi memakai V(て)はじめて',
        'menyatakan keadaan yang terus berlangsung sejak suatu kejadian dengan V(て)いらい',
        'mengenal kosakata awal kehidupan di Kyoto (maiko, rumah kayu machiya)',
        'membaca dan menulis 5 kanji N3: 京 都 得 関 表',
    ],
    warmup=[
        fill('おおさかはこうつうが便利なうえに、食べ物が安いです', 'うえに', lead='Lengkapi:', hint='ditambah lagi'),
        fill('決めたからには、最後までやるつもりです', 'からには', lead='Lengkapi:', hint='karena sudah'),
        fill('やくそくしたからには、守るべきです', '守る', lead='Lengkapi:', hint='menepati'),
    ],
    vocab=[
        ('Suasana Kyoto', ['maiko', 'machiya', 'tokui', 'inshou', 'fushigi']),
        ('Aktivitas pindah dan tinggal', ['sunde', 'mimashita', 'hikkoshite', 'kioku', 'souzou', 'risou', 'nyuugaku']),
    ],
    trace=['maiko', 'machiya'],
    spell=['tokui', 'sunde'],
    patterns=[
        Pattern(
            'te-hajimete',
            'V(て)はじめて: baru setelah ..., (baru tahu/mengalami)',
            'V(て) + はじめて + kesadaran / pengalaman pertama',
            examples=['京都に来てはじめてまいこを見ました', '町家に住んではじめてふとんでねました'],
            body='Gunakan *V(て)はじめて* untuk menekankan bahwa sebelum V dilakukan, hal di belakang belum pernah terjadi atau belum benar-benar terasa ("baru setelah datang ke Kyoto, saya melihat maiko").',
            tips=[
                'Kata kerja sebelum はじめて selalu berbentuk て (来てはじめて, 住んではじめて), bukan bentuk た seperti ✗{来たはじめて}.',
            ],
            exercise=[
                fill('京都に来てはじめてまいこを見ました', 'はじめて', hint='baru setelah'),
                order('町家に住んではじめてふとんでねました', ['町家に', '住んで', 'はじめて', 'ふとんでねました']),
                write('Tulis: "Baru setelah datang ke Jepang, saya melihat salju."', 'にほんに来てはじめて雪を見ました'),
            ],
        ),
        Pattern(
            'te-irai',
            'V(て)いらい: sejak ..., terus ... sampai sekarang',
            'V(て) + いらい + keadaan yang berlanjut',
            examples=['京都に引っ越していらい毎日お茶を飲んでいます', '町家に住んでいらい近所の人とよく話します'],
            body='Pola *V(て)いらい* menandai satu titik kejadian di masa lalu yang mengubah kebiasaan atau keadaan hingga sekarang ("sejak pindah ke Kyoto, saya minum teh setiap hari").',
            tips=[
                'いらい dipakai untuk rentang waktu yang cukup panjang sejak peristiwa penting, bukan kejadian beberapa menit lalu seperti ✗{今朝起きていらい}.',
            ],
            exercise=[
                fill('京都に引っ越していらい毎日お茶を飲んでいます', 'いらい', hint='sejak'),
                order('町家に住んでいらい近所の人とよく話します', ['町家に', '住んでいらい', '近所の人と', 'よく話します']),
                write('Tulis: "Sejak melihat maiko, saya tertarik pada kimono."', 'まいこを見ていらい着物に興味があります'),
            ],
        ),
    ],
    kanji_words={
        '京': [('東京', 'とうきょう', 'Tokyo')],
        '都': [('京都', 'きょうと', 'Kyoto')],
        '得': [('得意', 'とくい', 'jago, keahlian')],
        '関': [('関西', 'かんさい', 'Kansai')],
        '表': [('発表', 'はっぴょう', 'presentasi')],
    },
    dialog={
        'title': 'Minggu pertama tinggal di machiya',
        'intro': 'Baru pindah dari Osaka ke rumah kayu tradisional di Kyoto, Rina berbagi kesan pertamanya dengan Yuki.',
        'lines': [
            ('Rina', '京都に来てはじめてまいこを見ました'),
            ('Rina', '町家に住んではじめてふとんでねました'),
            ('Yuki', '京都に引っ越していらい毎日お茶を飲んでいます'),
            ('Rina', '町家に住んでいらい近所の人とよく話します'),
        ],
        'questions': [
            ask('Dua pengalaman pertama apa yang dialami Rina di Kyoto?', 'Melihat maiko dan tidur di futon di rumah kayu (町家).'),
            ask('Kebiasaan baru apa yang dilakukan Rina sejak tinggal di machiya?', 'Ia sering mengobrol dengan tetangga (近所の人とよく話します).'),
        ],
    },
    culture=[
        (
            'Pesona rumah kayu 町家 di Kyoto',
            '町家 (machiya) adalah rumah kayu tradisional khas Kyoto dengan bagian depan sempit dan memanjang ke dalam (dijuluki "sarang belut"). Kini banyak 町家 dipugar menjadi penginapan, kafe, atau galeri kerajinan.',
        ),
        (
            'Etika bertemu まいこ di kawasan Gion',
            'まいこ adalah penari tradisional muda yang berlatih seni tari, musik, dan tata krama Kyoto. Bila berpapasan dengan まいこ di jalanan Gion, wisatawan diminta tidak menghalangi langkah atau memotret tanpa izin.',
        ),
    ],
    final=[
        read('京都に来てはじめてまいこを見ました'),
        read('京都に引っ越していらい毎日お茶を飲んでいます'),
        write('Tulis: "Baru setelah tinggal di rumah kayu, saya tidur di futon."', '町家に住んではじめてふとんでねました'),
        kanji_write(('とうきょう', '東京'), ('きょうと', '京都'), ('とくい', '得意'), ('かんさい', '関西'), ('はっぴょう', '発表')),
    ],
    can=[
        'mengungkapkan pengalaman atau kesadaran pertama memakai V(て)はじめて',
        'menyatakan keadaan yang berlanjut sejak suatu titik memakai V(て)いらい',
        'membaca dan menulis kanji 京 都 得 関 表',
    ],
)
