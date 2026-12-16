from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-91',
    series='Kobe · Tahap 10 · Kafe dan kebiasaan',
    goals=[
        'menceritakan usaha yang sudah dicoba tetapi terhalang atau gagal memakai V(volisional)としました',
        'berandai-andai dan menanyakan pilihan memakai V(kamus)としたら',
        'mengobrol santai tentang film (映画, 洋画), tidur, dan perjalanan bersama teman di kafe',
        'membaca dan menulis 4 kanji: 映 洋 有 私',
    ],
    warmup=[
        fill('ごみをわけなおしました', 'わけなおしました', lead='Lengkapi:', hint='memilah ulang'),
        fill('ごみの分け方について説明します', 'について', lead='Lengkapi:', hint='tentang'),
        order('天気予報によると、午後は雨だそうです', ['天気予報', 'によると、', '午後', 'は', '雨', 'だそうです']),
    ],
    vocab=[
        ('Mencoba tapi tidak berhasil', ['neyou', 'nemuremasendeshita', 'utaou', 'demasendeshita', 'denwashiyou']),
        ('Berandai-andai dan film', ['toshitara', 'youga', 'ikitaidesuka']),
    ],
    trace=['youga', 'toshitara'],
    spell=['neyou', 'utaou', 'denwashiyou'],
    patterns=[
        Pattern(
            'you-to-suru',
            'V(volisional)としました: sudah mencoba, tetapi ...',
            'V(volisional) + としました (が、hasil gagal / terhalang)',
            examples=[
                '早く寝ようとしましたが、ねむれませんでした',
                '友だちに電話しようとしましたが、友だちは出ませんでした',
                '写真をとろうとしましたが、雨がふりだしました',
                'カフェから友だちに電話しようとしました',
            ],
            body='Pola *V(volisional)としました* menyatakan bahwa kamu *berusaha melakukan sesuatu* atau *baru saja '
                 'hendak melakukannya*, lalu sering disambung *が* dengan hasil yang gagal atau terhalang '
                 '(*早く寝ようとしましたが、ねむれませんでした*, *写真をとろうとしましたが、雨がふりだしました*).',
            tips=[
                'Beda Vてみます ("mencoba untuk tahu rasanya/hasilnya") vs V(volisional)としました ("berusaha melakukan, tetapi tidak berhasil atau terganggu").',
                'Pastikan memakai bentuk volisional sebelum としました: 寝ようとしました, 電話しようとしました, とろうとしました.',
            ],
            exercise=[
                fill('早く寝ようとしましたが、ねむれませんでした', '寝よう', hint='mencoba tidur'),
                order('写真をとろうとしましたが、雨がふりだしました', ['写真', 'を', 'とろう', 'としましたが、', '雨', 'が', 'ふりだしました']),
                write('Tulis: "Saya mencoba menelepon teman, tapi dia tidak mengangkat."', '友だちに電話しようとしましたが、友だちは出ませんでした'),
            ],
        ),
        Pattern(
            'to-shitara',
            'V(kamus)としたら: berandai-andai ("seandainya ...")',
            'V(kamus) + としたら、 + pertanyaan / pilihan yang diinginkan',
            examples=[
                '外国に行くとしたら、どこに行きたいですか',
                '映画を見るとしたら、洋画がいいです',
            ],
            body='Gunakan *〜としたら* ("andaikan / seandainya ...") untuk membayangkan situasi hipotesis lalu '
                 'bertanya atau menyebut pilihan favoritmu (*外国に行くとしたら、どこに行きたいですか*, *映画を見るとしたら、'
                 '洋画がいいです*). Pola ini sangat akrab dalam obrolan santai di kafe.',
            tips=[
                'としたら menempel pada bentuk biasa (行くとしたら, 見るとしたら). Di belakangnya sering diikuti keinginan (〜たいですか) atau pilihan (〜がいいです).',
            ],
            exercise=[
                fill('映画を見るとしたら、洋画がいいです', 'としたら', hint='seandainya'),
                order('外国に行くとしたら、どこに行きたいですか', ['外国', 'に', '行く', 'としたら、', 'どこに', '行きたいですか']),
                write('Tulis: "Seandainya nonton film, saya pilih film Barat."', '映画を見るとしたら、洋画がいいです'),
            ],
        ),
    ],
    kanji_words={
        '映': [('映画', 'えいが', 'film'), ('映画館', 'えいがかん', 'bioskop')],
        '洋': [('洋画', 'ようが', 'film Barat')],
        '有': [('有名', 'ゆうめい', 'terkenal')],
        '私': [('私', 'わたし', 'saya')],
    },
    dialog={
        'title': 'Ngobrol santai di kedai kopi Kobe',
        'intro': 'Sambil bersantai di kafe Kobe, Rina dan Tanaka bertukar cerita ringan dan berandai-andai soal liburan.',
        'lines': [
            ('Rina', '早く寝ようとしましたが、ねむれませんでした'),
            ('Tanaka', '友だちに電話しようとしましたが、友だちは出ませんでした'),
            ('Rina', '写真をとろうとしましたが、雨がふりだしました'),
            ('Tanaka', '外国に行くとしたら、どこに行きたいですか'),
            ('Rina', '映画を見るとしたら、洋画がいいです'),
        ],
        'questions': [
            ask('Apa yang sempat dicoba Rina sebelum tidur dan saat ingin memotret?', 'Mencoba tidur lebih awal tapi tak bisa tidur, dan mau memotret tapi hujan tiba-tiba turun.'),
            ask('Mengapa usaha Tanaka menelepon temannya tidak berhasil?', 'Temannya tidak mengangkat telepon (友だちは出ませんでした).'),
            ask('Pilihan film apa yang disukai Rina jika menonton film?', 'Film Barat (洋画がいいです).'),
        ],
    },
    culture=[
        (
            'Budaya kafe dan kopi sangrai di Kobe',
            'Sebagai kota pelabuhan yang terbuka sejak abad ke-19, Kobe menjadi salah satu tempat berkembangnya budaya '
            'kopi, roti, dan kue Barat paling awal di Jepang. Banyak kafe tenang di sekitar Sannomiya dan Motomachi.',
        ),
        (
            'Topik ringan berandai-andai (〜としたら)',
            'Saat mengobrol santai bersama teman Jepang di kafe, pertanyaan pengandaian seperti 外国に行くとしたら '
            'atau 映画を見るとしたら sangat ampuh mencairkan suasana dan membuka percakapan yang hangat.',
        ),
    ],
    final=[
        read('早く寝ようとしましたが、ねむれませんでした'),
        read('外国に行くとしたら、どこに行きたいですか'),
        write('Tulis: "Dari kafe, saya mencoba menelepon teman."', 'カフェから友だちに電話しようとしました'),
        kanji_write(('えいが', '映画'), ('ようが', '洋画'), ('ゆうめい', '有名'), ('わたし', '私')),
    ],
    can=[
        'menceritakan usaha yang sudah dicoba namun terhalang memakai V(volisional)としました',
        'berandai-andai dan membahas pilihan memakai V(kamus)としたら',
        'membaca dan menulis kanji 映 洋 有 私',
    ],
)
