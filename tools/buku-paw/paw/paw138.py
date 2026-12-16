from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-138',
    series='Kyoto · Tahap 9 · Bahasa halus',
    goals=[
        'menyatakan tanda awal kondisi kurang baik ("agak ...") memakai N／V(ます)ぎみ',
        'menyatakan dugaan sebab yang belum pasti ("mungkin karena ...") dengan 〜せいか',
        'mengenal kosakata gejala badan, kurang tidur, leher, dan gigi',
        'membaca dan menulis 5 kanji N3: 首 歯 太 相 談',
    ],
    warmup=[
        fill('残念なことに雨で祭りが中止になりました', 'ことに', lead='Lengkapi:', hint='sayang sekali'),
        fill('明日は台風が来るおそれがあります', 'おそれ', lead='Lengkapi:', hint='dikhawatirkan'),
        fill('雪で電車が止まるおそれがあります', '止まる', lead='Lengkapi:', hint='berhenti'),
    ],
    vocab=[
        ('Tanda awal (〜ぎみ)', ['tsukaregimi', 'okuregimi', 'futorigimi', 'gaman', 'tekido', 'ishiki']),
        ('Kesehatan tubuh', ['kubi', 'ha', 'nebusoku', 'kurushii', 'sukkiri', 'juubun']),
    ],
    trace=['kubi', 'nebusoku'],
    spell=['tsukaregimi', 'futorigimi'],
    patterns=[
        Pattern(
            'gimi',
            'N／V(ます)ぎみ: agak ... (tanda awal kondisi kurang baik)',
            'N / V(akar ます) + ぎみです（気味です）',
            examples=['今日はかぜぎみです', '仕事が多くて疲れ気味です'],
            body='Akhiran *ぎみ* (*気味*) menempel pada kata benda atau akar *ます* untuk menyatakan gejala ringan yang mulai terasa saat ini (*かぜぎみ* = agak flu, *疲れ気味* = agak capek, *遅れ気味* = agak molor).',
            tips=[
                'Bedakan がち (kebiasaan/kecenderungan yang sering berulang, seperti 忘れがち) dengan ぎみ (gejala ringan yang sedang mulai terasa sekarang, seperti かぜぎみ).',
            ],
            exercise=[
                fill('今日はかぜぎみです', 'ぎみ', hint='agak (gejala)'),
                order('仕事が多くて疲れ気味です', ['仕事が多くて', '疲れ気味', 'です']),
                write('Tulis: "Pekerjaannya agak terlambat."', '仕事が遅れ気味です'),
            ],
        ),
        Pattern(
            'sei-ka',
            '〜せいか: mungkin karena ... (dugaan penyebab)',
            'V(biasa) / A / N + の + せいか + akibat',
            examples=['寝不足のせいか頭が痛いです', 'エアコンのせいか首が痛いです'],
            body='Tambahkan *か* di belakang *せい* untuk menduga penyebab suatu keadaan yang belum 100% pasti ("mungkin karena kurang tidur, kepala saya sakit"). Kata benda memakai *の* sebelum *せいか*.',
            tips=[
                'Kalau せいで menuduh penyebab buruk secara pasti, せいか jauh lebih lunak karena hanya menduga-duga penyebabnya.',
            ],
            exercise=[
                fill('寝不足のせいか頭が痛いです', 'せいか', hint='mungkin karena'),
                order('エアコンのせいか首が痛いです', ['エアコンの', 'せいか', '首が', '痛いです']),
                write('Tulis: "Mungkin karena makanan manis, gigi saya sakit."', '甘い物のせいか歯が痛いです'),
            ],
        ),
    ],
    kanji_words={
        '首': [('首', 'くび', 'leher')],
        '歯': [('歯', 'は', 'gigi')],
        '太': [('太り気味', 'ふとりぎみ', 'agak gemuk')],
        '相': [('相談', 'そうだん', 'konsultasi')],
        '談': [('相談', 'そうだん', 'konsultasi')],
    },
    dialog={
        'title': 'Kurang enak badan saat ganti musim',
        'intro': 'Saat suhu Kyoto berubah cepat, Kenji dan Rina saling menanyakan kondisi badan mereka.',
        'lines': [
            ('Kenji', '今日はかぜぎみです'),
            ('Rina', '仕事が多くて疲れ気味です'),
            ('Kenji', '寝不足のせいか頭が痛いです'),
            ('Rina', 'エアコンのせいか首が痛いです'),
            ('Kenji', '甘い物のせいか歯が痛いです'),
        ],
        'questions': [
            ask('Gejala apa yang dirasakan Kenji hari ini?', 'Ia agak flu (かぜぎみ), sakit kepala mungkin karena kurang tidur, dan sakit gigi mungkin karena makanan manis.'),
            ask('Kenapa Rina merasa agak lelah dan sakit leher?', 'Lelah karena pekerjaan banyak, dan sakit leher mungkin karena AC (エアコンのせいか).'),
        ],
    },
    culture=[
        (
            'Mengenakan masker saat かぜぎみ di Jepang',
            'Di Jepang, orang yang merasa かぜぎみ (baru mulai gejala flu ringan) langsung memakai masker di kereta, kampus, atau kantor sebagai bentuk kepedulian agar tidak menulari orang sekitar.',
        ),
        (
            'Perbedaan suhu tajam antar musim di Kyoto',
            'Karena kondisi geografis lembahnya, perubahan 気温 antara siang dan malam di Kyoto cukup tajam pada peralihan musim. Warga biasanya membawa jaket tipis supaya tidak mudah masuk angin.',
        ),
    ],
    final=[
        read('今日はかぜぎみです'),
        read('エアコンのせいか首が痛いです'),
        write('Tulis: "Mungkin karena kurang tidur, kepala saya sakit."', '寝不足のせいか頭が痛いです'),
        kanji_write(('くび', '首'), ('は', '歯'), ('ふとりぎみ', '太り気味'), ('そうだん', '相談'), ('そうだん', '相談')),
    ],
    can=[
        'mengungkapkan gejala awal yang ringan memakai N／V(ます)ぎみ',
        'menduga penyebab suatu kondisi secara lunak memakai 〜せいか',
        'membaca dan menulis kanji 首 歯 太 相 談',
    ],
)
