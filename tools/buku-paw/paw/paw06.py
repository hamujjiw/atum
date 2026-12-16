from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-06',
    series='Fukuoka · Tahap 3 · Satuan dan pesan makan',
    goals=[
        'menanyakan harga dengan いくらですか dan menyebut harga dalam 円',
        'memesan makanan atau minuman memakai Nをください',
        'membatasi pilihan dengan だけ ("saja / hanya")',
        'membaca dan menulis 5 kanji: 九 十 百 千 円',
    ],
    warmup=[
        fill('学生は二人です', '二人', lead='Lengkapi:', hint='dua orang'),
        fill('友だちは三人です', '三人', lead='Lengkapi:', hint='tiga orang'),
        fill('ペンは一本です', '一本', lead='Lengkapi:', hint='satu batang'),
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
            '〜円・いくらですか: menanyakan dan menyebut harga',
            'benda + は + いくらですか · angka + 円です',
            examples=['さいふはいくらですか', 'さいふは千円です', 'カップは五百円です', 'ぎゅうにゅうはいくらですか', '二百円です'],
            body='Tanya harga dengan *いくらですか* ("berapa?"). Jawab dengan angka + *円です* (えんです). Perhatikan perubahan '
                 'bunyi ratusan: 200 adalah *にひゃく* (二百), tapi 300 berubah jadi *さんびゃく* (三百).',
            tips=[
                'Untuk menanyakan harga selalu pakai いくら, bukan ✗{いくつ} (yang menanyakan jumlah benda).',
                '300 yen dibaca さんびゃくえん, bukan ✗{さんひゃくえん}.',
            ],
            exercise=[
                fill('さいふはいくらですか', 'いくら', hint='berapa harga'),
                fill('さいふは千円です', '千円', hint='seribu yen'),
                order('カップは五百円です', ['カップ', 'は', '五百円', 'です']),
                write('Tulis: "Rotinya tiga ratus yen."', 'パンは三百円です'),
            ],
        ),
        Pattern(
            'order',
            'Nをください: memesan atau meminta',
            'benda + を + (jumlah) + ください',
            examples=['パンをください', 'コーヒーを二つください', 'ジュースを三つください', '水をください'],
            body='Saat memesan di kafe atau toko, sebut nama barang + partikel *を* + *ください* ("tolong beri / minta"). '
                 'Kalau mau menyebut jumlahnya, selipkan jumlah persis sebelum ください. Partikel *を* dibaca "o".',
            tips=[
                'Jumlah ditaruh sesudah を: コーヒーを二つください, bukan ✗{二つコーヒーをください}.',
            ],
            exercise=[
                fill('パンをください', 'を', hint='partikel objek'),
                fill('コーヒーを二つください', '二つ', hint='dua'),
                order('ジュースを三つください', ['ジュース', 'を', '三つ', 'ください']),
                write('Tulis: "Minta teh."', 'お茶をください'),
            ],
        ),
        Pattern(
            'only',
            'Nだけ: "hanya / saja"',
            'benda + だけ + です / ください',
            examples=['お茶だけください', '水だけです', '水だけください'],
            body='Tempelkan *だけ* langsung di belakang kata benda untuk arti "saja". Saat memakai だけ bersama ください, '
                 'partikel を biasanya dilepas: cukup *お茶だけください*.',
            tips=[
                'だけ menempel di belakang benda: 水だけ ("air saja"), bukan ✗{だけ水}.',
            ],
            exercise=[
                fill('お茶だけください', 'だけ', hint='saja'),
                fill('水だけです', '水', hint='air'),
                order('水だけください', ['水', 'だけ', 'ください']),
            ],
        ),
    ],
    kanji_words={
        '九': [('九', 'きゅう', 'sembilan'), ('九つ', 'ここのつ', 'sembilan buah')],
        '十': [('十', 'じゅう', 'sepuluh')],
        '百': [('百', 'ひゃく', 'seratus'), ('二百', 'にひゃく', 'dua ratus'), ('三百', 'さんびゃく', 'tiga ratus')],
        '千': [('千', 'せん', 'seribu'), ('千円', 'せんえん', 'seribu yen')],
        '円': [('円', 'えん', 'yen'), ('百円', 'ひゃくえん', 'seratus yen')],
    },
    dialog={
        'title': 'Di kafe kampus',
        'intro': 'Rina membeli minum di konter kafe. Perhatikan cara menanyakan harga, memesan, dan memakai だけ.',
        'lines': [
            ('Rina', 'ぎゅうにゅうはいくらですか'),
            ('Penjual', '二百円です'),
            ('Rina', 'コーヒーを二つください'),
            ('Rina', 'パンをください'),
            ('Penjual', '千円です'),
            ('Rina', 'お茶だけください'),
        ],
        'questions': [
            ask('Berapa harga susunya?', 'Dua ratus yen (二百円です).'),
            ask('Berapa gelas kopi yang dipesan Rina?', 'Dua kopi (コーヒーを二つください).'),
            ask('Kenapa di kalimat お茶だけください tidak ada partikel を?', 'Saat だけ dipakai bersama ください, partikel を biasanya dilepas.'),
        ],
    },
    culture=[
        (
            'Baki uang di kasir',
            'Di kasir toko Jepang biasanya ada baki kecil khusus uang. Letakkan uang di atas baki itu, jangan langsung '
            'diserahkan ke tangan kasir. Kembalian (*おつり*) juga akan ditaruh di baki yang sama.',
        ),
        (
            'Tidak perlu memberi tip',
            'Di Jepang tidak ada budaya memberi tip di kafe atau restoran. Kalau meninggalkan uang lebih di meja, pelayan '
            'malah bisa mengejarmu untuk mengembalikannya.',
        ),
    ],
    final=[
        read('カップは五百円です'),
        write('Tulis: "Dompetnya seribu yen."', 'さいふは千円です'),
        write('Tulis: "Minta kopi saja."', 'コーヒーだけください'),
        kanji_write(('ひゃく', '百'), ('せん', '千'), ('えん', '円')),
    ],
    can=[
        'menanyakan harga dengan いくらですか dan menyebut harga dalam 円',
        'memesan makanan atau minuman memakai Nをください',
        'menyebut "saja" dengan Nだけ',
        'membaca dan menulis kanji 九 十 百 千 円',
    ],
)
