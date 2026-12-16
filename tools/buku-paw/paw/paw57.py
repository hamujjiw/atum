from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-57',
    series='Okayama · Tahap 5 · Klinik dan jalan',
    goals=[
        'memberi saran larangan "sebaiknya jangan ..." memakai Vないほうがいいです',
        'menyatakan dugaan kuat dengan 〜でしょう dan kemungkinan dengan 〜かもしれません',
        'menjelaskan gejala sakit ringan seperti かぜ, せき, dan 熱 di klinik',
        'membaca dan menulis 4 kanji kesehatan dan cuaca: 薬 体 熱 晴',
    ],
    warmup=[
        fill('せっかくだから、なおしまへ行ってみます', 'みます', lead='Lengkapi:', hint='mencoba'),
        fill('今日はゆっくり休んだほうがいいです', '休んだ', lead='Lengkapi:', hint='beristirahat (bentuk た)'),
        order('病院へ行ったほうがいいです', ['病院', 'へ', '行った', 'ほうがいいです']),
    ],
    vocab=[
        ('Gejala dan pemulihan', ['kaze-cold', 'seki', 'taionkei', 'nodo-itai', 'onaka-itai', 'guai-warui', 'naoru-v']),
        ('Saran dan jadwal', ['murishinai', 'dekakenai', 'hareru-v', 'chuushi', 'enki']),
        ('Kata dugaan dan persetujuan', ['tashikani', 'kitto', 'moshikashitara']),
    ],
    trace=['kaze-cold', 'enki'],
    spell=['seki', 'chuushi', 'kitto'],
    patterns=[
        Pattern(
            'nai-hou-ga-ii',
            'Vないほうがいいです: saran "sebaiknya jangan ..."',
            'V(bentuk ない) + ほうがいいです',
            examples=[
                '熱がありますから、むりしないほうがいいです',
                '今日は出かけないほうがいいです',
                'かぜだから、くらしきへ行かないほうがいいです',
                'ぐあいがわるいから、出かけないほうがいいです',
            ],
            body='Kebalikan dari Vたほうがいいです adalah *Vないほうがいいです* ("sebaiknya jangan..."). Gunakan '
                 'kata kerja bentuk *ない* di depan *ほうがいいです* (*むりしないほうがいいです*, *出かけないほうがいいです*, '
                 '*飲まないほうがいいです*).',
            tips=[
                'Saran positif memakai bentuk た (休んだほうがいいです), sedangkan saran negatif memakai bentuk ない (むりしないほうがいいです), bukan ✗{むりしなかったほうがいいです}.',
            ],
            exercise=[
                fill('熱がありますから、むりしないほうがいいです', 'むりしない', hint='jangan memaksakan diri'),
                order('今日は出かけないほうがいいです', ['今日', 'は', '出かけない', 'ほうがいいです']),
                write('Tulis: "Karena sakit perut, sebaiknya jangan minum kopi."', 'おなかがいたいから、コーヒーは飲まないほうがいいです'),
            ],
        ),
        Pattern(
            'deshou-kamo',
            '〜でしょう・〜かもしれません・たしかに: dugaan dan kemungkinan',
            'bentuk biasa + でしょう (dugaan kuat) · bentuk biasa + かもしれません (mungkin)',
            examples=[
                'もしかしたら雨が降るかもしれません',
                '旅行はえんきかもしれません',
            ],
            body='Saat menebak hal yang belum pasti, bedakan tingkat keyakinannya: *〜でしょう* dipakai untuk dugaan '
                 'yang cukup kuat (sering dipasangkan dengan *きっと*), sedangkan *〜かもしれません* untuk kemungkinan '
                 'sekitar 50% (sering diawali *もしかしたら*). Di depan keduanya, kata benda dan kata sifat な tidak memakai だ.',
            tips=[
                'Jangan selipkan だ sebelum かもしれません atau でしょう: 旅行はえんきかもしれません, bukan ✗{旅行はえんきだかもしれません}.',
                'Saat menyetujui saran dokter atau teman dengan sopan, awali dengan たしかに ("betul juga").',
            ],
            exercise=[
                fill('旅行はえんきかもしれません', 'かもしれません', hint='mungkin'),
                order('薬を飲んだら、きっとなおるでしょう', ['薬', 'を', '飲んだ', 'ら、', 'きっと', 'なおる', 'でしょう']),
                write('Tulis: "Betul juga, sebaiknya istirahat pelan-pelan."', 'たしかに、ゆっくり休んだほうがいいです'),
            ],
        ),
    ],
    kanji_words={
        '薬': [('薬', 'くすり', 'obat')],
        '体': [('体', 'からだ', 'tubuh, badan')],
        '熱': [('熱', 'ねつ', 'demam'), ('熱い', 'あつい', 'panas')],
        '晴': [('晴れる', 'はれる', 'menjadi cerah'), ('晴れ', 'はれ', 'cerah')],
    },
    dialog={
        'title': 'Periksa flu di klinik Okayama',
        'intro': 'Rina merasa demam menjelang wisata ke Kurashiki dan berkonsultasi dengan dokter di klinik.',
        'lines': [
            ('Dokter', '熱がありますから、むりしないほうがいいです'),
            ('Dokter', 'かぜだから、くらしきへ行かないほうがいいです'),
            ('Rina', '旅行はえんきかもしれません'),
            ('Dokter', 'ぐあいがわるいから、出かけないほうがいいです'),
            ('Rina', 'もしかしたら雨が降るかもしれません'),
        ],
        'questions': [
            ask('Mengapa dokter melarang Rina memaksakan diri?', 'Karena Rina sedang demam (熱がありますから) dan masuk angin (かぜ).'),
            ask('Apa kemungkinan yang dipikirkan Rina soal rencana perjalanannya?', 'Perjalanannya mungkin ditunda (旅行はえんきかもしれません).'),
            ask('Dugaan cuaca apa yang disebut Rina di akhir percakapan?', 'Jangan-jangan nanti turun hujan (もしかしたら雨が降るかもしれません).'),
        ],
    },
    culture=[
        (
            'Klinik lokal vs rumah sakit besar',
            'Untuk gejala ringan seperti かぜ (flu), せき (batuk), atau 熱 (demam), penduduk Jepang biasanya datang '
            'ke クリニック (klinik lingkungan) dulu. Setelah diperiksa, resep 薬 (obat) ditebus di apotek terpisah di dekatnya.',
        ),
        (
            'Menjaga orang sekitar saat sedang かぜ',
            'Di Jepang, memakai masker saat batuk atau flu ringan merupakan etiket dasar agar tidak menulari orang '
            'lain di kereta maupun ruang tunggu klinik.',
        ),
    ],
    final=[
        read('熱がありますから、むりしないほうがいいです'),
        read('もしかしたら雨が降るかもしれません'),
        write('Tulis: "Hari ini sebaiknya jangan keluar rumah."', '今日は出かけないほうがいいです'),
        kanji_write(('くすり', '薬'), ('からだ', '体'), ('ねつ', '熱'), ('はれる', '晴れる')),
    ],
    can=[
        'memberi saran larangan memakai Vないほうがいいです',
        'membedakan dugaan kuat (〜でしょう) dan kemungkinan (〜かもしれません)',
        'membaca dan menulis kanji 薬 体 熱 晴',
    ],
)
