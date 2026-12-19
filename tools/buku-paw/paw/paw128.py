from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-128',
    series='Kyoto · Tahap 4 · Upacara teh',
    goals=[
        'menyatakan kejadian yang mencakup keseluruhan rentang panjang memakai Nにわたって',
        'menyatakan gerakan atau barisan yang mengikuti jalur panjang dengan Nにそって',
        'mengenal kosakata Sungai Kamo, tepi sungai, dan hutan bambu',
        'membaca dan menulis 5 kanji N3: 歳 夫 断 流 岸',
    ],
    warmup=[
        fill('寒くなるにつれてもみじが赤くなります', 'につれて', lead='Lengkapi:', hint='seiring'),
        fill('午前から昼にかけて雨が降ったそうです', 'にかけて', lead='Lengkapi:', hint='sampai sekitar'),
        fill('駅からお寺にかけて工事があります', '工事', lead='Lengkapi:', hint='konstruksi'),
    ],
    vocab=[
        ('Rentang waktu panjang', ['nagai-aida', 'juunen', 'ichinenjuu', 'fuukei', 'chiri']),
        ('Sungai Kamo dan jalan setapak', ['kamogawa', 'nagareru', 'kishi', 'yorimichi', 'narande-imasu', 'take', 'iwa', 'kusa']),
    ],
    trace=['kishi', 'take'],
    spell=['kamogawa', 'yorimichi'],
    patterns=[
        Pattern(
            'ni-watatte',
            'Nにわたって: sepanjang / selama N penuh',
            'N (durasi / luas / jumlah besar) + にわたって',
            examples=['長い間にわたってこの祭りが開かれています', '10年にわたって京都の歴史を研究しています'],
            body='Gunakan *Nにわたって* untuk menekankan betapa panjang rentang waktu atau betapa luas cakupan wilayah suatu kejadian, festival, atau proyek ("dalam kurun waktu panjang").',
            tips=[
                'にわたって menekankan skala besar atau panjang, jadi terasa kurang pas untuk durasi singkat atau sekadar lama tinggal pribadi.',
            ],
            exercise=[
                fill('長い間にわたってこの祭りが開かれています', 'にわたって', hint='selama ... penuh'),
                order('10年にわたって京都の歴史を研究しています', ['10年に', 'わたって', '京都の歴史を', '研究しています']),
                write('Tulis: "Festival ini berlangsung selama waktu yang lama."', '長い間にわたってこの祭りが開かれています'),
            ],
        ),
        Pattern(
            'ni-sotte',
            'Nにそって: menyusuri / sejajar mengikuti N',
            'N (sungai / jalan / garis / rencana) + にそって',
            examples=['かもがわにそって歩きます'],
            body='Pakai *Nにそって* saat kamu berjalan atau ada deretan benda yang mengikuti bentuk memanjang seperti sungai (*かもがわにそって*) atau jalan (*道にそって*). Bisa juga berarti "sesuai rencana/aturan".',
            tips=[
                'Untuk objek yang memanjang (sungai, tepi jalan, rel), にそって lebih tepat daripada とおりに.',
            ],
            exercise=[
                fill('かもがわにそって歩きます', 'にそって', hint='menyusuri'),
                order('かもがわにそって歩きます', ['かもがわ', 'にそって', '歩きます']),
                write('Tulis: "Toko kecil berjajar menyusuri jalan."', '道にそって小さい店がならんでいます'),
            ],
        ),
    ],
    kanji_words={
        '歳': [('何歳', 'なんさい', 'umur berapa')],
        '夫': [('大じょう夫', 'だいじょうぶ', 'tidak apa-apa')],
        '断': [('断る', 'ことわる', 'menolak')],
        '流': [('流れる', 'ながれる', 'mengalir')],
        '岸': [('岸', 'きし', 'tepi sungai')],
    },
    dialog={
        'title': 'Jalan sore menyusuri Sungai Kamo',
        'intro': 'Sato mengajak Rina berjalan santai di tepi Sungai Kamo sambil bercerita tentang festival lama di Kyoto.',
        'lines': [
            ('Sato', 'かもがわにそって歩きます'),
            ('Rina', '道にそって小さい店がならんでいます'),
            ('Sato', '長い間にわたってこの祭りが開かれています'),
            ('Rina', 'ほんとうにすごいと思います'),
            ('Sato', '10年にわたって京都の歴史を研究しています'),
        ],
        'questions': [
            ask('Mereka berjalan kaki menyusuri sungai apa, dan apa yang berjajar di sepanjang jalan?', 'Menyusuri Sungai Kamo (かもがわ), dan toko-toko kecil berjajar di sepanjang jalan (道にそって小さい店がならんでいます).'),
            ask('Berapa lama Sato meneliti sejarah Kyoto?', 'Selama sepuluh tahun (10年にわたって京都の歴史を研究しています).'),
        ],
    },
    culture=[
        (
            'Teras musim panas di tepi かもがわ',
            'かもがわ (Sungai Kamo) membelah pusat Kyoto dari utara ke selatan. Saat sore, warga duduk santai di 岸 (tepi sungai) berjarak rapi satu sama lain, dan di musim panas restoran memasang teras kayu terbuka di atas tepian sungai (kawayuka).',
        ),
        (
            'Asyiknya よりみち di gang kecil Kyoto',
            'Di sela berjalan menyusuri jalan utama, warga Kyoto suka melakukan よりみち (mampir sejenak di jalan pulang) ke kedai kopi tua, toko buku, atau kios kue kecil di gang samping.',
        ),
    ],
    final=[
        read('長い間にわたってこの祭りが開かれています'),
        read('かもがわにそって歩きます'),
        write('Tulis: "Festival ini berlangsung selama waktu yang lama."', '長い間にわたってこの祭りが開かれています'),
        kanji_write(('なんさい', '何歳'), ('ことわる', '断る'), ('ながれる', '流れる'), ('きし', '岸')),
    ],
    can=[
        'menekankan durasi atau cakupan luas memakai Nにわたって',
        'menyatakan arah menyusuri garis/sungai memakai Nにそって',
        'membaca dan menulis kanji 歳 夫 断 流 岸',
    ],
)
