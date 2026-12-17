from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-226',
    series='Tokyo · Tahap 5 · Keputusan dan hukum',
    goals=[
        'menilai sesuatu bila dilihat dari sudut pandang N memakai Nからみれば',
        'menyatakan "melalui perantara" atau "sepanjang waktu" memakai Nをつうじて',
        'mengenal kosakata konstitusi, persidangan, dan dunia hukum',
        'membaca dan menulis 5 kanji N2: 憲 条 訴 訟 弁',
    ],
    warmup=[
        fill('両親にしたら、子供の選択が心配です', 'にしたら', lead='Lengkapi:', hint='bagi orang tua'),
        fill('きじゅんからいうと、この志願書類は良いです', 'からいうと', lead='Lengkapi:', hint='dilihat dari'),
        fill('評判からいうと、まるのうちの会社は人気があります', 'からいうと', lead='Lengkapi:', hint='dilihat dari'),
    ],
    vocab=[
        ('Hukum dan profesi peradilan', ['kenpou', 'jouyaku', 'saiban', 'bengoshi', 'saibankan', 'jinken']),
        ('Gugatan dan persidangan', ['soshou', 'bengo', 'houtei', 'hanketsu', 'shouko', 'shougen']),
    ],
    trace=['bengo', 'soshou'],
    spell=['saiban', 'shouko'],
    patterns=[
        Pattern(
            'kara-mireba',
            'Nからみれば: dilihat dari pandangan N',
            'N + からみれば + penilaian atau kesimpulan',
            examples=['国際条約からみれば、この問題は協力が必要です', '外国人からみれば、にほんの法律は面白いです'],
            body='Pola *Nからみれば* menunjukkan sudut pandang orang, kelompok, atau aturan yang dipakai untuk menilai suatu persoalan. Nuansanya serupa dengan からいうと, tetapi lebih menekankan "mata yang memandang" suatu keadaan.',
            tips=[
                'N bisa berupa orang (外国人からみれば) maupun aturan atau sudut pandang (国際条約からみれば, 憲法のしてんからみれば).',
                'Saat membandingkan pandangan orang lain dengan diri sendiri, からみれば terdengar lebih netral daripada にしたら.',
            ],
            exercise=[
                fill('国際条約からみれば、この問題は協力が必要です', 'からみれば', hint='dilihat dari'),
                order('外国人からみれば、にほんの法律は面白いです', ['外国人', 'からみれば、', 'にほんの法律は', '面白いです']),
                write('Tulis: "Dilihat dari orang asing, undang-undang Jepang itu menarik."', '外国人からみれば、にほんの法律は面白いです'),
            ],
        ),
        Pattern(
            'wo-tsuujite',
            'Nをつうじて: melalui / sepanjang N',
            'N(perantara / rentang waktu) + をつうじて + keadaan atau hasil',
            examples=['裁判をつうじて、憲法の大切さが分かります', '1年をつうじて、東京は観光客が多いです'],
            body='Pola *Nをつうじて* memiliki dua kegunaan penting. Jika N adalah kegiatan, media, atau orang, artinya "melalui perantara N"; jika N adalah rentang waktu seperti 1年, artinya "sepanjang seluruh waktu itu".',
            tips=[
                'Untuk arti perantara, つうじて sering dipakai pada pengalaman atau lembaga yang memberi pemahaman baru (裁判をつうじて).',
                'Untuk arti rentang waktu (1年をつうじて), belakangnya menyatakan kondisi yang konsisten tanpa putus sepanjang periode.',
            ],
            exercise=[
                fill('裁判をつうじて、憲法の大切さが分かります', 'をつうじて', hint='melalui'),
                order('1年をつうじて、東京は観光客が多いです', ['1年を', 'つうじて、', '東京は', '観光客が多いです']),
                write('Tulis: "Sepanjang satu tahun, Tokyo selalu ramai wisatawan."', '1年をつうじて、東京は観光客が多いです'),
            ],
        ),
    ],
    kanji_words={
        '憲': [('憲法', 'けんぽう', 'konstitusi')],
        '条': [('条約', 'じょうやく', 'perjanjian internasional')],
        '訴': [('訴訟', 'そしょう', 'gugatan hukum')],
        '訟': [('訴訟', 'そしょう', 'gugatan hukum')],
        '弁': [('お弁当', 'おべんとう', 'bekal')],
    },
    dialog={
        'title': 'Berkunjung ke kawasan peradilan Tokyo',
        'intro': 'Setelah mengikuti kunjungan umum ke gedung pengadilan di Kasumigaseki, Rina dan Tanaka berbincang tentang hukum Jepang, konstitusi, dan tugas pembelaan.',
        'lines': [
            ('Rina', '外国人からみれば、にほんの法律は面白いです'),
            ('Tanaka', '憲法のしてんからみれば、権利と責任はどちらも大切です'),
            ('Rina', '裁判をつうじて、憲法の大切さが分かります'),
            ('Tanaka', '訴訟をつうじて、弁護の仕事を調べました'),
            ('Rina', '1年をつうじて、東京は観光客が多いです'),
        ],
        'questions': [
            ask('Apa yang sama-sama penting dilihat dari sudut pandang konstitusi?', 'Hak dan tanggung jawab sama-sama penting (憲法のしてんからみれば、権利と責任はどちらも大切です).'),
            ask('Apa yang diteliti Tanaka melalui gugatan hukum?', 'Ia meneliti tugas pembelaan hukum (訴訟をつうじて、弁護の仕事を調べました).'),
        ],
    },
    culture=[
        (
            'Kasumigaseki, jantung pemerintahan dan hukum Jepang',
            'Di Chiyoda-ku, kawasan Kasumigaseki menghimpun gedung kementerian dan pengadilan Tokyo, bertetangga dengan gedung Parlemen di Nagatacho. Beberapa ruang sidang bahkan membuka sesi dengar terbuka bagi warga umum.',
        ),
        (
            'Sistem hakim warga *saiban-in* dalam 裁判',
            'Sejak 2009, Jepang menerapkan sistem *saiban-in* untuk kasus pidana berat. Enam warga biasa yang dipilih acak ikut duduk bersama tiga hakim profesional guna mendengar bukti, berdiskusi, dan menetapkan putusan.',
        ),
    ],
    final=[
        read('憲法のしてんからみれば、権利と責任はどちらも大切です'),
        read('訴訟をつうじて、弁護の仕事を調べました'),
        write('Tulis: "Melalui persidangan, pentingnya konstitusi jadi dipahami."', '裁判をつうじて、憲法の大切さが分かります'),
        kanji_write(('けんぽう', '憲法'), ('じょうやく', '条約'), ('そしょう', '訴訟'), ('おべんとう', 'お弁当')),
    ],
    can=[
        'menilai suatu persoalan dari sudut pandang tertentu memakai Nからみれば',
        'membedakan arti "melalui" dan "sepanjang waktu" pada Nをつうじて',
        'membaca dan menulis kanji 憲 条 訴 訟 弁',
    ],
)
