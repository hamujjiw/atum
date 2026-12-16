from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-71',
    series='Okayama · Tahap 12 · Pamit dari Okayama',
    goals=[
        'meminta tolong dengan sangat sopan memakai Vていただけませんか',
        'menandai titik waktu kegiatan (baru akan / sedang / baru selesai) dengan ところ',
        'mengenal kosakata berkemas pindahan (にづくり, ひっこし) menuju Kobe (こうべ)',
        'membaca dan menulis 4 kanji: 助 礼 始 終',
    ],
    warmup=[
        fill('メールでれんらくさきをお届けします', 'お届けします', lead='Lengkapi:', hint='saya sampaikan'),
        fill('駅までお送りします、ごえんりょなくどうぞ', 'お送りします', lead='Lengkapi:', hint='biar saya antar'),
        order('メールでれんらくさきをお届けします', ['メール', 'で', 'れんらくさき', 'を', 'お届けします']),
    ],
    vocab=[
        ('Kontak dan terima kasih', ['meishi', 'denwabangou', 'nimotsu-motsu', 'shoukai', 'osewaninaru', 'okagesamade', 'haikenshimashita']),
        ('Minta tolong sangat sopan', ['oshiete-itadakemasenka', 'tetsudatte-itadakemasenka', 'okutte-itadakemasenka', 'tasukete-itadakimashita']),
        ('Persiapan pindah ke Kobe', ['nizukuri', 'nizukurishiteiru', 'hikkoshi', 'kobe', 'shuppatsushimasu', 'todokimashita']),
        ('Titik waktu (ところ)', ['choudo', 'sakki', 'mamonaku', 'tokoro', 'noru-tokoro', 'tsuita', 'hajimeru-v', 'hajimemasu', 'owatta']),
    ],
    trace=['nizukuri'],
    spell=['hikkoshi', 'meishi'],
    patterns=[
        Pattern(
            'te-itadakemasenka',
            'Vていただけませんか: meminta tolong dengan sangat sopan',
            'Vて + いただけませんか ("sudikah Anda ...?")',
            examples=[
                'でんわばんごうをおしえていただけませんか',
                'お礼にきびだんごをいただきます、まことにありがとうございます',
            ],
            body='Untuk meminta tolong kepada guru, atasan, atau kenalan baru dengan tingkat kesopanan tinggi, ganti '
                 '〜てください menjadi *Vていただけませんか* (*おしえていただけませんか*, *てつだっていただけませんか*, '
                 '*おくっていただけませんか*). Harfiahnya: "bolehkah saya menerima kebaikan Anda melakukan...?".',
            tips=[
                'Urutan kesopanan meminta tolong dari santai ke resmi: 〜てください → 〜ていただけませんか.',
                'Saat menerima hadiah atau tanda terima kasih, jawab dengan rendah hati: お礼にきびだんごをいただきます.',
            ],
            exercise=[
                fill('でんわばんごうをおしえていただけませんか', 'おしえていただけませんか', hint='sudikah memberitahu'),
                order('でんわばんごうをおしえていただけませんか', ['でんわばんごう', 'を', 'おしえていただけませんか']),
                write('Tulis: "Sudikah Anda memberitahu nomor teleponnya?"', 'でんわばんごうをおしえていただけませんか'),
            ],
        ),
        Pattern(
            'tokoro',
            'V(kamus)ところ・Vているところ・Vたところです: tepat di momen mana',
            'V(kamus)ところ (baru akan) · Vているところ (sedang) · Vたところ (baru saja selesai)',
            examples=[
                '今、しんかんせんに乗るところです',
                '今、ひっこしのにづくりしているところです',
                'さっきにづくりが終わったところです',
            ],
            body='Kata *ところ* (dalam hiragana) menyorot *titik momen* sebuah kegiatan: *乗るところです* = tepat baru '
                 'akan naik; *にづくりしているところです* = tepat sedang di tengah berkemas; *終わったところです* = baru saja '
                 'selesai beberapa saat lalu. Sering ditemani kata *今*, *ちょうど* ("pas"), atau *さっき* ("tadi").',
            tips=[
                'Perhatikan bentuk kata kerjanya karena maknanya berubah total: 乗るところ (belum naik) vs 終わったところ (sudah selesai barusan).',
                'Untuk Vたところです, jeda waktunya benar-benar singkat (beberapa detik atau menit lalu, sering bersama さっき).',
            ],
            exercise=[
                fill('今、しんかんせんに乗るところです', '乗るところ', hint='baru akan naik'),
                order('さっきにづくりが終わったところです', ['さっき', 'にづくり', 'が', '終わった', 'ところ', 'です']),
                write('Tulis: "Sekarang saya sedang di tengah-tengah berkemas untuk pindahan."', '今、ひっこしのにづくりしているところです'),
            ],
        ),
    ],
    kanji_words={
        '助': [('助ける', 'たすける', 'menolong, menyelamatkan'), ('助かります', 'たすかります', 'sangat terbantu (sopan)')],
        '礼': [('お礼', 'おれい', 'ucapan / tanda terima kasih')],
        '始': [('始まる', 'はじまる', 'mulai'), ('始まります', 'はじまります', 'mulai (sopan)')],
        '終': [('終わる', 'おわる', 'selesai'), ('終わります', 'おわります', 'selesai (sopan)')],
    },
    dialog={
        'title': 'Berkemas sebelum pindah ke Kobe',
        'intro': 'Rina hampir selesai mengepak barang untuk pindah dari Okayama ke Kobe dan berpamitan dengan Tanaka.',
        'lines': [
            ('Rina', '今、ひっこしのにづくりしているところです'),
            ('Rina', 'さっきにづくりが終わったところです'),
            ('Tanaka', 'でんわばんごうをおしえていただけませんか'),
            ('Tanaka', 'お礼にきびだんごをいただきます、まことにありがとうございます'),
            ('Rina', '今、しんかんせんに乗るところです'),
        ],
        'questions': [
            ask('Apa status persiapan pindahan Rina di awal lalu di baris kedua?', 'Awalnya sedang di tengah berkemas (にづくりしているところです), lalu baru saja selesai (さっきにづくりが終わったところです).'),
            ask('Apa yang diminta Tanaka secara sangat sopan?', 'Nomor telepon Rina (でんわばんごうをおしえていただけませんか).'),
            ask('Apa yang baru akan dilakukan Rina di akhir percakapan?', 'Baru akan naik Shinkansen (今、しんかんせんに乗るところです).'),
        ],
    },
    culture=[
        (
            'Bertukar めいし dan ungkapan おかげさまで',
            'Saat bertukar kartu nama (めいし) di Jepang, berikan dan terima dengan kedua tangan sambil membaca namanya '
            'sejenak. Sebelum berpisah, ungkapan おかげさまで ("berkat bantuan Anda") dan お礼 (tanda terima kasih) sangat dihargai.',
        ),
        (
            'Dari Okayama ke こうべ dengan Shinkansen',
            'Stasiun Okayama adalah simpul penting Jalur Shinkansen Sanyo. Perjalanan dari Okayama ke Kobe (Stasiun '
            'Shin-Kobe) hanya memakan waktu sekitar 35 menit, membuat pindahan antar kota terasa sangat cepat dan nyaman.',
        ),
    ],
    final=[
        read('でんわばんごうをおしえていただけませんか'),
        read('さっきにづくりが終わったところです'),
        write('Tulis: "Sekarang saya baru akan naik Shinkansen."', '今、しんかんせんに乗るところです'),
        kanji_write(('たすける', '助ける'), ('おれい', 'お礼'), ('はじまる', '始まる'), ('おわる', '終わる')),
    ],
    can=[
        'meminta tolong dengan sangat sopan memakai Vていただけませんか',
        'membedakan V(kamus)ところ, Vているところ, dan Vたところです',
        'membaca dan menulis kanji 助 礼 始 終',
    ],
)
