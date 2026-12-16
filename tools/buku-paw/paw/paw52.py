from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-52',
    series='Okayama · Tahap 2 · Kedai dan kafe',
    goals=[
        'menceritakan dua kegiatan sekaligus dengan pola V(pangkal ます)ながら、V2',
        'menyebut beberapa alasan atau keunggulan sekaligus memakai 〜し、〜し',
        'membahas suasana kafe dan hidangan penutup seperti パフェ',
        'membaca dan menulis 4 kanji suasana: 音 楽 静 便',
    ],
    warmup=[
        fill('ぶたにくが食べられません', 'られません', lead='Lengkapi:', hint='tidak bisa makan'),
        fill('おなかいっぱいです、もう食べられません', 'もう', lead='Lengkapi:', hint='sudah tidak sanggup'),
        order('なっとうがまだ食べられません', ['なっとう', 'が', 'まだ', '食べられません']),
    ],
    vocab=[
        ('Di kafe', ['kafe', 'dezaato', 'pafe', 'waifai', 'rajio']),
        ('Bentuk ながら (sambil)', ['kikinagara', 'nominagara', 'tabenagara', 'minagara', 'shinagara', 'memoshinagara']),
        ('Suasana dan kegiatan', ['fuben', 'saabisu', 'ochitsuku-v', 'benkyoushiteimasu']),
    ],
    trace=['kafe', 'pafe'],
    spell=['dezaato', 'saabisu', 'fuben'],
    patterns=[
        Pattern(
            'nagara',
            'V(pangkal ます)ながら、V2: melakukan dua kegiatan sekaligus',
            'kegiatan sampingan (pangkal ます) + ながら、 + kegiatan utama (V2)',
            examples=[
                'カフェでコーヒーを飲みながら、本を読みます',
                'パフェを食べながら、友だちと話します',
                'きょうしつでメモしながら聞く',
            ],
            body='Untuk menyatakan dua kegiatan yang dilakukan *bersamaan oleh orang yang sama*, hilangkan ます dari '
                 'kata kerja pertama lalu tempelkan *ながら* (*飲みます → 飲みながら*, *食べます → 食べながら*). '
                 'Kegiatan yang lebih utama selalu ditaruh di belakang (*V2*).',
            tips=[
                'Kegiatan utama ada di akhir kalimat: コーヒーを飲みながら、本を読みます berarti fokus utamanya membaca buku sambil minum kopi.',
                'ながら menempel pada pangkal ます, bukan bentuk kamus: 飲みながら, bukan ✗{飲むながら}.',
            ],
            exercise=[
                fill('カフェでコーヒーを飲みながら、本を読みます', '飲みながら', hint='sambil minum'),
                order('パフェを食べながら、友だちと話します', ['パフェ', 'を', '食べながら、', '友だち', 'と', '話します']),
                write('Tulis: "Di ruang kelas mendengarkan sambil mencatat."', 'きょうしつでメモしながら聞く'),
            ],
        ),
        Pattern(
            'shi-shi',
            '(biasa)し、(biasa)し: menyebut beberapa alasan atau keunggulan',
            'kalimat biasa + し、 + kalimat biasa + し',
            examples=[
                'このカフェは静かだし、ワイファイもありますし',
            ],
            body='Kalau kamu mau memuji sebuah tempat atau menyebut *lebih dari satu alasan*, gunakan *〜し、〜し*. '
                 'Di belakang kata benda dan kata sifat な, pakai *だし* (*静かだし*). Dalam percakapan sopan, '
                 'bentuk ます juga boleh menempel pada し (*ワイファイもありますし*).',
            tips=[
                'Jangan lupakan だ pada kata sifat な sebelum し: 静かだし, bukan ✗{静かし}.',
                'Menaruh し juga di akhir kalimat menyiratkan masih ada keunggulan lain selain yang disebutkan.',
            ],
            exercise=[
                fill('このカフェは静かだし、ワイファイもありますし', '静かだし', hint='tenang dan...'),
                fill('このカフェは静かだし、ワイファイもありますし', 'ありますし', hint='ada juga...'),
                ask('Mengapa pembicara menyukai kafe pada kalimat このカフェは静かだし、ワイファイもありますし?', 'Karena kafenya tenang (静か) dan ada Wi-Fi juga (ワイファイもあります).'),
            ],
        ),
    ],
    kanji_words={
        '音': [('音楽', 'おんがく', 'musik'), ('音', 'おと', 'suara, bunyi')],
        '楽': [('音楽', 'おんがく', 'musik'), ('楽しい', 'たのしい', 'menyenangkan')],
        '静': [('静か', 'しずか', 'tenang')],
        '便': [('便', 'べん', 'praktis (dalam べんり)')],
    },
    dialog={
        'title': 'Bersantai di kafe dekat Stasiun Okayama',
        'intro': 'Rina dan Tanaka mampir ke kafe buah dekat stasiun sambil berbincang tentang kebiasaan mereka di kafe.',
        'lines': [
            ('Tanaka', 'このカフェは静かだし、ワイファイもありますし'),
            ('Rina', 'カフェでコーヒーを飲みながら、本を読みます'),
            ('Tanaka', 'パフェを食べながら、友だちと話します'),
            ('Rina', 'もう食べられません'),
        ],
        'questions': [
            ask('Apa dua keunggulan kafe menurut Tanaka?', 'Tenang (静か) dan tersedia Wi-Fi.'),
            ask('Apa yang biasanya dilakukan Rina di kafe?', 'Membaca buku sambil minum kopi.'),
            ask('Apa yang dilakukan Tanaka sambil makan parfait?', 'Mengobrol dengan teman (友だちと話します).'),
        ],
    },
    culture=[
        (
            'Okayama dan kafe パフェ buah',
            'Okayama terkenal sebagai "Kerajaan Buah" karena menghasilkan persik putih dan anggur Muscat berkualitas '
            'tinggi. Banyak kafe di sekitar Stasiun Okayama menyajikan パフェ (parfait) penuh buah segar musiman.',
        ),
        (
            'Etika duduk lama di kafe Jepang',
            'Membaca atau mencatat sambil minum kopi di kafe yang tenang (おちつく) itu wajar, terutama di kafe yang '
            'menyediakan Wi-Fi. Namun saat kafe sedang ramai jam makan siang, biasanya pengunjung tidak duduk terlalu lama.',
        ),
    ],
    final=[
        read('カフェでコーヒーを飲みながら、本を読みます'),
        read('このカフェは静かだし、ワイファイもありますし'),
        write('Tulis: "Saya mengobrol dengan teman sambil makan parfait."', 'パフェを食べながら、友だちと話します'),
        kanji_write(('おんがく', '音楽'), ('たのしい', '楽しい'), ('しずか', '静か')),
    ],
    can=[
        'menggabungkan dua kegiatan bersamaan dengan V(pangkal ます)ながら、V2',
        'menyebut beberapa alasan atau keunggulan memakai 〜し、〜し',
        'membaca dan menulis kanji 音 楽 静 便',
    ],
)
