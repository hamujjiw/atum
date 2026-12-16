from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-72',
    series='Okayama · Tahap 12 · Pamit dari Okayama',
    goals=[
        'menyatakan "baru saja" menurut perasaan pembicara memakai Vたばかりです',
        'menyatakan kejadian singkat di tengah rentang kegiatan lain dengan Vている間に',
        'berpamitan hangat di peron Shinkansen dengan おせわになりました, おげんきで, dan またあいましょう',
        'membaca dan menulis 4 kanji perjalanan: 着 発 次 別',
    ],
    warmup=[
        fill('でんわばんごうをおしえていただけませんか', 'いただけませんか', lead='Lengkapi:', hint='bisakah Anda?'),
        fill('今、しんかんせんに乗るところです', 'ところ', lead='Lengkapi:', hint='baru akan naik'),
        fill('さっきにづくりが終わったところです', '終わった', lead='Lengkapi:', hint='baru selesai'),
    ],
    vocab=[
        ('Keberangkatan Shinkansen', ['shuppatsu', 'shiteiseki', 'jiyuuseki', 'madogawa', 'choushi', 'aida']),
        ('Baru saja dan rentang waktu', ['bakari', 'hajimatta', 'kita-plain', 'matteiru', 'notteiru']),
        ('Perpisahan di Okayama', ['miokuru-v', 'miokurimashita', 'wakareru-v', 'wakaremashita', 'osewaninarimashita', 'ogenkide', 'mataaimashou']),
    ],
    trace=[],
    spell=['madogawa', 'aida'],
    patterns=[
        Pattern(
            'ta-bakari',
            'Vたばかりです: "rasanya baru saja ..."',
            'V(bentuk た) + ばかりです',
            examples=[
                '岡山へ先月来たばかりです',
                'お客様との会話は始まったばかりです',
            ],
            body='Pola *Vたばかりです* berarti "baru saja terjadi" menurut *perasaan pembicara*. Berbeda dari '
                 'Vたところです yang hanya untuk beberapa menit lalu, *ばかり* bisa dipakai walaupun kejadiannya sudah '
                 'berlalu beberapa minggu atau bulan, asalkan masih terasa baru (*岡山へ先月来たばかりです*).',
            tips=[
                'Beda ところ vs ばかり: さっきにづくりが終わったところです (betulan baru barusan selesai) vs 先月来たばかりです (sebulan lalu, tapi masih terasa baru).',
                'Di depan ばかり selalu bentuk た (来たばかり, 始まったばかり), bukan bentuk ます.',
            ],
            exercise=[
                fill('岡山へ先月来たばかりです', 'ばかり', hint='rasanya baru saja'),
                order('岡山へ先月来たばかりです', ['岡山', 'へ', '先月', '来た', 'ばかり', 'です']),
                write('Tulis: "Obrolan dengan tamu baru saja dimulai."', 'お客様との会話は始まったばかりです'),
            ],
        ),
        Pattern(
            'aida-ni',
            'Vている間に: "selama ..., sempat ..."',
            'Vている + 間に、 + kejadian singkat yang dilakukan di tengahnya',
            examples=[
                'ホームで待っている間に、きびだんごを買っておきました',
            ],
            body='Pola *〜間に* ("selama / sementara ...") dipakai saat satu *tindakan atau kejadian singkat* '
                 'berlangsung di tengah rentang waktu kegiatan lain yang lebih panjang (*ホームで待っている間に、'
                 'きびだんごを買っておきました*).',
            tips=[
                'Jangan lupakan partikel に setelah 間 bila kegiatan kedua terjadi di salah satu titik di dalam rentang waktu itu.',
                'Perhatikan gabungan dua pola N4 dalam satu kalimat: 待っている間に (selama menunggu) + 買っておきました (membeli dulu sebagai persiapan).',
            ],
            exercise=[
                fill('ホームで待っている間に、きびだんごを買っておきました', '間に', hint='selama'),
                fill('ホームで待っている間に、きびだんごを買っておきました', '買っておきました', hint='membeli dulu'),
                order('ホームで待っている間に、きびだんごを買っておきました', ['ホーム', 'で', '待っている', '間', 'に、', 'きびだんご', 'を', '買って', 'おきました']),
            ],
        ),
    ],
    kanji_words={
        '着': [('着く', 'つく', 'tiba'), ('着る', 'きる', 'memakai (baju)')],
        '発': [('出発します', 'しゅっぱつします', 'berangkat (sopan)'), ('発音', 'はつおん', 'pelafalan, pengucapan')],
        '次': [('次', 'つぎ', 'berikutnya'), ('次に', 'つぎに', 'selanjutnya')],
        '別': [('お別れ', 'おわかれ', 'perpisahan'), ('別', 'べつ', 'lain, berbeda')],
    },
    dialog={
        'title': 'Pamit di peron Shinkansen Okayama',
        'intro': 'Tanaka mengantar keberangkatan Rina di peron Stasiun Okayama sebelum berangkat menuju Kobe.',
        'lines': [
            ('Rina', '岡山へ先月来たばかりです'),
            ('Tanaka', 'そうなんですか'),
            ('Rina', 'ホームで待っている間に、きびだんごを買っておきました'),
            ('Rina', '今、しんかんせんに乗るところです'),
            ('Tanaka', 'お別れはさびしいですが、また会いましょう'),
        ],
        'questions': [
            ask('Sudah berapa lama Rina datang ke Okayama, dan bagaimana perasaannya?', 'Baru bulan lalu (先月来たばかりです), rasanya masih sangat baru.'),
            ask('Apa yang sempat dibeli Rina sambil menunggu di peron?', 'Membeli kibidango dulu (きびだんごを買っておきました).'),
            ask('Ucapan perpisahan hangat apa yang disampaikan Tanaka kepada Rina?', 'お別れはさびしいですが、また会いましょう ("Perpisahan memang sedih, tetapi mari bertemu lagi").'),
        ],
    },
    culture=[
        (
            'していせき, じゆうせき, dan まどがわ di Shinkansen',
            'Saat naik Shinkansen di Jepang, penumpang bisa memilih gerbong じゆうせき (kursi bebas, lebih murah) atau '
            'していせき (kursi reservasi dengan nomor pasti). Kursi dekat jendela (まどがわ) digemari untuk melihat pemandangan kota.',
        ),
        (
            'Mengantar keberangkatan (みおくる) di stasiun',
            'Di Jepang, mengantar teman sampai peron (みおくる) dan melambai hingga kereta bergerak adalah tanda '
            'perhatian hangat. Ucapkan おせわになりました ("terima kasih atas bantuannya selama ini") dan おげんきで sebelum berangkat.',
        ),
    ],
    final=[
        read('岡山へ先月来たばかりです'),
        read('ホームで待っている間に、きびだんごを買っておきました'),
        fill('お客様との会話は始まったばかりです', 'ばかり', lead='Lengkapi:', hint='baru saja dimulai'),
        kanji_write(('つく', '着く'), ('しゅっぱつします', '出発します'), ('つぎ', '次'), ('おわかれ', 'お別れ')),
    ],
    can=[
        'menyatakan sesuatu yang terasa baru saja terjadi dengan Vたばかりです',
        'menceritakan kejadian singkat di tengah rentang kegiatan memakai Vている間に',
        'membaca dan menulis kanji 着 発 次 別',
    ],
)
