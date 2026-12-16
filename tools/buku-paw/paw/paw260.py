from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-260',
    series='Sendai · Tahap 10 · Sastra & Kampus',
    goals=[
        'memperingatkan akibat buruk jika keadaan sekarang dibiarkan memakai 〜ようでは',
        'menyetujui secara tidak langsung ("bisa saja / bukan tidak mungkin") memakai Vないこともない',
        'mengenal kosakata kampus, sastra, karangan kesan, serta organ pencernaan dan paru',
        'membaca dan menulis 5 kanji N2: 誘 伴 従 腸 肺',
    ],
    warmup=[
        fill('著者は長い時間をかけたものとおもわれます', 'ものとおもわれます', lead='Lengkapi:', hint='diperkirakan'),
        fill('この傾向は重要ではあるまいか', 'ではあるまいか', lead='Lengkapi:', hint='bukankah'),
        fill('従来の方法には問題があるのではあるまいか', 'ではあるまいか', lead='Lengkapi:', hint='bukankah'),
    ],
    vocab=[
        ('Kampus dan sastra', ['kyanpasu', 'bungei', 'kansoubun', 'tabibito', 'sasoi', 'yure']),
        ('Organ dan inti', ['ichou', 'shouchou', 'daichou', 'haikatsuryou', 'ryouhai', 'kanjin']),
    ],
    trace=['bungei', 'ichou'],
    spell=['sasoi', 'kanjin'],
    patterns=[
        Pattern(
            'you-dewa',
            '〜ようでは: kalau terus-terusan begitu, nanti ...',
            'V(biasa / ない) / いA / なAな / Nの + ようでは、 + akibat negatif',
            examples=['文芸の本をよまないようでは、感想文はかけません', '誘いをいつもことわるようでは、友達がへります'],
            body='Pola *ようでは* mengkritik atau memperingatkan *akibat buruk yang akan muncul* jika sikap atau kondisi kurang baik di depan dibiarkan terus. Kalimat belakang selalu bernada negatif atau berupa peringatan agar pembicara/pendengar berbenah.',
            tips=[
                'Pola ini sering berpasangan dengan bentuk negatif di depan (よまないようでは, したがわないようでは).',
                'Karena bernada menegur atau pesimistis, gunakan dengan hati-hati saat berbicara kepada atasan atau orang yang baru dikenal.',
            ],
            exercise=[
                fill('文芸の本をよまないようでは、感想文はかけません', 'ようでは', hint='kalau sampai tidak'),
                order('誘いをいつもことわるようでは、友達がへります', ['誘いをいつも', 'ことわる', 'ようでは、', '友達がへります']),
                write('Tulis: "Kalau selalu menolak ajakan, teman akan berkurang."', '誘いをいつもことわるようでは、友達がへります'),
            ],
        ),
        Pattern(
            'nai-koto-mo-nai',
            'Vないこともない: bukan tidak mungkin / bisa saja',
            'Vない / いAくない / なA・Nではない + こともない (sopan: こともありません)',
            examples=['胃腸がよわくても、少しならたべないこともありません', '毎日運動すれば、肺活量もふえないこともありません'],
            body='Pola negasi ganda *ないこともない* secara harfiah berarti "tidak berarti tidak V", yakni *menyetujui atau mengakui kemungkinan secara tidak langsung dan bersyarat* ("bisa saja ...", "masih mungkin ..."). Nadanya berhati-hati dan tidak antusias berlebihan.',
            tips=[
                'Biasanya disertai syarat ringan di depan seperti 少しなら ("kalau sedikit") atau 毎日運動すれば ("jika olahraga tiap hari").',
                'Dua bentuk negatif (ない + こともない) menghasilkan makna positif yang lemah atau bersyarat.',
            ],
            exercise=[
                fill('胃腸がよわくても、少しならたべないこともありません', 'こともありません', hint='masih bisa'),
                order('毎日運動すれば、肺活量もふえないこともありません', ['毎日運動すれば、', '肺活量も', 'ふえないことも', 'ありません']),
                write('Tulis: "Jika olahraga tiap hari, kapasitas paru bisa naik."', '毎日運動すれば、肺活量もふえないこともありません'),
            ],
        ),
    ],
    kanji_words={
        '誘': [('誘い', 'さそい', 'ajakan, undangan')],
        '伴': [('伴う', 'ともなう', 'menyertai, diiringi')],
        '従': [('従う', 'したがう', 'mematuhi, mengikuti')],
        '腸': [('胃腸', 'いちょう', 'lambung dan usus')],
        '肺': [('肺活量', 'はいかつりょう', 'kapasitas paru-paru')],
    },
    dialog={
        'title': 'Obrolan santai di taman kampus',
        'intro': 'Sambil berjalan melintasi area kampus yang rindang di Sendai, Rina dan Tanaka membicarakan tugas bacaan sastra, pergaulan, serta kebiasaan menjaga kesehatan.',
        'lines': [
            ('Tanaka', '文芸の本をよまないようでは、感想文はかけません'),
            ('Rina', '肝心な本なら、今日のうちによまないこともありません'),
            ('Tanaka', '誘いをいつもことわるようでは、友達がへります'),
            ('Rina', '胃腸がよわくても、少しならたべないこともありません'),
            ('Tanaka', '毎日運動すれば、肺活量もふえないこともありません'),
        ],
        'questions': [
            ask('Apa syarat agar Rina bersedia membaca buku hari ini?', 'Jika buku itu merupakan buku yang penting (肝心な本なら、今日のうちによまないこともありません).'),
            ask('Menurut Tanaka, bagaimana cara agar kapasitas paru bisa meningkat?', 'Dengan berolahraga setiap hari (毎日運動すれば、肺活量もふえないこともありません).'),
        ],
    },
    culture=[
        (
            'Universitas Tohoku, kampus riset bersejarah',
            'Berdiri di Sendai pada tahun 1907, Universitas Tohoku dikenal sebagai salah satu universitas riset tertua Jepang yang terbuka bagi mahasiswa internasional sejak awal. Penulis terkenal Tiongkok, Lu Xun, pun pernah menempuh studi kedokteran di sini.',
        ),
        (
            'Tradisi menulis kansoubun sejak kecil',
            'Di Jepang, siswa terbiasa menulis *kansoubun* (karangan kesan setelah membaca buku), terutama saat liburan musim panas. Tujuannya bukan sekadar meringkas cerita, melainkan melatih kepekaan untuk mengaitkan bacaan dengan pengalaman pribadi.',
        ),
    ],
    final=[
        read('きそくにしたがわないようでは、社会でこまります'),
        read('肝心な本なら、今日のうちによまないこともありません'),
        write('Tulis: "Kalau tak baca buku sastra, tak bisa tulis ulasan."', '文芸の本をよまないようでは、感想文はかけません'),
        kanji_write(('さそい', '誘い'), ('ともなう', '伴う'), ('したがう', '従う'), ('いちょう', '胃腸'), ('はいかつりょう', '肺活量')),
    ],
    can=[
        'memperingatkan akibat buruk jika sikap dibiarkan memakai 〜ようでは',
        'menyetujui secara halus dan bersyarat memakai Vないこともない',
        'membaca dan menulis kanji 誘 伴 従 腸 肺',
    ],
)
