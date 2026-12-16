from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-113',
    series='Osaka · Tahap 9 · Tawa Osaka',
    goals=[
        'menyatakan tidak ada jalan atau cara untuk melakukan sesuatu memakai V(ます)ようがない',
        'menyatakan perubahan yang terus bergerak ke satu arah dengan V(kamus)一方だ',
        'mengenal kosakata tren kota, pariwisata, dan harga barang',
        'membaca dan menulis 5 kanji N3: 良 満 突 路 他',
    ],
    warmup=[
        fill('知らないふりをしました', 'ふり', lead='Lengkapi:', hint='pura-pura'),
        fill('知っているくせに言わない', 'くせに', lead='Lengkapi:', hint='padahal'),
        fill('げいにんは怒ったふりをしました', '怒った', lead='Lengkapi:', hint='marah'),
    ],
    vocab=[
        ('Cara yang buntu (〜よう)', ['iiyou', 'shirabeyou', 'naoshiyou', 'renrakushiyou', 'mattaku', 'nattoku']),
        ('Tren dan perubahan', ['ippou', 'kankoukyaku', 'bukka', 'heru-v', 'henka', 'masumasu', 'zouka', 'genshou']),
    ],
    trace=['bukka', 'ippou'],
    spell=['iiyou', 'heru-v'],
    patterns=[
        Pattern(
            'you-ga-nai',
            'V(ます)ようがない: tidak ada cara untuk ...',
            'V(akar ます) + ようがありません',
            examples=['住所が分からないと、れんらくしようがありません', 'この時計はなおしようがありません'],
            body='Gabungkan akar *ます* dengan *ようがありません* untuk menyatakan bahwa meskipun ingin, sama sekali *tidak ada cara* untuk melakukannya (*れんらくしようがありません*, *なおしようがありません*).',
            tips=[
                'Akar ます dari する adalah し, jadi bentuknya れんらくしようがありません (bukan ✗{れんらくするようがありません}).',
            ],
            exercise=[
                fill('この時計はなおしようがありません', 'ようがありません', hint='tidak ada cara'),
                order('住所が分からないと、れんらくしようがありません', ['住所が', '分からないと、', 'れんらくし', 'ようがありません']),
                write('Tulis: "Cuma bisa bilang luar biasa."', 'すばらしいとしか言いようがありません'),
            ],
        ),
        Pattern(
            'ippou',
            'V(kamus)一方だ: terus-menerus makin ... (satu arah)',
            'V(kamus perubahan) + 一方です',
            examples=['おおさかのかんこうきゃくは増える一方です', 'ぶっかは上がる一方です'],
            body='Pola *V(kamus)一方です* menggambarkan perubahan yang terus melaju ke satu arah tanpa tanda berhenti. Kata kerjanya selalu kata kerja perubahan seperti *増える* (bertambah), *上がる* (naik), atau *下がる* (turun).',
            tips=[
                'Jangan pakai 一方です dengan kata kerja aksi biasa seperti ✗{食べる一方です}; gunakan kata kerja perubahan seperti 増える, へる, 上がる, atau 下がる.',
            ],
            exercise=[
                fill('ぶっかは上がる一方です', '一方です', hint='terus-menerus'),
                order('おおさかのかんこうきゃくは増える一方です', ['おおさかの', 'かんこうきゃくは', '増える', '一方です']),
                write('Tulis: "Turis di Osaka terus bertambah."', 'おおさかのかんこうきゃくは増える一方です'),
            ],
        ),
    ],
    kanji_words={
        '良': [('良い', 'よい', 'bagus')],
        '満': [('満員電車', 'まんいんでんしゃ', 'kereta penuh sesak')],
        '突': [('突き当たり', 'つきあたり', 'ujung jalan')],
        '路': [('路面電車', 'ろめんでんしゃ', 'trem')],
        '他': [('他', 'ほか', 'yang lain')],
    },
    dialog={
        'title': 'Osaka makin ramai wisatawan',
        'intro': 'Sato dan Rina berbincang tentang ramainya turis di Osaka, kenaikan harga, dan jam lama yang rusak.',
        'lines': [
            ('Sato', 'おおさかのかんこうきゃくは増える一方です'),
            ('Rina', 'ぶっかは上がる一方です'),
            ('Sato', '住所が分からないと、れんらくしようがありません'),
            ('Rina', 'この時計はなおしようがありません'),
        ],
        'questions': [
            ask('Dua hal apa yang terus meningkat menurut Sato dan Rina?', 'Jumlah wisatawan di Osaka (かんこうきゃく) dan harga barang (ぶっか).'),
            ask('Kenapa Sato bilang tidak ada cara untuk menghubungi?', 'Karena alamatnya tidak diketahui (住所が分からないと).'),
        ],
    },
    culture=[
        (
            'Lonjakan かんこうきゃく di pusat Osaka',
            'Kawasan Dotonbori, Shinsaibashi, dan Kastil Osaka menjadi magnet wisata internasional, sehingga papan petunjuk di stasiun dan toko kini banyak tersedia dalam beberapa bahasa.',
        ),
        (
            'Trem tua ろめんでんしゃ di selatan Osaka',
            'Meski Osaka terkenal modern, masih ada jalur trem tradisional Hankai (ろめんでんしゃ) yang melintas santai melewati kawasan permukiman selatan menuju Kuil Sumiyoshi Taisha.',
        ),
    ],
    final=[
        read('住所が分からないと、れんらくしようがありません'),
        read('おおさかのかんこうきゃくは増える一方です'),
        write('Tulis: "Harga barang terus naik."', 'ぶっかは上がる一方です'),
        kanji_write(('よい', '良い'), ('まんいんでんしゃ', '満員電車'), ('つきあたり', '突き当たり'), ('ろめんでんしゃ', '路面電車'), ('ほか', '他')),
    ],
    can=[
        'menyatakan tidak ada cara melakukan sesuatu dengan V(ます)ようがありません',
        'menggambarkan tren perubahan satu arah memakai V(kamus)一方です',
        'membaca dan menulis kanji 良 満 突 路 他',
    ],
)
