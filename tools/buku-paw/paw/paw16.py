from bukukit import Book, Pattern, ask, fill, order, read, write

BOOK = Book(
    'paw-16',
    series='Fukuoka · Tahap 8 · Jadwal dan ciri',
    goals=[
        'menjelaskan benda dengan kata sifat い langsung di depan kata benda (赤いシャツ)',
        'menghubungkan kata sifat な ke kata benda memakai な (きれいな服, 静かな部屋)',
        'menyebut warna benda dengan pola warna + の + benda (みどりのシャツ, 茶色のくつ)',
        'mengenal kosakata pakaian, bentuk, dan warna sehari-hari',
    ],
    warmup=[
        fill('休みはいつですか', 'いつ', lead='Lengkapi:', hint='kapan'),
        fill('六時ごろ起きます', 'ごろ', lead='Lengkapi:', hint='sekitar jam enam'),
        fill('一時間くらい勉強します', 'くらい', lead='Lengkapi:', hint='sekitar satu jam'),
    ],
    vocab=[
        ('Warna kata sifat い', ['red-a', 'blue-a', 'white-a', 'black-a', 'yellow-a']),
        ('Nama warna dan tanya', ['color', 'red-n', 'blue-n', 'white-n', 'black-n', 'yellow-n', 'green', 'brown', 'naniiro']),
        ('Pakaian', ['shirt', 'hat', 'shoes', 'clothes', 'trousers', 'skirt', 'socks']),
        ('Bentuk dan ukuran', ['long', 'short', 'round', 'ookina', 'chiisana']),
    ],
    trace=['shirt', 'shoes', 'color'],
    trace_extra={'color': 1},
    spell=['hat', 'clothes', 'green', 'long'],
    patterns=[
        Pattern(
            'i-n',
            'いA＋N: kata sifat い di depan kata benda',
            'kata sifat い + kata benda + です',
            examples=['これは赤いシャツです', 'これは白いぼうしです', 'それは青いシャツです', 'それは長いスカートです'],
            body='Dalam bahasa Jepang, kata sifat *selalu ditaruh di depan kata benda* (kebalikan bahasa Indonesia). '
                 'Untuk kata sifat *い* seperti *赤い* (merah), *白い* (putih), *青い* (biru), dan *長い* (panjang), '
                 'langsung tempelkan saja ke kata benda tanpa partikel apa pun.',
            tips=[
                'Jangan selipkan の di antara kata sifat い dan kata benda: ✗{赤いのシャツ} → 赤いシャツ.',
                'Untuk besar dan kecil di depan kata benda, selain 大きい/小さい, kamu juga sering mendengar 大きな dan 小さな (大きなかばん).',
            ],
            exercise=[
                fill('これは赤いシャツです', '赤い', hint='merah'),
                fill('それは長いスカートです', '長い', hint='panjang'),
                order('これは白いぼうしです', ['これ', 'は', '白い', 'ぼうし', 'です']),
                write('Tulis: "Sepatu hitam ini mahal."', 'このくろいくつは高いです'),
            ],
        ),
        Pattern(
            'na-n',
            'なA＋な＋N: kata sifat な di depan kata benda',
            'kata sifat な + な + kata benda + です',
            examples=['これはきれいな服です', 'それは便利なかばんです', '静かな部屋です', 'あれは大きなかばんです'],
            body='Kalau kata sifat *な* berada di akhir kalimat sebelum です, huruf な tidak muncul (*静かです*). '
                 'Namun begitu ditaruh *di depan kata benda*, wajib selipkan *な* sebagai penghubung: *きれいな服* '
                 '("baju cantik"), *便利なかばん* ("tas praktis"), *静かな部屋* ("kamar yang tenang").',
            tips=[
                'Ingat! きれい adalah kata sifat な, jadi di depan kata benda wajib memakai な: きれいな服, bukan ✗{きれい服}.',
            ],
            exercise=[
                fill('これはきれいな服です', 'な', hint='penghubung kata sifat な'),
                fill('それは便利なかばんです', '便利な', hint='praktis'),
                order('静かな部屋です', ['静かな', '部屋', 'です']),
                write('Tulis: "Ini sepatu yang kuat."', 'これはじょうぶなくつです'),
            ],
        ),
        Pattern(
            'iro',
            'みどりのN: menyebut warna memakai の',
            'nama warna + の + kata benda + です · 色は何ですか',
            examples=['色は赤です', 'みどりのシャツです', 'これは茶色のくつです', '色は何ですか'],
            body='Tidak semua warna punya bentuk kata sifat い. Warna seperti *みどり* (hijau) dan *茶色* (cokelat) '
                 'adalah *kata benda*, jadi saat menjelaskan barang harus dihubungkan dengan partikel *の*: '
                 '*みどりのシャツ* ("kemeja hijau"), *茶色のくつ* ("sepatu cokelat").',
            tips=[
                'Jangan menambah い ke みどり atau 茶色: ✗{みどりいシャツ} → みどりのシャツ.',
                'Untuk menanyakan warna barang, cukup tanya 色は何ですか ("Warnanya apa?").',
            ],
            exercise=[
                fill('みどりのシャツです', 'の', hint='penghubung nama warna'),
                fill('色は何ですか', '色', hint='warna'),
                order('これは茶色のくつです', ['これ', 'は', '茶色', 'の', 'くつ', 'です']),
                write('Tulis: "Itu rok hijau."', 'それはみどりのスカートです'),
            ],
        ),
    ],
    kanji_words={},
    dialog={
        'title': 'Memilih baju di toko',
        'intro': 'Rina dan Tanaka sedang melihat-lihat kemeja, topi, dan tas di toko pakaian.',
        'lines': [
            ('Tanaka', 'どのシャツですか'),
            ('Rina', 'みどりのシャツです'),
            ('Tanaka', 'これは赤いシャツです'),
            ('Rina', 'これはきれいな服です'),
            ('Tanaka', '色は何ですか'),
            ('Rina', '色は赤です'),
        ],
        'questions': [
            ask('Kemeja warna apa yang dipilih Rina di baris kedua?', 'Kemeja hijau (みどりのシャツ).'),
            ask('Kenapa みどりのシャツ memakai の sedangkan 赤いシャツ tidak memakai の?', 'Karena みどり adalah kata benda (warna), sedangkan 赤い adalah kata sifat い.'),
            ask('Kenapa きれいな服 memakai な di antara きれい dan 服?', 'Karena きれい termasuk kata sifat な, jadi wajib memakai な saat ditaruh di depan kata benda.'),
        ],
    },
    culture=[
        (
            'Kenapa lampu hijau disebut あお di Jepang?',
            'Dulu kata あお (青) mencakup warna biru sekaligus hijau. Sisa kebiasaan itu masih terlihat sampai sekarang: '
            'lampu lalu lintas hijau dan apel hijau di Jepang tetap sering disebut あお (青).',
        ),
        (
            'Lima warna yang punya bentuk い',
            'Hanya beberapa warna dasar yang punya bentuk kata sifat い: 赤い, 青い, 白い, くろい, dan きいろい. '
            'Warna lainnya seperti みどり dan 茶色 selalu memakai pola kata benda + の (みどりのシャツ, 茶色のくつ).',
        ),
    ],
    final=[
        read('これは白いぼうしです'),
        read('あれは大きなかばんです'),
        write('Tulis: "Warna yang cantik."', 'きれいな色です'),
        write('Tulis: "Itu tas besar."', 'それは大きなかばんです'),
    ],
    can=[
        'memakai kata sifat い langsung di depan kata benda (赤いシャツ)',
        'memakai kata sifat な + な di depan kata benda (きれいな服, 静かな部屋)',
        'menyebut warna kata benda dengan の (みどりのシャツ, 茶色のくつ)',
        'mengenal kosakata pakaian, warna, dan ukuran sehari-hari',
    ],
    minutes=40,
)
