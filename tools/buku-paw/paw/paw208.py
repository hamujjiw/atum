from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-208',
    series='Yokohama · Tahap 8 · Harapan dan sejarah',
    goals=[
        'menyatakan keterpaksaan karena tak ada pilihan lain memakai V(ない)ざるをえない',
        'menyatakan sesuatu mungkin terjadi atau mustahil terjadi dengan V(ます)うる・えない',
        'mengenal kosakata rapat, debat, kompromi, dan keputusan negosiasi',
        'membaca dan menulis 5 kanji N2: 討 妥 拒 撤 廃',
    ],
    warmup=[
        fill('努力をやめることなく、暮らしをよくしました', 'ことなく', lead='Lengkapi:', hint='tanpa'),
        fill('装飾の自然さはお客様をよろこばせずにはおきません', 'ずにはおきません', lead='Lengkapi:', hint='pasti membuat'),
        fill('彼は毎日やすむことなく、部屋の整理をつづけます', 'ことなく', lead='Lengkapi:', hint='tanpa'),
    ],
    vocab=[
        ('Rapat dan perdebatan', ['gidai', 'gichou', 'hatsugen', 'touron', 'tairitsu', 'shinpan', 'horyuu']),
        ('Keputusan negosiasi', ['goui', 'dakyou', 'jouho', 'kyohi', 'tekkai', 'haishi']),
    ],
    trace=['goui', 'kyohi'],
    spell=['gidai', 'dakyou'],
    patterns=[
        Pattern(
            'zaru-wo-enai',
            'V(ない)ざるをえない: terpaksa harus ...',
            'V(akar ない) / する→せ + ざるをえない',
            examples=['合意のために、すこし妥協せざるをえませんでした', '損失がおおきくて、計画を撤回せざるをえません'],
            body='Pola *ざるをえない* menyatakan pembicara terpaksa melakukan sesuatu walaupun sebenarnya enggan, karena keadaan tidak memberi jalan keluar lain. Ini adalah ungkapan resmi yang sangat sering dipakai di rapat bisnis.',
            tips=[
                'Perubahan khusus penting: kata kerja *suru* menjadi せざるをえません (撤回せざるをえません, bukan ✗{しざるをえません}).',
                'Selalu mengandung rasa berat hati; jangan dipakai untuk kewajiban rutin biasa atau hal yang memang diinginkan.',
            ],
            exercise=[
                fill('合意のために、すこし妥協せざるをえませんでした', 'せざるをえませんでした', hint='terpaksa'),
                order('損失がおおきくて、計画を撤回せざるをえません', ['損失が', 'おおきくて、', '計画を', '撤回', 'せざるをえません']),
                write('Tulis: "Kerugian terlalu besar, rencana terpaksa dicabut."', '損失がおおきくて、計画を撤回せざるをえません'),
            ],
        ),
        Pattern(
            'uru-enai',
            'V(ます)うる・えない: mungkin / mustahil terjadi',
            'V(akar ます) + うる (mungkin) / えない (mustahil)',
            examples=['審判の判断を拒否することはありえません', '企業の経営では、損失はありうることです'],
            body='Akhiran *うる* (baca juga *eru*) menyatakan kemungkinan logis sesuatu dapat terjadi, sedangkan bentuk sangkalnya *えない* berarti mustahil terjadi. Kedua bentuk ini bergaya resmi, umum di berita dan laporan.',
            tips=[
                'Gabungan paling populer adalah ありうること (hal yang mungkin terjadi) dan ありえません (mustahil).',
                'Saat menerangkan kata benda di belakangnya, selalu pakai bentuk うる seperti おこりうる問題.',
            ],
            exercise=[
                fill('審判の判断を拒否することはありえません', 'ありえません', hint='mustahil'),
                order('企業の経営では、損失はありうることです', ['企業の', '経営では、', '損失は', 'ありうることです']),
                write('Tulis: "Dalam manajemen usaha, kerugian adalah hal yang mungkin terjadi."', '企業の経営では、損失はありうることです'),
            ],
        ),
    ],
    kanji_words={
        '討': [('討論', 'とうろん', 'diskusi, debat')],
        '妥': [('妥協', 'だきょう', 'kompromi')],
        '拒': [('拒否', 'きょひ', 'penolakan')],
        '撤': [('撤回', 'てっかい', 'pencabutan')],
        '廃': [('廃止', 'はいし', 'penghapusan')],
    },
    dialog={
        'title': 'Negosiasi ketat di ruang rapat',
        'intro': 'Dalam rapat peninjauan proyek di kantor Yokohama, Tanaka dan Rina membahas risiko kerugian, perlunya kompromi, serta kemungkinan mencabut rencana lama.',
        'lines': [
            ('Tanaka', '企業の経営では、損失はありうることです'),
            ('Rina', '討論では、おこりうる問題を皆ではなしあいます'),
            ('Tanaka', '損失がおおきくて、計画を撤回せざるをえません'),
            ('Rina', '合意のために、すこし妥協せざるをえませんでした'),
            ('Tanaka', '審判の判断を拒否することはありえません'),
        ],
        'questions': [
            ask('Mengapa rencana proyek terpaksa dicabut oleh tim Tanaka?', 'Karena kerugiannya terlalu besar (損失がおおきくて).'),
            ask('Apa yang harus dilakukan demi mencapai kesepakatan?', 'Terpaksa sedikit berkompromi (すこし妥協せざるをえませんでした).'),
        ],
    },
    culture=[
        (
            'Budaya nemawashi sebelum rapat resmi',
            'Dalam negosiasi bisnis di Jepang, perdebatan tajam di ruang rapat sering diminimalkan lewat pendekatan informal sebelum sidang. Tujuannya agar 討論 berjalan mulus dan 合意 lebih mudah dicapai.',
        ),
        (
            'Yokohama sebagai tuan rumah sidang internasional',
            'Selain pusat pelabuhan, Yokohama kerap dipercaya menggelar konferensi tingkat tinggi seperti TICAD dan APEC di Minato Mirai. Banyak perusahaan global menempatkan kantor rapat regional mereka di kota ini.',
        ),
    ],
    final=[
        read('合意のために、すこし妥協せざるをえませんでした'),
        read('審判の判断を拒否することはありえません'),
        write('Tulis: "Dalam manajemen usaha, kerugian adalah hal yang mungkin terjadi."', '企業の経営では、損失はありうることです'),
        kanji_write(('とうろん', '討論'), ('だきょう', '妥協'), ('きょひ', '拒否'), ('てっかい', '撤回'), ('はいし', '廃止')),
    ],
    can=[
        'menyatakan keterpaksaan karena tak ada pilihan lain memakai V(ない)ざるをえない',
        'menyatakan kemungkinan atau kemustahilan resmi memakai V(ます)うる・えない',
        'membaca dan menulis kanji 討 妥 拒 撤 廃',
    ],
)
