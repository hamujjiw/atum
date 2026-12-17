from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-233',
    series='Tokyo · Tahap 9 · Aturan publik',
    goals=[
        'menyatakan perubahan yang terus berjalan makin parah memakai 〜ばかりだ',
        'memahami dan memakai larangan keras bergaya papan aturan V(kamus)べからず',
        'mengenal kosakata rumah tangga harian, disiplin, dan ketertiban publik',
        'membaca dan menulis 5 kanji N2: 干 畳 炊 律 秩',
    ],
    warmup=[
        fill('子供がどろまみれで公園から帰ります', 'まみれで', lead='Lengkapi:', hint='berlumuran'),
        fill('今日は良いことづくめで、とてもうれしいです', 'づくめで', lead='Lengkapi:', hint='serba hal baik'),
        fill('来週は仕事づくめで、休む時間がありません', 'づくめで', lead='Lengkapi:', hint='serba pekerjaan'),
    ],
    vocab=[
        ('Rumah tangga dan keseharian', ['hosu', 'tatami', 'taku-rice', 'nichijou', 'suihanki', 'kondate', 'tamaru']),
        ('Disiplin dan ketertiban', ['kiritsu', 'chitsujo', 'koukyou', 'ihan', 'midasu', 'tachiirikinshi']),
    ],
    trace=['hosu', 'taku-rice'],
    spell=['tatami', 'ihan'],
    patterns=[
        Pattern(
            'bakari-da',
            '〜ばかりだ: terus bertambah / makin ...',
            'V(kamus, kata kerja perubahan) + ばかりだ',
            examples=['雨で干すことができず、洗濯物はたまるばかりです', '古い畳のじょうたいは、毎日わるくなるばかりです'],
            body='Setelah kata kerja yang menunjukkan perubahan, *〜ばかりだ* berarti suatu kecenderungan terus bergerak satu arah tanpa berhenti. Pola ini hampir selalu dipakai untuk keadaan yang makin memburuk atau memberatkan.',
            tips=[
                'Pasangkan dengan kata kerja perubahan seperti たまる, へる, atau わるくなる; jangan pakai dengan aksi sesaat.',
                'Dalam bentuk sopan menjadi ばかりです. Bedakan dari V(た)ばかり ("baru saja selesai V") yang memakai bentuk lampau.',
            ],
            exercise=[
                fill('雨で干すことができず、洗濯物はたまるばかりです', 'ばかりです', hint='terus menumpuk saja'),
                order('古い畳のじょうたいは、毎日わるくなるばかりです', ['古い畳の', 'じょうたいは、', '毎日', 'わるくなるばかりです']),
                write('Tulis: "Kondisi tikar tatami lama terus memburuk setiap hari."', '古い畳のじょうたいは、毎日わるくなるばかりです'),
            ],
        ),
        Pattern(
            'bekarazu',
            'V(kamus)べからず: dilarang keras ...',
            'V(kamus) + べからず (する → すべからず)',
            examples=['公共の場所にごみを廃棄すべからずと書いてあります', 'ほうていで写真をとるべからずと書いてあります'],
            body='Pola *V(kamus)べからず* adalah larangan sangat keras dari bahasa klasik yang masih hidup di papan peringatan, peraturan sekolah, atau slogan resmi ("dilarang keras ..."). Polanya dipakai dalam tulisan, bukan obrolan santai.',
            tips=[
                'Khusus kata kerja する, bentuk bakunya menjadi すべからず (廃棄すべからず, 違反すべからず) tanpa huruf る.',
                'Saat menerangkan isi papan atau aturan, sering dikutip dengan と書いてあります atau という決まりです.',
            ],
            exercise=[
                fill('公共の場所にごみを廃棄すべからずと書いてあります', 'べからず', hint='dilarang keras'),
                order('ほうていで写真をとるべからずと書いてあります', ['ほうていで', '写真を', 'とるべからずと', '書いてあります']),
                write('Tulis: "Tertulis dilarang keras memotret di dalam ruang sidang."', 'ほうていで写真をとるべからずと書いてあります'),
            ],
        ),
    ],
    kanji_words={
        '干': [('干す', 'ほす', 'menjemur')],
        '畳': [('畳', 'たたみ', 'tikar tatami')],
        '炊': [('炊く', 'たく', 'menanak nasi')],
        '律': [('規律', 'きりつ', 'disiplin, aturan')],
        '秩': [('秩序', 'ちつじょ', 'ketertiban umum')],
    },
    dialog={
        'title': 'Cucian menumpuk dan papan aturan',
        'intro': 'Pada hari hujan di Tokyo, Tanaka mengeluhkan cucian yang tak bisa dijemur, lalu Rina teringat beberapa papan larangan resmi yang baru dilihatnya di ruang publik.',
        'lines': [
            ('Tanaka', '今週は介護づくめで、とても忙しいです'),
            ('Rina', '雨で干すことができず、洗濯物はたまるばかりです'),
            ('Tanaka', 'にちじょうの介護と育児で、自分の時間はへるばかりです'),
            ('Rina', '公共の場所にごみを廃棄すべからずと書いてあります'),
            ('Tanaka', '学校のきそくに違反すべからずという決まりです'),
        ],
        'questions': [
            ask('Mengapa cucian terus menumpuk menurut Rina?', 'Karena hujan sehingga tidak bisa dijemur (雨で干すことができず、洗濯物はたまるばかりです).'),
            ask('Apa larangan yang tertulis di tempat umum menurut Rina?', 'Dilarang keras membuang sampah di tempat umum (公共の場所にごみを廃棄すべからずと書いてあります).'),
        ],
    },
    culture=[
        (
            'Merawat 畳 di musim hujan *tsuyu* Tokyo',
            'Saat musim hujan Juni, udara 東京 sangat lembap sehingga 畳 mudah bau atau berjamur. Warga biasanya rutin membuka jendela, mengelap searah serat tikar, dan selalu melepas sandal luar maupun sandal kamar sebelum melangkah.',
        ),
        (
            'Papan larangan べからず di taman dan kuil tua',
            'Ungkapan klasik べからず kini masih sering muncul pada papan kayu di kuil bersejarah, taman tradisional seperti Rikugien, atau daftar tata tertib resmi. Bunyinya ringkas, tegas, dan langsung mudah diingat pembaca.',
        ),
    ],
    final=[
        read('にちじょうの介護と育児で、自分の時間はへるばかりです'),
        read('学校のきそくに違反すべからずという決まりです'),
        write('Tulis: "Karena hujan tak bisa jemur, cucian terus menumpuk saja."', '雨で干すことができず、洗濯物はたまるばかりです'),
        kanji_write(('ほす', '干す'), ('たたみ', '畳'), ('たく', '炊く'), ('きりつ', '規律')),
    ],
    can=[
        'menyatakan kecenderungan yang terus memburuk memakai 〜ばかりだ',
        'memahami larangan keras bergaya tulisan resmi V(kamus)べからず',
        'membaca dan menulis kanji 干 畳 炊 律 秩',
    ],
)
