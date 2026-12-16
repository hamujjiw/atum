from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-17',
    series='Fukuoka · Tahap 9 · Arah dan tujuan',
    goals=[
        'menyebut tujuan pergi dan pulang memakai partikel に (駅に行きます, 家に帰ります)',
        'menyebut arah perjalanan memakai partikel へ yang dibaca "e" (病院へ行きます)',
        'bertanya "pergi ke mana?" dengan どこに行きますか',
        'membaca dan menulis kanji 1 kata kerja gerak utama: 行',
    ],
    warmup=[
        fill('これは赤いシャツです', '赤い', lead='Lengkapi:', hint='merah'),
        fill('これはきれいな服です', 'な', lead='Isi penghubung:', hint='baju cantik'),
        fill('みどりのシャツです', 'の', lead='Isi partikel:', hint='kemeja hijau'),
    ],
    vocab=[
        ('Kata kerja gerak', ['go-v', 'go-masu', 'return-v', 'return-masu', 'arrive-v', 'arrive-masu', 'enter-v', 'enter-masu']),
        ('Tempat di kota', ['station', 'bank', 'post-office', 'hospital', 'library', 'park', 'embassy']),
        ('Wilayah', ['town', 'village']),
    ],
    trace=['go-masu', 'return-masu', 'station'],
    trace_extra={'go-masu': 1, 'return-masu': 1},
    spell=['bank', 'hospital', 'library', 'park'],
    patterns=[
        Pattern(
            'ni-iku',
            'Tempatに行きます / 帰ります: pergi dan pulang ke tujuan',
            '(waktu) + tempat tujuan + に + 行きます / 帰ります',
            examples=['明日駅に行きます', '今日ぎんこうに行きます', 'としょかんに行きます', '六時に家に帰ります', 'どこに行きますか'],
            body='Saat menyebut tempat tujuan bersama kata kerja gerak seperti *行きます* (pergi) dan *帰ります* (pulang), '
                 'tandai tempat tujuannya dengan partikel *に*. Kalau ada jamnya juga, jam tetap memakai に di depan '
                 'tujuan: *六時に家に帰ります* ("pulang ke rumah jam enam").',
            tips=[
                'Jangan memakai を untuk tempat tujuan: ✗{駅を行きます} → 駅に行きます.',
                'Saat bertanya tujuan, letakkan に tepat sesudah どこ: どこに行きますか ("Pergi ke mana?").',
            ],
            exercise=[
                fill('明日駅に行きます', 'に', hint='ke (tujuan)'),
                fill('どこに行きますか', 'どこ', hint='ke mana'),
                order('今日ぎんこうに行きます', ['今日', 'ぎんこう', 'に', '行きます']),
                write('Tulis: "Saya pergi ke perpustakaan."', 'としょかんに行きます'),
            ],
        ),
        Pattern(
            'he-iku',
            'Tempatへ行きます / 帰ります: menuju ke suatu arah',
            'tempat tujuan + へ + 行きます / 帰ります',
            examples=['病院へ行きます', '町へ行きます', 'むらへ帰ります', '明日大使館へ行きます'],
            body='Selain に, tujuan pergi dan pulang juga sering ditandai dengan partikel *へ*. Saat berfungsi sebagai '
                 'partikel arah, *へ selalu dibaca "e"*, bukan "he". Artinya sangat dekat dengan に, hanya sedikit '
                 'menekankan arah tujuannya ("menuju ke ...").',
            tips=[
                'Partikel arah ditulis へ tetapi dibaca "e": jangan ditulis ✗{病院え行きます} → 病院へ行きます.',
                'Untuk tujuan pergi dan pulang, 病院に行きます dan 病院へ行きます sama-sama benar.',
            ],
            exercise=[
                fill('病院へ行きます', 'へ', hint='partikel arah (dibaca e)'),
                fill('むらへ帰ります', '帰ります', hint='pulang'),
                order('明日大使館へ行きます', ['明日', '大使館', 'へ', '行きます']),
                write('Tulis: "Saya pergi ke kota."', '町へ行きます'),
            ],
        ),
    ],
    kanji_words={
        '行': [('行く', 'いく', 'pergi'), ('行きます', 'いきます', 'pergi (sopan)')],
    },
    kanji_extra=1,
    dialog={
        'title': 'Rencana pergi hari ini dan besok',
        'intro': 'Tanaka menanyakan ke mana Rina akan pergi hari ini, jam pulang, dan rencananya besok.',
        'lines': [
            ('Tanaka', 'どこに行きますか'),
            ('Rina', '今日ぎんこうに行きます'),
            ('Tanaka', 'としょかんに行きます'),
            ('Rina', '六時に家に帰ります'),
            ('Tanaka', '明日駅に行きます'),
            ('Rina', '明日大使館へ行きます'),
        ],
        'questions': [
            ask('Ke mana Rina pergi hari ini dan ke mana Tanaka pergi?', 'Rina pergi ke bank (ぎんこう); Tanaka pergi ke perpustakaan (としょかん).'),
            ask('Jam berapa Rina pulang ke rumah?', 'Jam enam (六時に家に帰ります).'),
            ask('Ke mana Rina pergi besok, dan bagaimana cara membaca partikel へ di kalimat itu?', 'Ke kedutaan (大使館); partikel へ dibaca "e".'),
        ],
    },
    culture=[
        (
            'Kantor pos (ゆうびんきょく) serba bisa di Jepang',
            'Selain mengirim surat dan paket, kantor pos di Jepang juga memiliki layanan tabungan dan ATM yang bisa dipakai '
            'hampir di seluruh penjuru kota, termasuk di dekat stasiun kecil.',
        ),
        (
            'Kapan memakai 帰ります?',
            'Kata kerja 帰ります khusus untuk "pulang" ke tempat asalmu sendiri, seperti rumah (*家*), kamar asrama, '
            'desa (*むら*), atau negara asalmu. Untuk pergi ke rumah teman, pakai 行きます.',
        ),
    ],
    final=[
        read('ゆうびんきょくに行きます'),
        read('むらへ帰ります'),
        write('Tulis: "Besok saya pergi ke kedutaan."', '明日大使館に行きます'),
        kanji_write(('いく', '行く'), ('いきます', '行きます')),
    ],
    can=[
        'menyebut tujuan pergi dan pulang dengan Tempatに行きます / 帰ります',
        'menggunakan partikel arah へ (dibaca "e") untuk tujuan',
        'bertanya tujuan perjalanan dengan どこに行きますか',
        'membaca dan menulis kanji 行',
    ],
    minutes=35,
)
