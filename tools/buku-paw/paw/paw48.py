from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-48',
    series='Hiroshima · Tahap 12 · Pendapat dan rencana',
    goals=[
        'membuat kalimat syarat atau urutan "kalau / sesudah ..." memakai 〜たら',
        'menyatakan pertentangan "walaupun ..." memakai 〜ても dan 〜くても',
        'mengucapkan pamit, kenangan, dan janji saat berangkat dari Hiroshima menuju Okayama',
        'membaca dan menulis 2 kanji: 火 土',
    ],
    warmup=[
        fill('明日は雨が降ると思います', 'と思います', lead='Lengkapi:', hint='menurut saya'),
        fill('ニュースは明日は雨だと言いました', 'と言いました', lead='Lengkapi:', hint='bilang bahwa'),
        fill('明日も寒いでしょう？', 'でしょう？', lead='Lengkapi:', hint='..., kan?'),
    ],
    vocab=[
        ('Syarat dan kabar (たら)', ['if-moshi', 'arrive-tara', 'rain-tara', 'eat-tara', 'free-dattara', 'contact-n', 'contact-masu']),
        ('Pertentangan (ても)', ['rain-temo', 'expensive-temo', 'difficult-temo', 'tired-temo', 'cold-temo']),
        ('Pamit ke Okayama dan alam', ['okayama', 'safe-na', 'effort-v', 'effort-masu', 'dream-n', 'memory-n', 'farewell-n', 'fire-n', 'soil-n']),
    ],
    trace=['arrive-tara', 'rain-temo'],
    spell=['okayama', 'contact-n', 'dream-n'],
    patterns=[
        Pattern(
            'tara-cond',
            'Vたら・いAかったら・なA/Nだったら: syarat ("kalau / sesudah ...")',
            '(もし) + Vた + ら、〜 · なA / N + だったら、〜',
            examples=[
                '岡山に着いたら、れんらくしますね',
                '雨が降ったら、家で映画を見ましょう',
                'もし雨が降ったら、どうしますか',
            ],
            body='Tambahkan *ら* pada *bentuk lampau biasa* (*ついたら*, *ふったら*, *ひまだったら*) untuk syarat '
                 '"kalau ..." (sering diawali *もし*) atau urutan "sesudah ...". Klausa belakang bebas memakai ajakan '
                 'maupun rencana.',
            tips=[
                'Bentuk たら dibangun dari bentuk た: 食べたら, bukan ✗{食べるら}.',
            ],
            exercise=[
                fill('岡山に着いたら、れんらくしますね', '着いたら', hint='kalau sudah sampai'),
                order('もし雨が降ったら、どうしますか', ['もし', '雨が', '降ったら、', 'どうしますか']),
            ],
        ),
        Pattern(
            'temo-conc',
            'Vても・いAくても・なA/Nでも: pertentangan ("walaupun ...")',
            'Vて + も、〜 · sifat い: ganti い → くても、〜',
            examples=[
                '雨が降っても、岡山へ行きます',
                'かんじはむずかしくても、おもしろいです',
                'つかれても、毎日勉強します',
            ],
            body='Tambahkan *も* pada bentuk *て* (*ふっても*, *つかれても*) atau ganti い → *くても* pada sifat *い* '
                 '(*むずかしくても*, *さむくても*) untuk arti "walaupun ...".',
            tips=[
                'Bedakan 降ったら ("kalau hujan") dan 降っても ("walaupun hujan").',
            ],
            exercise=[
                fill('雨が降っても、岡山へ行きます', '降っても', hint='walaupun hujan'),
                write('Tulis: "Walaupun dingin, saya ingin pergi ke laut."', '寒くても海へ行きたいです'),
            ],
        ),
        Pattern(
            'hiroshima-bye',
            'Pamit dari Hiroshima: kenangan dan semangat menuju Okayama',
            'terima kasih + おもいで + janji また会いましょう + がんばります',
            examples=[
                'ひろしまの思い出はいちばんよいけいけんでした',
                'お別れはさびしいですが、また会いましょう',
            ],
            body='Di akhir Hiroshima (N5), gabungkan *おもいで* (kenangan), *おわかれ* (perpisahan), *また会いましょう*, '
                 'dan tekad *がんばります* mengejar *ゆめ* di *おかやま*.',
            tips=[
                'また会いましょう ("ayo bertemu lagi") terasa jauh lebih hangat saat berpisah dengan teman.',
            ],
            exercise=[
                fill('お別れはさびしいですが、また会いましょう', '会いましょう', hint='ayo bertemu lagi'),
                order('ひろしまの思い出はいちばんよいけいけんでした', ['ひろしまの', '思い出は', 'いちばんよい', 'けいけんでした']),
            ],
        ),
    ],
    kanji_words={
        '火': [('火', 'ひ', 'api')],
        '土': [('土', 'つち', 'tanah')],
    },
    dialog={
        'title': 'Pamit dari Hiroshima menuju Okayama',
        'intro': 'Malam sebelum berangkat ke Okayama, Rina berpamitan dengan Tanaka sambil mengenang hari-hari di Hiroshima.',
        'lines': [
            ('Tanaka', 'もし雨が降ったら、どうしますか'),
            ('Rina', '雨が降っても、岡山へ行きます'),
            ('Rina', '岡山に着いたら、れんらくしますね'),
            ('Rina', 'ひろしまの思い出はいちばんよいけいけんでした'),
            ('Tanaka', 'お別れはさびしいですが、また会いましょう'),
        ],
        'questions': [
            ask('Apa rencana Rina seandainya hujan, dan apa janjinya setelah tiba?', 'Tetap pergi ke Okayama; begitu tiba akan memberi kabar (れんらくしますね).'),
            ask('Bagaimana kesan Rina terhadap kenangannya di Hiroshima?', 'Kenangan Hiroshima adalah pengalaman terbaik.'),
        ],
    },
    culture=[
        (
            'Kabar sesudah sampai (着いたら、れんらくしますね)',
            'Di Jepang, mengirim pesan singkat begitu tiba dengan あんぜん (selamat) di kota baru adalah kebiasaan '
            'hangat agar teman dan keluarga yang melepas kepergian merasa tenang.',
        ),
        (
            'Tuntas N5 di Hiroshima, siap melangkah ke Okayama (N4)',
            'Dengan menuntaskan Paw 48 dan 100 kanji N5, kamu telah menyelesaikan seluruh pondasi N5 di Fukuoka dan '
            'Hiroshima. Kota berikutnya, おかやま, hanya sekitar 40 menit naik shinkansen ke arah timur!',
        ),
    ],
    final=[
        read('駅に着いたら、れんらくします'),
        read('つかれても、毎日勉強します'),
        write('Tulis: "Sesudah makan nasi, ayo pergi."', 'ご飯を食べたら行きましょう'),
        kanji_write(('ひ', '火'), ('つち', '土')),
    ],
    can=[
        'membuat kalimat syarat dan urutan memakai 〜たら',
        'menyatakan pertentangan memakai 〜ても dan 〜くても',
        'berpamitan dengan hangat dan menyampaikan tekad di kota baru',
        'membaca dan menulis kanji 火 土',
    ],
)
