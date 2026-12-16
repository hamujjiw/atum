from bukukit import Book, Pattern, ask, fill, order, read, write

BOOK = Book(
    'paw-21',
    series='Fukuoka · Tahap 11 · Tawaran dan cerita',
    goals=[
        'mengusulkan rencana atau menawarkan sesuatu memakai pola Vましょうか',
        'membedakan daftar lengkap memakai NとN dan daftar contoh memakai NやN',
        'menyatakan pilihan "atau" di antara dua benda memakai NかN',
        'memakai kata transisi それでは / じゃあ dan kata tanya どちら',
    ],
    warmup=[
        fill('いっしょに映画を見ませんか', '見ませんか', lead='Lengkapi:', hint='mau nonton?'),
        fill('映画館に行きましょう', '行きましょう', lead='Lengkapi:', hint='ayo pergi'),
        fill('いっしょに食べましょう', 'いっしょに', lead='Lengkapi:', hint='bersama'),
    ],
    vocab=[
        ('Kegiatan dan usulan', ['meet-v', 'meet-mashou', 'meet-mashouka', 'eat-mashouka', 'buy-v', 'buy-masu', 'buy-mashouka', 'play-v', 'run-v', 'run-mashou', 'stroll-v', 'stroll-mashou']),
        ('Pilihan dan penghubung', ['dochira', 'soredewa', 'jaa', 'sweets', 'other']),
    ],
    trace=['dochira', 'sweets', 'buy-masu'],
    trace_extra={'dochira': 1},
    spell=['soredewa', 'other', 'meet-mashou', 'eat-mashouka'],
    patterns=[
        Pattern(
            'mashouka',
            'Vましょうか: mengusulkan rencana ("bagaimana kalau ...?")',
            '(kata tanya / tempat) + Vましょうか',
            examples=['駅で会いましょうか', 'なにを食べましょうか', '何時に会いましょうか', 'どちらを買いましょうか'],
            body='Tambahkan *か* di belakang ましょう menjadi *ましょうか* untuk mengusulkan rencana bersama ("bagaimana kalau '
                 'kita ...?") atau bertanya saran saat mengambil keputusan bareng, seperti *なにを食べましょうか* ("kita makan apa?").',
            tips=[
                'Untuk memilih di antara dua barang, pakai どちら (lebih sopan dan khusus dua pilihan): どちらを買いましょうか.',
            ],
            exercise=[
                fill('駅で会いましょうか', '会いましょうか', hint='bagaimana kalau bertemu?'),
                fill('何時に会いましょうか', '何時', hint='jam berapa'),
                order('どちらを買いましょうか', ['どちら', 'を', '買いましょうか']),
                write('Tulis: "Kita makan apa?"', 'なにを食べましょうか'),
            ],
        ),
        Pattern(
            'to-ya',
            'NとN dan NやN: daftar lengkap vs daftar contoh',
            'benda A + と + benda B (lengkap) · benda A + や + benda B (dan lain-lain)',
            examples=['パンとたまごを食べます', 'おかしとジュースです', 'おかしやジュースを買います', '映画館やレストランに行きます'],
            body='Keduanya menghubungkan kata benda seperti "dan", tetapi maknanya berbeda. *と* dipakai saat kamu menyebut '
                 '*semua* barangnya (*パンとたまご* = hanya roti dan telur). *や* dipakai saat kamu hanya menyebut *beberapa '
                 'contoh* dari daftar yang lebih panjang (*おかしやジュース* = kue, jus, dan lain-lain).',
            tips=[
                'Pakai と kalau cuma dua benda itu saja; pakai や kalau masih ada barang atau tempat lain yang tidak disebut semua.',
            ],
            exercise=[
                fill('パンとたまごを食べます', 'と', hint='dan (lengkap)'),
                fill('おかしやジュースを買います', 'や', hint='dan lain-lain'),
                order('映画館やレストランに行きます', ['映画館や', 'レストランに', '行きます']),
                write('Tulis: "Saya beli kue dan jus."', 'おかしとジュースを買います'),
            ],
        ),
        Pattern(
            'ka',
            'NかN: menyatakan pilihan "A atau B"',
            'pilihan A + か + pilihan B + partikel + Vます / です',
            examples=['コーヒーかジュースを飲みます', 'レストランかきっさてんで会いましょう', '一人か二人です'],
            body='Letakkan partikel *か* di antara dua kata benda untuk arti *"atau"*: *コーヒーかジュース* ("kopi atau jus"), '
                 '*一人か二人* ("satu atau dua orang"). Partikel penanda objek atau tempat cukup dipasang sekali di akhir.',
            tips=[
                'Di akhir kalimat か berarti tanda tanya; di antara dua kata benda か berarti "atau".',
            ],
            exercise=[
                fill('コーヒーかジュースを飲みます', 'か', hint='atau'),
                fill('一人か二人です', 'か', hint='atau'),
                order('レストランかきっさてんで会いましょう', ['レストランか', 'きっさてんで', '会いましょう']),
            ],
        ),
    ],
    kanji_words={},
    dialog={
        'title': 'Menentukan janji bertemu',
        'intro': 'Rina dan Tanaka menyusun rencana ketemuan, tempat makan, dan belanja camilan.',
        'lines': [
            ('Tanaka', '駅で会いましょうか'),
            ('Rina', '何時に会いましょうか'),
            ('Tanaka', 'レストランかきっさてんで会いましょう'),
            ('Rina', 'なにを食べましょうか'),
            ('Tanaka', 'おかしやジュースを買います'),
            ('Rina', 'それでは駅で会いましょう'),
        ],
        'questions': [
            ask('Di mana mereka akhirnya sepakat bertemu?', 'Di stasiun (それでは駅で会いましょう).'),
            ask('Apakah Tanaka hanya akan membeli kue dan jus saja? Dari kata apa kamu tahu?', 'Tidak hanya itu, karena ia memakai や (おかしやジュースを買います = kue, jus, dan lain-lain).'),
            ask('Apa arti kata それでは di kalimat terakhir?', 'Kalau begitu (ungkapan sopan untuk menyimpulkan rencana).'),
        ],
    },
    culture=[
        (
            'それでは vs じゃあ untuk menutup pembicaraan',
            'Keduanya berarti "kalau begitu" dan sering dipakai untuk memutuskan rencana atau berpamitan. それでは '
            'terdengar rapi dan sopan, sedangkan じゃあ lebih santai untuk teman dekat.',
        ),
        (
            'Janjian di depan 駅 (stasiun)',
            'Di kota-kota Jepang, stasiun kereta menjadi titik temu paling umum karena mudah ditemukan dan biasanya '
            'dikelilingi restoran, kafe, serta toko camilan (*おかし*).',
        ),
    ],
    final=[
        read('ほかになにを買いますか'),
        read('コーヒーかジュースを飲みます'),
        write('Tulis: "Kue dan jus."', 'おかしとジュースです'),
        write('Tulis: "Kalau begitu, ayo bertemu di stasiun."', 'それでは駅で会いましょう'),
    ],
    can=[
        'mengusulkan rencana bersama dengan pola Vましょうか',
        'membedakan daftar lengkap (NとN) dan contoh (NやN)',
        'menyatakan pilihan "atau" dengan NかN',
        'memakai それでは, じゃあ, dan どちら dalam percakapan',
    ],
    minutes=40,
)
