from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-222',
    series='Tokyo · Tahap 3 · Tradisi dan Akihabara',
    goals=[
        'menyatakan ingin melakukan aksi tapi terhalang kendala memakai V(よう)にも〜ない',
        'menyatakan "tidak perlu sampai ..." atau "tak sebanding" memakai V・Nにはおよばない',
        'mengenal kosakata komponen elektronik, perakitan, dan pengukuran presisi',
        'membaca dan menulis 5 kanji N2: 板 駆 密 測 設',
    ],
    warmup=[
        fill('心配しつつも、書道の鍛錬を続けるつもりです', 'つつも', lead='Lengkapi:', hint='meskipun'),
        fill('名匠の話は聞くにたる内容です', 'にたる', lead='Lengkapi:', hint='layak untuk'),
        fill('秋葉原の最新の機械は驚くにたるものです', 'にたる', lead='Lengkapi:', hint='layak untuk'),
    ],
    vocab=[
        ('Komponen dan perakitan', ['kokuban', 'kudou', 'buhin', 'kairo', 'denshi', 'kumitate', 'haisen']),
        ('Pengukuran dan pemrosesan', ['sokutei', 'sochi', 'kaizou', 'shisaku', 'tenken', 'kakou']),
    ],
    trace=['kairo', 'kudou'],
    spell=['buhin', 'kakou'],
    patterns=[
        Pattern(
            'you-ni-mo-nai',
            'V(よう)にも〜ない: mau ... pun tidak bisa',
            'V(maksud よう) + にも + V(potensial negatif / できない)',
            examples=['部品がなくて、機械を駆動させようにもできません', 'お金がなくて、秋葉原へいこうにもいけません'],
            body='Pola *V(よう)にも〜ない* mengekspresikan keinginan kuat melakukan sesuatu yang mentok karena ada hambatan nyata. Kata kerja yang sama biasanya diulang: bentuk ajakan di depan, lalu bentuk potensial negatif di belakang.',
            tips=[
                'Pasangkan bentuk yang serasi: いこうにもいけません, かこうにもかけません. Untuk kata kerja する, cukup akhiri dengan できません.',
                'Biasanya diawali alasan singkat seperti お金がなくて atau 部品がなくて untuk menegaskan kendala di luar kendali.',
            ],
            exercise=[
                fill('部品がなくて、機械を駆動させようにもできません', 'ようにもできません', hint='mau ... pun tak bisa'),
                order('お金がなくて、秋葉原へいこうにもいけません', ['お金がなくて、', '秋葉原へ', 'いこうにも', 'いけません']),
                write('Tulis: "Karena tak ada uang, mau pergi ke Akihabara pun tak bisa."', 'お金がなくて、秋葉原へいこうにもいけません'),
            ],
        ),
        Pattern(
            'ni-wa-oyobanai',
            'V・Nにはおよばない: tak perlu / tak sebanding',
            'V(kamus) + にはおよばない (tak perlu) · N + にはおよばない (tak sebanding)',
            examples=['試作の測定は心配するにはおよびません', '私の設計は名匠の技術にはおよびません'],
            body='Pola *にはおよばない* punya dua arti utama sesuai kata di depannya. Setelah kata kerja kamus, artinya "tidak perlu sampai melakukan itu"; setelah kata benda, artinya tingkat atau mutunya "belum sebanding dengan N".',
            tips=[
                'Perhatikan bedanya: 心配するにはおよびません menenangkan orang, sedangkan 名匠の技術にはおよびません mengakui kalah unggul.',
                'Dalam ragam sopan, akhiran berubah menjadi にはおよびません. Untuk arti "tak perlu", sering muncul setelah syarat なら.',
            ],
            exercise=[
                fill('試作の測定は心配するにはおよびません', 'にはおよびません', hint='tidak perlu sampai'),
                order('私の設計は名匠の技術にはおよびません', ['私の設計は', '名匠の技術', 'には', 'およびません']),
                write('Tulis: "Rancangan saya masih tak sebanding dengan teknik maestro."', '私の設計は名匠の技術にはおよびません'),
            ],
        ),
    ],
    kanji_words={
        '板': [('黒板', 'こくばん', 'papan tulis')],
        '駆': [('駆動', 'くどう', 'penggerak')],
        '密': [('精密', 'せいみつ', 'presisi tinggi')],
        '測': [('測定', 'そくてい', 'pengukuran')],
        '設': [('設計', 'せっけい', 'rancangan, desain')],
    },
    dialog={
        'title': 'Merakit purwarupa bersama',
        'intro': 'Di bengkel kecil setelah pulang dari Akihabara, Tanaka dan Rina mengecek daftar komponen untuk menguji perangkat purwarupa yang sedang mereka rancang.',
        'lines': [
            ('Tanaka', '部品がなくて、機械を駆動させようにもできません'),
            ('Rina', '装置の改造なら、秋葉原へ行くにはおよびません'),
            ('Tanaka', '試作の測定は心配するにはおよびません'),
            ('Rina', '努力しつつも、名匠の技術にはまだおよびません'),
            ('Tanaka', 'お金がなくて、秋葉原へいこうにもいけません'),
        ],
        'questions': [
            ask('Mengapa Tanaka belum bisa menggerakkan mesinnya?', 'Karena tidak ada komponen (部品がなくて、機械を駆動させようにもできません).'),
            ask('Apa saran Rina tentang modifikasi perangkat?', 'Untuk modifikasi alat, tidak perlu sampai pergi ke Akihabara (装置の改造なら、秋葉原へ行くにはおよびません).'),
        ],
    },
    culture=[
        (
            'Lorong komponen di Akihabara Radio Center',
            'Tepat di bawah rel layang Stasiun 秋葉原, lorong sempit Radio Center dipenuhi kios kecil penjual 部品 elektronik satuan. Pelajar teknik, penghobi robot, hingga insinyur datang mencari kabel, sakelar, dan sensor langka.',
        ),
        (
            'Pabrik mikro *machi-kouba* di distrik Ota',
            'Di sisi selatan Tokyo, distrik Ota terkenal dengan ratusan bengkel logam skala keluarga. Meski ruangnya mungil, ketelitian 設計 dan 精密 mesinnya dipercaya memasok komponen penting bagi industri medis dan roket.',
        ),
    ],
    final=[
        read('黒板が小さいので、全部の部品をかこうにもかけません'),
        read('装置の改造なら、秋葉原へ行くにはおよびません'),
        write('Tulis: "Pengukuran purwarupa itu tidak perlu sampai dikhawatirkan."', '試作の測定は心配するにはおよびません'),
        kanji_write(('こくばん', '黒板'), ('くどう', '駆動'), ('せいみつ', '精密'), ('そくてい', '測定'), ('せっけい', '設計')),
    ],
    can=[
        'menyatakan keinginan yang terhalang kendala memakai V(よう)にも〜ない',
        'membedakan arti "tak perlu" dan "tak sebanding" pada V・Nにはおよばない',
        'membaca dan menulis kanji 板 駆 密 測 設',
    ],
)
