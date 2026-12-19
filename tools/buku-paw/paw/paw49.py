from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-49',
    series='Okayama · Tahap 1 · Tiba dan minta tolong',
    goals=[
        'menjelaskan keadaan atau alasan secara lembut dengan 〜んです dan Nなんです',
        'menanyakan keadaan atau sebab kepada lawan bicara dengan 〜んですか dan どうしたんですか',
        'menyebut kondisi diri seperti lapar, haus, lelah, atau tersesat saat tiba di kota baru',
        'membaca dan menulis 4 kanji perjalanan: 岡 道 近 遠',
    ],
    warmup=[
        fill('かんじはむずかしくても、おもしろいです', 'くても', lead='Lengkapi:', hint='walaupun sulit'),
        fill('岡山で新しいゆめのためにがんばります', 'がんばります', lead='Lengkapi:', hint='berusaha keras'),
        order('母にもらいました', ['母', 'に', 'もらいました']),
    ],
    vocab=[
        ('Keadaan diri (bentuk lampau)', ['suita', 'kawaita', 'tsukareta', 'nakushita', 'mayotta', 'wasureta']),
        ('Kata kerja dan keterangan', ['suku-v', 'mayou-v', 'hajimete', 'tsugi']),
        ('Tiba di Okayama', ['korakuen', 'noriba', 'doushita']),
    ],
    trace=['noriba', 'hajimete'],
    spell=['tsugi', 'mayou-v', 'korakuen'],
    patterns=[
        Pattern(
            'ndesu',
            '〜んです・Nなんです: menjelaskan keadaan atau alasan',
            'bentuk biasa (V / いA) + んです · kata benda / なA + なんです',
            examples=[
                'おなかが空いたんです',
                '道にまよったんです',
                '岡山ははじめてなんです',
                'のどがかわいたんです',
            ],
            body='Saat menjelaskan *alasan* atau *situasi diri* agar terdengar lembut dan hangat, tambahkan *んです* '
                 'setelah bentuk biasa (*空いたんです*, *まよったんです*, *近いんです*). Kalau di depannya kata benda '
                 'atau kata sifat な, selipkan *な* dulu menjadi *なんです* (*はじめてなんです*).',
            tips=[
                'Kata benda dan kata sifat な memakai なんです, bukan ✗{岡山ははじめてんです}.',
                'Ungkapan lapar dan haus dalam bahasa Jepang memakai bentuk lampau (sudah kosong/kering): おなかが空いたんです dan のどがかわいたんです.',
            ],
            exercise=[
                fill('岡山ははじめてなんです', 'なんです', hint='karena pertama kali'),
                order('のどがかわいたんです', ['のど', 'が', 'かわいた', 'んです']),
                write('Tulis: "Saya agak lelah." (jelaskan dengan 〜んです)', 'ちょっとつかれたんです'),
            ],
        ),
        Pattern(
            'ndesuka',
            '〜んですか・どうしたんですか: bertanya ada apa atau kenapa',
            'bentuk biasa + んですか · どうしたんですか ("Ada apa?")',
            examples=[
                'どうしたんですか',
                'どこへ行くんですか',
                'いいえ、近いんです',
            ],
            body='Saat kamu melihat sesuatu yang mencolok, misalnya teman tampak bingung, lelah, atau membawa koper, '
                 'pakai *〜んですか* untuk menanyakan keadaan atau alasannya dengan perhatian. Ungkapan paling sering '
                 'dipakai adalah *どうしたんですか* ("Ada apa / kenapa?").',
            tips=[
                'Hindari memakai 〜んですか bertubi-tubi pada hal biasa karena bisa terdengar seperti menginterogasi; pakai saat ada petunjuk nyata di depan mata.',
            ],
            exercise=[
                fill('どうしたんですか', 'どうした', hint='ada apa'),
                order('どこへ行くんですか', ['どこ', 'へ', '行く', 'んですか']),
                write('Tulis: "Tidak, dekat kok."', 'いいえ、近いんです'),
            ],
        ),
    ],
    kanji_words={
        '岡': [('岡山', 'おかやま', 'Okayama')],
        '道': [('道', 'みち', 'jalan')],
        '近': [('近い', 'ちかい', 'dekat'), ('近く', 'ちかく', 'sekitar, dekat')],
        '遠': [('遠い', 'とおい', 'jauh')],
    },
    dialog={
        'title': 'Baru tiba di Stasiun Okayama',
        'intro': 'Rina baru pertama kali menginjakkan kaki di Okayama dan tampak bingung mencari arah. Tanaka menyapanya.',
        'lines': [
            ('Tanaka', 'どうしたんですか'),
            ('Rina', '道にまよったんです'),
            ('Rina', '岡山ははじめてなんです'),
            ('Tanaka', 'どこへ行くんですか'),
            ('Rina', '後楽園は駅から遠いんですか'),
            ('Tanaka', 'いいえ、近いんです'),
        ],
        'questions': [
            ask('Mengapa Rina tampak bingung di Stasiun Okayama?', 'Ia tersesat di jalan dan baru pertama kali datang ke Okayama.'),
            ask('Tempat apa yang ditanyakan Rina kepada Tanaka?', 'Taman Korakuen (後楽園).'),
            ask('Apakah Taman Korakuen jauh dari stasiun? Dari kalimat mana kamu tahu?', 'Tidak jauh. Tanaka menjawab いいえ、近いんです.'),
        ],
    },
    culture=[
        (
            'Taman Korakuen (こうらくえん) di Okayama',
            'Okayama dijuluki "Negeri Cerah" karena curah hujannya rendah sepanjang tahun. Salah satu ikon utamanya '
            'adalah こうらくえん, yang masuk jajaran tiga taman lanskap terindah di Jepang dan mudah dijangkau dari stasiun.',
        ),
        (
            'Nuansa ramah dari 〜んです',
            'Menjawab 道にまよったんです terasa jauh lebih lembut dan mengajak lawan bicara berempati dibanding kalimat '
            'datar tanpa んです. Itu sebabnya bentuk ini sangat sering terdengar saat meminta bantuan di perjalanan.',
        ),
    ],
    final=[
        read('道にまよったんです'),
        read('のどがかわいたんです'),
        write('Tulis: "Kamu mau pergi ke mana?" (dengan 〜んですか)', 'どこへ行くんですか'),
        kanji_write(('おかやま', '岡山'), ('みち', '道'), ('ちかい', '近い'), ('とおい', '遠い')),
    ],
    can=[
        'menjelaskan kondisi diri dan alasan dengan 〜んです dan Nなんです',
        'menanyakan keadaan lawan bicara memakai どうしたんですか dan 〜んですか',
        'membaca dan menulis kanji 岡 道 近 遠',
    ],
)
