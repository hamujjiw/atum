from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-140',
    series='Kyoto · Tahap 10 · Fushimi Inari',
    goals=[
        'menyebut dua hal yang sama-sama ada atau berlaku memakai N1も〜ばN2も',
        'menyebut sasaran pembuat/pengguna suatu produk dengan Nむけ',
        'mengenal kosakata keluarga, acara, Pasar Nishiki, dan barang dagangan',
        'membaca dan menulis 5 kanji N3: 娘 祖 昨 式 市',
    ],
    warmup=[
        fill('やまぼこは大きいばかりでなくきれいです', 'ばかりでなく', lead='Lengkapi:', hint='bukan hanya'),
        fill('大人はもちろん子どもも好きです', 'もちろん', lead='Lengkapi:', hint='sudah pasti'),
        fill('ぎおんまつりは京都ばかりでなくにほんでも有名です', '有名', lead='Lengkapi:', hint='terkenal'),
    ],
    vocab=[
        ('Keluarga dan acara', ['kekkonshiki', 'musume', 'sofu', 'sakunen', 'shakaiteki', 'kifu']),
        ('Pasar Nishiki dan produk', ['nishikiichiba', 'ichiba', 'gaikokujinmuke', 'kodomomuke', 'shouhin', 'keizaiteki', 'riyou']),
    ],
    trace=['musume', 'ichiba'],
    spell=['sofu', 'shouhin'],
    patterns=[
        Pattern(
            'mo-ba-mo',
            'N1も〜ばN2も: ada N1 juga, ada N2 juga',
            'N1 + も + V(ば) + N2 + も + V',
            examples=['娘の部屋は本もあれば絵もあります', '祖父の家は庭もあれば車もあります'],
            body='Pasangan *N1もあればN2もあります* dipakai untuk menyebutkan bahwa dua hal (atau lebih) sama-sama tersedia atau sama-sama terjadi, memberikan kesan kaya dan lengkap ("ada taman, ada mobil juga").',
            tips=[
                'Perhatikan simetrinya: partikel も dipakai di kedua sisi (本もあれば絵もあります), bukan ✗{本があれば絵もあります}.',
            ],
            exercise=[
                fill('娘の部屋は本もあれば絵もあります', 'もあれば', hint='ada ... juga'),
                order('祖父の家は庭もあれば車もあります', ['祖父の家は', '庭もあれば', '車も', 'あります']),
                write('Tulis: "Tahun lalu ada pesta pernikahan, ada festival juga."', '昨年はけっこんしきもあれば祭りもありました'),
            ],
        ),
        Pattern(
            'muke',
            'Nむけ: dibuat / ditujukan khusus untuk N',
            'N (sasaran) + 向け（むけ）の + N',
            examples=['にしきいちばには外国人向けの店が多いです', 'これは子ども向けの本です'],
            body='Akhiran *向け* (*むけ*) menempel pada kelompok sasaran (*外国人向け*, *子ども向け*, *観光客むけ*) untuk menyatakan bahwa barang, buku, atau toko itu *sengaja dibuat khusus* bagi mereka.',
            tips=[
                'Sebelum kata benda pakai の (子ども向けの本, 外国人向けの店), sedangkan di akhir kalimat cukup tambahkan です langsung di belakang 向け.',
            ],
            exercise=[
                fill('これは子ども向けの本です', '向け', hint='khusus untuk'),
                order('にしきいちばには外国人向けの店が多いです', ['にしきいちばには', '外国人向けの', '店が', '多いです']),
                write('Tulis: "Ini buku khusus anak-anak."', 'これは子ども向けの本です'),
            ],
        ),
    ],
    kanji_words={
        '娘': [('娘', 'むすめ', 'anak perempuan')],
        '祖': [('祖父', 'そふ', 'kakek (sendiri)')],
        '昨': [('昨年', 'さくねん', 'tahun lalu (resmi)')],
        '式': [('けっこん式', 'けっこんしき', 'pesta pernikahan')],
        '市': [('市場', 'いちば', 'pasar')],
    },
    dialog={
        'title': 'Jalan-jalan ke Pasar Nishiki',
        'intro': 'Sambil menjelajahi Pasar Nishiki dan melihat barang oleh-oleh di Kyoto, Yuki dan Rina bercerita tentang rumah keluarga dan suasana kota.',
        'lines': [
            ('Yuki', '昨年はけっこんしきもあれば祭りもありました'),
            ('Yuki', '祖父の家は庭もあれば車もあります'),
            ('Rina', '娘の部屋は本もあれば絵もあります'),
            ('Rina', 'にしきいちばには外国人向けの店が多いです'),
            ('Yuki', 'これは子ども向けの本です'),
        ],
        'questions': [
            ask('Dua acara apa yang terjadi tahun lalu menurut Yuki?', 'Ada pesta pernikahan dan ada festival juga (けっこんしきもあれば祭りもありました).'),
            ask('Toko seperti apa yang banyak dijumpai di Pasar Nishiki?', 'Toko khusus untuk orang asing (外国人向けの店).'),
        ],
    },
    culture=[
        (
            'にしきいちば, dapur bersejarah Kyoto',
            'にしきいちば (Pasar Nishiki) adalah lorong pasar beratap sepanjang 390 meter di pusat Kyoto yang berdiri lebih dari 400 tahun lalu, penuh kios acar sayur Kyoto (tsukemono), teh, pisau dapur, dan camilan lokal.',
        ),
        (
            'Label 向け di toko dan buku Jepang',
            'Di toko buku maupun pusat oleh-oleh Jepang, label seperti 子ども向け atau 外国人向け memudahkan pembeli langsung mengenali produk yang dirancang sesuai usia atau kebutuhan bahasa mereka.',
        ),
    ],
    final=[
        read('祖父の家は庭もあれば車もあります'),
        read('にしきいちばには外国人向けの店が多いです'),
        write('Tulis: "Kamar anak perempuan saya ada buku, ada juga lukisan."', '娘の部屋は本もあれば絵もあります'),
        kanji_write(('むすめ', '娘'), ('そふ', '祖父'), ('さくねん', '昨年'), ('いちば', '市場')),
    ],
    can=[
        'menyebut dua hal yang sama-sama berlaku memakai N1も〜ばN2も',
        'menyatakan sasaran pembuatan suatu produk memakai N向け',
        'membaca dan menulis kanji 娘 祖 昨 式 市',
    ],
)
