from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-05',
    series='Fukuoka · Tahap 3 · Makan dan belanja',
    goals=[
        'menanyakan harga dengan いくらですか dan menyebut harga dalam えん',
        'memesan makanan atau minuman memakai 〜をください',
        'membatasi pilihan dengan だけ ("saja / hanya")',
        'membaca dan menulis 5 kanji: 九 十 百 千 円',
    ],
    warmup=[
        fill('がくせいはふたりです', 'ふたり', lead='Lengkapi:', hint='dua orang'),
        fill('ともだちはさんにんです', 'さんにん', lead='Lengkapi:', hint='tiga orang'),
        fill('せんせいはひとりです', 'ひとり', lead='Lengkapi:', hint='satu orang'),
    ],
    vocab=[
        ('Belanja dan uang', ['yen', 'how-much', 'money', 'wallet', 'change', 'shopping', 'sell', 'nihyaku', 'sanbyaku']),
        ('Toko dan penjual', ['shop', 'clerk', 'department', 'supermarket', 'greengrocer', 'cup-k']),
        ('Makanan dan minuman', ['food', 'drink', 'bread', 'water', 'milk', 'coffee', 'tea', 'juice']),
    ],
    trace=['how-much', 'money', 'wallet'],
    trace_extra={'how-much': 1},
    spell=['shop', 'bread', 'water', 'tea'],
    patterns=[
        Pattern(
            'price',
            '〜えん・いくらですか: menanyakan dan menyebut harga',
            'benda + は + いくらですか · angka + えんです',
            examples=['さいふはいくらですか', 'さいふはせんえんです', 'カップはひゃくえんです', 'ぎゅうにゅうはいくらですか', 'さんびゃくえんです'],
            body='Tanya harga dengan *いくらですか* ("berapa?"). Jawab dengan angka + *えんです*. Perhatikan perubahan '
                 'bunyi ratusan: 200 adalah *にひゃく*, tapi 300 berubah jadi *さんびゃく*.',
            tips=[
                'Untuk menanyakan harga selalu pakai いくら, bukan ✗{いくつ} (yang menanyakan jumlah benda).',
                '300 yen dibaca さんびゃくえん, bukan ✗{さんひゃくえん}.',
            ],
            exercise=[
                fill('さいふはいくらですか', 'いくら', hint='berapa harga'),
                fill('さいふはさんびゃくえんです', 'さんびゃくえん', hint='tiga ratus yen'),
                order('カップはごひゃくえんです', ['カップ', 'は', 'ごひゃくえん', 'です']),
                write('Tulis: "Jusnya berapa?"', 'ジュースはいくらですか'),
            ],
        ),
        Pattern(
            'order',
            'Nをください: memesan atau meminta',
            'benda + を + (jumlah) + ください',
            examples=['パンをください', 'コーヒーをふたつください', 'おちゃをふたつください', 'ジュースをみっつください'],
            body='Saat memesan di kafe atau toko, sebut nama barang + partikel *を* + *ください* ("tolong beri / minta"). '
                 'Kalau mau menyebut jumlahnya, selipkan jumlah persis sebelum ください. Partikel *を* dibaca "o".',
            tips=[
                'Jumlah ditaruh sesudah を: コーヒーをふたつください, bukan ✗{ふたつコーヒーをください}.',
            ],
            exercise=[
                fill('パンをください', 'を', hint='partikel objek'),
                fill('コーヒーをふたつください', 'ふたつ', hint='dua'),
                order('ジュースをみっつください', ['ジュース', 'を', 'みっつ', 'ください']),
                write('Tulis: "Minta susu."', 'ぎゅうにゅうをください'),
            ],
        ),
        Pattern(
            'only',
            'Nだけ: "hanya / saja"',
            'benda + だけ + です / ください',
            examples=['おちゃだけください', 'みずだけです', 'みずだけください'],
            body='Tempelkan *だけ* langsung di belakang kata benda untuk arti "saja". Saat memakai だけ bersama ください, '
                 'partikel を biasanya dilepas: cukup *おちゃだけください*.',
            tips=[
                'だけ menempel di belakang benda: みずだけ ("air saja"), bukan ✗{だけみず}.',
            ],
            exercise=[
                fill('おちゃだけください', 'だけ', hint='saja'),
                fill('みずだけです', 'みず', hint='air'),
                order('みずだけください', ['みず', 'だけ', 'ください']),
            ],
        ),
    ],
    kanji_words={
        '九': [('九', 'きゅう', 'sembilan')],
        '十': [('十', 'じゅう', 'sepuluh')],
        '百': [('百', 'ひゃく', 'seratus'), ('二百', 'にひゃく', 'dua ratus')],
        '千': [('千', 'せん', 'seribu')],
        '円': [('円', 'えん', 'yen'), ('百円', 'ひゃくえん', 'seratus yen')],
    },
    dialog={
        'title': 'Di kafe kampus',
        'intro': 'Rina membeli minum di konter kafe. Perhatikan cara menanyakan harga dan memesan.',
        'lines': [
            ('Rina', 'ジュースはいくらですか'),
            ('Penjual', 'にひゃくえんです'),
            ('Rina', 'コーヒーをふたつください'),
            ('Rina', 'おちゃだけください'),
            ('Penjual', 'さんびゃくえんです'),
        ],
        'questions': [
            ask('Berapa harga jusnya?', 'Dua ratus yen.'),
            ask('Apa saja yang dipesan Rina?', 'Dua kopi dan teh saja.'),
        ],
    },
    culture=[
        (
            'Baki uang di kasir',
            'Di kasir toko Jepang biasanya ada baki kecil khusus uang. Letakkan uang di atas baki tersebut, jangan '
            'langsung diserahkan ke tangan kasir. Kembalian juga akan ditaruh di baki yang sama.',
        ),
        (
            'Tidak perlu memberi tip',
            'Di Jepang tidak ada budaya memberi tip di kafe atau restoran. Kalau meninggalkan uang lebih di meja, pelayan '
            'malah bisa mengejarmu untuk mengembalikannya.',
        ),
    ],
    final=[
        read('カップはひゃくえんです'),
        write('Tulis: "Dompetnya seribu yen."', 'さいふはせんえんです'),
        write('Tulis: "Minta air."', 'みずをください'),
        kanji_write(('ひゃく', '百'), ('せん', '千'), ('えん', '円')),
    ],
    can=[
        'menanyakan harga dengan いくらですか dan menyebut harga dalam えん',
        'memesan makanan atau minuman memakai Nをください',
        'menyebut "saja" dengan Nだけ',
        'membaca dan menulis kanji 九 十 百 千 円',
    ],
)
