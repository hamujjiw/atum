from bukukit import Book, Pattern, ask, fill, kanji_write, order, read, write

BOOK = Book(
    'paw-194',
    series='Yokohama · Tahap 1 · Pelabuhan Yokohama',
    goals=[
        'menyatakan persiapan tepat sebelum acara resmi ("menjelang ...") memakai Nにさきだって',
        'menyatakan sesuatu berlaku tanpa memandang perbedaan dengan Nをとわず',
        'mengenal kosakata dermaga, Minato Mirai, dan kuliner Pecinan',
        'membaca dan menulis 5 kanji N2: 泊 眺 灯 華 街',
    ],
    warmup=[
        fill('契約にさいして、内容をよく考えます', 'にさいして', lead='Lengkapi:', hint='pada saat'),
        fill('貿易をけいきに、横浜は大きく変わりました', 'をけいきに', lead='Lengkapi:', hint='berawal dari'),
        fill('横浜での宿泊にさいして、予定をきめました', 'にさいして', lead='Lengkapi:', hint='pada saat'),
    ],
    vocab=[
        ('Dermaga dan pesisir', ['minatomirai', 'hatoba', 'toudai', 'kyakusen', 'kaikoku', 'nagameru']),
        ('Kuliner Pecinan', ['chuukagai', 'nikuman', 'choumiryou', 'koushinryou', 'kuufuku', 'manpuku']),
    ],
    trace=['hatoba', 'toudai'],
    spell=['nikuman', 'manpuku'],
    patterns=[
        Pattern(
            'ni-sakidatte',
            'Nにさきだって: menjelang / sebelum memulai',
            'N(acara/rencana) + にさきだって + langkah persiapan',
            examples=['航海にさきだって、灯台や海の安全を調べます', '開国にさきだって、横浜で議論がはじまりました'],
            body='Pola *にさきだって* berarti "menjelang" atau "mendahului" sesuatu yang resmi. Pola ini menekankan langkah persiapan, pemeriksaan, atau pembukaan yang dilakukan lebih dulu sebelum peristiwa utama benar-benar dimulai.',
            tips=[
                'Berbeda dari にさいして (saat berlangsung), にさきだって tegas menunjuk *sebelum* acara resmi dimulai.',
                'Hindari memakai pola ini untuk urutan biasa; pasangkan dengan kata benda berskala penting seperti 航海 atau 計画.',
            ],
            exercise=[
                fill('航海にさきだって、灯台や海の安全を調べます', 'にさきだって', hint='menjelang'),
                order('開国にさきだって、横浜で議論がはじまりました', ['開国', 'にさきだって、', '横浜で', '議論が', 'はじまりました']),
                write('Tulis: "Menjelang pembukaan negara, diskusi dimulai di Yokohama."', '開国にさきだって、横浜で議論がはじまりました'),
            ],
        ),
        Pattern(
            'wo-towazu',
            'Nをとわず: tanpa memandang / tidak peduli',
            'N(kategori pembeda) + をとわず + keadaan yang sama',
            examples=['中華街は天気をとわず観光客が多いです', '肉まんは国をとわず好きな人が多いです'],
            body='Gunakan *をとわず* untuk menyatakan suatu fakta berlaku merata tanpa memandang perbedaan tertentu. Kata benda di depannya berupa kategori yang punya variasi seperti cuaca, hari, usia, atau asal negara.',
            tips=[
                'Berasal dari kata kerja "bertanya" dalam bentuk sangkal, sehingga nuansanya "tidak menyoal" perbedaan N.',
                'Jika kata benda terlalu sempit atau tunggal, pola ini terdengar janggal; pilih kategori luas seperti 天気 atau 国.',
            ],
            exercise=[
                fill('中華街は天気をとわず観光客が多いです', 'をとわず', hint='tanpa memandang'),
                order('肉まんは国をとわず好きな人が多いです', ['肉まんは', '国をとわず', '好きな人が', '多いです']),
                write('Tulis: "Bakpao daging disukai orang tanpa memandang negara."', '肉まんは国をとわず好きな人が多いです'),
            ],
        ),
    ],
    kanji_words={
        '泊': [('宿泊', 'しゅくはく', 'penginapan')],
        '眺': [('眺める', 'ながめる', 'memandang')],
        '灯': [('灯台', 'とうだい', 'mercusuar')],
        '華': [('中華街', 'ちゅうかがい', 'Pecinan (Chukagai)')],
        '街': [('中華街', 'ちゅうかがい', 'Pecinan (Chukagai)')],
    },
    dialog={
        'title': 'Menjelang pelayaran dan mampir ke Pecinan',
        'intro': 'Sambil memandang dermaga Minato Mirai, Tanaka menjelaskan pemeriksaan sebelum berlayar lalu mengajak Rina menyambangi Pecinan yang selalu ramai.',
        'lines': [
            ('Tanaka', '航海にさきだって、灯台や海の安全を調べます'),
            ('Rina', 'みなとみらいの計画にさきだって、内容を調べます'),
            ('Tanaka', '航海をけいきに、世界の文化を知るようになりました'),
            ('Rina', '中華街は天気をとわず観光客が多いです'),
            ('Tanaka', '肉まんは国をとわず好きな人が多いです'),
        ],
        'questions': [
            ask('Apa yang diperiksa Tanaka menjelang pelayaran?', 'Keselamatan mercusuar dan laut (灯台や海の安全).'),
            ask('Makanan apa yang disukai orang tanpa memandang asal negara?', 'Bakpao daging (肉まん).'),
        ],
    },
    culture=[
        (
            'Minato Mirai 21, wajah teluk masa depan',
            'Nama みなとみらい berarti "pelabuhan masa depan". Kawasan bekas galangan kapal ini kini dipenuhi dermaga, taman terbuka, museum, dan bianglala raksasa Cosmo Clock 21 yang bercahaya di malam hari.',
        ),
        (
            'Yokohama Chukagai dan bakpao hangat',
            'Berdiri tak lama setelah pembukaan pelabuhan, 中華街 Yokohama adalah Pecinan terbesar di Jepang. Pengunjung gemar menyusuri gerbang merahnya sambil menikmati 肉まん kukus hangat sepanjang musim.',
        ),
    ],
    final=[
        read('航海にさきだって、灯台や海の安全を調べます'),
        read('中華街は天気をとわず観光客が多いです'),
        write('Tulis: "Bakpao daging disukai orang tanpa memandang negara."', '肉まんは国をとわず好きな人が多いです'),
        kanji_write(('しゅくはく', '宿泊'), ('ながめる', '眺める'), ('とうだい', '灯台'), ('ちゅうかがい', '中華街'), ('しょうてんがい', '商店街')),
    ],
    can=[
        'menyatakan persiapan menjelang acara resmi memakai Nにさきだって',
        'menyatakan hal yang berlaku tanpa memandang perbedaan memakai Nをとわず',
        'membaca dan menulis kanji 泊 眺 灯 華 街',
    ],
)
