from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-139',
    series='Kyoto · Tahap 10 · Fushimi Inari',
    goals=[
        'menyatakan "bukan hanya ..., tapi juga ..." memakai 〜ばかりでなく',
        'menekankan "sudah pasti ..., ... pun juga" dengan N1はもちろんN2も',
        'mengenal kosakata Gion Matsuri, kereta hias yamaboko, tradisi, dan wisata',
        'membaca dan menulis 5 kanji N3: 統 観 光 段 値',
    ],
    warmup=[
        fill('仕事が多くて疲れ気味です', '気味', lead='Lengkapi:', hint='agak (gejala)'),
        fill('寝不足のせいか頭が痛いです', 'せいか', lead='Lengkapi:', hint='mungkin karena'),
        fill('甘い物のせいか歯が痛いです', '歯', lead='Lengkapi:', hint='gigi'),
    ],
    vocab=[
        ('Festival Gion Kyoto', ['gionmatsuri', 'yamaboko', 'chounin', 'hikiteiru', 'rekishiteki', 'kokusaiteki']),
        ('Tradisi dan pariwisata', ['dentou', 'kanko', 'chuumoku', 'koufun', 'yutaka', 'muchuu', 'zuibun']),
    ],
    trace=['dentou', 'kanko'],
    spell=['yamaboko', 'chounin'],
    patterns=[
        Pattern(
            'bakari-de-naku',
            '〜ばかりでなく: bukan hanya ..., tapi juga ...',
            'N / A / V(biasa) + ばかりでなく + ... も',
            examples=['ぎおんまつりは京都ばかりでなくにほんでも有名です', 'やまぼこは大きいばかりでなくきれいです'],
            body='Gunakan *〜ばかりでなく* untuk memperluas cakupan dari satu hal ke hal lain ("bukan hanya di Kyoto, di seluruh Jepang juga terkenal", "bukan hanya besar, tapi juga indah"). Nuansanya rapi dan cocok untuk tulisan maupun presentasi.',
            tips=[
                'Perhatikan beda arti: ばかりいます (melulu) vs ばかりでなく (bukan hanya ..., tapi juga ...).',
            ],
            exercise=[
                fill('やまぼこは大きいばかりでなくきれいです', 'ばかりでなく', hint='bukan hanya'),
                order('住民ばかりでなく観光客も参加できます', ['住民', 'ばかりでなく', '観光客も', '参加できます']),
                write('Tulis: "Gion Matsuri terkenal bukan hanya di Kyoto, tapi juga di Jepang."', 'ぎおんまつりは京都ばかりでなくにほんでも有名です'),
            ],
        ),
        Pattern(
            'wa-mochiron',
            'N1はもちろんN2も: N1 sudah pasti, N2 pun juga',
            'N1 + はもちろん + N2 + も',
            examples=['観光はもちろん勉強にもいいです', '大人はもちろん子どもも好きです'],
            body='Pakai *N1はもちろんN2も* saat N1 sudah jelas tidak perlu diragukan lagi, dan N2 pun ikut tercakup ("orang dewasa sudah pasti, anak-anak pun suka").',
            tips=[
                'Hal yang paling jelas/wajar ditaruh di depan はもちろん (N1), lalu tambahan yang lebih luas atau mengejutkan di belakang (N2も).',
            ],
            exercise=[
                fill('大人はもちろん子どもも好きです', 'はもちろん', hint='sudah pasti'),
                order('観光はもちろん勉強にもいいです', ['観光は', 'もちろん', '勉強にも', 'いいです']),
                write('Tulis: "Yang menarik kereta hias sudah pasti, yang menonton pun kepanasan."', 'やまぼこを引いている人はもちろん見る人も暑いです'),
            ],
        ),
    ],
    kanji_words={
        '統': [('伝統', 'でんとう', 'tradisi')],
        '観': [('観光客', 'かんこうきゃく', 'turis')],
        '光': [('観光客', 'かんこうきゃく', 'turis')],
        '段': [('かい段', 'かいだん', 'tangga')],
        '値': [('値引き', 'ねびき', 'potongan harga')],
    },
    dialog={
        'title': 'Kemeriahan Gion Matsuri di pusat Kyoto',
        'intro': 'Sambil menyaksikan parade kereta hias Gion Matsuri, Tanaka dan Rina mengagumi warisan budaya Kyoto.',
        'lines': [
            ('Tanaka', 'ぎおんまつりは京都ばかりでなくにほんでも有名です'),
            ('Rina', 'やまぼこは大きいばかりでなくきれいです'),
            ('Tanaka', '住民ばかりでなく観光客も参加できます'),
            ('Rina', '観光はもちろん勉強にもいいです'),
            ('Tanaka', '大人はもちろん子どもも好きです'),
        ],
        'questions': [
            ask('Dua ciri kereta hias yamaboko yang dipuji Rina apa saja?', 'Bukan hanya besar, tetapi juga indah (大きいばかりでなくきれいです).'),
            ask('Menurut Rina, Gion Matsuri bagus untuk apa saja?', 'Untuk wisata sudah pasti, untuk belajar pun bagus (観光はもちろん勉強にもいいです).'),
        ],
    },
    culture=[
        (
            'ぎおんまつり dan sejarah lebih dari seribu tahun',
            'ぎおんまつり digelar sepanjang bulan Juli di Kyoto dan berawal pada abad ke-9 sebagai doa menolak wabah. Puncaknya adalah parade やまぼこ (kereta hias raksasa yang dirakit tanpa paku dan dihias permadani tua).',
        ),
        (
            'Peran 町人 (warga kota) menjaga 伝統 Kyoto',
            'Setiap やまぼこ dirawat dan ditarik turun-temurun oleh warga tiap lingkungan kota (町人) di Kyoto, menjadikan Gion Matsuri bukti hidup bagaimana tradisi dan kebersamaan kota tetap terjaga.',
        ),
    ],
    final=[
        read('ぎおんまつりは京都ばかりでなくにほんでも有名です'),
        read('大人はもちろん子どもも好きです'),
        write('Tulis: "Bukan hanya warga setempat, wisatawan juga bisa ikut."', '住民ばかりでなく観光客も参加できます'),
        kanji_write(('でんとう', '伝統'), ('かんこうきゃく', '観光客'), ('ねだん', '値段'), ('ねびき', '値引き')),
    ],
    can=[
        'memperluas pernyataan dengan 〜ばかりでなく',
        'menekankan cakupan luas memakai N1はもちろんN2も',
        'membaca dan menulis kanji 統 観 光 段 値',
    ],
)
