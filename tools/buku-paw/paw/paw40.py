from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-40',
    series='Hiroshima · Tahap 8 · Aturan dan kemampuan',
    goals=[
        'menyatakan kemampuan atau kemungkinan memakai V(kamus)ことができます dan Nができます',
        'menjelaskan hobi berupa kegiatan memakai しゅみはV(kamus)ことです',
        'menjelaskan urutan "sebelum ..." memakai V(kamus)まえに dan Nのまえに',
        'membaca dan menulis 3 kanji: 新 金 万',
    ],
    warmup=[
        fill('毎日薬を飲まなければなりません', 'なりません', lead='Lengkapi kewajiban:', hint='harus'),
        fill('ここでくつをぬがなくてもいいです', 'いいです', lead='Lengkapi:', hint='tidak perlu'),
    ],
    vocab=[
        ('Kemampuan dan pembayaran', ['can-v', 'can-masu', 'cannot-masen', 'koto', 'card-n', 'cash-n', 'ten-k-yen', 'self-by', 'drive-n']),
        ('Hobi, musik, dan olahraga', ['piano', 'guitar', 'play-inst', 'collect-v', 'stamp-n', 'picture-n', 'soccer', 'baseball', 'ski-n']),
        ('Urutan dan mesin', ['meal-n', 'button-n', 'machine-n', 'before-n', 'phone-n']),
    ],
    trace=['can-masu', 'before-n'],
    spell=['cash-n', 'button-n', 'machine-n'],
    patterns=[
        Pattern(
            'koto-dekiru',
            'V(kamus)ことができます・Nができます: menyatakan kemampuan',
            'V bentuk kamus + ことができます · N + が + できます',
            examples=[
                '私は海でおよぐことができます',
                'この店でカードを使うことができます',
                '一万円を使うことができますか',
            ],
            body='Tambahkan *こと* di belakang bentuk kamus lalu *ができます* untuk menyatakan kemampuan atau kemungkinan '
                 'fasilitas. Untuk kata benda kegiatan seperti *うんてん*, langsung pakai *ができます*.',
            tips=[
                'Sebelum ことができます pakai bentuk kamus (およぐ, ひく), bukan ✗{およぎますことができます}.',
                'Dalam tulisan Jepang modern, こと dan できます lazim ditulis memakai hiragana.',
            ],
            exercise=[
                fill('この店でカードを使うことができます', 'ことができます', hint='bisa ...'),
                write('Tulis: "Ayah saya bisa menyetir mobil."', 'ちちは車の運転ができます'),
            ],
        ),
        Pattern(
            'shumi-koto',
            'しゅみはV(kamus)ことです: menjelaskan hobi berupa kegiatan',
            'しゅみ + は + V bentuk kamus + ことです',
            examples=[
                'しゅみは何ですか',
                '私のしゅみは切手を集めることです',
                'しゅみはサッカーを見ることです',
            ],
            body='Pakai bentuk kamus + *ことです* untuk menjelaskan hobi berupa kegiatan.',
            tips=[
                'Jangan lupa こと sebelum です untuk kata kerja: 見ることです, bukan ✗{見るです}.',
            ],
            exercise=[
                fill('しゅみはサッカーを見ることです', '見ること', hint='menonton'),
                order('私のしゅみは切手を集めることです', ['私のしゅみは', '切手を', '集める', 'ことです']),
            ],
        ),
        Pattern(
            'mae-ni',
            'V(kamus)まえに・Nのまえに: menyatakan "sebelum ..."',
            'V bentuk kamus + まえに · N + の + まえに',
            examples=[
                '寝る前に本を読みます',
                '食事の前に薬を飲みます',
            ],
            body='Untuk "sebelum ...", pakai bentuk kamus + *まえに* (寝る前に) atau kata benda kegiatan + *のまえに* '
                 '(*食事の前に*).',
            tips=[
                'Kata kerja sebelum まえに selalu bentuk kamus, bukan bentuk た.',
            ],
            exercise=[
                fill('寝る前に本を読みます', '前に', hint='sebelum'),
                write('Tulis: "Sebelum datang, tolong telepon."', '来る前に電話をしてください'),
            ],
        ),
    ],
    kanji_words={
        '新': [('新しい', 'あたらしい', 'baru')],
        '金': [('お金', 'おかね', 'uang')],
        '万': [('一万円', 'いちまんえん', 'sepuluh ribu yen')],
    },
    dialog={
        'title': 'Bayar di toko dan ngobrol hobi',
        'intro': 'Rina menanyakan cara pembayaran di sebuah toko lalu mengobrol tentang hobi dengan Tanaka.',
        'lines': [
            ('Tanaka', 'この店でカードを使うことができます'),
            ('Rina', '一万円を使うことができますか'),
            ('Tanaka', 'はい、できます'),
            ('Tanaka', 'しゅみは何ですか'),
            ('Rina', 'しゅみはサッカーを見ることです'),
        ],
        'questions': [
            ask('Cara pembayaran apa saja yang bisa dipakai di toko itu?', 'Kartu (カード) dan uang sepuluh ribu yen (一万円).'),
            ask('Apa hobi Rina dalam percakapan ini?', 'Menonton sepak bola (サッカーを見ること).'),
        ],
    },
    culture=[
        (
            'Kartu vs uang tunai (げんきん) dan mesin tiket',
            'Di kota besar seperti Hiroshima, banyak toko menerima カード, tetapi sebagian kedai ramen kecil atau '
            'mesin きかい tiket hanya menerima げんきん (dan terkadang tidak menerima pecahan besar 一万円).',
        ),
        (
            'Kegemaran bisbol (やきゅう) di Hiroshima',
            'Hiroshima sangat identik dengan tim bisbol lokalnya. Saat musim pertandingan, banyak warga memakai '
            'seragam merah mendukung tim kota di stadion maupun kafe.',
        ),
    ],
    final=[
        read('自分で料理を作ることができます'),
        read('食事の前に薬を飲みます'),
        write('Tulis: "Sebelum membeli tiket, tekan tombol ini."', 'きっぷを買う前にこのボタンをおします'),
        kanji_write(('あたらしい', '新しい'), ('おかね', 'お金'), ('いちまんえん', '一万円')),
    ],
    can=[
        'menyatakan kemampuan dan kemungkinan dengan V(kamus)ことができます',
        'menjelaskan hobi kegiatan dengan しゅみはV(kamus)ことです',
        'menyebut urutan "sebelum ..." memakai まえに',
        'membaca dan menulis kanji 新 金 万',
    ],
)
