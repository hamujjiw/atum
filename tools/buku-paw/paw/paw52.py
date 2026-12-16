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
        fill('おなかいっぱいです。もう食べられません', 'もう', lead='Lengkapi:', hint='sudah tidak sanggup'),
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
                '駅から近いし、便利だし',
                'サービスもよいし、親切だし',
                '部屋はひろいし、明るいし、落ち着く',
            ],
            body='Kalau kamu mau memuji sebuah tempat atau menyebut *lebih dari satu alasan*, gunakan *〜し、〜し*. '
                 'Di belakang kata sifat い tempelkan langsung *し* (*近いし*, *よいし*), sedangkan di belakang kata benda '
                 'dan kata sifat な pakai *だし* (*便利だし*, *親切だし*).',
            tips=[
                'Jangan lupakan だ pada kata sifat な sebelum し: 便利だし dan 親切だし, bukan ✗{便利し}.',
                'Menaruh し juga di akhir kalimat menyiratkan masih ada keunggulan lain selain yang disebutkan.',
            ],
            exercise=[
                fill('駅から近いし、便利だし', '近いし', hint='dekat dan...'),
                fill('サービスもよいし、親切だし', '親切だし', hint='ramah pula'),
                ask('Apa dua keunggulan yang disebut pada kalimat 駅から近いし、便利だし?', 'Dekat dari stasiun (駅から近い) dan praktis (便利).'),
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
            ('Tanaka', '駅から近いし、便利だし'),
            ('Rina', 'カフェでコーヒーを飲みながら、本を読みます'),
            ('Tanaka', 'パフェを食べながら、友だちと話します'),
            ('Rina', 'サービスもよいし、親切だし'),
        ],
        'questions': [
            ask('Apa dua keunggulan lokasi kafe menurut Tanaka?', 'Dekat dari stasiun (駅から近い) dan praktis (便利).'),
            ask('Apa yang biasanya dilakukan Rina di kafe?', 'Membaca buku sambil minum kopi.'),
            ask('Bagaimana kesan Rina soal pelayanan kafe itu?', 'Pelayanannya bagus dan ramah (サービスもよいし、親切だし).'),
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
        read('サービスもよいし、親切だし'),
        write('Tulis: "Saya mengobrol dengan teman sambil makan parfait."', 'パフェを食べながら、友だちと話します'),
        kanji_write(('おんがく', '音楽'), ('たのしい', '楽しい'), ('しずか', '静か')),
    ],
    can=[
        'menggabungkan dua kegiatan bersamaan dengan V(pangkal ます)ながら、V2',
        'menyebut beberapa alasan atau keunggulan memakai 〜し、〜し',
        'membaca dan menulis kanji 音 楽 静 便',
    ],
)
