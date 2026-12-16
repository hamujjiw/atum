from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-238',
    series='Tokyo · Tahap 11 · Perubahan zaman',
    goals=[
        'menyatakan tanpa melewati proses tertentu hasil takkan tercapai memakai 〜ことなしに',
        'menyatakan batasan tegas ragam resmi ("hanya ... semata") memakai Nのみ',
        'mengenal kosakata cita-cita, kesabaran, tekad kuat, dan pencapaian',
        'membaca dan menulis 5 kanji N2: 志 忍 耐 栄 誉',
    ],
    warmup=[
        fill('新宿へ出るところへ、雨がふりだしました', 'ところへ', lead='Lengkapi:', hint='tepat saat'),
        fill('今から心配したところで、けっかはかわりません', 'ところで', lead='Lengkapi:', hint='kalaupun sudah'),
        fill('停滞を批判したところで、復興ははじまりません', 'ところで', lead='Lengkapi:', hint='kalaupun sudah'),
    ],
    vocab=[
        ('Cita-cita dan ketabahan', ['shibou', 'nintai', 'kakugo', 'shiren', 'shiboukou', 'ketsui']),
        ('Semangat dan pencapaian', ['eiyo', 'kokufuku', 'seika', 'jounetsu', 'norikoeru', 'konki', 'shouri']),
    ],
    trace=['ketsui', 'shiren'],
    spell=['konki', 'seika'],
    patterns=[
        Pattern(
            'koto-nashi-ni',
            '〜ことなしに: tanpa melakukan ...',
            'V(kamus) / N(する) + ことなしに + hasil negatif / tak tercapai',
            examples=['かくごすることなしに、難しいしれんはこえられません', '忍耐することなしに、大きなせいこうはできません'],
            body='Pola *〜ことなしに* adalah bentuk resmi dan tertulis dari *naide* ("tanpa melakukan V"). Kamu memakainya untuk menegaskan bahwa tanpa melewati proses atau syarat tertentu, hasil yang diinginkan tidak mungkin diraih.',
            tips=[
                'Gunakan kata kerja bentuk kamus sebelum ことなしに (忍耐することなしに, こえることなしに, かくごすることなしに).',
                'Lebih cocok untuk pernyataan prinsip, pidato, dan esai daripada cerita kegiatan ringan sehari-hari.',
            ],
            exercise=[
                fill('かくごすることなしに、難しいしれんはこえられません', 'ことなしに', hint='tanpa kesiapan'),
                order('忍耐することなしに、大きなせいこうはできません', ['忍耐する', 'ことなしに、', '大きなせいこうは', 'できません']),
                write('Tulis: "Tanpa bersabar, keberhasilan besar tidak dapat diraih."', '忍耐することなしに、大きなせいこうはできません'),
            ],
        ),
        Pattern(
            'nomi',
            'Nのみ: hanya N semata (resmi)',
            'N + のみ (+ partikel で/を/は) (ragam resmi / tulisan)',
            examples=['大きなしれんは、忍耐のみでは克服できません', '栄誉のみを望むのは、良いことではありません'],
            body='Partikel *のみ* adalah padanan resmi dari だけ ("hanya / semata-mata"). Polanya sangat sering dipakai pada pengumuman kampus, rambu publik, aturan, dan tulisan formal untuk menetapkan batasan secara tegas.',
            tips=[
                'Dapat berdiri sendiri (きぼうする学生のみ) atau digabung partikel lain seperti のみでは dan のみを.',
                'Untuk percakapan santai sehari-hari, tetap gunakan だけ agar tidak terdengar terlalu kaku.',
            ],
            exercise=[
                fill('大きなしれんは、忍耐のみでは克服できません', 'のみでは', hint='hanya dengan'),
                order('栄誉のみを望むのは、良いことではありません', ['栄誉のみを', '望むのは、', '良いことでは', 'ありません']),
                write('Tulis: "Menginginkan kehormatan semata bukanlah hal yang baik."', '栄誉のみを望むのは、良いことではありません'),
            ],
        ),
    ],
    kanji_words={
        '志': [('志望', 'しぼう', 'pilihan cita-cita')],
        '忍': [('忍耐', 'にんたい', 'kesabaran')],
        '耐': [('忍耐', 'にんたい', 'kesabaran')],
        '栄': [('栄誉', 'えいよ', 'kehormatan')],
        '誉': [('栄誉', 'えいよ', 'kehormatan')],
    },
    dialog={
        'title': 'Menjaga tekad menghadapi ujian besar',
        'intro': 'Menjelang pendaftaran kuliah lanjutan dan ujian akhir di Tokyo, Rina dan Tanaka saling menguatkan tentang pentingnya kesabaran, kesiapan tekad, dan tujuan belajar.',
        'lines': [
            ('Tanaka', '今から心配したところで、けっかはかわりません'),
            ('Rina', '忍耐することなしに、大きなせいこうはできません'),
            ('Tanaka', 'しれんをこえることなしに、良いけっかはえられません'),
            ('Rina', '大きなしれんは、忍耐のみでは克服できません'),
            ('Tanaka', 'きぼうする学生のみ、この講義をうけられます'),
        ],
        'questions': [
            ask('Apa syarat untuk memperoleh hasil yang baik menurut Tanaka?', 'Harus melewati cobaan (しれんをこえることなしに、良いけっかはえられません).'),
            ask('Siapa saja yang bisa mengikuti kuliah tersebut?', 'Hanya mahasiswa yang berminat (きぼうする学生のみ、この講義をうけられます).'),
        ],
    },
    culture=[
        (
            'Doa ujian pelajar di Kuil Yushima Tenjin',
            'Di Bunkyo-ku, Kuil Yushima Tenjin populer sebagai tempat berdoa bagi pelajar yang mengincar sekolah 志望. Menjelang musim ujian musim dingin, ribuan papan kayu kecil *ema* berisi harapan lulus tergantung rapat di halaman kuil.',
        ),
        (
            'Kata のみ pada papan pengumuman stasiun Tokyo',
            'Di stasiun, lift, dan kampus 東京, kata のみ sangat mudah kamu temui pada rambu resmi. Karena ringkas dan tegas, のみ dipakai untuk menulis batasan seperti akses khusus peserta terdaftar atau jalur masuk satu arah.',
        ),
    ],
    final=[
        read('しれんをこえることなしに、良いけっかはえられません'),
        read('きぼうする学生のみ、この講義をうけられます'),
        write('Tulis: "Hanya mahasiswa yang berminat bisa mengikuti kuliah ini."', 'きぼうする学生のみ、この講義をうけられます'),
        kanji_write(('しぼう', '志望'), ('にんたい', '忍耐'), ('えいよ', '栄誉')),
    ],
    can=[
        'menegaskan hasil tak tercapai tanpa suatu proses memakai 〜ことなしに',
        'memahami dan memakai batasan tegas ragam resmi Nのみ',
        'membaca dan menulis kanji 志 忍 耐 栄 誉',
    ],
)
