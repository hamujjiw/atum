from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-131',
    series='Kyoto · Tahap 6 · Sungai Kamo',
    goals=[
        'menyatakan sesuatu yang baru saja selesai dibuat/dipetik memakai V(ます)たて',
        'menyatakan mengikuti aturan, arahan, atau seiring perubahan dengan Nにしたがって',
        'mengenal kosakata makanan segar baru jadi serta dunia kampus dan penelitian',
        'membaca dan menulis 5 kanji N3: 易 倒 昔 授 示',
    ],
    warmup=[
        fill('読みかけの本を電車で読みます', 'かけ', lead='Lengkapi:', hint='setengah dibaca'),
        fill('最後まで走り切るつもりです', '切る', lead='Lengkapi:', hint='sampai tuntas'),
        fill('一日で本を読み切るつもりです', '読み切る', lead='Lengkapi:', hint='membaca sampai habis'),
    ],
    vocab=[
        ('Baru saja jadi (〜たて)', ['dekitate', 'yakitate', 'toretate', 'bijutsu', 'sakusha', 'hakkou', 'shuppin']),
        ('Arahan di kampus', ['kyouju', 'shiji', 'houhou', 'koushi', 'zemi', 'sankou', 'inyou', 'teishutsu']),
    ],
    trace=['shiji', 'houhou'],
    spell=['yakitate', 'kyouju'],
    patterns=[
        Pattern(
            'tate',
            'V(ます)たて: baru saja jadi / masih segar',
            'V(akar ます) + たての + N',
            examples=['やきたてのパンはおいしいです', 'でき立ての和菓子を食べました'],
            body='Tempelkan *たて* pada akar *ます* untuk menonjolkan kesegaran sesuatu yang baru saja selesai dibuat, dipanggang, atau dipetik (*やきたて* = baru dipanggang, *とれたて* = baru dipetik, *でき立て* = baru jadi).',
            tips=[
                'たて hanya dipakai untuk hasil produksi/keadaan segar yang terasa masih baru (roti, sayur, karya), bukan untuk semua kata kerja seperti ✗{着きたて}.',
            ],
            exercise=[
                fill('やきたてのパンはおいしいです', 'やきたて', hint='baru dipanggang'),
                order('でき立ての和菓子を食べました', ['でき立ての', '和菓子を', '食べました']),
                write('Tulis: "Saya membeli sayur yang baru dipetik."', 'とれたての野菜を買いました'),
            ],
        ),
        Pattern(
            'ni-shitagatte',
            'Nにしたがって: mengikuti arahan/aturan N',
            'N (arahan / aturan / peta) + にしたがって',
            examples=['教授の指示にしたがって研究します', 'きそくにしたがってごみを出しました'],
            body='Gunakan *Nにしたがって* saat seseorang bertindak patuh mengikuti petunjuk, aturan, atau peta (*教授の指示にしたがって*, *きそくにしたがって*). Di kalimat perubahan, pola ini juga bisa berarti "seiring" seperti *につれて*.',
            tips=[
                'にしたがって bernuansa lebih resmi dibanding とおりに, cocok untuk instruksi profesor, peraturan, dan panduan keselamatan.',
            ],
            exercise=[
                fill('教授の指示にしたがって研究します', 'にしたがって', hint='mengikuti'),
                order('きそくにしたがってごみを出しました', ['きそくに', 'したがって', 'ごみを', '出しました']),
                write('Tulis: "Saya membuatnya mengikuti cara di buku petunjuk."', '説明書の方法にしたがって作りました'),
            ],
        ),
    ],
    kanji_words={
        '易': [('易しい', 'やさしい', 'mudah, ramah')],
        '倒': [('面倒', 'めんどう', 'merepotkan')],
        '昔': [('昔', 'むかし', 'dulu')],
        '授': [('教授', 'きょうじゅ', 'profesor')],
        '示': [('指示', 'しじ', 'arahan, instruksi')],
    },
    dialog={
        'title': 'Dari toko roti ke ruang penelitian',
        'intro': 'Sebelum masuk laboratorium kampus di Kyoto, Kenji dan Rina membeli roti hangat dan membahas arahan profesor.',
        'lines': [
            ('Kenji', 'やきたてのパンはおいしいです'),
            ('Rina', 'でき立ての和菓子を食べました'),
            ('Kenji', '教授の指示にしたがって研究します'),
            ('Rina', 'きそくにしたがってごみを出しました'),
            ('Kenji', '説明書の方法にしたがって作りました'),
        ],
        'questions': [
            ask('Kenji meneliti dengan mengikuti arahan siapa?', 'Mengikuti arahan profesor (教授の指示).'),
            ask('Dua makanan apa yang disebut Kenji dan Rina dengan pola 〜たて?', 'Roti yang baru dipanggang (やきたてのパン) dan kue Jepang yang baru jadi (でき立ての和菓子).'),
        ],
    },
    culture=[
        (
            'Kyoto, kota pencinta roti やきたて',
            'Meski terkenal sebagai kota tradisional teh dan nasi, Kyoto ternyata termasuk kota dengan konsumsi roti tertinggi di Jepang! Banyak toko roti artisan lokal ramai di pagi hari demi roti やきたて.',
        ),
        (
            'Kota pelajar dan universitas di Kyoto',
            'Kyoto punya puluhan universitas ternama termasuk Universitas Kyoto. Sekitar sepersepuluh penduduk kota ini adalah mahasiswa, membuat banyak kawasan penuh kafe baca dan diskusi penelitian bersama 教授.',
        ),
    ],
    final=[
        read('やきたてのパンはおいしいです'),
        read('教授の指示にしたがって研究します'),
        write('Tulis: "Saya membuang sampah mengikuti peraturan."', 'きそくにしたがってごみを出しました'),
        kanji_write(('やさしい', '易しい'), ('めんどう', '面倒'), ('むかし', '昔'), ('きょうじゅ', '教授'), ('しじ', '指示')),
    ],
    can=[
        'menyebut barang atau makanan yang baru saja jadi memakai V(ます)たて',
        'menyatakan kepatuhan pada aturan atau arahan memakai Nにしたがって',
        'membaca dan menulis kanji 易 倒 昔 授 示',
    ],
)
