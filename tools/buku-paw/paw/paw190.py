from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-190',
    series='Shizuoka · Tahap 11 · Tekstil & Mesin',
    goals=[
        'menyatakan keadaan mendesak sehingga bukan waktunya melakukan V memakai Vているばあいではない',
        'mengungkapkan tidak bisa terus diam atau berlama-lama dengan Vてはいられない',
        'mengenal kosakata organ tubuh, tulang, otot, stamina, darah, dan keringat',
        'membaca dan menulis 5 kanji N2: 胃 骨 筋 血 汗',
    ],
    warmup=[
        fill('道の幅をはからないかぎり、つくれません', 'ないかぎり', lead='Lengkapi:', hint='selama tidak'),
        fill('車のエンジンをなおせないわけではありません', 'わけではありません', lead='Lengkapi:', hint='bukannya tidak'),
        fill('量産できないわけではありません', 'わけではありません', lead='Lengkapi:', hint='bukannya tidak'),
    ],
    vocab=[
        ('Organ, tulang, dan otot', ['i-stomach', 'igusuri', 'hone', 'kossetsu', 'sebone', 'suji', 'kinniku']),
        ('Stamina, darah, dan keringat', ['tairyoku', 'kinryoku', 'chi-blood', 'shukketsu', 'asebamu', 'hiyaase']),
    ],
    trace=['kinniku', 'shukketsu'],
    spell=['kossetsu', 'tairyoku'],
    patterns=[
        Pattern(
            'te-iru-baai-dewa-nai',
            'Vているばあいではない: bukan waktunya V',
            'V(bentuk ている) + ばあいではない / ばあいではありません',
            examples=['今は外であそんでいるばあいではありません', 'テストの朝、わらっているばあいではありません'],
            body='Pola *Vているばあいではない* (sopan: *ばあいではありません*) menyatakan bahwa situasi sedang genting atau mendesak sehingga *bukan waktunya* santai melakukan *V*. Sering dipakai untuk menegur dengan tegas atau mengingatkan diri sendiri.',
            tips=[
                'Dalam bentuk percakapan akrab, では kadang disingkat menjadi じゃ (*baai ja nai*). Untuk situasi sopan, tetap pakai ではありません.',
                'Kata kerja di depan berbentuk ている untuk menggambarkan kegiatan yang sedang berlangsung atau sebaiknya segera dihentikan.',
            ],
            exercise=[
                fill('今は外であそんでいるばあいではありません', 'ばあいではありません', hint='bukan waktunya'),
                order('テストの朝、わらっているばあいではありません', ['テストの朝、', 'わらっている', 'ばあいではありません']),
                write('Tulis: "Pagi ujian, bukan waktunya tertawa-tawa."', 'テストの朝、わらっているばあいではありません'),
            ],
        ),
        Pattern(
            'te-wa-irarenai',
            'Vてはいられない: tak bisa terus-terusan V',
            'V(bentuk て) + はいられない / はいられません',
            examples=['出血して、部屋でじっとしてはいられません', '会社では今すわってはいられません'],
            body='Pola *Vてはいられない* (sopan: *はいられません*) menggambarkan perasaan atau kondisi darurat ketika kamu *tidak bisa terus diam* atau berlama-lama dalam keadaan *V* (*じっとしてはいられません* = tak bisa diam saja; *まってはいられません* = tak bisa terus menunggu).',
            tips=[
                'Berasal dari *te wa irareru* (bisa terus berada dalam keadaan V) yang disangkal. Sangat pas dipakai bersama じっと, まつ, atau すわる.',
                'Bedakan dari ているばあいではない: てはいられない lebih menonjolkan dorongan hati atau kegelisahan pembicara untuk segera bergerak.',
            ],
            exercise=[
                fill('出血して、部屋でじっとしてはいられません', 'はいられません', hint='tak bisa terus'),
                order('会社では今すわってはいられません', ['会社では', '今', 'すわってはいられません']),
                write('Tulis: "Di kantor, sekarang saya tak bisa terus duduk."', '会社では今すわってはいられません'),
            ],
        ),
    ],
    kanji_words={
        '胃': [('胃', 'い', 'lambung')],
        '骨': [('骨', 'ほね', 'tulang')],
        '筋': [('筋肉', 'きんにく', 'otot')],
        '血': [('血', 'ち', 'darah')],
        '汗': [('汗ばむ', 'あせばむ', 'berkeringat tipis')],
    },
    dialog={
        'title': 'Sigap menjaga kesehatan di tengah jadwal padat',
        'intro': 'Menjelang akhir kunjungan di Shizuoka, jadwal Rina dan Tanaka cukup padat. Mereka saling mengingatkan agar tidak menunda tindakan saat kondisi mendesak atau terluka.',
        'lines': [
            ('Tanaka', '今はねているばあいではありません'),
            ('Rina', '今は外であそんでいるばあいではありません'),
            ('Tanaka', '会社では今すわってはいられません'),
            ('Rina', '出血して、部屋でじっとしてはいられません'),
            ('Tanaka', '血がでたら、部屋でまってはいられません'),
        ],
        'questions': [
            ask('Apa yang dikatakan Rina saat terjadi pendarahan?', 'Tidak bisa diam saja di kamar (出血して、部屋でじっとしてはいられません).'),
            ask('Mengapa Tanaka mengingatkan bahwa sekarang bukan waktunya tidur?', 'Karena situasi sedang mendesak dan banyak yang harus ditangani (今はねているばあいではありません).'),
        ],
    },
    culture=[
        (
            'Harapan hidup sehat dan kebiasaan aktif di Shizuoka',
            'Prefektur Shizuoka secara konsisten berada di jajaran atas Jepang untuk angka harapan hidup sehat (*kenkou jumyou*). Kebiasaan minum teh hijau, makan ikan segar, dan rajin berjalan kaki di luar ruangan sering disebut sebagai faktornya.',
        ),
        (
            'Pertolongan pertama dan apotek di Jepang',
            'Jika mengalami sakit perut ringan atau luka kecil saat bepergian, kamu dapat mencari obat bebas di *doraggu sutoa* (apotek swalayan). Namun bila terjadi pendarahan atau patah tulang, segera kunjungi klinik atau rumah sakit terdekat.',
        ),
    ],
    final=[
        read('今はねているばあいではありません'),
        read('血がでたら、部屋でまってはいられません'),
        write('Tulis: "Sekarang bukan waktunya main di luar."', '今は外であそんでいるばあいではありません'),
        kanji_write(('い', '胃'), ('ほね', '骨'), ('きんにく', '筋肉'), ('ち', '血'), ('あせばむ', '汗ばむ')),
    ],
    can=[
        'menyatakan situasi mendesak memakai Vているばあいではない',
        'mengungkapkan tak bisa terus diam dengan Vてはいられない',
        'membaca dan menulis kanji 胃 骨 筋 血 汗',
    ],
)
