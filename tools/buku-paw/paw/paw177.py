from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-177',
    series='Shizuoka · Tahap 5 · Panen & Kebun',
    goals=[
        'menyebut salah satu alasan di antara beberapa penyebab memakai 〜こともあって',
        'menekankan bahwa justru karena melakukan V, hasil terwujud dengan V(ば)こそ',
        'mengenal kosakata biji-bijian, sawah, penanaman padi, dan masa panen',
        'membaca dan menulis 5 kanji N2: 稲 麦 豆 穀 穫',
    ],
    warmup=[
        fill('煮物ならともかく、しおやきはすぐできます', 'ならともかく', lead='Lengkapi:', hint='lain soal'),
        fill('静岡はにほんにとどまらず世界で有名です', 'にとどまらず', lead='Lengkapi:', hint='tak hanya di'),
        fill('この米はちいきにとどまらず町にもとどきます', 'にとどまらず', lead='Lengkapi:', hint='tak hanya ke'),
    ],
    vocab=[
        ('Biji-bijian dan kacang-kacangan', ['mugi', 'komugi', 'mame', 'daizu', 'edamame', 'kokumotsu']),
        ('Sawah dan kerja tani', ['sakumotsu', 'suiden', 'tagayasu', 'tanemaki', 'taue', 'minoru', 'inekari']),
    ],
    trace=['kokumotsu', 'inekari'],
    spell=['tagayasu', 'minoru'],
    patterns=[
        Pattern(
            'koto-mo-atte',
            '〜こともあって: antara lain karena ...',
            'V / いA(biasa) · なAな · Nの + こともあって',
            examples=['天気が良いこともあって、麦がそだちます', '今年は暖かいこともあって、たうえがはやいです'],
            body='Pola *こともあって* menyebutkan *satu alasan* di antara beberapa faktor lain yang memicu suatu hasil ("antara lain karena cuaca baik, gandum tumbuh"). Partikel *も* memberi kesan halus bahwa ada penyebab pendukung lain yang tidak semuanya disebut.',
            tips=[
                'Berbeda dari から yang terdengar langsung dan tegas, こともあって lebih lembut dan alami untuk menjelaskan kondisi cuaca atau situasi.',
                'Untuk kata sifat い, tempelkan langsung bentuk kamus (良いこともあって, 暖かいこともあって).',
            ],
            exercise=[
                fill('天気が良いこともあって、麦がそだちます', 'こともあって', hint='antara lain karena'),
                order('今年は暖かいこともあって、たうえがはやいです', ['今年は', '暖かい', 'こともあって、', 'たうえがはやいです']),
                write('Tulis: "Karena tahun ini hangat, tanam padi lebih awal."', '今年は暖かいこともあって、たうえがはやいです'),
            ],
        ),
        Pattern(
            'ba-koso',
            'V(ば)こそ: justru karena melakukan V',
            'V(bentuk ば) + こそ + hasil yang ditegaskan',
            examples=['水田をまもればこそ、稲がみのります', '毎日はたらけばこそ、収穫がうれしいです'],
            body='Gabungan bentuk syarat *ば* dan partikel penegas *こそ* menghasilkan arti "justru karena ...". Pola ini menyoroti bahwa usaha atau syarat *V* adalah alasan utama lahirnya hasil yang bermakna (*毎日はたらけばこそ* = justru karena bekerja setiap hari).',
            tips=[
                'Di sini ばこそ bukan berarti "kalau" untuk pengandaian, melainkan penegasan sebab yang kuat ("justru karena memang dilakukan").',
                'Paling sering dipakai bersama ungkapan kerja keras, perhatian, atau kepedulian untuk menonjolkan nilai dari hasilnya.',
            ],
            exercise=[
                fill('水田をまもればこそ、稲がみのります', 'ばこそ', hint='justru karena'),
                order('毎日はたらけばこそ、収穫がうれしいです', ['毎日', 'はたらけばこそ、', '収穫が', 'うれしいです']),
                write('Tulis: "Justru karena kerja tiap hari, panen menyenangkan."', '毎日はたらけばこそ、収穫がうれしいです'),
            ],
        ),
    ],
    kanji_words={
        '稲': [('稲', 'いね', 'tanaman padi')],
        '麦': [('麦', 'むぎ', 'gandum, jelai')],
        '豆': [('豆', 'まめ', 'kacang-kacangan')],
        '穀': [('穀物', 'こくもつ', 'biji-bijian, palawija')],
        '穫': [('収穫', 'しゅうかく', 'panen')],
    },
    dialog={
        'title': 'Melihat musim tanam dan panen di desa',
        'intro': 'Rina dan Tanaka mengunjungi kawasan persawahan dan ladang kacang di pinggiran Shizuoka. Udara hangat membuat tanaman tumbuh subur.',
        'lines': [
            ('Tanaka', '今年は暖かいこともあって、たうえがはやいです'),
            ('Rina', '天気が良いこともあって、麦がそだちます'),
            ('Tanaka', '土が良いこともあって、豆がおいしいです'),
            ('Rina', '水田をまもればこそ、稲がみのります'),
            ('Tanaka', '毎日はたらけばこそ、収穫がうれしいです'),
        ],
        'questions': [
            ask('Mengapa penanaman padi tahun ini lebih awal menurut Tanaka?', 'Antara lain karena tahun ini hangat (今年は暖かいこともあって、たうえがはやいです).'),
            ask('Mengapa panen terasa menyenangkan menurut Tanaka?', 'Justru karena bekerja setiap hari (毎日はたらけばこそ、収穫がうれしいです).'),
        ],
    },
    culture=[
        (
            'Sawah terasering Senkamachi dan Ikawa',
            'Di wilayah perbukitan Shizuoka masih terpelihara sawah terasering (*tanada*) yang dialiri air pegunungan. Petani setempat rutin bergotong royong merawat saluran air dan pematang agar padi tetap tumbuh subur setiap musim.',
        ),
        (
            'Edamame Komami dan iklim hangat Shizuoka',
            'Berkat jam penyinaran matahari yang panjang, Shizuoka juga menghasilkan *edamame* berkualitas tinggi seperti varietas Komami dari kawasan Miho dan Iwata. Kacang muda ini dipanen pagi hari agar rasa manis alaminya tetap terjaga.',
        ),
    ],
    final=[
        read('土が良いこともあって、豆がおいしいです'),
        read('ていねいにそだてればこそ、枝豆はおいしいです'),
        write('Tulis: "Justru karena menjaga sawah, padi bisa masak."', '水田をまもればこそ、稲がみのります'),
        kanji_write(('いね', '稲'), ('むぎ', '麦'), ('まめ', '豆'), ('こくもつ', '穀物'), ('しゅうかく', '収穫')),
    ],
    can=[
        'menyebut salah satu alasan di antara beberapa penyebab memakai 〜こともあって',
        'menekankan sebab utama dengan V(ば)こそ',
        'membaca dan menulis kanji 稲 麦 豆 穀 穫',
    ],
)
