from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-44',
    series='Hiroshima · Tahap 10 · Bentuk biasa dan penjelas',
    goals=[
        'menerangkan kata benda dengan anak kalimat lampau memakai V(た) + N',
        'menunjuk orang atau rumah lewat pakaian dan keadaan memakai V(ている) + N',
        'menerangkan waktu, janji, atau keperluan memakai V(kamus) + N',
        'membaca dan menulis 3 kanji: 会 長 青',
    ],
    warmup=[
        fill('きのうのラーメンはおいしかった', 'おいしかった', lead='Lengkapi bentuk biasa:', hint='dulu enak'),
        fill('きのうは雨だった', 'だった', lead='Lengkapi:', hint='lampau biasa'),
    ],
    vocab=[
        ('Rapat, janji, dan tempat', ['meeting-n', 'colleague', 'story-n', 'place-n', 'thing-n', 'promise-n', 'errand-n', 'someday']),
        ('Pakaian dan cara memakai', ['coat-n', 'tie-n', 'sweater-n', 'wear-hat', 'wear-shoes']),
        ('Penjelas kata benda (biasa)', ['took-photo-ta', 'sent-ta', 'met-ta', 'long-katta', 'wearing-hat', 'wearing-shoes', 'wearing-clothes', 'living-plain', 'wearing-glasses']),
    ],
    trace=['promise-n', 'meeting-n'],
    spell=['place-n', 'errand-n', 'coat-n'],
    patterns=[
        Pattern(
            'mod-past',
            'V(た) + N: menerangkan benda lewat kejadian lampau',
            '[anak kalimat V bentuk た] + kata benda',
            examples=[
                'これはみやじまでとった写真です',
                'それはひろしまで買ったおみやげです',
                'きのう見た映画は長かったです',
            ],
            body='Anak kalimat penjelas selalu ditaruh *di depan* kata benda dalam bentuk biasa tanpa kata "yang": '
                 '*みやじまでとった* + 写真. Pelaku di dalam anak kalimat ditandai *が*, bukan は.',
            tips=[
                'Subjek anak kalimat memakai が: 私が住んでいる家, bukan ✗{私は住んでいる家}.',
            ],
            exercise=[
                fill('これはみやじまでとった写真です', 'とった', hint='yang diambil'),
                order('きのう見た映画は長かったです', ['きのう', '見た', '映画は', '長かったです']),
            ],
        ),
        Pattern(
            'mod-state',
            'V(ている) + N: menunjuk orang lewat pakaian atau keadaan',
            '[anak kalimat Vている] + 人 / 家',
            examples=[
                '着物を着ている人はいもうとです',
                'めがねをかけている人はしゃちょうです',
            ],
            body='Pakai bentuk biasa *ている* di depan *人* untuk menunjuk orang: baju *きている*, topi *かぶっている*, '
                 'celana/sepatu *はいている*, kacamata *かけている*.',
            tips=[
                'Sebelum kata benda pakai bentuk biasa ている, bukan ✗{めがねをかけています人}.',
            ],
            exercise=[
                fill('めがねをかけている人はしゃちょうです', 'かけている', hint='yang memakai kacamata'),
                write('Tulis: "Rumah yang saya tinggali dekat stasiun."', '私が住んでいる家は駅の近くです'),
            ],
        ),
        Pattern(
            'mod-plain',
            'V(kamus) + N: menerangkan waktu, janji, dan keperluan',
            '[V bentuk kamus] + 時間 / やくそく / ようじ / 所',
            examples=[
                '朝ご飯を食べる時間がありません',
                '今日は友だちと会うやくそくがあります',
            ],
            body='Bentuk kamus langsung menerangkan *じかん* (waktu), *やくそく* (janji), *ようじ* (keperluan), atau '
                 '*ところ* (tempat).',
            tips=[
                'Jangan selipkan の antara kata kerja dan kata benda: 会うやくそく, bukan ✗{会うのやくそく}.',
            ],
            exercise=[
                fill('朝ご飯を食べる時間がありません', '食べる', hint='untuk makan'),
                order('今日は友だちと会うやくそくがあります', ['今日は', '友だちと', '会う', 'やくそくがあります']),
            ],
        ),
    ],
    kanji_words={
        '会': [('会社', 'かいしゃ', 'perusahaan')],
        '長': [('長い', 'ながい', 'panjang')],
        '青': [('青い', 'あおい', 'biru')],
    },
    dialog={
        'title': 'Melihat foto kenangan Miyajima',
        'intro': 'Rina memperlihatkan foto dari Miyajima kepada Tanaka sambil memperkenalkan orang-orang di dalamnya.',
        'lines': [
            ('Rina', 'これはみやじまでとった写真です'),
            ('Tanaka', '青いぼうしをかぶっている人はだれですか'),
            ('Rina', 'ひろしまのかいしゃの友だちです'),
            ('Rina', '着物を着ている人はいもうとです'),
            ('Tanaka', 'どなたですか'),
            ('Rina', 'めがねをかけている人はしゃちょうです'),
        ],
        'questions': [
            ask('Di mana foto itu diambil dan siapa yang memakai topi biru?', 'Di Miyajima; yang bertopi biru adalah teman perusahaan di Hiroshima.'),
            ask('Siapa yang memakai kimono dan siapa yang memakai kacamata?', 'Kimono: adik perempuan Rina; kacamata: direktur (しゃちょう).'),
        ],
    },
    culture=[
        (
            'Empat kata kerja "memakai" pakaian',
            'Kini kamu sudah menguasai empat kata kerja pakaian penting di Jepang: きる untuk atasan dan コート, '
            'はく untuk celana dan sepatu, かぶる untuk topi, serta かける untuk kacamata.',
        ),
        (
            'Mengatur janji (やくそく) dan urusan (ようじ)',
            'Saat menolak ajakan dengan sopan di Jepang, orang sering menyebut ada ようじ ("ada urusan") atau '
            'やくそく ("ada janji") tanpa harus menjelaskan detail pribadinya secara panjang lebar.',
        ),
    ],
    final=[
        read('それはひろしまで買ったおみやげです'),
        read('青いコートを買った店は近いです'),
        write('Tulis: "Orang yang memakai sweter biru adalah teman saya."', '青いセーターを着ている人は友だちです'),
        kanji_write(('あう', '会う'), ('ながい', '長い'), ('あおい', '青い')),
    ],
    can=[
        'menerangkan benda dengan anak kalimat V(た) + N',
        'menunjuk orang berdasarkan pakaian atau keadaan dengan V(ている) + N',
        'menerangkan waktu, janji, atau keperluan memakai V(kamus) + N',
        'membaca dan menulis kanji 会 長 青',
    ],
)
