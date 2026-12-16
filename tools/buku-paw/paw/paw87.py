from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-87',
    series='Kobe · Tahap 8 · Kereta dan siaga bencana',
    goals=[
        'membedakan sebab yang menguntungkan (Nのおかげで "berkat") dan sebab yang merugikan (Nのせいで "gara-gara")',
        'menyatakan sebab kejadian secara ringkas memakai Vて dan Nで',
        'mengenal kosakata keterlambatan kereta dan keselamatan di peron (事故, はっしゃ, かけこむ)',
        'membaca dan menulis 4 kanji: 事 故 全 立',
    ],
    warmup=[
        fill('こうみんかんは日曜日いがい開いています', 'いがい', lead='Lengkapi:', hint='selain'),
        fill('電車に間に合ってよかったです', 'よかったです', lead='Lengkapi:', hint='syukur sempat'),
        order('えきいんに聞いてよかったです', ['えきいん', 'に', '聞いて', 'よかったです']),
    ],
    vocab=[
        ('Berkat dan gara-gara', ['jiko', 'okagede', 'seide', 'maniaimashita', 'okuremashita', 'kondeimashita', 'chikokushimasendeshita']),
        ('Di stasiun dan terlambat', ['hassha', 'tomarimashita', 'hashitte', 'nebou-suru', 'neboushite', 'chikokushimashita', 'kakekomu-v', 'abunai']),
    ],
    trace=['okagede', 'seide'],
    spell=['jiko', 'hassha', 'abunai'],
    patterns=[
        Pattern(
            'okage-sei',
            'Nのおかげで・Nのせいで: "berkat ..." dan "gara-gara ..."',
            'N + のおかげで + hasil baik · N + のせいで + hasil buruk',
            examples=[
                'えきいんのおかげで間に合いました',
                '事故のせいで電車が遅れました',
            ],
            body='Keduanya menyatakan sebab, tetapi sikap pembicaranya berlawanan: *のおかげで* ("berkat ...") selalu '
                 'membawa rasa *terima kasih atas hasil baik* (*えきいんのおかげで間に合いました*, *友だちのおかげでちこくしませんでした*), '
                 'sedangkan *のせいで* ("gara-gara ...") menyalahkan sebab atas *hasil yang merugikan* (*事故のせいで電車が遅れました*).',
            tips=[
                'Jangan tertukar: jangan memakai おかげで untuk musibah seperti kecelakaan (✗{事故のおかげで遅れました} → 事故のせいで電車が遅れました).',
                'Setelah kata benda wajib menyelipkan の sebelum おかげで atau せいで.',
            ],
            exercise=[
                fill('えきいんのおかげで間に合いました', 'のおかげで', hint='berkat'),
                order('事故のせいで電車が遅れました', ['事故', 'の', 'せいで', '電車', 'が', '遅れました']),
                write('Tulis: "Berkat teman, saya tidak terlambat."', '友だちのおかげでちこくしませんでした'),
            ],
        ),
        Pattern(
            'te-de-riyuu',
            'Vて・Nで (sebab): menyebut sebab dengan ringkas',
            'N + で + kejadian/akibat · Vて + keadaan/akibat',
            examples=[
                '事故で電車が止まりました',
                '走ってつかれました',
            ],
            body='Selain から dan ので, sebab yang alami dan langsung (terutama bencana, kecelakaan, cuaca, atau '
                 'reaksi fisik) bisa disebut singkat dengan *Nで* (*事故で電車が止まりました*, *雪でバスが遅れました*) atau '
                 '*Vて* (*走ってつかれました*, *ねぼうしてちこくしました*).',
            tips=[
                'Di belakang sebab Vて / Nで biasanya muncul kejadian atau keadaan yang terjadi di luar kendali (止まりました, 遅れました, つかれました) — jangan diikuti ajakan atau perintah.',
            ],
            exercise=[
                fill('事故で電車が止まりました', 'で', hint='karena (kata benda)'),
                order('雪でバスが遅れました', ['雪', 'で', 'バス', 'が', '遅れました']),
                write('Tulis: "Saya terlambat karena kesiangan."', 'ねぼうしてちこくしました'),
            ],
        ),
    ],
    kanji_words={
        '事': [('事故', 'じこ', 'kecelakaan'), ('お大事に', 'おだいじに', 'semoga lekas sembuh')],
        '故': [('事故', 'じこ', 'kecelakaan')],
        '全': [('安全', 'あんぜん', 'aman'), ('全部', 'ぜんぶ', 'semuanya')],
        '立': [('立つ', 'たつ', 'berdiri'), ('立って', 'たって', 'berdiri (bentuk て)')],
    },
    dialog={
        'title': 'Hampir ketinggalan kereta di pagi sibuk',
        'intro': 'Rina dan Tanaka bercerita tentang perjalanan pagi yang sempat menegangkan karena kereta terhenti.',
        'lines': [
            ('Tanaka', '事故で電車が止まりました'),
            ('Tanaka', '事故のせいで電車が遅れました'),
            ('Rina', '走ってつかれました'),
            ('Rina', 'えきいんのおかげで間に合いました'),
        ],
        'questions': [
            ask('Mengapa kereta Tanaka berhenti dan terlambat?', 'Karena kecelakaan (事故で電車が止まりました / 事故のせいで電車が遅れました).'),
            ask('Kenapa Rina merasa lelah?', 'Karena berlari (走ってつかれました).'),
            ask('Berkat siapa Rina akhirnya tetap sempat naik kereta?', 'Berkat petugas stasiun (えきいんのおかげで間に合いました).'),
        ],
    },
    culture=[
        (
            'Larangan かけこむ saat bel はっしゃ berbunyi',
            'Di peron stasiun Jepang selalu ada pengumuman melarang penumpang berlari menerobos pintu kereta yang '
            'hampir menutup (かけこむ) karena sangat あぶない (berbahaya) dan bisa menunda jadwal kereta berikutnya.',
        ),
        (
            'Surat keterlambatan kereta di Jepang',
            'Bila kereta berhenti atau terlambat karena 事故 atau cuaca, えきいん di pintu keluar membagikan kartu '
            'keterangan keterlambatan (atau bisa diunduh lewat situs stasiun) agar pekerja dan pelajar tidak disalahkan.',
        ),
    ],
    final=[
        read('えきいんのおかげで間に合いました'),
        read('事故で電車が止まりました'),
        write('Tulis: "Gara-gara hujan, jalannya padat."', '雨のせいで道がこんでいました'),
        kanji_write(('じこ', '事故'), ('あんぜん', '安全'), ('たつ', '立つ')),
    ],
    can=[
        'membedakan Nのおかげで ("berkat") dan Nのせいで ("gara-gara") sesuai hasil kalimat',
        'menyebutkan sebab secara ringkas memakai Nで dan Vて',
        'membaca dan menulis kanji 事 故 全 立',
    ],
)
