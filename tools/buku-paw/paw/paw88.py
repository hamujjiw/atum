from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-88',
    series='Kobe · Tahap 8 · Kereta dan siaga bencana',
    goals=[
        'menyatakan panduan atau aturan "kalau terjadi ..." memakai Nの場合は dan V(kamus)場合は',
        'menyatakan kewajiban atau keperluan dengan V(kamus)必要があります dan ketidakharsan dengan 必要はありません',
        'mengenal kosakata siaga bencana di Kobe (じしん, かじ, ひなんばしょ, かいちゅうでんとう)',
        'membaca dan menulis 4 kanji darurat: 危 険 逃 要',
    ],
    warmup=[
        fill('えきいんのおかげで間に合いました', 'のおかげで', lead='Lengkapi:', hint='berkat'),
        fill('事故のせいで電車が遅れました', 'のせいで', lead='Lengkapi:', hint='gara-gara'),
        order('事故で電車が止まりました', ['事故', 'で', '電車', 'が', '止まりました']),
    ],
    vocab=[
        ('Bencana dan evakuasi', ['jishin', 'kaji', 'baai', 'kunren', 'nigeru-v', 'nigete', 'tsukawanaide', 'takai-basho', 'hinanbasho', 'kiken', 'tomare']),
        ('Persiapan dan keperluan', ['junbi-suru', 'hitsuyou', 'hitsuyougaarimasu', 'hitsuyouwaarimasen', 'kaichuudentou']),
    ],
    trace=['hinanbasho', 'kunren'],
    spell=['jishin', 'kaji', 'kiken'],
    patterns=[
        Pattern(
            'baai-wa',
            'Nの場合は・V(kamus)場合は: "kalau terjadi ..."',
            'Nの / V(kamus) + 場合は、 + aturan / langkah penanganan',
            examples=[
                'じしんの場合はつくえの下に入ってください',
                '火事の場合はエレベーターを使わないでください',
            ],
            body='Pola *〜場合は* ("dalam hal / kalau terjadi ...") dipakai pada buku panduan, pengumuman, dan '
                 'instruksi keselamatan untuk menjelaskan *langkah apa yang harus dilakukan* bila suatu keadaan terjadi '
                 '(*じしんの場合は*, *火事の場合は*, *雨の場合は*). Kata benda di depannya wajib memakai *の*.',
            tips=[
                'Jangan lupakan の setelah kata benda: じしんの場合は, bukan ✗{じしん場合は}.',
                'Pola 場合は terasa resmi dan rapi — jauh lebih umum di papan instruksi dan latihan darurat dibanding たら biasa.',
            ],
            exercise=[
                fill('じしんの場合はつくえの下に入ってください', '場合は', hint='kalau terjadi'),
                order('火事の場合はエレベーターを使わないでください', ['火事', 'の', '場合', 'は', 'エレベーター', 'を', '使わないで', 'ください']),
                write('Tulis: "Kalau hujan, latihannya batal."', '雨の場合はくんれんは中止です'),
            ],
        ),
        Pattern(
            'hitsuyou-ga-aru',
            'V(kamus)必要があります: "perlu / tidak perlu melakukan ..."',
            'V(kamus) + 必要があります (perlu) · V(kamus) + 必要はありません (tidak perlu)',
            examples=[
                '水をじゅんびする必要があります',
                'ひなんばしょをかくにんする必要があります',
            ],
            body='Untuk menyatakan sesuatu *perlu dilakukan* secara objektif, tambahkan *必要があります* setelah kata '
                 'kerja bentuk kamus (*じゅんびする必要があります*, *かくにんする必要があります*). Bentuk negatifnya '
                 'adalah *必要はありません* ("tidak perlu ...").',
            tips=[
                'Perhatikan partikelnya: bentuk positif memakai が (必要があります), sedangkan bentuk negatif biasanya memakai は (必要はありません).',
                'V(kamus)必要があります terasa lebih netral dan tenang dibanding perintah keras, sehingga cocok untuk panduan keselamatan.',
            ],
            exercise=[
                fill('水をじゅんびする必要があります', '必要があります', hint='perlu'),
                order('ひなんばしょをかくにんする必要があります', ['ひなんばしょ', 'を', 'かくにんする', '必要があります']),
                write('Tulis: "Anak-anak tidak perlu ikut."', '子どもはさんかする必要はありません'),
            ],
        ),
    ],
    kanji_words={
        '危': [('危険', 'きけん', 'bahaya'), ('危ない', 'あぶない', 'berbahaya')],
        '険': [('危険', 'きけん', 'bahaya')],
        '逃': [('逃げる', 'にげる', 'lari menyelamatkan diri'), ('逃げて', 'にげて', 'menyelamatkan diri (bentuk て)')],
        '要': [('必要があります', 'ひつようがあります', 'perlu'), ('必要はありません', 'ひつようはありません', 'tidak perlu')],
    },
    dialog={
        'title': 'Panduan siaga bencana di Kobe',
        'intro': 'Dalam latihan darurat warga di Kobe, petugas menjelaskan langkah keselamatan saat gempa dan kebakaran.',
        'lines': [
            ('Petugas', 'じしんの場合はつくえの下に入ってください'),
            ('Petugas', '火事の場合はエレベーターを使わないでください'),
            ('Petugas', '危険な所に入ってはいけません'),
            ('Rina', '水をじゅんびする必要があります'),
            ('Tanaka', 'ひなんばしょをかくにんする必要があります'),
        ],
        'questions': [
            ask('Apa yang harus dilakukan jika terjadi gempa dan jika terjadi kebakaran?', 'Saat gempa: masuk ke bawah meja (つくえの下に入ってください); saat kebakaran: jangan memakai lift (エレベーターを使わないでください).'),
            ask('Dua persiapan apa yang perlu dilakukan Rina dan Tanaka sejak sebelum bencana?', 'Menyiapkan air (水をじゅんびする) dan mengecek tempat evakuasi (ひなんばしょをかくにんする).'),
        ],
    },
    culture=[
        (
            'Kobe sebagai kota teladan siaga bencana',
            'Setelah mengalami Gempa Besar Hanshin-Awaji tahun 1995, Kota Kobe membangun budaya siaga bencana yang '
            'sangat kuat. Warga baru disarankan langsung mengecek ひなんばしょ (lokasi evakuasi seperti sekolah atau taman) terdekat.',
        ),
        (
            'Isi tas darurat rumah tangga di Jepang',
            'Banyak keluarga di Jepang menyiapkan tas siaga berisi 水 (air minum untuk 3 hari), かいちゅうでんとう '
            '(senter), makanan tahan lama, serta salinan identitas agar siap jika じしん atau かじ terjadi mendadak.',
        ),
    ],
    final=[
        read('火事の場合はエレベーターを使わないでください'),
        read('ひなんばしょをかくにんする必要があります'),
        write('Tulis: "Perlu menyiapkan senter."', 'かいちゅうでんとうをじゅんびする必要があります'),
        kanji_write(('きけん', '危険'), ('にげる', '逃げる'), ('ひつようがあります', '必要があります')),
    ],
    can=[
        'menyatakan aturan penanganan situasi memakai Nの場合は dan V場合は',
        'menyatakan keperluan dan ketidakharusan memakai V必要があります dan V必要はありません',
        'membaca dan menulis kanji 危 険 逃 要',
    ],
)
